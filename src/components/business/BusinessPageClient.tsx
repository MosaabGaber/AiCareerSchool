'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  BarChart3,
  Blocks,
  Building,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  Clock,
  GraduationCap,
  Hammer,
  Headset,
  Layers,
  Megaphone,
  Puzzle,
  RefreshCw,
  Rocket,
  Search,
  Settings2,
  ShieldCheck,
  Sprout,
  TrendingUp,
  UserSearch,
  UsersRound,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { Footer } from '../Footer';
import { CompanyMap } from './CompanyMap';
import { BookingForm } from './BookingForm';
import {
  CORPORATE,
  CORPORATE_FAQ,
  scrollToId,
  trackCorporateScheduleIntent,
  trackCorporateViewContent,
} from '../../data/corporate';

// ---------------------------------------------------------------- data ----

const TRUST = ['تدريب عملي على شغلكم الحقيقي', 'سيستمات شغالة من أول شهر', 'متابعة ودعم بعد التسليم'];

const PROBLEMS = [
  { icon: Clock, title: 'ساعات بتضيع كل يوم', body: 'تقارير، إيميلات، متابعات، وشغل متكرر بياكل وقت فريقك.' },
  { icon: UsersRound, title: 'فريق مش مواكب', body: 'الموظفين بيستخدموا الـ AI كشات وبس، أو مش بيستخدموه خالص.' },
  { icon: Puzzle, title: 'حلول متفرقة', body: 'كورسات عامة مش على شغلكم، وأدوات محدش بيربطها ببعض.' },
];

const PILLARS = [
  {
    n: '1',
    icon: GraduationCap,
    title: 'بنعلّم',
    body: 'تدريب عملي لكل موظف، على الـ Workflow بتاعه هو، بأدوات زي Claude و ChatGPT وأدوات الـ Automation.',
  },
  { n: '2', icon: Blocks, title: 'بنبني', body: 'لكل قسم سيستمات و AI Agents و Automations شغالة على داتا وأدوات شركتك.' },
  {
    n: '3',
    icon: RefreshCw,
    title: 'بنطوّر',
    body: 'بنراجع طريقة شغلكم الحالية ونحدّثها، عشان الـ AI يبقى جزء طبيعي من الشغل اليومي، مش حاجة زيادة.',
  },
];

const DEPT_TABS: { id: string; name: string; icon: LucideIcon; learn: string; build: string; result: string }[] = [
  {
    id: 'marketing',
    name: 'التسويق',
    icon: Megaphone,
    learn: 'محتوى وتصميمات وفيديوهات وإعلانات بالـ AI.',
    build: 'سيستم محتوى أسبوعي + تقرير أداء الإعلانات أوتوماتيك.',
    result: 'محتوى أكتر في وقت أقل، وقرارات مبنية على أرقام.',
  },
  {
    id: 'sales',
    name: 'المبيعات',
    icon: TrendingUp,
    learn: 'ريسيرش العملاء، كتابة العروض، والمتابعة الذكية.',
    build: 'متابعة أوتوماتيك لكل ليد + عروض أسعار بتتكتب في دقايق.',
    result: 'ولا عميل بيضيع، وردود أسرع.',
  },
  {
    id: 'support',
    name: 'خدمة العملاء',
    icon: Headset,
    learn: 'ردود أسرع وأدق بالـ AI.',
    build: 'Agent يرد على واتساب والموقع 24 ساعة ويحوّل الحالات المهمة للفريق.',
    result: 'رد في ثواني، وفريق مركّز على اللي يستاهل.',
  },
  {
    id: 'hr',
    name: 'الموارد البشرية',
    icon: UserSearch,
    learn: 'كتابة الإعلانات، فرز السي في، وتجهيز الموظفين الجداد.',
    build: 'فرز أوتوماتيك للمتقدمين + نظام Onboarding.',
    result: 'توظيف أسرع ومجهود أقل.',
  },
  {
    id: 'finance',
    name: 'المالية',
    icon: BarChart3,
    learn: 'تحليل البيانات والتقارير بالـ AI.',
    build: 'تقارير شهرية وأسبوعية بتطلع لوحدها.',
    result: 'أرقام واضحة من غير ساعات على Excel.',
  },
  {
    id: 'operations',
    name: 'العمليات والإدارة',
    icon: Settings2,
    learn: 'تنظيم المهام والمتابعة وكتابة الـ SOPs.',
    build: 'داشبورد يومي للإدارة + Automations للمهام المتكررة.',
    result: 'صورة كاملة عن الشركة كل يوم الصبح.',
  },
];

const STEPS = [
  { icon: Search, title: 'تحليل الشركة', body: 'بنقعد مع كل قسم، ونحدد المهام اللي بتاخد أكتر وقت، والأهداف.' },
  { icon: ClipboardList, title: 'خطة مخصصة', body: 'خطة تدريب وسيستمات مكتوبة لكل قسم، بأولويات واضحة.' },
  { icon: Hammer, title: 'تدريب + بناء', body: 'سيشنات عملية لكل فريق، وفي نفس الوقت بنبني السيستمات معاهم.' },
  { icon: Rocket, title: 'تسليم ومتابعة', body: 'السيستمات شغالة، والفريق عارف يستخدمها ويطورها، ومعاكم دعم بعد التسليم.' },
];

const INCLUDED = [
  'تحليل كامل لكل قسم في الشركة',
  'خطة AI مخصصة مكتوبة لشركتك',
  'تدريب عملي لكل موظف على الـ Workflow بتاعه',
  'سيستمات و Agents و Automations مبنية لكل قسم',
  'تطوير وتحديث طريقة الشغل الحالية',
  'دليل استخدام (Playbook) لكل قسم',
  'مكتبة برومبتات جاهزة لشغلكم',
  'سياسة استخدام الـ AI وحماية بيانات الشركة',
  'تسجيلات السيشنات للموظفين الجداد',
  'متابعة ودعم بعد التسليم',
  'سيشن تحديث دوري بأحدث أدوات الـ AI، عشان شركتك تفضل سابقة',
];

const WHY = [
  { icon: Layers, title: 'بنعلّم وبنبني', body: 'مش مدربين بس، ولا مبرمجين بس. احنا الاتنين.' },
  { icon: Building2, title: 'على شغلكم انتو', body: 'كل حاجة متفصّلة على شركتك وأدواتك وفريقك، مش كورس عام.' },
  { icon: Zap, title: 'دايماً محدّثين', body: 'بنشتغل بأحدث أدوات الـ AI كل يوم، وبننقل ده لفريقك.' },
];

const PACKAGES: { name: string; icon: LucideIcon; scope: string; items: string[]; featured?: boolean; note?: string }[] = [
  { name: 'البداية', icon: Sprout, scope: 'قسم أو قسمين', items: ['تدريب الفريق', 'سيستمين جاهزين', 'شهر متابعة'] },
  {
    name: 'النمو',
    icon: TrendingUp,
    scope: '3 إلى 4 أقسام',
    items: ['تدريب كل الفرق', 'سيستمات لكل قسم', 'تطوير الـ Workflows', '3 شهور متابعة'],
    featured: true,
  },
  {
    name: 'الشركة بالكامل',
    icon: Building,
    scope: 'كل الأقسام',
    items: ['برنامج تحويل كامل', 'سيستمات مخصصة', 'دعم وتحديث مستمر'],
    note: 'سعر حسب الشركة',
  },
];

// ---------------------------------------------------------- primitives ----

const NAVY = 'bg-[#0B1B3F]';
const IVORY = 'bg-[#FAF7F2]';
const EASE = [0.22, 1, 0.36, 1] as const;

function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionTitle({ title, sub, dark }: { title: React.ReactNode; sub?: React.ReactNode; dark?: boolean }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
      <h2
        className={`text-[1.9rem] font-extrabold leading-[1.3] sm:text-4xl md:text-[2.75rem] md:leading-[1.25] ${
          dark ? 'text-white' : 'text-[#0B1B3F]'
        }`}
      >
        {title}
      </h2>
      {sub && <p className={`mt-5 text-base leading-relaxed md:text-lg ${dark ? 'text-white/65' : 'text-[#4A5468]'}`}>{sub}</p>}
    </Reveal>
  );
}

function Section({
  id,
  dark,
  className = '',
  children,
}: {
  id?: string;
  dark?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={`relative scroll-mt-24 px-5 py-20 md:px-8 md:py-28 ${dark ? NAVY : IVORY} ${className}`}>
      <div className="relative mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

const STROKE = 1.75;

/** 44px rounded-square icon tile. Dark sections: orange on orange tint. Light: blue on blue tint. */
function IconTile({ icon: Icon, dark, size = 22, className = '' }: { icon: LucideIcon; dark?: boolean; size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] ${
        dark ? 'bg-[rgba(217,119,87,0.12)] text-[#D97757]' : 'bg-[#E8EEFC] text-[#1D4ED8]'
      } ${className}`}
      aria-hidden
    >
      <Icon size={size} strokeWidth={STROKE} />
    </span>
  );
}

/** Small orange check in a 20px light-orange circle (checklists, trust lines). */
function CheckDot({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[rgba(217,119,87,0.15)] text-[#D97757] ${className}`} aria-hidden>
      <Check size={14} strokeWidth={STROKE} />
    </span>
  );
}

const lift =
  'transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0';

/** "احجز مكالمة" button: fires ScheduleIntent, then scrolls to the form. */
function BookCall({
  location,
  className = '',
  variant = 'primary',
  children = 'احجز مكالمة استشارية مجانية',
}: {
  location: string;
  className?: string;
  variant?: 'primary' | 'ghost' | 'outline';
  children?: React.ReactNode;
}) {
  const look =
    variant === 'primary'
      ? 'bg-[#D97757] text-white shadow-[0_12px_30px_-10px_rgba(217,119,87,0.8)] hover:bg-[#C2603F]'
      : variant === 'outline'
      ? 'border border-[#0B1B3F]/15 bg-white text-[#0B1B3F] hover:border-[#D97757] hover:text-[#C2603F]'
      : 'border border-white/20 bg-white/[0.06] text-white hover:bg-white/[0.12]';
  return (
    <button
      type="button"
      onClick={() => {
        trackCorporateScheduleIntent(location);
        scrollToId(CORPORATE.bookingId);
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-4 text-base font-extrabold transition-all duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97757] ${look} ${className}`}
    >
      {children}
    </button>
  );
}

/** Counts from the previous value to `value` when visible. */
function CountUp({ value, prefix = '', suffix = '', className = '' }: { value: number; prefix?: string; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduce = useReducedMotion();
  const shown = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    const fmt = (n: number) => `${prefix}${Math.round(n).toLocaleString('en-US')}${suffix}`;
    if (reduce) {
      shown.current = value;
      el.textContent = fmt(value);
      return;
    }
    const controls = animate(shown.current, value, {
      duration: shown.current === 0 ? 1.4 : 0.6,
      ease: 'easeOut',
      onUpdate: (v) => {
        shown.current = v;
        el.textContent = fmt(v);
      },
    });
    return () => controls.stop();
  }, [value, inView, reduce, prefix, suffix]);

  return (
    <span ref={ref} className={className} dir="ltr">
      {prefix}0{suffix}
    </span>
  );
}

// --------------------------------------------------------------- page ----

export function BusinessPageClient() {
  const viewTracked = useRef(false);
  useEffect(() => {
    if (viewTracked.current) return;
    viewTracked.current = true;
    trackCorporateViewContent();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <main dir="rtl" className="business-page relative z-10 -mt-11 overflow-x-clip bg-[#0B1B3F] text-[#4A5468]">
        <Hero />
        <Problem />
        <Offer />
        <ByDepartment />
        <HowItWorks />
        <Calculator />
        <Included />
        <Guarantee />
        <WhyUs />
        <Packages />
        <Faq />
        <Booking />
        <div className="relative bg-[#081430] pb-20 md:pb-0">
          <Footer />
        </div>
        <MobileBar />
      </main>
    </MotionConfig>
  );
}

// ---------------------------------------------------------------- hero ----

function Hero() {
  return (
    <section className={`relative overflow-hidden ${NAVY} px-5 pb-20 pt-36 md:px-8 md:pb-28 md:pt-44`}>
      {/* background: grid + glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-[#1D4ED8]/30 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 right-0 h-[360px] w-[360px] rounded-full bg-[#D97757]/10 blur-[110px]" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="text-center lg:text-right"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-sm font-bold text-white/85">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97757]" />
            للشركات والمؤسسات
          </span>
          <h1 className="mt-6 text-[2.35rem] font-extrabold leading-[1.25] text-white sm:text-5xl lg:text-[3.6rem] lg:leading-[1.2]">
            خلّي شركتك تسبق منافسينها{' '}
            <span className="bg-gradient-to-l from-[#F0A285] to-[#D97757] bg-clip-text text-transparent">بالذكاء الاصطناعي</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-[1.9] text-white/70 lg:mx-0 lg:text-lg">
            بنعلّم كل موظف عندك، وبنبني لكل قسم السيستمات اللي هتشتغل بدالهم، وبنطوّر طريقة شغلكم بالكامل. كل ده في برنامج
            واحد، ومن غير ما تدوّر على 3 شركات مختلفة.
          </p>

          <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <BookCall location="hero" />
            <button
              type="button"
              onClick={() => scrollToId(CORPORATE.programId)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/[0.04] px-7 py-4 text-base font-bold text-white transition-colors hover:bg-white/[0.1]"
            >
              شوف البرنامج بيشمل إيه
              <ChevronDown size={18} strokeWidth={STROKE} />
            </button>
          </div>

          <ul className="mt-8 flex flex-col items-center gap-2.5 text-sm text-white/75 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6 lg:justify-start">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckDot />
                {t}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
          className="px-2 sm:px-6"
        >
          <CompanyMap />
        </motion.div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------- problem ----

function Problem() {
  return (
    <Section>
      <SectionTitle
        title={
          <>
            منافسينك بدأوا خلاص.
            <br />
            <span className="text-[#D97757]">السؤال: إنت هتبدأ إمتى؟</span>
          </>
        }
      />
      <div className="grid gap-5 md:grid-cols-3">
        {PROBLEMS.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08}>
            <div className={`h-full rounded-3xl border border-[#E6E0D6] bg-white p-7 shadow-[0_1px_2px_rgba(11,27,63,0.04),0_12px_32px_-16px_rgba(11,27,63,0.15)] hover:shadow-[0_1px_2px_rgba(11,27,63,0.04),0_22px_44px_-18px_rgba(11,27,63,0.25)] ${lift}`}>
              <IconTile icon={p.icon} />
              <h3 className="mt-5 text-xl font-extrabold text-[#0B1B3F]">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed">{p.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mx-auto mt-12 max-w-2xl text-center">
        <p className="text-lg font-bold leading-relaxed text-[#0B1B3F] md:text-xl">
          الشركات اللي هتدخّل الـ AI في شغلها دلوقتي هي اللي هتكسب السوق في السنين الجاية.
        </p>
      </Reveal>
    </Section>
  );
}

// --------------------------------------------------------------- offer ----

function Offer() {
  return (
    <Section id={CORPORATE.programId} dark>
      <div aria-hidden className="pointer-events-none absolute -top-20 right-1/3 h-[400px] w-[400px] rounded-full bg-[#1D4ED8]/20 blur-[120px]" />
      <SectionTitle dark title={<>برنامج واحد. <span className="text-[#D97757]">3 حاجات</span> بتغيّر شركتك</>} />
      <div className="grid gap-5 md:grid-cols-3">
        {PILLARS.map((p, i) => (
          <Reveal key={p.n} delay={i * 0.1}>
            <div className={`relative h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-8 hover:border-white/20 ${lift}`}>
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-l from-[#D97757] to-[#F0A285]" />
              <div className="flex items-start justify-between">
                <IconTile icon={p.icon} dark size={24} />
                <div className="text-6xl font-extrabold leading-none text-white/10" dir="ltr">0{p.n}</div>
              </div>
              <h3 className="mt-5 text-2xl font-extrabold text-white">
                {p.n}. {p.title}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.9] text-white/70">{p.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mx-auto mt-12 max-w-3xl rounded-2xl border border-[#D97757]/30 bg-[#D97757]/[0.07] px-6 py-5 text-center">
        <p className="text-base leading-[1.9] text-white/85 md:text-lg">
          <span className="font-extrabold text-white">الفرق بيننا وبين أي كورس أو Agency:</span> احنا مش بنسيبك بمعلومات، ولا
          بنسلّمك أدوات محدش عارف يستخدمها. بنعلّم فريقك ونبني معاه.
        </p>
      </Reveal>
    </Section>
  );
}

// ------------------------------------------------------- by department ----

function ByDepartment() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const d = DEPT_TABS[active];

  const onKey = (e: React.KeyboardEvent) => {
    // RTL: ArrowLeft goes to the next tab
    const dir = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + DEPT_TABS.length) % DEPT_TABS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <Section>
      <SectionTitle title="كل قسم ياخد اللي محتاجه بالظبط" />
      <Reveal>
        <div
          role="tablist"
          aria-label="الأقسام"
          onKeyDown={onKey}
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0"
        >
          {DEPT_TABS.map((t, i) => {
            const on = i === active;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={on}
                aria-controls="dept-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                className={`relative inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors duration-200 ${
                  on ? 'text-white' : 'border border-[#E6E0D6] bg-white text-[#0B1B3F] hover:border-[#0B1B3F]/30'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="dept-pill"
                    className="absolute inset-0 rounded-full bg-[#0B1B3F]"
                    transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                  />
                )}
                <Icon size={16} strokeWidth={STROKE} className={`relative ${on ? 'text-[#F0A285]' : 'text-[#1D4ED8]'}`} />
                <span className="relative">{t.name}</span>
              </button>
            );
          })}
        </div>

        <div
          id="dept-panel"
          role="tabpanel"
          aria-labelledby={`tab-${d.id}`}
          className="mt-8 overflow-hidden rounded-3xl border border-[#E6E0D6] bg-white shadow-[0_1px_2px_rgba(11,27,63,0.04),0_20px_50px_-24px_rgba(11,27,63,0.25)]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="grid md:grid-cols-3"
            >
              <PanelCol label="الفريق بيتعلّم" body={d.learn} />
              <PanelCol label="احنا بنبنيلهم" body={d.build} accent />
              <PanelCol label="النتيجة" body={d.result} result />
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </Section>
  );
}

function PanelCol({ label, body, accent, result }: { label: string; body: string; accent?: boolean; result?: boolean }) {
  return (
    <div
      className={`border-b border-[#EEE8DE] p-7 last:border-b-0 md:border-b-0 md:border-l md:p-9 md:last:border-l-0 ${
        result ? 'bg-[#0B1B3F]' : accent ? 'bg-[#FDF8F4]' : ''
      }`}
    >
      <div className={`text-xs font-extrabold tracking-wide ${result ? 'text-[#F0A285]' : accent ? 'text-[#C2603F]' : 'text-[#1D4ED8]'}`}>
        {label}
      </div>
      <p className={`mt-3 text-lg font-bold leading-[1.8] ${result ? 'text-white' : 'text-[#0B1B3F]'}`}>{body}</p>
    </div>
  );
}

// -------------------------------------------------------- how it works ----

function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <Section dark>
      <SectionTitle dark title="إزاي بنشتغل" />
      <div ref={ref} className="relative">
        {/* desktop line (fills right → left) */}
        <div aria-hidden className="absolute right-[12.5%] left-[12.5%] top-[22px] hidden h-0.5 bg-white/10 md:block">
          <motion.div style={{ scaleX: fill }} className="h-full origin-right bg-gradient-to-l from-[#D97757] to-[#F0A285]" />
        </div>
        {/* mobile line (fills top → bottom) */}
        <div aria-hidden className="absolute bottom-[22px] right-[21px] top-[22px] w-0.5 bg-white/10 md:hidden">
          <motion.div style={{ scaleY: fill }} className="h-full w-full origin-top bg-gradient-to-b from-[#D97757] to-[#F0A285]" />
        </div>

        <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <li className="flex gap-5 md:flex-col md:items-center md:text-center">
                <div className="relative z-10 shrink-0 rounded-[12px] bg-[#0B1B3F] shadow-[0_0_0_6px_#0B1B3F,0_0_30px_rgba(217,119,87,0.3)]">
                  <IconTile icon={s.icon} dark />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#D97757] md:mt-5">{i + 1}</div>
                  <h3 className="mt-1 text-xl font-extrabold text-white">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.85] text-white/65">{s.body}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}

// ---------------------------------------------------------- calculator ----

function Calculator() {
  const [employees, setEmployees] = useState(20);
  const [hours, setHours] = useState(5);
  const [salary, setSalary] = useState(12000);

  const hourly = salary / 176;
  const monthlyHours = employees * hours * 4;
  const monthlyCost = monthlyHours * hourly;
  const yearlyCost = monthlyCost * 12;

  return (
    <Section>
      <SectionTitle
        title={
          <>
            احسب شركتك <span className="text-[#D97757]">بتخسر قد إيه</span>
          </>
        }
        sub="حرّك الأرقام على حسب شركتك، والنتيجة بتتحدث على طول."
      />
      <Reveal>
        <div className="grid overflow-hidden rounded-3xl border border-[#E6E0D6] bg-white shadow-[0_1px_2px_rgba(11,27,63,0.04),0_24px_60px_-28px_rgba(11,27,63,0.3)] lg:grid-cols-[1fr_1.05fr]">
          <div className="space-y-8 p-6 sm:p-9">
            <Slider label="عدد الموظفين" value={employees} min={1} max={200} step={1} onChange={setEmployees} display={employees.toLocaleString('en-US')} />
            <Slider
              label="ساعات بتضيع في شغل متكرر لكل موظف في الأسبوع"
              value={hours}
              min={1}
              max={15}
              step={1}
              onChange={setHours}
              display={`${hours} ساعات`}
            />
            <Slider
              label="متوسط المرتب الشهري"
              value={salary}
              min={5000}
              max={50000}
              step={500}
              onChange={setSalary}
              display={`${salary.toLocaleString('en-US')} ج.م`}
            />
          </div>

          <div className={`relative flex flex-col justify-center gap-6 overflow-hidden ${NAVY} p-6 sm:p-9`}>
            <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#D97757]/20 blur-[90px]" />
            <Result icon={Clock} label="ساعات بتضيع في الشهر" value={monthlyHours} suffix=" ساعة" />
            <Result icon={Wallet} label="تكلفتها في الشهر" value={monthlyCost} suffix=" ج.م" />
            <Result icon={CalendarDays} label="تكلفتها في السنة" value={yearlyCost} suffix=" ج.م" big />
            <p className="relative text-xs leading-relaxed text-white/50" aria-live="polite">
              {`≈ ${monthlyHours.toLocaleString('en-US')} ساعة × ${Math.round(hourly).toLocaleString('en-US')} ج.م للساعة (المرتب ÷ 176 ساعة)`}
            </p>
          </div>
        </div>
      </Reveal>
      <Reveal className="mx-auto mt-8 max-w-2xl text-center">
        <p className="text-sm leading-relaxed text-[#6B7385]">
          الأرقام دي تقدير بناءً على المدخلات بتاعتك. في المكالمة بنحسبها مع بعض على شغلكم الحقيقي.
        </p>
        <BookCall location="calculator" className="mt-6">
          عايز أوفّر الوقت ده
        </BookCall>
      </Reveal>
    </Section>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const id = `sl-${label.length}-${min}`;
  return (
    <div>
      <div className="mb-3 flex items-end justify-between gap-4">
        <label htmlFor={id} className="text-[15px] font-bold leading-snug text-[#0B1B3F]">
          {label}
        </label>
        <span className="shrink-0 rounded-lg bg-[#F1F4FB] px-3 py-1 text-base font-extrabold text-[#1D4ED8]">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="biz-range w-full"
        style={{ '--pct': `${pct}%` } as React.CSSProperties}
      />
      <div className="mt-1.5 flex justify-between text-xs text-[#98A0B0]">
        <span>{min.toLocaleString('en-US')}</span>
        <span>{max.toLocaleString('en-US')}</span>
      </div>
    </div>
  );
}

function Result({ icon, label, value, suffix, big }: { icon: LucideIcon; label: string; value: number; suffix: string; big?: boolean }) {
  return (
    <div className={`relative flex items-start gap-4 ${big ? 'rounded-2xl border border-[#D97757]/40 bg-[#D97757]/10 p-5' : 'border-b border-white/10 pb-5'}`}>
      <IconTile icon={icon} dark />
      <div className="min-w-0">
      <div className="text-sm font-bold text-white/60">{label}</div>
      <div className={`mt-1 font-extrabold ${big ? 'text-4xl text-[#F6B49B] sm:text-5xl' : 'text-3xl text-white sm:text-4xl'}`}>
        <CountUp value={Math.round(value)} />
        <span className="ms-2 text-base font-bold text-white/60">{suffix.trim()}</span>
      </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ included ----

function Included() {
  return (
    <Section dark>
      <SectionTitle dark title="كل ده جوه البرنامج" />
      <ul className="mx-auto grid max-w-4xl gap-x-10 gap-y-1 md:grid-cols-2">
        {INCLUDED.map((item, i) => (
          <Reveal key={item} delay={(i % 6) * 0.04}>
            <li className="flex items-start gap-3.5 border-b border-white/[0.08] py-4">
              <CheckDot className="mt-1" />
              <span className="text-base leading-relaxed text-white/85 md:text-[17px]">{item}</span>
            </li>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}

// ----------------------------------------------------------- guarantee ----

function Guarantee() {
  return (
    <Section>
      <Reveal className="mx-auto max-w-2xl text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#0B1B3F] text-[#F0A285] shadow-[0_18px_40px_-16px_rgba(11,27,63,0.6)]">
          <ShieldCheck size={40} strokeWidth={1.75} />
        </div>
        <h2 className="mt-7 text-3xl font-extrabold text-[#0B1B3F] md:text-[2.6rem]">ضماننا</h2>
        <p className="mt-5 text-lg leading-[1.9] text-[#3A4357] md:text-xl">
          لو أي سيستم من اللي اتفقنا عليه ما اشتغلش زي ما وعدنا، بنكمل نشتغل عليه لحد ما يشتغل،{' '}
          <span className="font-extrabold text-[#0B1B3F]">من غير أي تكلفة إضافية.</span>
        </p>
      </Reveal>
    </Section>
  );
}

// -------------------------------------------------------------- why us ----

function WhyUs() {
  return (
    <Section dark>
      <SectionTitle dark title="ليه احنا؟" />
      <div className="grid gap-5 md:grid-cols-3">
        {WHY.map((w, i) => (
          <Reveal key={w.title} delay={i * 0.08}>
            <div className={`h-full rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-8 hover:border-white/20 ${lift}`}>
              <IconTile icon={w.icon} dark />
              <h3 className="mt-5 text-xl font-extrabold text-white">{w.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.85] text-white/65">{w.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

// ------------------------------------------------------------ packages ----

function Packages() {
  return (
    <Section>
      <SectionTitle title="اختار اللي يناسب حجم شركتك" />
      <div className="grid items-stretch gap-5 md:grid-cols-3">
        {PACKAGES.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.08}>
            <div
              className={`relative flex h-full flex-col rounded-3xl p-8 ${lift} ${
                p.featured
                  ? 'bg-[#0B1B3F] text-white shadow-[0_30px_60px_-24px_rgba(11,27,63,0.6)] ring-2 ring-[#D97757] md:-my-3 md:py-11'
                  : 'border border-[#E6E0D6] bg-white shadow-[0_1px_2px_rgba(11,27,63,0.04),0_12px_32px_-16px_rgba(11,27,63,0.15)]'
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3.5 right-1/2 translate-x-1/2 whitespace-nowrap rounded-full bg-[#D97757] px-4 py-1 text-xs font-extrabold text-white shadow-md">
                  الأكتر اختياراً
                </span>
              )}
              <IconTile icon={p.icon} dark={p.featured} size={24} />
              <h3 className={`mt-5 text-2xl font-extrabold ${p.featured ? 'text-white' : 'text-[#0B1B3F]'}`}>{p.name}</h3>
              <div className={`mt-1 text-sm font-bold ${p.featured ? 'text-[#F0A285]' : 'text-[#1D4ED8]'}`}>{p.scope}</div>
              <ul className="mt-6 flex-1 space-y-3">
                {p.items.map((it) => (
                  <li key={it} className={`flex items-start gap-2.5 text-[15px] ${p.featured ? 'text-white/85' : 'text-[#3A4357]'}`}>
                    <CheckDot className="mt-0.5" />
                    {it}
                  </li>
                ))}
              </ul>
              {p.note && <div className={`mt-5 text-sm font-bold ${p.featured ? 'text-white/60' : 'text-[#6B7385]'}`}>{p.note}</div>}
              <BookCall location={`package_${i + 1}`} variant={p.featured ? 'primary' : 'outline'} className="mt-7 w-full">
                احجز مكالمة
              </BookCall>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mx-auto mt-12 max-w-2xl text-center">
        <p className="text-base leading-relaxed text-[#4A5468]">
          السعر بيتحدد حسب حجم الشركة وعدد الأقسام. في المكالمة بنديك خطة وسعر واضحين.
        </p>
      </Reveal>
    </Section>
  );
}

// ----------------------------------------------------------------- faq ----

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section dark>
      <SectionTitle dark title="أسئلة بتتسأل كتير" />
      <div className="mx-auto max-w-3xl divide-y divide-white/10 border-y border-white/10">
        {CORPORATE_FAQ.map((f, i) => {
          const on = open === i;
          return (
            <div key={f.q}>
              <h3>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(on ? null : i)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-right text-lg font-bold text-white transition-colors hover:text-[#F0A285]"
                >
                  {f.q}
                  <ChevronDown size={18} strokeWidth={STROKE} className={`shrink-0 text-white/50 transition-transform duration-300 ${on ? 'rotate-180' : ''}`} />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    id={`faq-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <p className="pb-6 text-base leading-[1.9] text-white/65">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

// ------------------------------------------------------------- booking ----

function Booking() {
  return (
    <section id={CORPORATE.bookingId} className="relative scroll-mt-20 overflow-hidden border-t border-white/5 bg-[#0B1B3F] px-5 py-20 md:px-8 md:py-28">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-24 h-[480px] w-[720px] max-w-full -translate-x-1/2 rounded-full bg-[#D97757]/20 blur-[130px]" />
      <div className="relative mx-auto max-w-3xl">
        <SectionTitle
          dark
          title="احجز مكالمة استشارية مجانية"
          sub="مكالمة 30 دقيقة، بنفهم فيها شغلكم ونقولك إزاي الـ AI يفرق معاكم، من غير أي التزام."
        />
        <Reveal>
          <BookingForm />
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------- mobile bar ----

function MobileBar() {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const hero = document.querySelector('.business-page > section');
    const booking = document.getElementById(CORPORATE.bookingId);
    if (!hero || !booking) return;
    let heroVisible = true;
    let bookingVisible = false;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.target === hero) heroVisible = e.isIntersecting;
          if (e.target === booking) bookingVisible = e.isIntersecting;
        });
        setHidden(heroVisible || bookingVisible);
      },
      { threshold: 0.05 }
    );
    io.observe(hero);
    io.observe(booking);
    return () => io.disconnect();
  }, []);

  return (
    <motion.div
      initial={false}
      animate={{ y: hidden ? '110%' : '0%' }}
      transition={{ duration: 0.3, ease: EASE }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0B1B3F]/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md md:hidden"
    >
      <BookCall location="mobile_bar" className="w-full py-3.5">
        احجز مكالمة مجانية
      </BookCall>
    </motion.div>
  );
}
