'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { DEPARTMENTS } from '../../data/corporate';

// Square map: SVG (0..100 units) for lines and pulses, HTML pills on top for the
// Arabic labels. Positions are percentages so both layers line up at any size.
const C = 50;
const R = 36;
const NODES = DEPARTMENTS.map((d, i) => {
  const a = ((-90 + i * 60) * Math.PI) / 180;
  return { ...d, x: C + R * Math.cos(a), y: C + R * Math.sin(a) };
});

const STEP_MS = 1700;

export function CompanyMap() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % NODES.length), STEP_MS);
    return () => window.clearInterval(id);
  }, [reduce]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px] select-none" aria-hidden>
      {/* soft glow behind the map */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(29,78,216,0.35),transparent_70%)] blur-2xl" />

      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <radialGradient id="cm-pulse">
            <stop offset="0%" stopColor="#FFD9C9" />
            <stop offset="60%" stopColor="#D97757" />
            <stop offset="100%" stopColor="#D97757" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* faint orbit rings */}
        <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.25" />
        <circle cx={C} cy={C} r={R * 0.55} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.25" strokeDasharray="0.8 1.6" />

        {NODES.map((n, i) => {
          const lit = !reduce && i === active;
          return (
            <g key={n.id}>
              <line x1={C} y1={C} x2={n.x} y2={n.y} stroke="rgba(147,180,255,0.18)" strokeWidth="0.35" />
              <motion.line
                x1={C}
                y1={C}
                x2={n.x}
                y2={n.y}
                stroke="#D97757"
                strokeWidth="0.45"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: lit || reduce ? 0.9 : 0.25 }}
                transition={{ pathLength: { duration: 1, delay: 0.3 + i * 0.12 }, opacity: { duration: 0.5 } }}
              />
              {!reduce && (
                <motion.circle
                  r="1.3"
                  fill="url(#cm-pulse)"
                  initial={{ cx: C, cy: C, opacity: 0 }}
                  animate={{ cx: [C, n.x], cy: [C, n.y], opacity: [0, 1, 1, 0] }}
                  transition={{
                    duration: 1.4,
                    ease: 'easeInOut',
                    repeat: Infinity,
                    repeatDelay: STEP_MS / 1000 * 2 - 1.4 + (i % 3) * 0.35,
                    delay: 1.2 + i * 0.45,
                  }}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* center node */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        {!reduce && (
          <motion.span
            className="absolute inset-0 rounded-full bg-[#1D4ED8]"
            animate={{ scale: [1, 1.7], opacity: [0.45, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <div className="relative flex h-[86px] w-[86px] items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-[#2B5CF0] to-[#0E2A78] text-base font-extrabold text-white shadow-[0_0_40px_rgba(29,78,216,0.7),inset_0_1px_0_rgba(255,255,255,0.35)] sm:h-[104px] sm:w-[104px] sm:text-lg">
          شركتك
        </div>
      </div>

      {/* department nodes */}
      {NODES.map((n, i) => {
        const lit = !reduce && i === active;
        return (
          <div
            key={n.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            <div
              className={`relative whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] font-bold transition-all duration-500 sm:px-3.5 sm:py-2 sm:text-[13px] ${
                lit
                  ? 'border-[#D97757] bg-[#D97757]/15 text-white shadow-[0_0_24px_rgba(217,119,87,0.55)]'
                  : 'border-white/15 bg-[#0F2350]/90 text-white/80'
              }`}
            >
              <span
                className={`me-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle transition-colors duration-500 ${
                  lit ? 'bg-[#D97757]' : 'bg-[#4F7BFF]'
                }`}
              />
              {n.name}
            </div>
            <motion.div
              initial={false}
              animate={{ opacity: lit ? 1 : 0, y: lit ? 0 : -4 }}
              transition={{ duration: 0.35 }}
              className={`pointer-events-none absolute left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-md bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#0B1B3F] shadow-lg sm:text-[11px] ${
                n.y > C ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
              }`}
            >
              <Check size={12} strokeWidth={1.75} className="text-[#D97757]" aria-hidden />
              سيستم شغال
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
