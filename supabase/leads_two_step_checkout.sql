-- Two-step checkout on /claude-course-checkout.
-- New nullable columns: rows from the other checkouts leave them NULL.
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS status text,           -- draft | started | pending (NULL = older checkouts)
  ADD COLUMN IF NOT EXISTS plan text,             -- group | private
  ADD COLUMN IF NOT EXISTS amount numeric,
  ADD COLUMN IF NOT EXISTS payment_method text,   -- instapay | vodafone
  ADD COLUMN IF NOT EXISTS notify_label text,     -- 'بدأ الحجز' | 'دفع وبعت التحويل'
  ADD COLUMN IF NOT EXISTS utm_source text,
  ADD COLUMN IF NOT EXISTS utm_medium text,
  ADD COLUMN IF NOT EXISTS utm_campaign text,
  ADD COLUMN IF NOT EXISTS utm_content text,
  ADD COLUMN IF NOT EXISTS utm_term text,
  ADD COLUMN IF NOT EXISTS referrer text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz;

CREATE INDEX IF NOT EXISTS leads_phone_page_idx ON public.leads (phone_number, page);

-- The Make.com notification used to fire on every UPDATE. Now:
--  * rows without a status (the other checkouts): unchanged, fires on every update
--  * two-step rows: fires only when the status moves to started / pending,
--    or when a screenshot is added. Draft saves never notify.
DROP TRIGGER IF EXISTS "make-screenshot-notification" ON public.leads;
CREATE TRIGGER "make-screenshot-notification"
  AFTER UPDATE ON public.leads
  FOR EACH ROW
  WHEN (
    NEW.status IS NULL
    OR (NEW.status IN ('started', 'pending') AND NEW.status IS DISTINCT FROM OLD.status)
    OR NEW.screenshot_url IS DISTINCT FROM OLD.screenshot_url
  )
  EXECUTE FUNCTION supabase_functions.http_request(
    'https://hook.eu2.make.com/avm7x9xbewgketohop6xlb2o0ph2nltj',
    'POST',
    '{"Content-type":"application/json"}',
    '{}',
    '5000'
  );
