// Single source of truth for the live "Claude from zero to pro" course.
// Used by the course page, its checkout, the navbar, the seats counter and tracking.

export type ClaudePlan = 'group' | 'private';

export const CLAUDE_COURSE = {
  nameEn: 'Claude from Zero to Pro — Live',
  pagePath: '/claude-course',
  checkoutPath: '/claude-course-checkout',
  startDateAr: '20 ديسمبر',
  startDateIso: '2026-12-20',
  totalGroupSeats: 20,
} as const;

export const CLAUDE_PLANS: Record<
  ClaudePlan,
  {
    id: string; // saved in Supabase (leads.page) and used as content_id
    name: string;
    nameEn: string;
    label: string;
    price: number;
    oldPrice?: number;
    priceStr: string;
    oldPriceStr?: string;
  }
> = {
  group: {
    id: 'claude-course-group',
    name: 'كورس Claude — لايف جروب (يبدأ 20 ديسمبر)',
    nameEn: 'Claude Course — Live Group (starts Dec 20)',
    label: 'لايف — جروب',
    price: 1200,
    oldPrice: 1500,
    priceStr: '1,200',
    oldPriceStr: '1,500',
  },
  private: {
    id: 'claude-course-private',
    name: 'كورس Claude — لايف 1 على 1',
    nameEn: 'Claude Course — Live 1-on-1',
    label: 'لايف — 1 على 1',
    price: 5000,
    priceStr: '5,000',
  },
};

export const claudeCheckoutHref = (plan: ClaudePlan) => `${CLAUDE_COURSE.checkoutPath}?plan=${plan}`;

export const CLAUDE_FAQ = [
  { q: 'محتاج أعرف برمجة؟', a: 'لأ خالص، هنبدأ من الصفر.' },
  {
    q: 'محتاج اشتراك Claude مدفوع؟',
    a: 'هتبدأ بالمجاني، وهنقولك إمتى تحتاج Claude Pro (حوالي 20 دولار في الشهر) عشان أجزاء Claude Code.',
  },
  { q: 'الكورس لايف ولا مسجل؟', a: 'الاتنين لايف أونلاين، والسيشنات بتتسجل لو فاتتك واحدة.' },
  {
    q: 'إيه الفرق بين الجروب والـ 1 على 1؟',
    a: 'الجروب بيبدأ 20 ديسمبر مع ناس تانية، والـ 1 على 1 سيشنات خاصة ليك في مواعيدك ومتفصلة على شغلك.',
  },
  { q: 'محتاج أنزل إيه؟', a: 'لابتوب ونت كويس، وأي حاجة تانية هنسطبها مع بعض في أول سيشن.' },
  { q: 'الدفع إزاي؟', a: 'إنستاباي أو فودافون كاش.' },
];

// ------------------------------------------------------------ tracking ----

const makeEventId = () => 'event_' + Date.now() + '_' + Math.random().toString(36).slice(2, 11);

const w = () => (typeof window !== 'undefined' ? (window as any) : null);

function track(fb: string, tt: string, ga: string, plan: ClaudePlan | null, fbName?: string) {
  const win = w();
  if (!win) return;
  try {
    // ViewContent has no plan yet: value is the group price (1,200 EGP).
    const p = CLAUDE_PLANS[plan ?? 'group'];
    const id = plan ? p.id : 'claude-course';
    const name = plan ? p.nameEn : CLAUDE_COURSE.nameEn;
    const extra = plan ? { plan } : {};
    win.fbq?.(
      'track',
      fb,
      { value: p.price, currency: 'EGP', content_name: fbName ?? name, content_ids: [id], content_type: 'product', ...extra },
      { eventID: makeEventId() }
    );
    win.ttq?.track(tt, {
      value: p.price,
      currency: 'EGP',
      content_id: id,
      content_type: 'product',
      content_name: name,
      ...extra,
    });
    win.gtag?.('event', ga, {
      value: p.price,
      currency: 'EGP',
      ...extra,
      items: [{ item_id: id, item_name: name, price: p.price }],
    });
  } catch (err) {
    console.error('Tracking error:', err);
  }
}

export const trackClaudeViewContent = () => track('ViewContent', 'ViewContent', 'view_item', null);

export const trackClaudeInitiateCheckout = (plan: ClaudePlan) =>
  track('InitiateCheckout', 'InitiateCheckout', 'begin_checkout', plan, 'Claude Course');

// Fired once when the hero video (VSL) scrolls into view.
export const trackClaudeVslView = () => {
  const win = w();
  if (!win) return;
  try {
    win.fbq?.('trackCustom', 'VSLView', { content_name: CLAUDE_COURSE.nameEn });
    win.gtag?.('event', 'vsl_view', { content_name: CLAUDE_COURSE.nameEn });
  } catch (err) {
    console.error('Tracking error:', err);
  }
};
