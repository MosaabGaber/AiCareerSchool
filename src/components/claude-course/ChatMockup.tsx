'use client';

// Hero visual: a chat window built in HTML/CSS. The user's message types out,
// the reply streams in, then three result cards pop in one by one. Loops
// slowly, only while on screen. With reduced motion it shows the final state.

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUp, Sparkles } from 'lucide-react';

const USER_MSG = 'اعملي موقع لمطعمي واكتبلي 5 بوستات للأسبوع ده';
const REPLY = 'تمام 👌 عملتلك موقع للمطعم فيه المنيو والعنوان، وكتبتلك 5 بوستات للأسبوع، وكمان عدّلتلك فيديو قصير تنزله مع أول بوست:';
const REPLY_WORDS = REPLY.split(' ');
const RESULTS = [
  { icon: '🌐', label: 'موقع جاهز' },
  { icon: '✍️', label: '5 بوستات' },
  { icon: '🎬', label: 'فيديو متعدّل' },
];

type State = {
  typed: number; // chars typed in the input
  sent: boolean;
  thinking: boolean;
  words: number; // reply words streamed
  cards: number;
};

const EMPTY: State = { typed: 0, sent: false, thinking: false, words: 0, cards: 0 };
const FINAL: State = {
  typed: USER_MSG.length,
  sent: true,
  thinking: false,
  words: REPLY_WORDS.length,
  cards: RESULTS.length,
};

export function ChatMockup() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-10% 0px' });
  const [s, setS] = useState<State>(EMPTY);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (reduce) {
      setS(FINAL);
      return;
    }
    if (!inView) return;

    let cancelled = false;
    const sleep = (ms: number) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (cancelled ? reject(new Error('cancelled')) : resolve()), ms)
      );

    const run = async () => {
      // eslint-disable-next-line no-constant-condition
      while (true) {
        setFading(false);
        setS(EMPTY);
        await sleep(900);
        for (let i = 1; i <= USER_MSG.length; i++) {
          setS((p) => ({ ...p, typed: i }));
          await sleep(USER_MSG[i - 1] === ' ' ? 90 : 55);
        }
        await sleep(450);
        setS((p) => ({ ...p, sent: true }));
        await sleep(500);
        setS((p) => ({ ...p, thinking: true }));
        await sleep(1300);
        setS((p) => ({ ...p, thinking: false }));
        for (let i = 1; i <= REPLY_WORDS.length; i++) {
          setS((p) => ({ ...p, words: i }));
          await sleep(85);
        }
        await sleep(400);
        for (let i = 1; i <= RESULTS.length; i++) {
          setS((p) => ({ ...p, cards: i }));
          await sleep(550);
        }
        await sleep(4200);
        setFading(true);
        await sleep(600);
      }
    };
    run().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [inView, reduce]);

  const inputText = s.sent ? '' : USER_MSG.slice(0, s.typed);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[520px]" dir="rtl">
      {/* soft peach glow behind the window */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 rounded-[40px] bg-[radial-gradient(60%_60%_at_50%_40%,rgba(217,119,87,0.22),transparent_70%)]"
      />

      <div
        className="relative overflow-hidden rounded-[24px] border border-[#E8E1D6] bg-white shadow-[0_1px_2px_rgba(31,30,29,0.04),0_24px_60px_-20px_rgba(94,70,50,0.28)]"
        role="img"
        aria-label={`مثال: محادثة مع Claude. الطلب: ${USER_MSG}. النتيجة: موقع جاهز، 5 بوستات، وفيديو متعدّل.`}
      >
        {/* window bar */}
        <div className="flex items-center justify-between border-b border-[#EFE9DF] bg-[#FBF9F5] px-4 py-3">
          <div className="flex items-center gap-1.5" dir="ltr">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E8E1D6]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#E8E1D6]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#E8E1D6]" />
          </div>
          <span className="text-xs font-semibold text-[#8A8780]">محادثة جديدة</span>
          <span className="claude-serif text-sm text-[#1F1E1D]">Claude</span>
        </div>

        {/* messages */}
        <motion.div
          animate={{ opacity: fading ? 0 : 1 }}
          transition={{ duration: 0.5 }}
          className="flex h-[330px] flex-col gap-4 px-4 pt-5 sm:h-[350px] sm:px-5"
        >
          <AnimatePresence>
            {s.sent && (
              <motion.div
                key="user"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="max-w-[85%] self-end rounded-2xl rounded-bl-md bg-[#F3EEE6] px-4 py-2.5 text-[15px] leading-relaxed text-[#1F1E1D]"
              >
                {USER_MSG}
              </motion.div>
            )}
          </AnimatePresence>

          {(s.thinking || s.words > 0) && (
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D97757] text-white">
                <Sparkles size={15} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                {s.thinking ? (
                  <div className="flex h-7 items-center gap-1" aria-hidden>
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-[#D97757]"
                        animate={{ opacity: [0.25, 1, 0.25] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-[15px] leading-relaxed text-[#3D3C39]">
                    {REPLY_WORDS.slice(0, s.words).join(' ')}
                    {s.words < REPLY_WORDS.length && (
                      <span className="mr-0.5 inline-block h-4 w-[3px] translate-y-0.5 rounded-full bg-[#D97757]" />
                    )}
                  </p>
                )}

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {RESULTS.map((r, i) => (
                    <AnimatePresence key={r.label}>
                      {s.cards > i && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.85, y: 8 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                          className="flex flex-col items-center gap-1 rounded-xl border border-[#F3D3C5] bg-[#FBE9E1] px-1 py-2.5 text-center"
                        >
                          <span className="text-xl leading-none">{r.icon}</span>
                          <span className="text-[12px] font-bold leading-tight text-[#1F1E1D] sm:text-[13px]">{r.label}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* input bar */}
        <div className="border-t border-[#EFE9DF] p-3">
          <div className="flex items-end gap-2 rounded-2xl border border-[#E8E1D6] bg-[#FBF9F5] py-2 pl-2 pr-4">
            <div className="min-h-[48px] min-w-0 flex-1 py-0.5 text-[15px] leading-[22px] text-[#1F1E1D]">
              {inputText ? (
                <>
                  {inputText}
                  <span className="claude-caret mr-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-[#1F1E1D]" />
                </>
              ) : (
                <span className="text-[#A8A49C]">اكتب لـ Claude…</span>
              )}
            </div>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white transition-colors duration-300 ${
                inputText ? 'bg-[#D97757]' : 'bg-[#E8C5B6]'
              }`}
            >
              <ArrowUp size={17} strokeWidth={2.4} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
