'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import {
  Bot,
  Brain,
  BarChart3,
  Building2,
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  Database,
  FileSpreadsheet,
  FileText,
  Hourglass,
  Image as ImageIcon,
  Inbox,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Package,
  PenLine,
  Receipt,
  Search,
  Send,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import { NeonWorkflow, type WorkflowNode } from './NeonWorkflow';
import { Footer } from '../Footer';
import {
  AI_AGENTS_COURSE as C,
  AI_AGENTS_FAQ,
  trackAiAgentsInitiateCheckout,
  trackAiAgentsViewContent,
} from '../../data/aiAgentsCourse';

// ---------------------------------------------------------------- data ----

const HERO_FLOW: WorkflowNode[] = [
  { icon: MessageCircle, label: 'كومنت جديد', status: 'trigger: new_comment' },
  { icon: Brain, label: 'AI Agent يفهم الطلب', status: '✓ intent: booking' },
  { icon: PenLine, label: 'يكتب الرد', status: '✓ reply.sent' },
  { icon: Database, label: 'يسجل العميل في الـ CRM', status: '✓ crm.saved' },
  { icon: CalendarCheck, label: 'يحجز مكالمة', status: '✓ call.booked' },
];

const EXAMPLES: {
  id: string;
  tab: string;
  explain: string;
  result: string;
  system: string;
  nodes: WorkflowNode[];
}[] = [
  {
    id: 'support',
    tab: '🛍️ رد على العملاء',
    explain: 'رسالة على واتساب أو إنستجرام، الـ Agent يفهم السؤال ويرد بالأسعار والتفاصيل، والعميل الجاهز يتحول ليك.',
    result: 'رد في ثواني، 24 ساعة',
    system: 'trigger: new_message',
    nodes: [
      { icon: MessageCircle, label: 'رسالة على واتساب أو إنستجرام', status: 'trigger: dm' },
      { icon: Brain, label: 'Agent يفهم السؤال', status: '✓ intent: price' },
      { icon: MessageSquareText, label: 'يرد بالأسعار والتفاصيل', status: '✓ replied 4s' },
      { icon: UserCheck, label: 'يحول العميل الجاهز ليك', status: '✓ handoff' },
    ],
  },
  {
    id: 'leads',
    tab: '📈 متابعة الليدز',
    explain: 'كل فورم جديد بيتسجل لوحده، بياخد رسالة ترحيب، ولو مردش الـ Agent بيتابع معاه بعد يومين.',
    result: 'ولا عميل بيضيع',
    system: 'trigger: new_lead',
    nodes: [
      { icon: Inbox, label: 'فورم جديد', status: 'trigger: new_lead' },
      { icon: FileSpreadsheet, label: 'يتسجل في الشيت/CRM', status: '✓ row.added' },
      { icon: Send, label: 'رسالة ترحيب', status: '✓ welcome.sent' },
      { icon: Hourglass, label: 'متابعة بعد يومين لو مردش', status: '✓ follow_up +2d' },
    ],
  },
  {
    id: 'content',
    tab: '✍️ مصنع المحتوى',
    explain: 'الـ Agent يعمل ريسيرش على الترندات، يكتب البوستات ويعمل الصور، ويستناك توافق قبل النشر.',
    result: 'محتوى أسبوع في ساعة',
    system: 'schedule: mon 09:00',
    nodes: [
      { icon: Search, label: 'ريسيرش الترندات', status: '✓ 12 trends' },
      { icon: PenLine, label: 'يكتب 5 بوستات', status: '✓ 5 drafts' },
      { icon: ImageIcon, label: 'يعمل الصور', status: '✓ 5 images' },
      { icon: Check, label: 'يستنى موافقتك', status: '⏳ awaiting_approval' },
    ],
  },
  {
    id: 'report',
    tab: '📊 التقرير اليومي',
    explain: 'كل يوم الصبح بيسحب أرقام الإعلانات والمبيعات، يحللها، ويبعتلك صفحة واحدة فيها المهم.',
    result: 'تعرف إيه اللي شغال من غير شيتات',
    system: 'schedule: daily 08:00',
    nodes: [
      { icon: BarChart3, label: 'يسحب الأرقام من الإعلانات والمبيعات', status: '✓ data.pulled' },
      { icon: Brain, label: 'يحللها', status: '✓ insights: 3' },
      { icon: FileText, label: 'يكتب صفحة واحدة', status: '✓ report.ready' },
      { icon: Mail, label: 'يبعتهالك الصبح', status: '✓ sent 08:00' },
    ],
  },
  {
    id: 'realestate',
    tab: '🏠 Agent للعقارات',
    explain: 'ليد من إعلان، الـ Agent يسأله عن الميزانية والمنطقة، يرشحله وحدات مناسبة، ويحجز معاينة.',
    result: 'ليدز جاهزة للشراء',
    system: 'trigger: ad_lead',
    nodes: [
      { icon: TrendingUp, label: 'ليد من إعلان', status: 'trigger: ad_lead' },
      { icon: MapPin, label: 'يسأله الميزانية والمنطقة', status: '✓ budget, area' },
      { icon: Building2, label: 'يرشحله وحدات', status: '✓ 3 units' },
      { icon: CalendarCheck, label: 'يحجز معاينة', status: '✓ viewing.booked' },
    ],
  },
  {
    id: 'orders',
    tab: '🧾 الطلبات والفواتير',
    explain: 'أول ما يجي أوردر، الفاتورة بتطلع لوحدها، المخزون بيتحدث، والعميل بياخد رسالة.',
    result: 'صفر شغل يدوي',
    system: 'trigger: new_order',
    nodes: [
      { icon: ShoppingCart, label: 'أوردر جديد', status: 'trigger: order' },
      { icon: Receipt, label: 'فاتورة أوتوماتيك', status: '✓ invoice.pdf' },
      { icon: Package, label: 'تحديث المخزون', status: '✓ stock -1' },
      { icon: Send, label: 'رسالة للعميل', status: '✓ customer.notified' },
    ],
  },
];

const WEEKS = [
  {
    n: 1,
    title: 'أساسيات الـ AI Agents',
    body: 'يعني إيه Agent، وإزاي تستخدم Claude و Claude Code وتوصلهم بأدواتك.',
    tag: 'agent.init()',
  },
  {
    n: 2,
    title: 'الـ Automations',
    body: 'تربط التطبيقات ببعض (الإيميل، الشيتات، الـ CRM، الكالندر) من غير كود.',
    tag: 'connect(apps)',
  },
  {
    n: 3,
    title: 'Agents شغالة 24 ساعة',
    body: 'جدولة، وتريجرز، وذاكرة، وإزاي الـ Agent يشتغل لوحده وإنت مش موجود.',
    tag: 'schedule: 24/7',
  },
  {
    n: 4,
    title: 'سيستم ماركتينج كامل',
    body: 'تبني لوب الريسيرش والمحتوى والتحليل اللي في الفيديو، وإزاي تبيع السيستمات دي لعملاء.',
    tag: 'loop.deploy()',
  },
];

const FORMAT = [
  { emoji: '🎥', title: 'لايف أونلاين', body: 'سيشن كل أسبوع لمدة شهر' },
  { emoji: '💬', title: 'بتسأل وقت السيشن', body: 'مش فيديوهات مسجلة وخلاص' },
  { emoji: '🛠️', title: 'بتبني وإنت بتتعلم', body: 'كل سيشن بتطلع منها بـ Agent أو Automation شغالة' },
  { emoji: '🎁', title: 'تسجيل السيشنات', body: 'لو فاتتك سيشن تقدر تتفرج عليها' },
];

const AUDIENCE = ['صحاب البيزنس', 'الفريلانسرز', 'المسوقين', 'صحاب الوكالات', 'أي حد عايز يوفر وقته'];

const PRICE_INCLUDES = ['4 سيشنات لايف', 'تسجيل السيشنات', 'أمثلة وتمبلتس جاهزة', 'متابعة ودعم طول الكورس'];

// ---------------------------------------------------------- primitives ----

const glass =
  'rounded-2xl border border-cyan-400/15 bg-[rgba(12,14,24,0.6)] md:backdrop-blur-md transition-[box-shadow,border-color] duration-300 hover:border-cyan-400/40 hover:shadow-[0_0_30px_rgba(34,211,238,0.15)]';

function CtaButton({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={C.checkoutPath}
      className={`group relative inline-flex items-center justify-center gap-2 rounded-xl bg-[#22D3EE] px-7 py-3.5 text-base font-extrabold text-[#05060A] shadow-[0_0_24px_rgba(34,211,238,0.55)] transition-all duration-200 hover:bg-[#67E8F9] hover:shadow-[0_0_38px_rgba(34,211,238,0.8)] active:scale-[0.98] ${className}`}
    >
      {children}
    </Link>
  );
}

function SectionTitle({ kicker, title, sub }: { kicker: string; title: React.ReactNode; sub?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
      <div className="mb-3 font-mono text-xs tracking-wider text-cyan-300/80" dir="ltr">
        {kicker}
      </div>
      <h2 className="text-3xl font-extrabold leading-tight text-white md:text-4xl">{title}</h2>
      {sub && <p className="mt-4 text-base leading-relaxed text-white/60 md:text-lg">{sub}</p>}
    </div>
  );
}

function Price({ big = false }: { big?: boolean }) {
  return (
    <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 whitespace-nowrap">
      <span className={`font-bold text-white/40 line-through decoration-red-400/70 ${big ? 'text-xl' : 'text-lg'}`}>
        {C.oldPriceStr} جنيه
      </span>
      <span
        className={`font-extrabold text-[#A3E635] ${big ? 'text-4xl sm:text-5xl md:text-6xl' : 'text-3xl md:text-4xl'}`}
        style={{ textShadow: '0 0 24px rgba(163,230,53,0.45)' }}
      >
        {C.priceStr} جنيه
      </span>
    </div>
  );
}

// --------------------------------------------------------------- page ----

export function AiAgentsPageClient() {
  const viewTracked = useRef(false);

  useEffect(() => {
    if (viewTracked.current) return;
    viewTracked.current = true;
    trackAiAgentsViewContent();
  }, []);

  // InitiateCheckout on any "احجز مكانك" link on the page
  const onClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    const link = (e.target as HTMLElement).closest('a');
    if (link?.getAttribute('href') === C.checkoutPath) trackAiAgentsInitiateCheckout();
  };

  return (
    <main
      dir="rtl"
      onClickCapture={onClickCapture}
      className="relative z-10 -mt-11 overflow-x-clip bg-[#05060A] pb-24 text-white md:pb-0"
    >
      {/* dot grid that slowly breathes */}
      <div aria-hidden className="ai-dot-grid pointer-events-none absolute inset-0" />
      {/* soft neon washes */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(60%_50%_at_70%_20%,rgba(34,211,238,0.14),transparent_70%),radial-gradient(50%_45%_at_20%_40%,rgba(168,85,247,0.16),transparent_70%)]" />

      <Hero />
      <LiveStrip />
      <ProblemSolution />
      <Timeline />
      <Examples />
      <Format />
      <Audience />
      <PriceCard />
      <Faq />
      <FinalCta />

      <div className="relative">
        <Footer />
      </div>

      <MobileBar />
    </main>
  );
}

// ---------------------------------------------------------------- hero ----

function Hero() {
  return (
    <section className="relative px-5 pb-16 pt-36 md:px-8 md:pb-24 md:pt-44">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center lg:text-right"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-red-400/30 bg-red-500/10 px-4 py-1.5 text-sm font-semibold text-red-200">
            🔴 كورس لايف — أماكن محدودة
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.25] md:text-5xl lg:text-[3.4rem]">
            اعمل{' '}
            <span className="bg-gradient-to-l from-[#22D3EE] to-[#A855F7] bg-clip-text text-transparent">
              AI Agents و Automations
            </span>{' '}
            تشتغل بدالك 24 ساعة
          </h1>
          <p className="course-description mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/70 lg:mx-0">
            اتعلم تبني موظفين AI يعملوا الريسيرش والمحتوى والرد على العملاء والمتابعة، وإنت نايم. كورس لايف أونلاين، سيشن كل أسبوع لمدة شهر.
          </p>

          <div className="mt-7 flex justify-center lg:justify-start">
            <Price />
          </div>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <CtaButton className="w-full sm:w-auto">احجز مكانك</CtaButton>
            <a
              href="#examples"
              onClick={(e) => {
                const el = document.getElementById('examples');
                if (el) {
                  e.preventDefault();
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="inline-flex w-full items-center justify-center rounded-xl border border-cyan-400/30 px-7 py-3.5 text-base font-bold text-cyan-100 transition-colors hover:border-cyan-300/70 hover:bg-cyan-400/5 sm:w-auto"
            >
              شوف أمثلة من الشغل
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className={`${glass} relative p-5 pt-12 md:p-8 md:pt-14`}
        >
          <NeonWorkflow nodes={HERO_FLOW} systemLabel="agent.running" verticalBelow={480} />
        </motion.div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------ 24/7 strip ----

function LiveStrip() {
  const reduce = useReducedMotion();
  const [clock, setClock] = useState<string | null>(null);
  const [tasks, setTasks] = useState(1284);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const tick = () => setClock(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (reduce) return;
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      t = setTimeout(() => {
        setTasks((v) => v + 1 + Math.floor(Math.random() * 3));
        step();
      }, 1400 + Math.random() * 1600);
    };
    step();
    return () => clearTimeout(t);
  }, [reduce]);

  return (
    <section aria-label="لوحة توضيحية" className="relative border-y border-cyan-400/15 bg-[rgba(10,12,20,0.75)]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-4 text-sm md:flex-row md:gap-6 md:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <span className="flex items-center gap-2 font-semibold text-lime-300">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime-400" />
            </span>
            الـ Agent شغال دلوقتي
          </span>
          <span className="hidden h-4 w-px bg-white/15 md:block" />
          <span className="text-white/70">
            مهام اتعملت النهارده:{' '}
            <span className="inline-block min-w-[4.5ch] font-mono font-bold text-cyan-300" dir="ltr">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={tasks}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="inline-block"
                >
                  {tasks.toLocaleString('en-US')}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          <span className="hidden h-4 w-px bg-white/15 md:block" />
          <span className="text-white/70">
            ساعات شغلك: <span className="font-mono font-bold text-purple-300">0</span>
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-white/40" dir="ltr">
          <Clock size={13} />
          <span>{clock ?? '--:--:--'} Cairo</span>
          <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wider">demo</span>
        </div>
      </div>
      <p className="pb-3 text-center text-[11px] text-white/35">* شكل توضيحي للفكرة، مش إحصائيات حقيقية.</p>
    </section>
  );
}

// ---------------------------------------------------- problem / solution ----

function ProblemSolution() {
  const without = ['بترد على كل رسالة بإيدك', 'بتنسى تتابع العملاء', 'بتقعد ساعات تعمل محتوى وتقارير'];
  const withAi = ['كل ده بيحصل أوتوماتيك', 'وإنت بس بتوافق وبتاخد القرارات'];

  return (
    <section className="relative px-5 py-20 md:px-8 md:py-28">
      <SectionTitle kicker="before → after" title="بدل ما تشتغل إنت، خلي الـ Agent يشتغل" />
      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
        {/* Left on desktop (RTL order-2): greyed out */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-white/10 bg-white/[0.02] p-7 grayscale md:order-2"
        >
          <div className="mb-1 font-mono text-[11px] text-white/30" dir="ltr">status: manual</div>
          <h3 className="mb-5 text-2xl font-bold text-white/50">من غير AI</h3>
          <ul className="space-y-3">
            {without.map((t) => (
              <li key={t} className="flex items-start gap-3 text-white/45">
                <X size={18} className="mt-1 shrink-0 text-white/30" />
                <span className="line-through decoration-white/20">{t}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Right on desktop: neon */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative rounded-2xl border border-cyan-400/40 bg-[rgba(12,14,24,0.7)] p-7 shadow-[0_0_40px_rgba(34,211,238,0.18),inset_0_0_30px_rgba(168,85,247,0.08)] md:order-1"
        >
          <div className="mb-1 font-mono text-[11px] text-lime-300" dir="ltr">status: automated ✓</div>
          <h3 className="mb-5 bg-gradient-to-l from-[#22D3EE] to-[#A855F7] bg-clip-text text-2xl font-bold text-transparent">
            مع AI Agents
          </h3>
          <ul className="space-y-3">
            {withAi.map((t) => (
              <li key={t} className="flex items-start gap-3 text-white/90">
                <Check size={18} className="mt-1 shrink-0 text-lime-400" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2 font-mono text-[11px]" dir="ltr">
            {['reply.auto', 'follow_up.auto', 'report.auto'].map((t) => (
              <span key={t} className="rounded-md border border-lime-400/25 bg-lime-400/5 px-2 py-1 text-lime-300/90">
                {t}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------ timeline ----

function Timeline() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  return (
    <section className="relative px-5 py-20 md:px-8 md:py-28">
      <SectionTitle kicker="curriculum: 4 live sessions" title="هتتعلم إيه في الـ 4 أسابيع" />
      <div ref={ref} className="relative mx-auto max-w-3xl">
        {/* track */}
        <div className="absolute bottom-2 right-[19px] top-2 w-[2px] rounded bg-white/10 md:right-[23px]" />
        {/* neon fill */}
        <motion.div
          aria-hidden
          className="absolute bottom-2 right-[19px] top-2 w-[2px] origin-top rounded bg-gradient-to-b from-[#22D3EE] via-[#A855F7] to-[#A3E635] shadow-[0_0_12px_rgba(34,211,238,0.8)] md:right-[23px]"
          style={{ scaleY: reduce ? 1 : fill }}
        />
        <ol className="space-y-8">
          {WEEKS.map((w, i) => (
            <motion.li
              key={w.n}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="relative flex gap-5 md:gap-7"
            >
              <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-400/60 bg-[#05060A] font-mono text-sm font-bold text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.45)] md:h-12 md:w-12">
                {w.n}
              </div>
              <div className={`${glass} flex-1 p-5 md:p-6`}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold md:text-xl">
                    <span className="text-cyan-300">الأسبوع {w.n}:</span> {w.title}
                  </h3>
                  <span className="font-mono text-[11px] text-purple-300/80" dir="ltr">
                    {w.tag}
                  </span>
                </div>
                <p className="leading-relaxed text-white/65">{w.body}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ------------------------------------------------------------ examples ----

function Examples() {
  const [active, setActive] = useState(0);
  const ex = EXAMPLES[active];

  return (
    <section id="examples" className="relative scroll-mt-28 px-5 py-20 md:px-8 md:py-28">
      <SectionTitle
        kicker="examples: workflows.running"
        title="أمثلة من الشغل اللي هتبنيه"
        sub="دوس على أي مثال وشوف الـ Agent وهو شغال."
      />

      <div className="mx-auto max-w-6xl">
        <div
          role="tablist"
          aria-label="أمثلة"
          className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {EXAMPLES.map((e, i) => {
            const on = i === active;
            return (
              <button
                key={e.id}
                role="tab"
                aria-selected={on}
                aria-controls="example-panel"
                onClick={() => setActive(i)}
                className={`relative shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
                  on
                    ? 'border-cyan-300/70 text-white'
                    : 'border-white/10 text-white/60 hover:border-cyan-400/30 hover:text-white/90'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="example-tab"
                    className="absolute inset-0 rounded-full bg-cyan-400/10 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
                <span className="relative">{e.tab}</span>
              </button>
            );
          })}
        </div>

        <div id="example-panel" role="tabpanel" className={`${glass} relative overflow-hidden p-5 md:p-10`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={ex.id}
              initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={{ duration: 0.35 }}
            >
              <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <p className="max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">{ex.explain}</p>
                <p className="shrink-0 font-bold text-[#A3E635]" style={{ textShadow: '0 0 16px rgba(163,230,53,0.4)' }}>
                  النتيجة: {ex.result}
                </p>
              </div>
              <div className="pt-4">
                <NeonWorkflow nodes={ex.nodes} systemLabel={ex.system} segmentDuration={1} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

// -------------------------------------------------------------- format ----

function Format() {
  return (
    <section className="relative px-5 py-20 md:px-8 md:py-28">
      <SectionTitle kicker="format: live" title="الكورس ماشي إزاي" />
      <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FORMAT.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: i * 0.07 }}
            className={`${glass} p-6 hover:-translate-y-1`}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/5 text-2xl shadow-[0_0_18px_rgba(34,211,238,0.2)]">
              {f.emoji}
            </div>
            <h3 className="mb-2 text-lg font-bold">{f.title}</h3>
            <p className="leading-relaxed text-white/60">{f.body}</p>
          </motion.div>
        ))}
      </div>
      <p className="mt-10 text-center text-lg font-semibold text-white/80">
        📅 أول سيشن: <span className="text-cyan-300">{C.startDate}</span>
      </p>
    </section>
  );
}

// ------------------------------------------------------------ audience ----

function Audience() {
  return (
    <section className="relative px-5 py-16 md:px-8 md:py-20">
      <SectionTitle kicker="for: everyone" title="الكورس ده ليك لو إنت" />
      <div className="mx-auto flex max-w-4xl flex-wrap justify-center gap-3">
        {AUDIENCE.map((a, i) => (
          <motion.span
            key={a}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: i * 0.06 }}
            className="rounded-full border border-cyan-400/50 px-5 py-2.5 text-base font-semibold text-cyan-50 shadow-[0_0_14px_rgba(34,211,238,0.18),inset_0_0_10px_rgba(34,211,238,0.08)]"
          >
            {a}
          </motion.span>
        ))}
      </div>
      <p className="mt-8 text-center text-xl font-bold text-[#A3E635]">مش محتاج تعرف برمجة.</p>
    </section>
  );
}

// ---------------------------------------------------------- price card ----

function PriceCard() {
  return (
    <section id="price" className="relative px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-lg">
        <div className="relative overflow-hidden rounded-3xl p-[1.5px] shadow-[0_0_60px_rgba(34,211,238,0.18)]">
          {/* rotating neon border */}
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 animate-[spin_7s_linear_infinite] motion-reduce:animate-none"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, #22D3EE 60deg, transparent 120deg, transparent 180deg, #A855F7 240deg, transparent 300deg)',
            }}
          />
          <div className="relative rounded-[calc(1.5rem-1.5px)] bg-[#080A12] p-7 text-center md:p-10">
            <div className="mb-3 font-mono text-[11px] text-cyan-300/80" dir="ltr">
              seats: limited
            </div>
            <h2 className="text-xl font-extrabold leading-snug md:text-2xl">{C.name}</h2>
            <div className="mt-6 flex justify-center">
              <Price big />
            </div>
            <ul className="mx-auto mt-8 max-w-xs space-y-3 text-right">
              {PRICE_INCLUDES.map((t) => (
                <li key={t} className="flex items-center gap-3 text-white/85">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime-400/15 text-lime-300">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <CtaButton className="mt-9 w-full text-lg">احجز مكانك</CtaButton>
            <p className="mt-4 text-sm text-white/50">الدفع بإنستاباي أو فودافون كاش</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ----------------------------------------------------------------- FAQ ----

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="faq-section relative px-5 py-20 md:px-8 md:py-24">
      <SectionTitle kicker="faq" title="أسئلة بتتسأل كتير" />
      <div className="mx-auto max-w-3xl space-y-3">
        {AI_AGENTS_FAQ.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q} className={`${glass} overflow-hidden ${isOpen ? 'border-cyan-400/40' : ''}`}>
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right text-base font-bold md:px-6 md:text-lg"
              >
                {f.q}
                <ChevronDown
                  size={20}
                  className={`shrink-0 text-cyan-300 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="px-5 pb-5 leading-relaxed text-white/65 md:px-6">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ----------------------------------------------------------- final CTA ----

function FinalCta() {
  return (
    <section className="relative overflow-hidden px-5 py-28 md:px-8 md:py-36">
      <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-25">
        <div className="w-[min(1200px,140%)] scale-110">
          <NeonWorkflow nodes={HERO_FLOW} dim segmentDuration={2.2} verticalBelow={0} />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_50%,rgba(5,6,10,0.55),#05060A_85%)]" />
      <div className="relative mx-auto max-w-3xl text-center">
        <h2 className="text-3xl font-extrabold leading-tight md:text-5xl md:leading-tight">
          خلي الـ AI يشتغل وإنت ركز في{' '}
          <span className="bg-gradient-to-l from-[#22D3EE] to-[#A855F7] bg-clip-text text-transparent">اللي يكبر البيزنس</span>
        </h2>
        <CtaButton className="mt-10 px-9 py-4 text-lg">احجز مكانك بـ {C.priceStr} جنيه</CtaButton>
      </div>
    </section>
  );
}

// ---------------------------------------------------------- mobile bar ----

function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cyan-400/20 bg-[rgba(5,6,10,0.94)] px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.5)] md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="leading-tight">
          <div className="text-xs text-white/40 line-through">{C.oldPriceStr} جنيه</div>
          <div className="text-lg font-extrabold text-[#A3E635]">{C.priceStr} جنيه</div>
        </div>
        <CtaButton className="px-6 py-3 text-base">احجز مكانك</CtaButton>
      </div>
    </div>
  );
}
