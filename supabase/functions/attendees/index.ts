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
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "staff" && profile?.role !== "admin") return null;
  return user;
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
  if (!await requireStaff(req)) {
    return json({ error: "No tienes permisos para captar contactos." }, 403);
  }
  const token = readText(body, "token", 64);
  const companyName = readText(body, "company_name", 120);
  if (!companyName) return json({ error: "Escribe el nombre de la empresa." }, 400);

  const attendee = token ? await findAttendeeByToken(token) : null;
  if (!attendee) return json({ error: "Código QR no válido." }, 404);

  const { error } = await supabase
    .from("company_leads")
    .insert({ attendee_id: attendee.id, company_name: companyName });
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
      default:
        return json({ error: "Ruta no encontrada." }, 404);
    }
  } catch (err) {
    console.error("attendees function failed", err);
    return json({ error: "Ocurrió un error. Intenta de nuevo." }, 500);
  }
});