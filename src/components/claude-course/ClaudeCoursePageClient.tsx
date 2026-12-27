'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Bot, Check, ChevronDown, Clapperboard, FileText, Globe } from 'lucide-react';
import { ChatMockup } from './ChatMockup';
import { Footer } from '../Footer';
import {
  CLAUDE_COURSE as C,
  CLAUDE_FAQ,
  CLAUDE_PLANS,
  claudeCheckoutHref,
  setClaudeTrackingPricing,
  trackClaudeInitiateCheckout,
  trackClaudeViewContent,
  trackClaudeVslView,
  type ClaudePlan,
} from '../../data/claudeCourse';
import type { ClaudePricing } from '../../data/claudeCoursePricing';
import { useClaudePriceRefresh } from './useClaudePriceRefresh';

// ---------------------------------------------------------------- data ----

const WHY = [
  { emoji: '🧠', title: 'أذكى مساعد للشغل', body: 'بيقرا ملفاتك، ويكتب، ويحلل، ويعمل ريسيرش بمصادر' },
  { emoji: '🛠️', title: 'بيبني بدالك', body: 'مواقع، أدوات، فيديوهات، وسيستمات كاملة' },
  { emoji: '🇪🇬', title: 'بالعربي ومن الصفر', body: 'مش محتاج خبرة ولا برمجة' },
];

const MODULES: { title: string; body: string; hot?: boolean }[] = [
  {
    title: 'أساسيات Claude',
    body: 'الخطط والموديلات، الـ Projects، الذاكرة، وإزاي تكتب برومبت صح، وإمتى تستخدم Claude بدل ChatGPT',
  },
  {
    title: 'Claude في الشغل',
    body: 'تقرا PDF و Excel، تعمل ريسيرش بمصادر، تكتب إيميلات وعروض وتقارير، وتحلل داتا',
  },
  { title: 'تعمل حاجات جوه Claude', body: 'مستندات وعروض وشيتات وأدوات بسيطة تشاركها' },
  {
    title: 'الـ Skills والـ Connectors',
    body: 'تربط Claude بـ Gmail و Drive والكالندر و Notion، وتستخدم وتعمل Skills',
  },
  { title: 'Claude in Chrome', body: 'تخلي Claude يتصفح ويملا فورمز ويخلص مهام على المواقع بدالك' },
  { title: 'أساسيات Claude Code', body: 'تسطبه وتكلمه بكلام عادي، من غير كود' },
  { title: 'موقع كامل بـ Claude Code', body: 'تعمل موقع كامل بـ Claude Code وتنشره على النت', hot: true },
  { title: 'تعدّل فيديوهات بـ Claude', body: 'كابشنز وقص وإيديت أوتوماتيك', hot: true },
  { title: 'أول Automation و Agent ليك', body: 'Agent للريسيرش أو الماركتينج', hot: true },
  { title: 'تكسب فلوس بـ Claude', body: 'خدمات فريلانس تقدر تبيعها بالمهارات دي' },
];

const BUILD = [
  { icon: Globe, label: 'موقع شغال على النت' },
  { icon: Clapperboard, label: 'فيديو متعدّل بالكامل' },
  { icon: Bot, label: 'Agent بيشتغل لوحده' },
  { icon: FileText, label: 'مستندات وعروض جاهزة لشغلك' },
];

const AUDIENCE = ['المبتدئين', 'صحاب البيزنس', 'الفريلانسرز', 'المسوقين وصناع المحتوى', 'الطلبة', 'أي حد عايز يخلص شغله أسرع'];

// Session counts are left out on purpose until they're decided.
const GROUP_INCLUDES = ['سيشنات لايف أونلاين', 'تسجيل السيشنات', 'جروب للأسئلة', 'تطبيق عملي في كل سيشن'];
const PRIVATE_INCLUDES = [
  'المنهج كامل متفصّل على شغلك أو البيزنس بتاعك',
  'متابعة مباشرة على واتساب طول الكورس',
  'تطبيق على مشاريعك إنت',
];

// ---------------------------------------------------------- primitives ----

const card =
  'rounded-[20px] border border-[#E8E1D6] bg-white shadow-[0_1px_2px_rgba(31,30,29,0.04),0_8px_24px_-12px_rgba(94,70,50,0.12)]';
const lift =
  'transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_1px_2px_rgba(31,30,29,0.04),0_18px_40px_-16px_rgba(94,70,50,0.22)] motion-reduce:transition-none motion-reduce:hover:translate-y-0';

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionTitle({ kicker, title, sub }: { kicker?: string; title: React.ReactNode; sub?: string }) {
  return (
    <Reveal className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
      {kicker && <div className="mb-3 text-sm font-bold text-[#D97757]">{kicker}</div>}
      <h2 className="text-3xl font-extrabold leading-tight text-[#1F1E1D] md:text-[2.6rem] md:leading-tight">{title}</h2>
      {sub && <p className="mt-4 text-base leading-relaxed text-[#5E5D59] md:text-lg">{sub}</p>}
    </Reveal>
  );
}

function ClaudeWord({ className = '' }: { className?: string }) {
  return <span className={`claude-serif ${className}`} dir="ltr">Claude</span>;
}

/** Red "live" dot that fades in and out. */
function LiveDot() {
  return (
    <span className="relative inline-flex h-2.5 w-2.5 shrink-0" aria-hidden>
      <span className="claude-live-halo absolute inset-0 rounded-full bg-[#E5484D]" />
      <span className="claude-live-dot relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E5484D]" />
    </span>
  );
}

function BookButton({
  plan,
  groupFull,
  variant = 'primary',
  className = '',
  children,
}: {
  plan: ClaudePlan;
  groupFull: boolean;
  variant?: 'primary' | 'secondary';
  className?: string;
  children: React.ReactNode;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-base font-extrabold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97757]';

  if (plan === 'group' && groupFull) {
    return (
      <span
        aria-disabled="true"
        className={`${base} cursor-not-allowed border border-[#E8E1D6] bg-[#EFEAE2] text-[#9A968E] ${className}`}
      >
        الجروب اكتمل
      </span>
    );
  }

  const look =
    variant === 'primary'
      ? 'bg-[#D97757] text-white shadow-[0_8px_20px_-8px_rgba(217,119,87,0.7)] hover:bg-[#C2603F] hover:shadow-[0_12px_26px_-8px_rgba(194,96,63,0.75)] active:scale-[0.98]'
      : 'border border-[#E8E1D6] bg-white text-[#1F1E1D] hover:border-[#D97757] hover:text-[#C2603F] active:scale-[0.98]';

  return (
    <Link href={claudeCheckoutHref(plan)} className={`${base} ${look} ${className}`}>
      {children}
    </Link>
  );
}

function seatsLine(seatsLeft: number | null) {
  if (seatsLeft === null) return `أماكن محدودة في جروب ${C.startDateAr}`;
  return `باقي ${seatsLeft} مكان بس في جروب ${C.startDateAr}`;
}

// --------------------------------------------------------------- page ----

export function ClaudeCoursePageClient({ seatsLeft, pricing }: { seatsLeft: number | null; pricing: ClaudePricing }) {
  useClaudePriceRefresh(pricing);
  const groupFull = seatsLeft === 0;
  const viewTracked = useRef(false);

  // before ViewContent, so every event carries the price on the page
  useEffect(() => setClaudeTrackingPricing(pricing), [pricing]);

  useEffect(() => {
    if (viewTracked.current) return;
    viewTracked.current = true;
    trackClaudeViewContent();
  }, []);

  // InitiateCheckout on any booking link on the page (with plan and value)
  const onClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    const href = (e.target as HTMLElement).closest('a')?.getAttribute('href');
    if (!href?.startsWith(C.checkoutPath)) return;
    trackClaudeInitiateCheckout(href.includes('plan=private') ? 'private' : 'group');
  };

  return (
    <MotionConfig reducedMotion="user">
      <main
        dir="rtl"
        onClickCapture={onClickCapture}
        className="claude-page relative z-10 -mt-11 overflow-x-clip bg-[#F5F1EA] pb-24 text-[#5E5D59] md:pb-0"
      >
        <Hero groupFull={groupFull} />
        <SeatsStrip seatsLeft={seatsLeft} />
        <WhyClaude />
        <ChatDemo />
        <Modules />
        <Build />
        <Audience />
        <Pricing seatsLeft={seatsLeft} pricing={pricing} />
        <Faq />
        <FinalCta groupFull={groupFull} pricing={pricing} />

        <p className="mx-auto max-w-3xl px-5 pb-10 text-center text-xs leading-relaxed text-[#8A8780]">
          AI Career School مش تابعة لـ Anthropic. Claude علامة تجارية لـ Anthropic.
        </p>

        <div className="relative bg-[#1F1E1D]">
          <Footer />
        </div>

        <MobileBar groupFull={groupFull} pricing={pricing} />
      </main>
    </MotionConfig>
  );
}

// ---------------------------------------------------------------- hero ----

function Hero({ groupFull }: { groupFull: boolean }) {
  return (
    <section className="relative overflow-hidden px-5 pb-14 pt-36 md:px-8 md:pb-20 md:pt-44">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[760px] bg-[radial-gradient(55%_50%_at_75%_25%,rgba(251,233,225,0.95),transparent_70%),radial-gradient(40%_40%_at_15%_60%,rgba(251,233,225,0.6),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-[900px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F3D3C5] bg-white/80 px-4 py-1.5 text-sm font-bold text-[#1F1E1D] shadow-sm">
            🔴 لايف أونلاين — يبدأ {C.startDayAr} {C.startDateAr}
          </span>

          <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.2] text-[#1F1E1D] sm:text-5xl lg:text-[3.6rem] lg:leading-[1.15]">
            اتعلم <ClaudeWord className="text-[1.15em] font-normal text-[#D97757]" />
            <br />
            من الصفر للاحتراف
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[#5E5D59] md:text-xl">
            من أول المحادثة لحد ما تعمل مواقع وتعدّل فيديوهات وتبني Agents، كله بـ Claude ومن غير ما تكتب كود.
          </p>

          <HeroVideo />

          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
            <BookButton plan="group" groupFull={groupFull} className="px-8 py-4 text-lg">
              احجز مكانك في الجروب
            </BookButton>
            <BookButton plan="private" groupFull={groupFull} variant="secondary" className="px-8 py-4 text-lg">
              عايز 1 على 1
            </BookButton>
          </div>

          <p className="mt-5 text-sm text-[#8A8780]">مش محتاج أي خبرة قبل كده · الدفع بإنستاباي أو فودافون كاش</p>
        </motion.div>
      </div>
    </section>
  );
}

const VSL_SRC =
  'https://player.mediadelivery.net/embed/631325/66d5d9dc-906d-4597-bf23-df3b2d84958a?autoplay=false&preload=true&responsive=true';

function HeroVideo() {
  const ref = useRef<HTMLDivElement>(null);

  // vsl_view / VSLView once, when the video scrolls into view
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          trackClaudeVslView();
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="mt-9">
      <p className="mb-3 text-sm font-bold text-[#1F1E1D] md:text-base">🎥 اتفرج على الفيديو ده الأول (دقيقتين)</p>
      <div className="overflow-hidden rounded-2xl border border-[#F3D3C5] bg-[#1F1E1D] shadow-[0_20px_50px_-20px_rgba(31,30,29,0.35)]">
        <iframe
          src={VSL_SRC}
          title="فيديو كورس Claude من الصفر للاحتراف"
          loading="lazy"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="block aspect-video w-full border-0"
        />
      </div>
    </div>
  );
}

// ------------------------------------------------------------- seats ----

function SeatsStrip({ seatsLeft }: { seatsLeft: number | null }) {
  const full = seatsLeft === 0;
  return (
    <section aria-label="الأماكن المتاحة" className="relative border-y border-[#E8E1D6] bg-white/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-2 px-5 py-3.5 text-center text-[15px] font-bold text-[#1F1E1D]">
        <LiveDot />
        {full ? (
          <Link
            href={claudeCheckoutHref('private')}
            className="underline decoration-[#D97757] decoration-2 underline-offset-4 hover:text-[#C2603F]"
          >
            الجروب اكتمل — احجز 1 على 1
          </Link>
        ) : (
          <span>{seatsLine(seatsLeft)}</span>
        )}
      </div>
    </section>
  );
}

// -------------------------------------------------------------- why ----

function WhyClaude() {
  return (
    <section className="px-5 py-20 md:px-8 md:py-28">
      <SectionTitle
        kicker="ليه Claude؟"
        title={
          <>
            مش مجرد شات، <ClaudeWord className="font-normal text-[#D97757]" /> بيشتغل معاك
          </>
        }
      />
      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
        {WHY.map((w, i) => (
          <Reveal key={w.title} delay={i * 0.08}>
            <div className={`${card} ${lift} h-full p-7`}>
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBE9E1] text-2xl">{w.emoji}</div>
              <h3 className="mb-2 text-xl font-extrabold text-[#1F1E1D]">{w.title}</h3>
              <p className="leading-relaxed">{w.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ------------------------------------------------------------- demo ----

function ChatDemo() {
  return (
    <section className="px-5 pb-20 md:px-8 md:pb-28">
      <h2 className="mb-8 text-center text-2xl font-extrabold text-[#1F1E1D] md:text-3xl">شوف Claude بيعمل إيه في ثواني 👇</h2>
      <Reveal>
        <div className="mx-auto max-w-[700px]">
          <ChatMockup />
        </div>
      </Reveal>
    </section>
  );
}

// ---------------------------------------------------------- modules ----

function Modules() {
  return (
    <section id="curriculum" className="scroll-mt-28 bg-white/50 px-5 py-20 md:px-8 md:py-28">
      <SectionTitle kicker="المنهج" title="هتتعلم إيه" sub="10 موديولز، من أول المحادثة لحد ما تبيع خدماتك." />
      <ol className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2 md:gap-5">
        {MODULES.map((m, i) => (
          <motion.li
            key={m.title}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, delay: (i % 2) * 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className={`${card} ${lift} flex h-full items-start gap-4 p-5 md:p-6 ${
                m.hot ? 'border-[#F0C4B2] bg-[linear-gradient(180deg,#FFFFFF,#FFF7F3)]' : ''
              }`}
            >
              <span className="claude-serif w-10 shrink-0 text-[2rem] leading-none text-[#D97757]" dir="ltr">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-[#1F1E1D]">{m.title}</h3>
                  {m.hot && (
                    <span className="rounded-full bg-[#D97757] px-2.5 py-0.5 text-xs font-bold text-white">🔥 الأكتر طلباً</span>
                  )}
                </div>
                <p className="mt-1.5 leading-relaxed">{m.body}</p>
              </div>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

// ------------------------------------------------------------ build ----

function Build() {
  return (
    <section className="px-5 py-20 md:px-8 md:py-28">
      <SectionTitle kicker="في الآخر" title="هتطلع من الكورس بـ" />
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        {BUILD.map((b, i) => (
          <Reveal key={b.label} delay={i * 0.07}>
            <div className={`${card} ${lift} flex h-full flex-col items-center gap-4 p-6 text-center md:p-7`}>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBE9E1] text-[#D97757]">
                <b.icon size={26} strokeWidth={1.9} />
              </span>
              <span className="text-base font-extrabold leading-snug text-[#1F1E1D] md:text-lg">{b.label}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// --------------------------------------------------------- audience ----

function Audience() {
  return (
    <section className="px-5 pb-20 pt-4 md:px-8 md:pb-28">
      <SectionTitle kicker="الكورس ليك لو إنت" title="مين ينفعله الكورس؟" />
      <Reveal className="mx-auto flex max-w-4xl flex-wrap justify-center gap-3">
        {AUDIENCE.map((a) => (
          <span
            key={a}
            className="rounded-full border border-[#E8E1D6] bg-white px-5 py-2.5 text-base font-bold text-[#1F1E1D] shadow-[0_1px_2px_rgba(31,30,29,0.04)]"
          >
            {a}
          </span>
        ))}
      </Reveal>
      <Reveal>
        <p className="mt-8 text-center text-xl font-extrabold text-[#D97757]">مش محتاج أي خبرة قبل كده.</p>
      </Reveal>
    </section>
  );
}

// ---------------------------------------------------------- pricing ----

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3 text-[#3D3C39]">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FBE9E1] text-[#D97757]">
            <Check size={13} strokeWidth={3} />
          </span>
          <span className="leading-relaxed">{t}</span>
        </li>
      ))}
    </ul>
  );
}

function LaunchLine({ text }: { text: string | null }) {
  return text ? <p className="mt-2 text-sm font-bold text-[#C2603F]">{text}</p> : null;
}

function Pricing({ seatsLeft, pricing }: { seatsLeft: number | null; pricing: ClaudePricing }) {
  const full = seatsLeft === 0;
  const g = { ...CLAUDE_PLANS.group, ...pricing.group };
  const p = { ...CLAUDE_PLANS.private, ...pricing.private };

  return (
    <section id="pricing" className="scroll-mt-28 bg-white/50 px-5 py-20 md:px-8 md:py-28">
      <SectionTitle kicker="الأسعار" title="اختار الطريقة اللي تناسبك" />
      <div className="mx-auto grid max-w-5xl items-stretch gap-6 md:grid-cols-2">
        {/* Group */}
        <Reveal>
          <div
            className={`relative flex h-full flex-col rounded-[24px] border-2 bg-white p-7 md:p-8 ${
              full
                ? 'border-[#E8E1D6] opacity-80'
                : 'border-[#D97757] shadow-[0_24px_60px_-24px_rgba(217,119,87,0.45)]'
            }`}
          >
            {!full && (
              <span className="absolute -top-3.5 right-7 rounded-full bg-[#D97757] px-4 py-1 text-sm font-bold text-white shadow-md">
                الأكتر اختياراً
              </span>
            )}
            <h3 className="text-2xl font-extrabold text-[#1F1E1D]">{g.label}</h3>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {g.oldPriceStr && (
                <span className="text-lg font-bold text-[#A8A49C] line-through decoration-[#D97757]/70">{g.oldPriceStr} جنيه</span>
              )}
              <span className="text-4xl font-extrabold text-[#1F1E1D] md:text-[2.75rem]">
                {g.priceStr} <span className="text-xl font-bold text-[#5E5D59]">جنيه</span>
              </span>
            </div>
            <LaunchLine text={g.launchLine} />
            <div className="mt-4 space-y-2 text-[15px] font-semibold text-[#1F1E1D]">
              <p>📅 يبدأ {C.startDateAr}</p>
              <p className="flex items-center gap-2">
                <LiveDot />
                {full ? 'الجروب اكتمل' : seatsLeft === null ? 'أماكن محدودة' : `باقي ${seatsLeft} مكان`}
              </p>
            </div>
            <div className="my-6 h-px bg-[#EFE9DF]" />
            <div className="flex-1">
              <CheckList items={GROUP_INCLUDES} />
            </div>
            <BookButton plan="group" groupFull={full} className="mt-8 w-full py-4 text-lg">
              احجز مكانك
            </BookButton>
          </div>
        </Reveal>

        {/* 1-on-1 */}
        <Reveal delay={0.08}>
          <div
            className={`relative flex h-full flex-col rounded-[24px] border-2 bg-white p-7 md:p-8 ${
              full ? 'border-[#D97757] shadow-[0_24px_60px_-24px_rgba(217,119,87,0.45)]' : 'border-[#E8E1D6]'
            }`}
          >
            <h3 className="text-2xl font-extrabold text-[#1F1E1D]">{p.label}</h3>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {p.oldPriceStr && (
                <span className="text-lg font-bold text-[#A8A49C] line-through decoration-[#D97757]/70">{p.oldPriceStr} جنيه</span>
              )}
              <span className="text-4xl font-extrabold text-[#1F1E1D] md:text-[2.75rem]">
                {p.priceStr} <span className="text-xl font-bold text-[#5E5D59]">جنيه</span>
              </span>
            </div>
            <LaunchLine text={p.launchLine} />
            <p className="mt-4 text-[15px] font-semibold leading-relaxed text-[#1F1E1D]">
              👤 سيشنات خاصة ليك لوحدك، في المواعيد اللي تناسبك
            </p>
            <div className="my-6 h-px bg-[#EFE9DF]" />
            <div className="flex-1">
              <CheckList items={PRIVATE_INCLUDES} />
            </div>
            <BookButton
              plan="private"
              groupFull={full}
              variant={full ? 'primary' : 'secondary'}
              className="mt-8 w-full py-4 text-lg"
            >
              احجز 1 على 1
            </BookButton>
          </div>
        </Reveal>
      </div>
      <p className="mt-8 text-center text-[15px] font-semibold text-[#5E5D59]">الدفع بإنستاباي أو فودافون كاش</p>
    </section>
  );
}

// -------------------------------------------------------------- FAQ ----

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="px-5 py-20 md:px-8 md:py-28">
      <SectionTitle kicker="أسئلة" title="أسئلة بتتسأل كتير" />
      <div className="mx-auto max-w-3xl space-y-3">
        {CLAUDE_FAQ.map((f, i) => {
          const isOpen = open === i;
          return (
            <div
              key={f.q}
              className={`overflow-hidden rounded-[18px] border bg-white transition-colors duration-200 ${
                isOpen ? 'border-[#F0C4B2]' : 'border-[#E8E1D6]'
              }`}
            >
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right text-base font-extrabold text-[#1F1E1D] md:px-6 md:text-lg"
              >
                {f.q}
                <ChevronDown
                  size={20}
                  className={`shrink-0 text-[#D97757] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="px-5 pb-5 leading-relaxed md:px-6">{f.a}</p>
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

// -------------------------------------------------------- final CTA ----

function FinalCta({ groupFull, pricing }: { groupFull: boolean; pricing: ClaudePricing }) {
  return (
    <section className="px-5 pb-16 md:px-8 md:pb-24">
      <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-[28px] bg-[#1F1E1D] px-6 py-16 text-center md:px-12 md:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_70%_at_50%_0%,rgba(217,119,87,0.35),transparent_70%)]"
        />
        <div className="relative">
          <h2 className="text-3xl font-extrabold leading-tight text-[#F5F1EA] md:text-5xl md:leading-tight">
            خلي <ClaudeWord className="font-normal text-[#E8957A]" /> يشتغل معاك، مش بس يجاوبك
          </h2>
          {groupFull ? (
            <>
              <BookButton plan="private" groupFull={groupFull} className="mt-10 px-9 py-4 text-lg">
                احجز 1 على 1 بـ {pricing.private.priceStr} جنيه
              </BookButton>
              <p className="mt-5 text-sm text-[#BDB8AE]">جروب {C.startDateAr} اكتمل</p>
            </>
          ) : (
            <>
              <BookButton plan="group" groupFull={groupFull} className="mt-10 px-9 py-4 text-lg">
                احجز مكانك بـ {pricing.group.priceStr} جنيه
              </BookButton>
              <p className="mt-5 text-sm">
                <Link
                  href={claudeCheckoutHref('private')}
                  className="text-[#BDB8AE] underline decoration-[#D97757]/60 underline-offset-4 transition-colors hover:text-white"
                >
                  أو احجز 1 على 1 بـ {pricing.private.priceStr} جنيه
                </Link>
              </p>
            </>
          )}
        </div>
      </Reveal>
    </section>
  );
}

// -------------------------------------------------------- mobile bar ----

function MobileBar({ groupFull, pricing }: { groupFull: boolean; pricing: ClaudePricing }) {
  const strike = 'text-[#A8A49C] line-through decoration-[#D97757]/70';
  const plan: ClaudePlan = groupFull ? 'private' : 'group';
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E8E1D6] bg-[#FBF9F5]/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(94,70,50,0.25)] md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="text-[15px] font-extrabold leading-tight text-[#1F1E1D]">
          {groupFull ? (
            <>
              {pricing.private.oldPriceStr && <span className={strike}>{pricing.private.oldPriceStr}</span>}{' '}
              {pricing.private.priceStr} جنيه · 1 على 1
            </>
          ) : (
            <>
              {pricing.group.oldPriceStr && <span className={strike}>{pricing.group.oldPriceStr}</span>}{' '}
              {pricing.group.priceStr} جنيه <span className="text-[#A8A49C]">·</span>{' '}
              <span className="font-bold text-[#5E5D59]">يبدأ {C.startDateAr}</span>
            </>
          )}
        </div>
        <BookButton plan={plan} groupFull={groupFull} className="shrink-0 px-5 py-3 text-base">
          {groupFull ? 'احجز 1 على 1' : 'احجز مكانك'}
        </BookButton>
      </div>
    </div>
  );
}
