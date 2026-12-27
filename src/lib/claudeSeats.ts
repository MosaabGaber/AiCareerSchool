// Server-only: how many seats are left in the Claude course live group.
//
// The `leads` table has no course column. The course id lives in
// `leads.page`, which is different for each cohort, so only the current group is
// counted. A booking counts once the buyer uploaded the payment screenshot
// (status pending, or confirmed if we set it by hand). Rows that only filled the
// form and never paid (draft / started) are not counted.
//
// The result is cached for 60 seconds (ISR), so the count is never more than a
// minute old and Supabase is hit at most once a minute per route.

import { CLAUDE_COURSE, CLAUDE_PLANS } from '../data/claudeCourse';

const SUPABASE_URL = 'https://xgadpsudjrlgrvhofqkd.supabase.co';
// Same public anon key the checkouts already ship to the browser.
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnYWRwc3VkanJsZ3J2aG9mcWtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MzM4MDIsImV4cCI6MjA5MDMwOTgwMn0.ZkjHb1XNa7Svt_sngzVT_uG7KFshoNAOpVV_D-xWJTA';

/** Seats left in the group, or null if the count could not be read. */
export async function getClaudeGroupSeatsLeft(): Promise<number | null> {
  try {
    const url =
      `${SUPABASE_URL}/rest/v1/leads?select=id` +
      `&page=eq.${CLAUDE_PLANS.group.id}` +
      `&status=in.(pending,confirmed)`;
    const res = await fetch(url, {
      method: 'HEAD',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: 'count=exact',
        Range: '0-0',
      },
      next: { revalidate: 60, tags: ['claude-group-seats'] },
    });
    if (!res.ok && res.status !== 206 && res.status !== 416) return null;
    // content-range: "0-0/7" or "*/0"
    const total = Number(res.headers.get('content-range')?.split('/')[1]);
    if (!Number.isFinite(total)) return null;
    return Math.max(0, CLAUDE_COURSE.totalGroupSeats - total);
  } catch (err) {
    console.error('Seat count failed:', err);
    return null;
  }
}
