'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { trackAiAgentsInitiateCheckout } from '../data/aiAgentsCourse';
import { claudeCheckoutHref, trackClaudeInitiateCheckout } from '../data/claudeCourse';
import { CORPORATE, scrollToId, trackCorporateScheduleIntent } from '../data/corporate';

export function FloatingNav() {
  const router = useRouter();
  const pathname = usePathname();

  // checkout pages get the same navbar as their course page
  const isClaudeCheckout = pathname === '/claude-course-checkout';
  const isClaude = pathname === '/claude-course' || isClaudeCheckout;
  const isLight = pathname === '/real-estate' || pathname === '/web-creation' || isClaude;

  const isAiAgentsCheckout = pathname === '/ai-agents-checkout';
  const isAiAgents = pathname === '/ai-agents' || isAiAgentsCheckout;
  // accent for light pages: warm terracotta on /claude-course, green elsewhere
  const lightAccent = isClaude ? 'text-[#C2603F]' : 'text-[#00944d]';
  const isBusiness = pathname === CORPORATE.pagePath;

  const handleJoinNow = () => {
    if (isBusiness) {
      trackCorporateScheduleIntent('navbar');
      scrollToId(CORPORATE.bookingId);
    } else if (isClaudeCheckout) {
      // already on the checkout: stay on it, keep the current plan, no second InitiateCheckout
      const plan = new URLSearchParams(window.location.search).get('plan') === 'private' ? 'private' : 'group';
      router.push(claudeCheckoutHref(plan));
    } else if (isAiAgentsCheckout) {
      router.push('/ai-agents-checkout');
    } else if (isClaude) {
      // the checkout switches to 1-on-1 by itself if the group is full
      trackClaudeInitiateCheckout('group');
      // client-side navigation so the page (and the pixel requests) aren't torn down
      router.push(claudeCheckoutHref('group'));
    } else if (isAiAgents) {
      trackAiAgentsInitiateCheckout();
      window.location.href = '/ai-agents-checkout';
    } else if (pathname === '/web-creation') {
      window.location.href = '/web-creation-checkout';
    } else if (pathname === '/real-estate') {
      window.location.href = '/real-estate-checkout';
    } else if (pathname === '/v2' || pathname === '/ai-content') {
      window.location.href = '/checkout';
    } else {
      router.push('/ai-content');
    }
  };

  return (
    <div className="fixed top-0 left-0 w-full z-50 flex justify-center pt-14 px-4">
      <nav
        className={`w-full max-w-4xl flex items-center justify-between gap-4 pl-4 pr-3 py-3 rounded-full border ${isLight ? 'border-gray-200' : 'border-white/10'}`}
        style={{
          background: isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(10, 15, 35, 0.92)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: isLight ? '0 4px 20px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.6)' : '0 4px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.07)',
        }}
      >
        {/* Left: Logo + name */}
        <Link href="/" className="shrink-0 flex items-center gap-2 cursor-pointer">
          <div className="flex items-center justify-center">
            <img src="/logo.png" alt="AI Career School" className={`object-contain ${isLight ? '' : 'drop-shadow-[0_0_6px_rgba(255,255,255,0.4)]'}`} style={{ width: '48px', height: '48px' }} />
          </div>
          <span className={`hidden sm:block font-outfit font-bold text-sm tracking-tight whitespace-nowrap ${isLight ? 'text-gray-900' : 'text-white/80'}`}>AI Career School</span>
        </Link>

        {/* B2B page link */}
        {!isBusiness && (
          <Link
            href={CORPORATE.pagePath}
            className={`shrink-0 rounded-full px-2.5 py-1 text-[13px] font-bold transition-colors sm:px-3 ${
              isLight ? 'text-gray-700 hover:bg-gray-100 hover:text-gray-900' : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            للشركات
          </Link>
        )}

        {/* Center: scrolling marquee */}
        <div className="flex-1 overflow-hidden mx-3 min-w-0" style={{ direction: 'ltr' }}>
          <motion.div
            className="flex whitespace-nowrap font-inter text-[13px] font-medium uppercase tracking-widest w-max"
            animate={{ x: ["0%", "-50%"] }}
            transition={{
              x: {
                repeat: Infinity,
                repeatType: "loop",
                duration: 18,
                ease: "linear",
              },
            }}
          >
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex">
                {isBusiness ? (
                  <>
                    <span className="mx-3 text-white/70">AI TRANSFORMATION FOR COMPANIES</span>
                    <span className="mx-3 text-white/30">•</span>
                    <span className="mx-3 text-[#F0A285]">بنعلّم · بنبني · بنطوّر</span>
                    <span className="mx-3 text-white/30">•</span>
                    <span className="mx-3 text-white/70">مكالمة استشارية مجانية</span>
                    <span className="mx-3 text-white/30">•</span>
                  </>
                ) : (
                <>
                <span className={`mx-3 ${isLight ? 'text-gray-600' : 'text-white/70'}`}>Join</span>
                <span className={`font-bold mx-1 ${isLight ? lightAccent : 'text-blue-400'}`}>1,200+</span>
                <span className={`mx-1 ${isLight ? 'text-gray-600' : 'text-white/70'}`}>{pathname === '/real-estate' ? 'AGENTS' : 'students'}</span>
                <span className={`mx-3 ${isLight ? 'text-gray-300' : 'text-white/30'}`}>•</span>
                <span className={`mx-3 ${isLight ? lightAccent : 'text-neongreen'}`}>{pathname === '/real-estate' ? 'اهم أداة للسمسار في 2026' : pathname === '/web-creation' ? 'ابني وبيع المواقع في 2026' : isAiAgents ? 'AI Agents شغالة 24 ساعة' : isClaude ? 'Claude من الصفر للاحتراف' : 'اهم مهارة في 2026'}</span>
                <span className={`mx-3 ${isLight ? 'text-gray-300' : 'text-white/30'}`}>•</span>
                <span className={`mx-3 ${isLight ? 'text-gray-600' : 'text-white/70'}`}>{isAiAgents || isClaude ? 'LIVE COURSE — LIMITED SEATS' : 'ENROLLMENT NOW OPEN'}</span>
                <span className={`mx-3 ${isLight ? 'text-gray-300' : 'text-white/30'}`}>•</span>
                <span className={`font-bold mx-1 ${isLight ? lightAccent : 'text-blue-400'}`}>{pathname === '/real-estate' ? 'اكثر من 1,200 سمسار' : 'اكثر من 1,200 طالب'}</span>
                <span className={`mx-3 ${isLight ? 'text-gray-300' : 'text-white/30'}`}>•</span>
                </>
                )}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right: JOIN NOW button */}
        <button
          onClick={handleJoinNow}
          className={`shrink-0 text-white font-bold px-6 py-2.5 rounded-full text-sm tracking-widest uppercase transition-all duration-200 active:scale-95 font-inter ${
            isClaude || isBusiness
              ? 'bg-[#D97757] hover:bg-[#C2603F] shadow-[0_6px_18px_-6px_rgba(217,119,87,0.7)]'
              : isLight
              ? 'bg-[#00944d] hover:bg-[#007a3e] shadow-[0_0_20px_rgba(0,148,77,0.3)] hover:shadow-[0_0_28px_rgba(0,148,77,0.5)]'
              : 'bg-blue-500 hover:bg-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.5)] hover:shadow-[0_0_28px_rgba(59,130,246,0.7)]'
          }`}
        >
          {isBusiness ? 'احجز مكالمة' : isAiAgents || isClaude ? 'احجز مكانك' : pathname === '/v2' || pathname === '/ai-content' || pathname === '/real-estate' || pathname === '/web-creation' ? 'إشترك الآن' : 'JOIN NOW'}
        </button>
      </nav>
    </div>
  );
}
