'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Loader2 } from 'lucide-react';
import {
  COMPANY_SIZES,
  DEPARTMENTS,
  EMAIL_REGEX,
  corporateWhatsappHref,
  makeEventId,
  normalizeEgyptPhone,
  trackCorporateLead,
} from '../../data/corporate';

type Field = 'name' | 'company' | 'job_title' | 'phone' | 'email' | 'company_size' | 'departments';
type Errors = Partial<Record<Field | 'form', string>>;

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;

const input =
  'w-full rounded-xl border bg-white/[0.06] px-4 py-3 text-[15px] text-white placeholder:text-white/35 outline-none transition-colors focus:border-[#D97757] focus:bg-white/[0.09]';

export function BookingForm() {
  const [values, setValues] = useState({
    name: '',
    company: '',
    job_title: '',
    phone: '',
    email: '',
    company_size: '',
    notes: '',
    website: '', // honeypot
  });
  const [departments, setDepartments] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const attribution = useRef<Record<string, string>>({});

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const a: Record<string, string> = {};
    UTM_KEYS.forEach((k) => {
      const v = p.get(k);
      if (v) a[k] = v;
    });
    if (document.referrer) a.referrer = document.referrer;
    attribution.current = a;
  }, []);

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k as Field]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const toggleDept = (name: string) => {
    setDepartments((d) => (d.includes(name) ? d.filter((x) => x !== name) : [...d, name]));
    if (errors.departments) setErrors((er) => ({ ...er, departments: undefined }));
  };

  function validate(): Errors {
    const e: Errors = {};
    if (!values.name.trim()) e.name = 'اكتب اسمك';
    if (!values.company.trim()) e.company = 'اكتب اسم الشركة';
    if (!values.job_title.trim()) e.job_title = 'اكتب منصبك';
    if (!normalizeEgyptPhone(values.phone)) e.phone = 'اكتب رقم موبايل مصري صحيح، زي 01012345678';
    if (!EMAIL_REGEX.test(values.email.trim())) e.email = 'اكتب إيميل صحيح';
    if (!values.company_size) e.company_size = 'اختار عدد الموظفين';
    if (departments.length === 0) e.departments = 'اختار قسم واحد على الأقل';
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (status === 'sending') return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    setStatus('sending');
    const eventId = makeEventId();
    try {
      const res = await fetch('/api/corporate-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, departments, event_id: eventId, ...attribution.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (data.field) setErrors({ [data.field]: 'راجع الخانة دي' });
        else setErrors({ form: 'حصلت مشكلة وإحنا بنبعت طلبك. جرّب تاني أو كلمنا على واتساب.' });
        setStatus('idle');
        return;
      }
      trackCorporateLead(eventId, { company_size: values.company_size, departments });
      setStatus('done');
    } catch {
      setErrors({ form: 'مفيش اتصال بالنت. جرّب تاني أو كلمنا على واتساب.' });
      setStatus('idle');
    }
  }

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'done' ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl border border-white/10 bg-white/[0.04] px-6 py-14 text-center"
            role="status"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#22C55E]/15 text-[#22C55E]">
              <CheckCircle2 size={36} strokeWidth={1.75} aria-hidden />
            </div>
            <h3 className="text-2xl font-extrabold text-white md:text-3xl">وصلنا طلبك!</h3>
            <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-white/70 md:text-lg">
              هنتواصل معاك على واتساب خلال 24 ساعة نحدد ميعاد المكالمة.
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            exit={{ opacity: 0 }}
            onSubmit={onSubmit}
            noValidate
            className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm sm:p-8"
          >
            {/* honeypot: hidden from people and screen readers */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} name="website" />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="الاسم" field="name" value={values.name} onChange={set('name')} error={errors.name} autoComplete="name" />
              <Input label="اسم الشركة" field="company" value={values.company} onChange={set('company')} error={errors.company} autoComplete="organization" />
              <Input label="المنصب" field="job_title" value={values.job_title} onChange={set('job_title')} error={errors.job_title} autoComplete="organization-title" placeholder="مثلاً: CEO، مدير تسويق، HR" />
              <Input label="رقم الموبايل (واتساب)" field="phone" type="tel" inputMode="tel" dir="ltr" value={values.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" placeholder="01XXXXXXXXX" />
              <Input label="الإيميل" field="email" type="email" inputMode="email" dir="ltr" value={values.email} onChange={set('email')} error={errors.email} autoComplete="email" placeholder="name@company.com" />
              <div>
                <label htmlFor="cl-size" className="mb-1.5 block text-sm font-bold text-white/85">عدد الموظفين</label>
                <select
                  id="cl-size"
                  data-field="company_size"
                  value={values.company_size}
                  onChange={set('company_size')}
                  aria-invalid={!!errors.company_size}
                  className={`${input} appearance-none ${errors.company_size ? 'border-[#F87171]' : 'border-white/15'} ${values.company_size ? '' : 'text-white/40'}`}
                >
                  <option value="" disabled className="text-[#0B1B3F]">اختار</option>
                  {COMPANY_SIZES.map((s) => (
                    <option key={s} value={s} className="text-[#0B1B3F]">{s}</option>
                  ))}
                </select>
                {errors.company_size && <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.company_size}</p>}
              </div>
            </div>

            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-bold text-white/85">الأقسام اللي مهتم بيها</legend>
              <div className="flex flex-wrap gap-2" data-field="departments" tabIndex={-1}>
                {DEPARTMENTS.map((d) => {
                  const on = departments.includes(d.name);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleDept(d.name)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition-all duration-200 ${
                        on
                          ? 'border-[#D97757] bg-[#D97757] text-white'
                          : 'border-white/15 bg-white/[0.04] text-white/75 hover:border-white/35'
                      }`}
                    >
                      {on && <Check size={16} strokeWidth={1.75} />}
                      {d.name}
                    </button>
                  );
                })}
              </div>
              {errors.departments && <p className="mt-1.5 text-xs text-[#FCA5A5]">{errors.departments}</p>}
            </fieldset>

            <div className="mt-5">
              <label htmlFor="cl-notes" className="mb-1.5 block text-sm font-bold text-white/85">
                ملاحظات <span className="font-normal text-white/45">(اختياري)</span>
              </label>
              <textarea
                id="cl-notes"
                rows={3}
                value={values.notes}
                onChange={set('notes')}
                maxLength={2000}
                placeholder="أي حاجة حابب نعرفها قبل المكالمة"
                className={`${input} resize-none border-white/15`}
              />
            </div>

            {errors.form && (
              <p role="alert" className="mt-4 rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 px-4 py-3 text-sm text-[#FECACA]">
                {errors.form}
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'sending'}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#D97757] px-7 py-4 text-lg font-extrabold text-white shadow-[0_12px_30px_-10px_rgba(217,119,87,0.8)] transition-all duration-200 hover:bg-[#C2603F] active:scale-[0.99] disabled:opacity-70"
            >
              {status === 'sending' ? (
                <>
                  <Loader2 size={18} strokeWidth={1.75} className="animate-spin" /> بنبعت طلبك…
                </>
              ) : (
                'احجز المكالمة'
              )}
            </button>
            <p className="mt-3 text-center text-xs text-white/45">بياناتك مش هتتشارك مع أي حد.</p>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="mt-6 text-center">
        <a
          href={corporateWhatsappHref()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-6 py-3 text-sm font-bold text-[#B7F5CD] transition-colors hover:bg-[#25D366]/20"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          أو كلمنا على واتساب مباشرة
        </a>
      </div>
    </div>
  );
}

function Input({
  label,
  field,
  error,
  ...rest
}: {
  label: string;
  field: Field;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `cl-${field}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-white/85">{label}</label>
      <input
        id={id}
        data-field={field}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`${input} ${error ? 'border-[#F87171]' : 'border-white/15'} ${rest.dir === 'ltr' ? 'text-right' : ''}`}
        {...rest}
      />
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs text-[#FCA5A5]">{error}</p>}
    </div>
  );
}
