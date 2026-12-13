// Single source of truth for the /business page (AI Transformation for Companies):
// copy, phone validation (shared by the form and the API route) and tracking.

export const CORPORATE = {
  nameAr: 'برنامج تحويل الشركات بالذكاء الاصطناعي',
  contentName: 'Corporate AI Program',
  pagePath: '/business',
  bookingId: 'booking',
  programId: 'program',
  whatsappNumber: '201065716446',
} as const;

export const corporateWhatsappHref = () =>
  `https://wa.me/${CORPORATE.whatsappNumber}?text=${encodeURIComponent(
    'أهلاً، عايز أعرف أكتر عن برنامج تحويل الشركات بالذكاء الاصطناعي'
  )}`;

export const DEPARTMENTS = [
  { id: 'marketing', name: 'التسويق' },
  { id: 'sales', name: 'المبيعات' },
  { id: 'support', name: 'خدمة العملاء' },
  { id: 'hr', name: 'الموارد البشرية' },
  { id: 'finance', name: 'المالية' },
  { id: 'operations', name: 'العمليات' },
] as const;

export const DEPARTMENT_NAMES: readonly string[] = DEPARTMENTS.map((d) => d.name);

export const COMPANY_SIZES = ['أقل من 10', '10-50', '50-200', 'أكتر من 200'] as const;

export const CORPORATE_FAQ = [
  { q: 'الموظفين عندنا مش تقنيين، ينفع؟', a: 'أيوه، التدريب عملي ومن الصفر، على شغلهم الحقيقي.' },
  {
    q: 'البرنامج بياخد قد إيه؟',
    a: 'حسب حجم الشركة، والمعتاد من شهر لـ 3 شهور، وأول سيستمات بتشتغل من أول شهر.',
  },
  { q: 'التدريب أونلاين ولا في الشركة؟', a: 'الاتنين متاحين حسب اللي يناسبكم.' },
  {
    q: 'بيانات الشركة هتبقى آمنة؟',
    a: 'أيوه. بنحط سياسة واضحة لاستخدام الـ AI، وبنستخدم الأدوات بإعدادات تحمي بيانات شركتك.',
  },
  {
    q: 'محتاجين نشترك في أدوات؟',
    a: 'بنرشحلكم الأنسب لكل قسم وميزانيتكم، وكتير منها ليه نسخ مجانية أو رخيصة.',
  },
  {
    q: 'إيه اللي بيحصل بعد البرنامج؟',
    a: 'السيستمات بتفضل شغالة، والفريق عارف يطورها، ومعاكم دعم ومتابعة، وتقدروا تكملوا معانا في التحديثات الدورية.',
  },
];

// ------------------------------------------------------------- phone ----

export { normalizeEgyptPhone, EMAIL_REGEX } from '../lib/egyptPhone';

// ---------------------------------------------------------- tracking ----

export const makeEventId = () => 'event_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11);

const w = () => (typeof window !== 'undefined' ? (window as any) : null);

const base = { content_name: CORPORATE.contentName, content_category: 'B2B' };

function safe(fn: (win: any) => void) {
  const win = w();
  if (!win) return;
  try {
    fn(win);
  } catch (err) {
    console.error('Tracking error:', err);
  }
}

export const trackCorporateViewContent = () =>
  safe((win) => {
    win.fbq?.('track', 'ViewContent', { ...base, content_ids: ['corporate-ai-program'], content_type: 'product' }, { eventID: makeEventId() });
    win.ttq?.track('ViewContent', { content_id: 'corporate-ai-program', content_type: 'product', content_name: CORPORATE.contentName });
    win.gtag?.('event', 'view_item', { items: [{ item_id: 'corporate-ai-program', item_name: CORPORATE.contentName }] });
  });

/** Any "احجز مكالمة" button. `location` says which one. */
export const trackCorporateScheduleIntent = (location: string) =>
  safe((win) => {
    win.fbq?.('trackCustom', 'ScheduleIntent', { ...base, location }, { eventID: makeEventId() });
    win.gtag?.('event', 'begin_booking', { content_name: CORPORATE.contentName, location });
  });

export const trackCorporateLead = (eventId: string, meta: { company_size: string; departments: string[] }) =>
  safe((win) => {
    win.fbq?.('track', 'Lead', { ...base, company_size: meta.company_size }, { eventID: eventId });
    win.fbq?.('track', 'Schedule', base, { eventID: `${eventId}_schedule` });
    win.ttq?.track('SubmitForm', { content_name: CORPORATE.contentName, content_id: 'corporate-ai-program' });
    win.gtag?.('event', 'generate_lead', {
      content_name: CORPORATE.contentName,
      company_size: meta.company_size,
      departments: meta.departments.join(','),
    });
  });

/** Smooth-scroll to the booking form (header offset handled by scroll-margin). */
export function scrollToId(id: string) {
  const el = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
