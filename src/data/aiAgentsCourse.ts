// Single source of truth for the "AI Agents & Automations" live course.
// Used by the course page, its checkout, the navbar and tracking.

export const AI_AGENTS_COURSE = {
  id: 'ai-agents-live', // identifier saved in Supabase (leads.page)
  name: 'كورس الـ AI Agents والـ Automations — لايف',
  nameEn: 'AI Agents & Automations — Live',
  price: 5000,
  oldPrice: 7500,
  priceStr: '5,000',
  oldPriceStr: '7,500',
  pagePath: '/ai-agents',
  checkoutPath: '/ai-agents-checkout',
  // TODO: set the real first-session date before launch
  startDate: '[START DATE]',
} as const;

export const AI_AGENTS_FAQ = [
  { q: 'محتاج أعرف برمجة؟', a: 'لأ، هنبدأ من الصفر.' },
  {
    q: 'الكورس لايف ولا مسجل؟',
    a: 'لايف أونلاين، سيشن كل أسبوع لمدة شهر، والسيشنات بتتسجل.',
  },
  {
    q: 'محتاج أدفع اشتراكات أدوات؟',
    a: 'هنستخدم أدوات ليها نسخ مجانية قدر الإمكان، وهنقولك لو في حاجة مدفوعة.',
  },
  {
    q: 'أقدر أبيع السيستمات دي لعملاء؟',
    a: 'أيوه، والأسبوع الأخير فيه إزاي تبيعها.',
  },
  { q: 'الدفع إزاي؟', a: 'إنستاباي أو فودافون كاش.' },
];

const makeEventId = () =>
  'event_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11);

const w = () => (typeof window !== 'undefined' ? (window as any) : null);

export function trackAiAgentsViewContent() {
  const win = w();
  if (!win) return;
  try {
    const { id, nameEn, price } = AI_AGENTS_COURSE;
    win.fbq?.(
      'track',
      'ViewContent',
      { value: price, currency: 'EGP', content_name: nameEn, content_ids: [id], content_type: 'product' },
      { eventID: makeEventId() }
    );
    win.ttq?.track('ViewContent', {
      value: price,
      currency: 'EGP',
      content_id: id,
      content_type: 'product',
      content_name: nameEn,
    });
    win.gtag?.('event', 'view_item', {
      value: price,
      currency: 'EGP',
      items: [{ item_id: id, item_name: nameEn, price }],
    });
  } catch (err) {
    console.error('Tracking error:', err);
  }
}

export function trackAiAgentsInitiateCheckout() {
  const win = w();
  if (!win) return;
  try {
    const { id, nameEn, price } = AI_AGENTS_COURSE;
    win.fbq?.(
      'track',
      'InitiateCheckout',
      { value: price, currency: 'EGP', content_name: nameEn, content_ids: [id], content_type: 'product' },
      { eventID: makeEventId() }
    );
    win.ttq?.track('InitiateCheckout', {
      value: price,
      currency: 'EGP',
      content_id: id,
      content_type: 'product',
      content_name: nameEn,
    });
    win.gtag?.('event', 'begin_checkout', {
      value: price,
      currency: 'EGP',
      items: [{ item_id: id, item_name: nameEn, price }],
    });
  } catch (err) {
    console.error('Tracking error:', err);
  }
}
