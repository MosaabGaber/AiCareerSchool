import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { CLAUDE_PLANS, type ClaudePlan } from '../../../src/data/claudeCourse';
import { getClaudePricing } from '../../../src/data/claudeCoursePricing';
import { EMAIL_REGEX, normalizeEgyptPhone } from '../../../src/lib/egyptPhone';

// Two-step checkout on /claude-course-checkout. One row per buyer in `leads`:
//   draft   → auto-saved while typing (no notification)
//   started → "متابعة للدفع" pressed (notification "بدأ الحجز")
//   pending → payment screenshot sent (notification "دفع وبعت التحويل")
// The Make.com notification is the DB trigger on leads; it only fires when the
// status moves to started/pending or a screenshot is added.

const DEFAULT_SUPABASE_URL = 'https://xgadpsudjrlgrvhofqkd.supabase.co';
// Public anon key (already in the browser bundle). Only used if the service key is missing.
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnYWRwc3VkanJsZ3J2aG9mcWtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MzM4MDIsImV4cCI6MjA5MDMwOTgwMn0.ZkjHb1XNa7Svt_sngzVT_uG7KFshoNAOpVV_D-xWJTA';

const db = () =>
  createClient(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || DEFAULT_SUPABASE_ANON_KEY,
    { auth: { persistSession: false } }
  );

const CLAUDE_PAGES = [CLAUDE_PLANS.group.id, CLAUDE_PLANS.private.id];
// Bookings from before the January cohort are never reused or changed. The group
// has its own id, but 1-on-1 keeps the same id across cohorts.
const COHORT_SINCE = '2026-12-27T00:00:00+02:00';
const STORAGE_PREFIX = 'https://xgadpsudjrlgrvhofqkd.supabase.co/storage/v1/object/public/payment-screenshots/';

function text(v: unknown, max = 255): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t ? t.slice(0, max) : null;
}

const fail = (status: number, error: string, field?: string) => NextResponse.json({ ok: false, error, field }, { status });

type Action = 'draft' | 'start' | 'pay';

/** Runs a Supabase call, retrying once if the network dropped (not on DB errors). */
async function retry<T extends { error: { message?: string } | null }>(fn: () => PromiseLike<T>): Promise<T> {
  const first = await fn();
  if (first.error && /fetch failed|ECONNRESET|network/i.test(first.error.message ?? '')) return fn();
  return first;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return fail(400, 'Invalid body');

    // Honeypot: pretend it worked, store nothing.
    if (text(body.website)) return NextResponse.json({ ok: true, id: null });

    const action = body.action as Action;
    if (!['draft', 'start', 'pay'].includes(action)) return fail(400, 'Invalid action');

    const phone = normalizeEgyptPhone(String(body.phone ?? ''));
    if (!phone) return fail(400, 'Invalid phone', 'phone');
    const name = text(body.name, 120);
    const email = text(body.email, 255)?.toLowerCase() ?? null;
    if (action !== 'draft') {
      if (!name) return fail(400, 'Name required', 'name');
      if (!email || !EMAIL_REGEX.test(email)) return fail(400, 'Invalid email', 'email');
    }

    const plan: ClaudePlan = body.plan === 'private' ? 'private' : 'group';
    const p = CLAUDE_PLANS[plan];
    // The amount always comes from the server, never from the browser.
    const { price } = getClaudePricing()[plan];
    // The page was still showing another price (left open past the launch
    // deadline): don't continue to payment, the page reloads the price first.
    if (action === 'start' && typeof body.price === 'number' && body.price !== price) {
      return fail(409, 'Price changed', 'price');
    }

    let paymentMethod: string | null = null;
    let screenshotUrl: string | null = null;
    if (action === 'pay') {
      paymentMethod = body.payment_method === 'vodafone' ? 'vodafone' : 'instapay';
      screenshotUrl = text(body.screenshot_url, 600);
      if (!screenshotUrl || !screenshotUrl.startsWith(STORAGE_PREFIX)) return fail(400, 'Invalid screenshot', 'screenshot');
    }

    const supabase = db();

    // Find this buyer's row: the id we gave the browser (if it still matches the
    // phone), else an unpaid Claude-checkout row with the same phone.
    let row: { id: number; status: string | null } | null = null;
    const requestedId = Number(body.id);
    if (Number.isSafeInteger(requestedId) && requestedId > 0) {
      const { data } = await supabase
        .from('leads')
        .select('id,status')
        .eq('id', requestedId)
        .eq('phone_number', phone)
        .in('page', CLAUDE_PAGES)
        .gte('created_at', COHORT_SINCE)
        .maybeSingle();
      row = data;
    }
    if (!row) {
      const { data } = await supabase
        .from('leads')
        .select('id,status')
        .eq('phone_number', phone)
        .in('page', CLAUDE_PAGES)
        .gte('created_at', COHORT_SINCE)
        .is('screenshot_url', null)
        .order('id', { ascending: false })
        .limit(1);
      row = data?.[0] ?? null;
    }

    // Already paid: keep the saved price and details as they are.
    if (action !== 'pay' && (row?.status === 'pending' || row?.status === 'confirmed')) {
      return NextResponse.json({ ok: true, id: row.id });
    }

    const fields: Record<string, unknown> = {
      phone_number: phone,
      page: p.id,
      plan,
      amount: price,
      updated_at: new Date().toISOString(),
    };
    if (name) fields.name = name;
    if (email) fields.email = email;
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const) {
      const v = text(body[k], 120);
      if (v) fields[k] = v;
    }
    const referrer = text(body.referrer, 500);
    if (referrer) fields.referrer = referrer;

    // Always insert as draft first: the notification trigger only runs on UPDATE.
    if (!row) {
      const { data, error } = await retry(() =>
        supabase.from('leads').insert([{ ...fields, status: 'draft' }]).select('id,status').single()
      );
      if (error || !data) {
        console.error('leads insert failed:', error);
        return fail(500, 'Could not save');
      }
      row = data;
    }

    const update: Record<string, unknown> = { ...fields };
    const status = row.status;
    if (action === 'draft') {
      // never downgrade a started row
      if (status !== 'started') update.status = 'draft';
    } else if (action === 'start') {
      if (status !== 'started') {
        update.status = 'started';
        update.notify_label = 'بدأ الحجز';
      }
    } else {
      update.status = 'pending';
      update.notify_label = 'دفع وبعت التحويل';
      update.payment_method = paymentMethod;
      update.screenshot_url = screenshotUrl;
    }

    const { error } = await retry(() => supabase.from('leads').update(update).eq('id', row.id));
    if (error) {
      console.error('leads update failed:', error);
      return fail(500, 'Could not save');
    }
    return NextResponse.json({ ok: true, id: row.id });
  } catch (err) {
    console.error('Error in POST /api/claude-checkout-lead:', err);
    return fail(500, 'Internal server error');
  }
}
