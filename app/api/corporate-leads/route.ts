import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
  COMPANY_SIZES,
  DEPARTMENT_NAMES,
  EMAIL_REGEX,
  normalizeEgyptPhone,
} from '../../../src/data/corporate';

// Server-only. The service role key never reaches the browser.
const DEFAULT_SUPABASE_URL = 'https://xgadpsudjrlgrvhofqkd.supabase.co';
// Public anon key (already shipped to the browser elsewhere). Used only if
// SUPABASE_SERVICE_ROLE_KEY is missing; the table allows anon INSERT only.
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnYWRwc3VkanJsZ3J2aG9mcWtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MzM4MDIsImV4cCI6MjA5MDMwOTgwMn0.ZkjHb1XNa7Svt_sngzVT_uG7KFshoNAOpVV_D-xWJTA';

function getServerSupabase() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || DEFAULT_SUPABASE_ANON_KEY;
  return createClient(url, key, { auth: { persistSession: false } });
}

function text(value: unknown, maxLen = 255): string | null {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t ? t.slice(0, maxLen) : null;
}

const bad = (error: string, field?: string) =>
  NextResponse.json({ ok: false, error, field }, { status: 400 });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return bad('Invalid body');

    // Honeypot: bots fill the hidden field. Pretend it worked, store nothing.
    if (text(body.website)) return NextResponse.json({ ok: true }, { status: 201 });

    const name = text(body.name, 120);
    const company = text(body.company, 160);
    const jobTitle = text(body.job_title, 120);
    const phone = normalizeEgyptPhone(String(body.phone ?? ''));
    const email = text(body.email, 255)?.toLowerCase() ?? '';
    const companySize = text(body.company_size, 40);
    const departments = Array.isArray(body.departments)
      ? [...new Set(body.departments.filter((d: unknown): d is string => typeof d === 'string' && DEPARTMENT_NAMES.includes(d)))]
      : [];

    if (!name) return bad('Name required', 'name');
    if (!company) return bad('Company required', 'company');
    if (!jobTitle) return bad('Job title required', 'job_title');
    if (!phone) return bad('Invalid Egyptian mobile number', 'phone');
    if (!EMAIL_REGEX.test(email)) return bad('Invalid email', 'email');
    if (!companySize || !(COMPANY_SIZES as readonly string[]).includes(companySize)) return bad('Company size required', 'company_size');
    if (departments.length === 0) return bad('Pick at least one department', 'departments');

    const row = {
      name,
      company,
      job_title: jobTitle,
      phone,
      email,
      company_size: companySize,
      departments,
      notes: text(body.notes, 2000),
      utm_source: text(body.utm_source, 120),
      utm_medium: text(body.utm_medium, 120),
      utm_campaign: text(body.utm_campaign, 120),
      utm_content: text(body.utm_content, 120),
      utm_term: text(body.utm_term, 120),
      referrer: text(body.referrer, 500),
      event_id: text(body.event_id, 80),
      status: 'new',
    };

    const { error } = await getServerSupabase().from('corporate_leads').insert([row]);
    if (error) {
      console.error('Failed to insert into corporate_leads:', error);
      return NextResponse.json({ ok: false, error: 'Could not save' }, { status: 500 });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error('Error in POST /api/corporate-leads:', err);
    return NextResponse.json({ ok: false, error: 'Internal server error' }, { status: 500 });
  }
}
