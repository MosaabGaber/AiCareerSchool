-- Leads from the /business booking form (AI Transformation for Companies).
-- Rows are written only by the server route app/api/corporate-leads/route.ts.
CREATE TABLE IF NOT EXISTS public.corporate_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'new',
  name text NOT NULL,
  company text NOT NULL,
  job_title text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  company_size text NOT NULL,
  departments text[] NOT NULL DEFAULT '{}',
  notes text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  referrer text,
  event_id text
);

CREATE INDEX IF NOT EXISTS corporate_leads_created_idx
  ON public.corporate_leads (created_at DESC);
CREATE INDEX IF NOT EXISTS corporate_leads_status_idx
  ON public.corporate_leads (status);

ALTER TABLE public.corporate_leads ENABLE ROW LEVEL SECURITY;

-- The route uses SUPABASE_SERVICE_ROLE_KEY (bypasses RLS). This insert-only
-- policy is a fallback so the form keeps working if that env var is missing.
-- No SELECT/UPDATE/DELETE for anon: leads can't be read from the browser.
CREATE POLICY "corporate_leads insert only"
  ON public.corporate_leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new');
