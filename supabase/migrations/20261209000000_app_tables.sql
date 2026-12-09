-- 50 Bigha: tables for the site. Paste into Supabase → SQL Editor → Run (safe to run more than once).
anon`, `authenticated`) lose all access. Only the server, which connects as the
 * database owner, can read or write these tables. Nothing is reachable from a browser.
 */
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS public.app_state (
  id integer PRIMARY KEY,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.rate_hits (
  key text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_hits_key_at ON public.rate_hits (key, at);
ALTER TABLE public.app_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_hits ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON TABLE public.app_state, public.rate_hits FROM %I', r);
    END IF;
  END LOOP;
END $$;
INSERT INTO public.app_state (id, data) VALUES (1, '{}'::jsonb) ON CONFLICT (id) DO NOTHING;
