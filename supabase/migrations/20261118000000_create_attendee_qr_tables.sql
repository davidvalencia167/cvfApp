CREATE TABLE IF NOT EXISTS attendees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  qr_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  email_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS room_check_ins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attendee_id uuid NOT NULL REFERENCES attendees(id) ON DELETE CASCADE,
  room text NOT NULL CHECK (room IN ('Registro', 'Sala 1', 'Sala 2')),
  scanned_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (attendee_id, room)
);

CREATE TABLE IF NOT EXISTS company_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attendee_id uuid NOT NULL REFERENCES attendees(id) ON DELETE CASCADE,
  company_name text NOT NULL,
  scanned_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (attendee_id, company_name)
);

ALTER TABLE attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_leads ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON attendees, room_check_ins, company_leads FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON attendees, room_check_ins, company_leads TO service_role;
