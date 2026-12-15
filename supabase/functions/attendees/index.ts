import { createClient } from "npm:@supabase/supabase-js";
import QRCode from "npm:qrcode";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const ROOMS = ["Registro", "Sala 1", "Sala 2"];
const UNIQUE_VIOLATION = "23505";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function readText(body: Record<string, unknown>, key: string, max: number) {
  const value = typeof body[key] === "string" ? (body[key] as string).trim() : "";
  return value.length > 0 && value.length <= max ? value : null;
}

async function findAttendeeByToken(token: string) {
  const { data, error } = await supabase
    .from("attendees")
    .select("id, full_name")
    .eq("qr_token", token)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function getRequestUser(req: Request) {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error) return null;
  return data.user;
}

async function requireStaff(req: Request) {
  const user = await getRequestUser(req);
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, company_id")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "staff" && profile?.role !== "admin") return null;
  return user;
}

async function requireAdmin(req: Request) {
  const user = await getRequestUser(req);
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  return profile?.role === "admin" ? user : null;
}

async function getSponsorContext(req: Request) {
  const user = await getRequestUser(req);
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, company_id, sponsor_companies(id, name, active)")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "sponsor" || !profile.company_id) return null;
  const company = Array.isArray(profile.sponsor_companies)
    ? profile.sponsor_companies[0]
    : profile.sponsor_companies;
  if (!company?.active) return null;
  return { user, companyId: profile.company_id as string, companyName: company.name as string };
}

async function sendQrEmail(name: string, email: string, qrBase64: string) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) return false;

  const from = Deno.env.get("EMAIL_FROM") ?? "Congreso <onboarding@resend.dev>";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Tu código QR de inscripción",
      html: `<p>Hola ${escapeHtml(name)},</p><p>Tu inscripción está confirmada. Presenta el código QR adjunto en el registro del congreso y en cada sala.</p>`,
      attachments: [{ filename: "qr-inscripcion.png", content: qrBase64 }],
    }),
  });

  if (!response.ok) {
    console.error("Resend rejected the email", response.status, await response.text());
    return false;
  }
  return true;
}

async function register(body: Record<string, unknown>, req: Request) {
  const fullName = readText(body, "full_name", 120);
  const email = readText(body, "email", 254)?.toLowerCase() ?? null;
  if (!fullName) return json({ error: "Escribe tu nombre completo." }, 400);
  if (!email || !EMAIL_PATTERN.test(email)) return json({ error: "Escribe un correo electrónico válido." }, 400);

  const user = await getRequestUser(req);

  const { data, error } = await supabase
    .from("attendees")
    .insert({ full_name: fullName, email, auth_user_id: user?.id ?? null })
    .select("qr_token")
    .single();

  if (error?.code === UNIQUE_VIOLATION) {
    return json({ error: "Este correo ya está inscrito." }, 409);
  }
  if (error) throw error;

  const qrDataUrl = await QRCode.toDataURL(data.qr_token, { width: 512, margin: 2 });
  const emailSent = await sendQrEmail(fullName, email, qrDataUrl.split(",")[1]);

  if (emailSent) {
    await supabase.from("attendees").update({ email_sent_at: new Date().toISOString() }).eq("qr_token", data.qr_token);
  }

  return json({ qr_token: data.qr_token, email_sent: emailSent });
}

async function badge(body: Record<string, unknown>) {
  const token = readText(body, "token", 64);
  const attendee = token ? await findAttendeeByToken(token) : null;
  if (!attendee) return json({ error: "Código QR no válido." }, 404);

  const qrDataUrl = await QRCode.toDataURL(token, { width: 512, margin: 2 });
  return json({ full_name: attendee.full_name, qr_png: qrDataUrl });
}

async function checkin(body: Record<string, unknown>, req: Request) {
  if (!await requireStaff(req)) {
    return json({ error: "No tienes permisos para registrar asistencia." }, 403);
  }
  const token = readText(body, "token", 64);
  const room = typeof body.room === "string" && ROOMS.includes(body.room) ? body.room : null;
  if (!room) return json({ error: "Sala no válida." }, 400);

  const attendee = token ? await findAttendeeByToken(token) : null;
  if (!attendee) return json({ error: "Código QR no válido." }, 404);

  const { error } = await supabase.from("room_check_ins").insert({ attendee_id: attendee.id, room });
  if (error && error.code !== UNIQUE_VIOLATION) throw error;

  return json({
    status: error ? "already" : "checked_in",
    full_name: attendee.full_name,
    room,
  });
}

async function lead(body: Record<string, unknown>, req: Request) {
  const token = readText(body, "token", 64);
  const sponsor = await getSponsorContext(req);
  let companyId: string | null = null;
  let companyName: string | null = sponsor?.companyName ?? null;

  if (sponsor) {
    companyId = sponsor.companyId;
  } else {
    if (!await requireStaff(req)) {
      return json({ error: "No tienes permisos para captar contactos." }, 403);
    }
    companyName = readText(body, "company_name", 120);
  }

  if (!companyName) return json({ error: "Escribe el nombre de la empresa." }, 400);

  const attendee = token ? await findAttendeeByToken(token) : null;
  if (!attendee) return json({ error: "Código QR no válido." }, 404);

  const { error } = await supabase
    .from("company_leads")
    .insert({
      attendee_id: attendee.id,
      company_name: companyName,
      company_id: companyId,
      scanned_by: sponsor?.user.id ?? null,
    });
  if (error && error.code !== UNIQUE_VIOLATION) throw error;

  return json({
    status: error ? "already" : "captured",
    full_name: attendee.full_name,
    company_name: companyName,
  });
}

async function me(req: Request) {
  const user = await getRequestUser(req);
  if (!user) return json({ error: "Inicia sesión para consultar tu credencial." }, 401);

  const { data: attendee, error } = await supabase
    .from("attendees")
    .select("qr_token")
    .eq("auth_user_id", user.id)
    .maybeSingle();
  if (error) throw error;
  if (!attendee) return json({ error: "Aún no tienes una inscripción registrada." }, 404);
  return json({ qr_token: attendee.qr_token });
}

async function report(req: Request) {
  if (!await requireStaff(req)) {
    return json({ error: "No tienes permisos para consultar reportes." }, 403);
  }

  const [{ count: attendeesCount }, { count: checkInsCount }, { count: leadsCount }] = await Promise.all([
    supabase.from("attendees").select("*", { count: "exact", head: true }),
    supabase.from("room_check_ins").select("*", { count: "exact", head: true }),
    supabase.from("company_leads").select("*", { count: "exact", head: true }),
  ]);

  const { data: roomRows } = await supabase
    .from("room_check_ins")
    .select("room");

  const rooms = (roomRows ?? []).reduce<Record<string, number>>((totals, row) => {
    totals[row.room] = (totals[row.room] ?? 0) + 1;
    return totals;
  }, {});

  return json({
    attendees: attendeesCount ?? 0,
    check_ins: checkInsCount ?? 0,
    leads: leadsCount ?? 0,
    rooms,
  });
}

async function sponsorLeads(req: Request) {
  const sponsor = await getSponsorContext(req);
  if (!sponsor) {
    return json({ error: "No tienes permisos para consultar los contactos de patrocinadores." }, 403);
  }

  const { data, error } = await supabase
    .from("company_leads")
    .select("id, scanned_at, attendees(full_name, email)")
    .eq("scanned_by", sponsor.user.id)
    .order("scanned_at", { ascending: false });
  if (error) throw error;

  const leads = (data ?? []).map((row) => {
    const attendee = Array.isArray(row.attendees) ? row.attendees[0] : row.attendees;
    return {
      id: row.id,
      scanned_at: row.scanned_at,
      full_name: attendee?.full_name ?? "",
      email: attendee?.email ?? "",
    };
  });

  return json({ company_name: sponsor.companyName, leads });
}

async function sponsorCompanies() {
  const { data, error } = await supabase
    .from("sponsor_companies")
    .select("id, name, active")
    .eq("active", true)
    .order("name");
  if (error) throw error;
  return json({ companies: data ?? [] });
}

async function adminSponsors(req: Request) {
  if (!await requireAdmin(req)) {
    return json({ error: "Solo los administradores pueden gestionar patrocinadores." }, 403);
  }

  const [{ data: companies, error: companiesError }, { data: profiles, error: profilesError }] =
    await Promise.all([
      supabase
        .from("sponsor_companies")
        .select("id, name, active")
        .order("name"),
      supabase
        .from("profiles")
        .select("id, full_name, company_id, sponsor_companies(name)")
        .eq("role", "sponsor")
        .order("full_name"),
    ]);
  if (companiesError) throw companiesError;
  if (profilesError) throw profilesError;

  const profilesWithUsers = await Promise.all((profiles ?? []).map(async (profile) => {
    const { data: user } = await supabase.auth.admin.getUserById(profile.id);
    const company = Array.isArray(profile.sponsor_companies)
      ? profile.sponsor_companies[0]
      : profile.sponsor_companies;
    return {
      id: profile.id,
      full_name: profile.full_name,
      email: user.user?.email ?? "",
      company_id: profile.company_id,
      company_name: company?.name ?? null,
    };
  }));

  return json({ companies: companies ?? [], sponsors: profilesWithUsers });
}

async function createSponsorCompany(body: Record<string, unknown>, req: Request) {
  if (!await requireAdmin(req)) {
    return json({ error: "Solo los administradores pueden gestionar patrocinadores." }, 403);
  }

  const name = readText(body, "name", 120);
  if (!name) return json({ error: "Escribe el nombre de la empresa." }, 400);

  const { data, error } = await supabase
    .from("sponsor_companies")
    .insert({ name })
    .select("id, name, active")
    .single();
  if (error?.code === UNIQUE_VIOLATION) {
    return json({ error: "Ya existe una empresa con ese nombre." }, 409);
  }
  if (error) throw error;
  return json({ company: data });
}

async function createSponsor(body: Record<string, unknown>, req: Request) {
  if (!await requireAdmin(req)) {
    return json({ error: "Solo los administradores pueden gestionar patrocinadores." }, 403);
  }

  const fullName = readText(body, "full_name", 120);
  const email = readText(body, "email", 254)?.toLowerCase() ?? null;
  const password = typeof body.password === "string" ? body.password : "";
  const companyId = readText(body, "company_id", 36);

  if (!fullName) return json({ error: "Escribe el nombre del usuario." }, 400);
  if (!email || !EMAIL_PATTERN.test(email)) return json({ error: "Escribe un correo electrónico válido." }, 400);
  if (password.length < 8) return json({ error: "La contraseña debe tener al menos 8 caracteres." }, 400);
  if (!companyId) return json({ error: "Selecciona una empresa." }, 400);

  const { data: company } = await supabase
    .from("sponsor_companies")
    .select("id")
    .eq("id", companyId)
    .eq("active", true)
    .maybeSingle();
  if (!company) return json({ error: "La empresa seleccionada no existe." }, 404);

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (createError) {
    if (createError.status === 422) return json({ error: "Ya existe una cuenta con ese correo." }, 409);
    throw createError;
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ full_name: fullName, role: "sponsor", company_id: companyId })
    .eq("id", created.user.id);
  if (profileError) {
    await supabase.auth.admin.deleteUser(created.user.id);
    throw profileError;
  }

  return json({
    sponsor: {
      id: created.user.id,
      full_name: fullName,
      email,
      company_id: companyId,
      company_name: null,
    },
  });
}

async function recordings(req: Request) {
  if (!await getRequestUser(req)) {
    return json({ error: "Inicia sesión para ver las grabaciones." }, 401);
  }

  const { data, error } = await supabase
    .from("recordings")
    .select("id, title, description, speaker, recorded_at, duration_seconds")
    .eq("published", true)
    .order("recorded_at", { ascending: false, nullsFirst: false });
  if (error) throw error;
  return json({ recordings: data ?? [] });
}

async function recordingUrl(body: Record<string, unknown>, req: Request) {
  if (!await getRequestUser(req)) {
    return json({ error: "Inicia sesión para reproducir esta grabación." }, 401);
  }

  const id = readText(body, "id", 36);
  if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return json({ error: "Grabación no válida." }, 400);
  }

  const { data: recording, error } = await supabase
    .from("recordings")
    .select("storage_path")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  if (!recording) return json({ error: "La grabación no está disponible." }, 404);

  const expiresIn = 6 * 60 * 60;
  const { data, error: signedUrlError } = await supabase
    .storage
    .from("recordings")
    .createSignedUrl(recording.storage_path, expiresIn);
  if (signedUrlError) throw signedUrlError;
  return json({ url: data.signedUrl, expires_in: expiresIn });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const action = new URL(req.url).pathname.split("/").filter(Boolean).pop();
    if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return json({ error: "Solicitud no válida." }, 400);

    switch (action) {
      case "register":
        return await register(body, req);
      case "badge":
        return await badge(body);
      case "checkin":
        return await checkin(body, req);
      case "lead":
        return await lead(body, req);
      case "me":
        return await me(req);
      case "report":
        return await report(req);
      case "recordings":
        return await recordings(req);
      case "recording-url":
        return await recordingUrl(body, req);
      case "sponsor-leads":
        return await sponsorLeads(req);
      case "sponsor-companies":
        return await sponsorCompanies();
      case "admin-sponsors":
        return await adminSponsors(req);
      case "create-sponsor-company":
        return await createSponsorCompany(body, req);
      case "create-sponsor":
        return await createSponsor(body, req);
      default:
        return json({ error: "Ruta no encontrada." }, 404);
    }
  } catch (err) {
    console.error("attendees function failed", err);
    return json({ error: "Ocurrió un error. Intenta de nuevo." }, 500);
  }
});