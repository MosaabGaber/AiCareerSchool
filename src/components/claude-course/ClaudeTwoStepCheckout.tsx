'use client';

// Two-step checkout for /claude-course-checkout only.
//   Step 1 "بياناتك": name / WhatsApp / email. Auto-saved as a "draft" row once the
//     phone is valid (debounced). "متابعة للدفع" → status "started" + Lead events.
//   Step 2 "الدفع": the same InstaPay / Vodafone Cash options and screenshot upload
//     as ManualPaymentCheckout. Upload → same row, status "pending".
// Rows are written by /api/claude-checkout-lead; the Make.com notification is a DB
// trigger that only fires on started / pending. State survives a refresh
// (sessionStorage). The other checkouts still use ManualPaymentCheckout.

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';
import { InfoModal } from '../InfoModal';
import { CLAUDE_COURSE as C, CLAUDE_PLANS, type ClaudePlan } from '../../data/claudeCourse';
import type { ClaudePlanPrice } from '../../data/claudeCoursePricing';
import { EMAIL_REGEX, normalizeEgyptPhone } from '../../lib/egyptPhone';

const supabase = createClient(
  'https://xgadpsudjrlgrvhofqkd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhnYWRwc3VkanJsZ3J2aG9mcWtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MzM4MDIsImV4cCI6MjA5MDMwOTgwMn0.ZkjHb1XNa7Svt_sngzVT_uG7KFshoNAOpVV_D-xWJTA',
  { auth: { persistSession: false } }
);

const PIXEL_ID = '916550307848753';
const INSTAPAY_URL = 'https://ipn.eg/S/mosaabgaber2/instapay/6i3fZF';
const INSTAPAY_HANDLE = '@mosaabgaber2';
const VODAFONE_CASH_NUMBER = '01008176408';
const WHATSAPP_NUMBER = '201065716446';
const STORE_KEY = 'claudeCheckout:v1';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
const ORANGE = '#D97757';

type Method = 'instapay' | 'vodafone';
type Step = 1 | 2;
type Errors = Partial<Record<'name' | 'phone' | 'email' | 'form', string>>;

interface Saved {
  step: Step;
  name: string;
  phone: string;
  email: string;
  rowId: number | null;
  leadTracked: boolean;
  paymentMethod: Method;
  attribution: Record<string, string>;
}

const makeEventId = () => 'event_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11);

function readStore(): Partial<Saved> | null {
  try {
    const raw = window.sessionStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Partial<Saved>) : null;
  } catch {
    return null;
  }
}
function writeStore(s: Saved) {
  try {
    window.sessionStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    /* private mode / blocked storage: the checkout still works without it */
  }
}

export function ClaudeTwoStepCheckout({
  plan,
  pricing,
  switcher,
}: {
  plan: ClaudePlan;
  /** current price of this plan, from the server */
  pricing: ClaudePlanPrice;
  /** plan picker, shown on step 1 */
  switcher: React.ReactNode;
}) {
  const router = useRouter();
  const p = CLAUDE_PLANS[plan];
  const { price, priceStr, oldPriceStr } = pricing;
  const whatsappText = `انا اشتركت في كورس Claude (${plan === 'group' ? 'لايف جروب' : 'لايف 1 على 1'}) و رفعت صورة التحويل`;

  const [step, setStep] = useState<Step>(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState<Errors>({});
  const [continuing, setContinuing] = useState(false);
  const [rowId, setRowId] = useState<number | null>(null);
  const [leadTracked, setLeadTracked] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<Method>('instapay');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [isRefundOpen, setIsRefundOpen] = useState(false);
  const [restored, setRestored] = useState(false);

  const attribution = useRef<Record<string, string>>({});
  const rowIdRef = useRef<number | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const lastDraft = useRef('');
  const topRef = useRef<HTMLDivElement>(null);

  // ---------------------------------------------------------- restore ----
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const s = readStore();
    const a: Record<string, string> = { ...(s?.attribution ?? {}) };
    try {
      const q = new URLSearchParams(window.location.search);
      UTM_KEYS.forEach((k) => {
        const v = q.get(k);
        if (v) a[k] = v;
      });
      if (!a.referrer && document.referrer) a.referrer = document.referrer;
    } catch {
      /* ignore */
    }
    attribution.current = a;
    if (s) {
      setName(s.name ?? '');
      setPhone(s.phone ?? '');
      setEmail(s.email ?? '');
      setLeadTracked(!!s.leadTracked);
      if (s.paymentMethod === 'vodafone') setPaymentMethod('vodafone');
      if (typeof s.rowId === 'number') {
        setRowId(s.rowId);
        rowIdRef.current = s.rowId;
      }
      if (s.step === 2 && s.name && normalizeEgyptPhone(s.phone ?? '') && s.email) setStep(2);
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    writeStore({ step, name, phone, email, rowId, leadTracked, paymentMethod, attribution: attribution.current });
  }, [restored, step, name, phone, email, rowId, leadTracked, paymentMethod]);

  // ------------------------------------------------------------- save ----
  /** Calls the API; requests run one after another so the first insert's id is reused. */
  const save = useCallback(
    (action: 'draft' | 'start' | 'pay', extra: Record<string, unknown> = {}) => {
      const run = async () => {
        const res = await fetch('/api/claude-checkout-lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action,
            id: rowIdRef.current,
            name,
            phone,
            email,
            plan,
            price, // what the page shows; the server saves its own price
            website,
            ...attribution.current,
            ...extra,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw Object.assign(new Error(data.error || 'save failed'), { field: data.field });
        if (typeof data.id === 'number') {
          rowIdRef.current = data.id;
          setRowId(data.id);
        }
        return data;
      };
      const next = queue.current.catch(() => undefined).then(run);
      queue.current = next;
      return next;
    },
    [name, phone, email, plan, price, website]
  );

  // Draft auto-save: only with a complete, valid phone, 1.5s after typing stops.
  useEffect(() => {
    if (!restored || step !== 1 || website) return;
    if (!normalizeEgyptPhone(phone)) return;
    const snapshot = JSON.stringify([name.trim(), phone, email.trim(), plan]);
    if (snapshot === lastDraft.current) return;
    const t = window.setTimeout(() => {
      lastDraft.current = snapshot;
      save('draft').catch((err) => {
        lastDraft.current = '';
        console.error('Draft save failed:', err);
      });
    }, 1500);
    return () => window.clearTimeout(t);
  }, [restored, step, name, phone, email, plan, website, save]);

  // --------------------------------------------------------- tracking ----
  const identify = () => {
    try {
      (window as any).fbq?.('init', PIXEL_ID, { em: email.trim().toLowerCase(), ph: normalizeEgyptPhone(phone)?.slice(1) });
    } catch {
      /* ignore */
    }
  };

  const trackLead = () => {
    try {
      identify();
      (window as any).fbq?.(
        'track',
        'Lead',
        { value: price, currency: 'EGP', content_name: p.nameEn, content_ids: [p.id], content_type: 'product', plan },
        { eventID: makeEventId() }
      );
      (window as any).ttq?.track('SubmitForm', {
        value: price,
        currency: 'EGP',
        content_id: p.id,
        content_type: 'product',
        content_name: p.nameEn,
        plan,
      });
      (window as any).gtag?.('event', 'generate_lead', { value: price, currency: 'EGP', course_id: p.id, plan });
    } catch (err) {
      console.error('Tracking error:', err);
    }
  };

  const scrollTop = () => {
    try {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const y = (topRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 140;
      window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    } catch {
      window.scrollTo(0, 0);
    }
  };

  // ------------------------------------------------------ step 1 → 2 ----
  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = 'اكتب اسمك';
    if (!normalizeEgyptPhone(phone)) e.phone = 'اكتب رقم واتساب مصري صحيح، زي 01012345678';
    if (!EMAIL_REGEX.test(email.trim())) e.email = 'اكتب إيميل صحيح';
    return e;
  };

  const onContinue = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (continuing) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`cc-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    setContinuing(true);
    try {
      await save('start');
    } catch (err: any) {
      // A failed save must not block the payment; step 2 saves again on upload.
      console.error('Start save failed:', err);
      if (err?.field === 'price') {
        router.refresh();
        setErrors({ form: 'السعر اتغير. راجع السعر الجديد وبعدين كمّل.' });
        setContinuing(false);
        return;
      }
      if (err?.field === 'phone' || err?.field === 'email' || err?.field === 'name') {
        setErrors({ [err.field]: 'راجع الخانة دي' });
        setContinuing(false);
        return;
      }
    }
    if (!leadTracked) {
      trackLead();
      setLeadTracked(true);
    }
    setContinuing(false);
    setStep(2);
    scrollTop();
  };

  const goBack = () => {
    setStep(1);
    scrollTop();
  };

  // ---------------------------------------------------------- payment ----
  const uploadScreenshot = async (file: File) => {
    setIsUploading(true);
    setUploadError('');
    try {
      const fileExt = (file.name.split('.').pop() || 'jpg').replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'jpg';
      const safeName = name.trim().replace(/\s+/g, '_').replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 40) || 'buyer';
      const fileName = `${Date.now()}_${safeName}.${fileExt}`;
      const { error } = await supabase.storage.from('payment-screenshots').upload(fileName, file);
      if (error) throw error;
      const { data: urlData } = supabase.storage.from('payment-screenshots').getPublicUrl(fileName);
      await save('pay', { payment_method: paymentMethod, screenshot_url: urlData.publicUrl });
      setUploadSuccess(true);
      try {
        window.sessionStorage.removeItem(STORE_KEY);
      } catch {
        /* ignore */
      }
    } catch (err) {
      setUploadError('حدث خطأ أثناء الرفع. حاول تاني.');
      console.error('Upload error:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const onInstapayLinkClick = () => {
    (window as any).fbq?.('track', 'AddToCart', { value: price, currency: 'EGP', content_name: p.nameEn, plan }, { eventID: makeEventId() });
    (window as any).ttq?.track('AddToCart', { value: price, currency: 'EGP', content_id: p.id, content_type: 'product', plan });
  };

  // ----------------------------------------- payment UI (unchanged copy) ----
  const instructions = (method: Method) => (
    <>
      {method === 'instapay' ? (
        <>
          <p className="text-black font-semibold text-sm mb-1 text-right" dir="rtl">
            ادفع {priceStr} جنيه عن طريق InstaPay على{' '}
            <a href={INSTAPAY_URL} target="_blank" rel="noopener noreferrer" className="text-[#1a9a46] underline" dir="ltr" style={{ display: 'inline-block' }}>{INSTAPAY_HANDLE}</a>
          </p>
          <p className="text-gray-600 text-sm mb-4 text-left">
            Pay EGP {priceStr} via InstaPay to{' '}
            <a href={INSTAPAY_URL} target="_blank" rel="noopener noreferrer" className="text-[#1a9a46] font-semibold underline">{INSTAPAY_HANDLE}</a>
          </p>
          <a
            href={INSTAPAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onInstapayLinkClick}
            className="w-full block text-center bg-gray-100 hover:bg-gray-200 text-black px-4 py-3 rounded-lg transition-colors text-sm font-medium border border-gray-200"
          >
            Open Instapay Link
          </a>
        </>
      ) : (
        <>
          <p className="text-black font-semibold text-sm mb-1 text-right" dir="rtl">
            ادفع {priceStr} جنيه على رقم فودافون كاش <span className="text-[#1a9a46]">{VODAFONE_CASH_NUMBER}</span>
          </p>
          <p className="text-gray-600 text-sm mb-4 text-left">
            Pay EGP {priceStr} to Vodafone Cash number <span className="text-[#1a9a46] font-semibold">{VODAFONE_CASH_NUMBER}</span>
          </p>
        </>
      )}

      <div className="mt-4 border-t border-gray-200 pt-4">
        {!uploadSuccess ? (
          <>
            <p className="text-black font-semibold text-sm mb-1 text-right" dir="rtl">احفظ صورة التحويل</p>
            <p className="text-gray-600 text-sm mb-5 text-left">Save the transaction screenshot</p>

            <p className="text-black font-semibold text-sm mb-2 text-right" dir="rtl">
              ارفع صورة التحويل هنا بعد الدفع و هنتواصل معاك و هندخلك الكورس
            </p>
            <p className="text-gray-600 text-xs mb-3 text-left">
              Upload your payment screenshot here after paying and we will contact you to enter the course
            </p>
            <label className="w-full flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-[#1a9a46] hover:bg-[#f0fdf4] transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span className="text-sm text-gray-500">{screenshotFile ? screenshotFile.name : 'اختار الصورة / Choose image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setScreenshotFile(file);
                }}
              />
            </label>
            {screenshotFile && (
              <button
                type="button"
                onClick={() => uploadScreenshot(screenshotFile)}
                disabled={isUploading}
                className="w-full mt-3 bg-[#1a9a46] hover:bg-[#15803d] disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all text-sm"
              >
                {isUploading ? 'جاري الرفع...' : 'ارفع صورة التحويل'}
              </button>
            )}
            {uploadError && <p className="text-red-500 text-xs mt-2 text-center">{uploadError}</p>}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 py-4">
            <div className="w-12 h-12 bg-[#f0fdf4] rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#1a9a46]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-[#1a9a46] font-bold text-sm text-center" dir="rtl">تم رفع الصورة بنجاح! هنتواصل معاك قريباً.</p>
            <p className="text-gray-500 text-xs text-center">Screenshot uploaded successfully! We will contact you soon.</p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] text-white rounded-xl w-full py-3 font-bold text-sm flex items-center justify-center gap-2 mt-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
              </svg>
              انا اشتركت، تواصل معانا على الواتساب 💬
            </a>
          </div>
        )}
      </div>
    </>
  );

  const methodButton = (method: Method, logo: string, alt: string, label: string) => (
    <button
      type="button"
      onClick={() => setPaymentMethod(method)}
      className={`flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer min-h-[120px] ${paymentMethod === method
        ? 'border-[#1a9a46] bg-[#f0fdf4]'
        : 'border-gray-200 bg-white hover:border-gray-300'
        }`}
    >
      <img src={logo} alt={alt} className="h-8 w-auto" />
      <span className="font-semibold text-black leading-tight text-sm text-center">{label}</span>
    </button>
  );

  const inputClass = (bad?: string) =>
    `w-full px-4 py-3 rounded-lg border bg-white text-black placeholder-gray-400 focus:outline-none focus:border-[#25D366] focus:ring-1 focus:ring-[#25D366] transition-colors text-base ${
      bad ? 'border-red-400' : 'border-gray-300'
    }`;

  const firstName = name.trim().split(/\s+/)[0] || '';

  // ------------------------------------------------------------ render ----
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 relative z-10 py-20">
        <div className="absolute top-24 md:top-20 left-8 z-[100]">
          <button
            onClick={() => router.push(C.pagePath)}
            className="flex items-center gap-2 text-gray-600 hover:text-black transition-colors bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full border border-gray-200 cursor-pointer"
          >
            <ArrowLeft size={20} />
            <span className="font-medium text-sm">Back to Course</span>
          </button>
        </div>

        <div className="relative w-full max-w-4xl">
          {/* Order Summary Bar */}
          <div className="w-full bg-[#f7f7f7] border border-gray-200 rounded-xl px-4 md:px-6 py-4 flex justify-between items-center mb-6 mt-20">
            <span className="flex items-center gap-2 text-black">
              <span className="font-medium">Order summary</span>
              <ChevronDown size={18} className="text-gray-500" />
            </span>
            <div className="flex items-center gap-3">
              {oldPriceStr && <span className="text-gray-500 line-through text-sm">EGP {oldPriceStr}</span>}
              <span className="text-black font-bold text-lg">EGP {priceStr}</span>
            </div>
          </div>

          {/* Progress */}
          <div ref={topRef} dir="rtl" className="mb-8 scroll-mt-28">
            <ol className="flex items-center justify-center gap-3 text-sm md:text-base font-bold" aria-label="خطوات الحجز">
              <StepPill n={1} label="بياناتك" active={step === 1} done={step === 2} />
              <li aria-hidden className="text-gray-400">←</li>
              <StepPill n={2} label="الدفع" active={step === 2} done={false} />
            </ol>
            <div className="mx-auto mt-3 h-1.5 max-w-xs overflow-hidden rounded-full bg-gray-100">
              <motion.div
                className="h-full rounded-full"
                style={{ background: ORANGE, transformOrigin: 'right' }}
                initial={false}
                animate={{ scaleX: step === 1 ? 0.5 : 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                {switcher}

                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-outfit font-bold text-black mb-4" dir="rtl">
                    احجز مكانك في الكورس
                  </h1>
                  <p className="text-xl md:text-2xl font-bold text-[#1a9a46] mb-4" dir="rtl">
                    {p.name}
                  </p>
                </div>

                <form
                  onSubmit={onContinue}
                  noValidate
                  dir="rtl"
                  className="relative bg-gray-50 rounded-xl p-6 md:p-8 mb-6 border border-gray-100 max-w-xl mx-auto"
                >
                  {/* honeypot */}
                  <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label>
                      Website
                      <input tabIndex={-1} autoComplete="off" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
                    </label>
                  </div>

                  <p className="text-lg md:text-xl text-gray-800 text-center mb-6 font-bold">بياناتك</p>

                  <div className="space-y-4">
                    <Field id="cc-name" label="الاسم" error={errors.name}>
                      <input
                        id="cc-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                        }}
                        placeholder="اسمك بالكامل"
                        className={inputClass(errors.name)}
                        aria-invalid={!!errors.name}
                      />
                    </Field>
                    <Field id="cc-phone" label="رقم الواتساب" error={errors.phone}>
                      <input
                        id="cc-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }));
                        }}
                        placeholder="01XXXXXXXXX"
                        className={`${inputClass(errors.phone)} text-right`}
                        aria-invalid={!!errors.phone}
                      />
                    </Field>
                    <Field id="cc-email" label="الإيميل" error={errors.email}>
                      <input
                        id="cc-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        dir="ltr"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
                        }}
                        placeholder="name@example.com"
                        className={`${inputClass(errors.email)} text-right`}
                        aria-invalid={!!errors.email}
                      />
                    </Field>
                  </div>

                  <p className="mt-3 text-xs text-gray-500">بنستخدم رقمك عشان نتواصل معاك بخصوص حجزك بس.</p>

                  {errors.form && <p role="alert" className="mt-3 text-sm text-red-500">{errors.form}</p>}

                  <button
                    type="submit"
                    disabled={continuing}
                    className="mt-6 w-full bg-[#1a9a46] hover:bg-[#15803d] disabled:opacity-60 text-white font-bold py-4 rounded-xl transition-all text-base"
                  >
                    {continuing ? 'لحظة...' : 'متابعة للدفع ←'}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <div className="text-center mb-6" dir="rtl">
                  <h1 className="text-2xl md:text-3xl font-outfit font-bold text-black">
                    أهلاً {firstName} 👋 باقي خطوة واحدة
                  </h1>
                  <div className="mx-auto mt-4 flex max-w-md items-center justify-between gap-3 rounded-xl border border-gray-200 bg-[#f7f7f7] px-4 py-3 text-right">
                    <span className="text-sm font-semibold text-gray-800">{p.name}</span>
                    <span className="shrink-0 text-base font-bold text-[#1a9a46]">{priceStr} جنيه</span>
                  </div>
                  {!uploadSuccess && (
                    <button
                      type="button"
                      onClick={goBack}
                      className="mt-3 inline-flex items-center gap-1 text-sm text-gray-500 underline underline-offset-4 hover:text-black"
                    >
                      <ArrowRight size={14} /> رجوع
                    </button>
                  )}
                </div>

                <div className="bg-gray-50 rounded-xl p-6 md:p-8 mb-6 border border-gray-100">
                  <div className="flex flex-col-reverse md:flex-row-reverse gap-8 items-start">
                    {/* Payment Summary Box */}
                    <div className="w-full md:w-[320px] shrink-0 bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                      <h3 className="text-black font-bold text-xl mb-6">Order Summary</h3>
                      <div className="text-gray-800 mb-6 font-medium text-base" dir="rtl">{p.name}</div>
                      <div className="border-t border-gray-200 pt-4 flex justify-between items-center mt-auto">
                        <span className="text-black font-bold text-lg">Total:</span>
                        <span className="flex items-center gap-2">
                          {oldPriceStr && <span className="text-gray-400 line-through text-sm">EGP {oldPriceStr}</span>}
                          <span className="text-[#1a9a46] font-bold text-xl">EGP {priceStr}</span>
                        </span>
                      </div>
                    </div>

                    {/* Payment Methods Section */}
                    <div className="flex-1 w-full">
                      <div className="text-center md:text-left mb-6">
                        <p className="text-lg md:text-xl text-gray-800">
                          Pay <span className="text-[#1a9a46] font-bold">EGP {priceStr}</span>
                          {oldPriceStr && <> instead of <span className="line-through text-gray-500">LE {oldPriceStr}</span></>}
                        </p>
                        <h3 className="text-black text-xl font-bold mt-8 mb-4">Payment Methods:</h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 items-start">
                        <div className="flex flex-col gap-4">
                          {methodButton('instapay', '/payment/insta.png', 'InstaPay', 'Pay with Instapay')}
                          {paymentMethod === 'instapay' && (
                            <div className="sm:hidden bg-white rounded-xl border-2 border-gray-200 p-6 mt-4 shadow-sm">
                              {instructions('instapay')}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-4">
                          {methodButton('vodafone', '/payment/voda.png', 'Vodafone Cash', 'Pay with Vodafone Cash')}
                          {paymentMethod === 'vodafone' && (
                            <div className="sm:hidden bg-white rounded-xl border-2 border-gray-200 p-6 mt-4 shadow-sm">
                              {instructions('vodafone')}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Desktop: full-width instruction panel below the grid */}
                      <div className="hidden sm:block bg-white rounded-xl border-2 border-gray-200 p-6 shadow-sm mb-8">
                        {instructions(paymentMethod)}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="w-full max-w-4xl mt-12 mb-4 border-t border-gray-200 pt-6">
          <div className="flex flex-row items-center justify-center gap-6 text-sm text-gray-500">
            <Link href="/contact" className="hover:text-black transition-colors cursor-pointer">Contact</Link>
            <button onClick={() => setIsRefundOpen(true)} className="hover:text-black transition-colors cursor-pointer">
              Refund Policy
            </button>
          </div>
        </footer>

        <InfoModal
          isOpen={isRefundOpen}
          onClose={() => setIsRefundOpen(false)}
          title="AI Career School - Refund Policy"
          content="Refunds are handled on a case-by-case basis. If you're not satisfied with your purchase, please contact us within 2 days of purchase at: theaicareerschool@gmail.com — Include your full name, purchase date, and reason for the refund request. Refunds are processed within 5-7 business days if approved. Once refunded, course access will be revoked immediately. For any questions, contact us at theaicareerschool@gmail.com"
        />
      </div>
    </MotionConfig>
  );
}

function StepPill({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  return (
    <li
      aria-current={active ? 'step' : undefined}
      className={`flex items-center gap-2 transition-colors ${active ? 'text-[#C2603F]' : done ? 'text-gray-700' : 'text-gray-400'}`}
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full text-sm transition-colors ${
          active ? 'bg-[#D97757] text-white' : done ? 'bg-gray-200 text-gray-700' : 'bg-gray-100 text-gray-400'
        }`}
      >
        {n}
      </span>
      {label}
    </li>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-gray-800 mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}
