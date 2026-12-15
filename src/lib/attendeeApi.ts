import { supabase } from '@/lib/supabase';

export type RoomName = 'Registro' | 'Sala 1' | 'Sala 2';

type ApiResult<T> = T | { error: string };

async function callAttendees<T>(action: string, body: Record<string, unknown>): Promise<T> {
  const baseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  if (!baseUrl) throw new Error('La conexión con la base de datos no está configurada.');

  let response: Response;
  try {
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;
    response = await fetch(`${baseUrl}/functions/v1/attendees/${action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Sin conexión. Revisa tu internet e intenta de nuevo.');
  }

  const payload = (await response.json().catch(() => null)) as ApiResult<T> | null;
  const isError = payload !== null && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string';
  if (!response.ok || !payload || isError) {
    const message = isError ? payload.error : 'No pudimos completar la solicitud.';
    throw new Error(message);
  }
  return payload as T;
}

export type RegisterResult = { qr_token: string; email_sent: boolean };

export function registerAttendee(fullName: string, email: string) {
  return callAttendees<RegisterResult>('register', { full_name: fullName, email });
}

export type BadgeResult = { full_name: string; qr_png: string };

export function getBadge(token: string) {
  return callAttendees<BadgeResult>('badge', { token });
}

export type CheckInResult = { status: 'checked_in' | 'already'; full_name: string; room: RoomName };

export function checkInAttendee(token: string, room: RoomName) {
  return callAttendees<CheckInResult>('checkin', { token, room });
}

export type LeadResult = { status: 'captured' | 'already'; full_name: string; company_name: string };

export function captureLead(token: string, companyName?: string) {
  return callAttendees<LeadResult>('lead', {
    token,
    ...(companyName ? { company_name: companyName } : {}),
  });
}

export type SponsorLead = {
  id: string;
  scanned_at: string;
  full_name: string;
  email: string;
};

export type SponsorLeadsResult = {
  company_name: string;
  leads: SponsorLead[];
};

export function getSponsorLeads() {
  return callAttendees<SponsorLeadsResult>('sponsor-leads', {});
}

export type SponsorCompany = { id: string; name: string; active: boolean };
export type SponsorUser = {
  id: string;
  full_name: string;
  email: string;
  company_id: string | null;
  company_name: string | null;
};

export async function getSponsorAdminData() {
  const result = await callAttendees<{ companies: SponsorCompany[]; sponsors: SponsorUser[] }>('admin-sponsors', {});
  return result;
}

export async function getSponsorCompanies() {
  const result = await callAttendees<{ companies: SponsorCompany[] }>('sponsor-companies', {});
  return result.companies;
}

export function createSponsorCompany(name: string) {
  return callAttendees<{ company: SponsorCompany }>('create-sponsor-company', { name });
}

export function createSponsorUser(
  fullName: string,
  email: string,
  password: string,
  companyId: string,
) {
  return callAttendees<{ sponsor: SponsorUser }>('create-sponsor', {
    full_name: fullName,
    email,
    password,
    company_id: companyId,
  });
}

export type MeResult = { qr_token: string };

export function getMyAttendee() {
  return callAttendees<MeResult>('me', {});
}

export type ReportResult = {
  attendees: number;
  check_ins: number;
  leads: number;
  rooms: Record<string, number>;
};

export function getAttendanceReport() {
  return callAttendees<ReportResult>('report', {});
}

export type Recording = {
  id: string;
  title: string;
  description: string | null;
  speaker: string | null;
  recorded_at: string | null;
  duration_seconds: number | null;
};

export async function getRecordings() {
  const result = await callAttendees<{ recordings: Recording[] }>('recordings', {});
  return result.recordings;
}

export type RecordingPlayback = { url: string; expires_in: number };

export function getRecordingPlayback(id: string) {
  return callAttendees<RecordingPlayback>('recording-url', { id });
}