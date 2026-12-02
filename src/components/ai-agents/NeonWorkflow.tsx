'use client';

// <NeonWorkflow /> — draws a list of nodes as a running AI workflow.
// Glass node cards connected by curved neon SVG paths, with a glowing data
// pulse that travels node → node in a loop. When the pulse reaches a node it
// lights up and a tiny status line types out under it.
// - Horizontal (zig-zag, right → left for RTL) when the container is wide,
//   vertical when narrow (mobile).
// - Pure SVG + framer-motion. The pulse is moved with refs inside a single
//   animation frame loop, so React only re-renders when a node changes state.
// - Pauses when off screen. Static, fully "done" version for reduced motion.

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useAnimationFrame, useInView, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

export interface WorkflowNode {
  icon: LucideIcon;
  label: string;
  /** Status line typed out under the node, e.g. "✓ done" */
  status?: string;
}

interface NeonWorkflowProps {
  nodes: WorkflowNode[];
  /** Small monospace label above the graph, e.g. "agent.running" */
  systemLabel?: string;
  /** Seconds the pulse takes between two nodes */
  segmentDuration?: number;
  /** Dim, non-interactive background variant */
  dim?: boolean;
  /** Container width (px) under which the layout switches to vertical */
  verticalBelow?: number;
  className?: string;
}

const CYAN = '#22D3EE';
const PURPLE = '#A855F7';
const LIME = '#A3E635';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type Point = { x: number; y: number };

interface Geometry {
  vertical: boolean;
  width: number;
  height: number;
  points: Point[];
  cardWidth: number;
  segments: string[];
}

function computeGeometry(n: number, width: number, verticalBelow: number): Geometry {
  const vertical = width < verticalBelow;
  const points: Point[] = [];
  const segments: string[] = [];

  if (vertical) {
    const rowH = 132;
    const height = n * rowH;
    const cx = width / 2;
    for (let i = 0; i < n; i++) points.push({ x: cx, y: rowH * (i + 0.5) });
    const amp = Math.min(70, width * 0.18);
    for (let i = 0; i < n - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const d = b.y - a.y;
      const s = i % 2 === 0 ? 1 : -1;
      segments.push(
        `M ${a.x} ${a.y} C ${a.x + amp * s} ${a.y + d * 0.45}, ${b.x - amp * s} ${b.y - d * 0.45}, ${b.x} ${b.y}`
      );
    }
    return { vertical, width, height, points, cardWidth: Math.min(width * 0.82, 300), segments };
  }

  // Horizontal zig-zag, flowing right → left (RTL)
  const height = Math.max(270, Math.min(width * 0.42, 360));
  const padPct = 0.9 / (n + 1);
  const pad = width * padPct;
  const step = (width - 2 * pad) / (n - 1);
  for (let i = 0; i < n; i++) {
    points.push({ x: width - pad - step * i, y: height * (i % 2 === 0 ? 0.27 : 0.73) });
  }
  for (let i = 0; i < n - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const mx = (a.x + b.x) / 2;
    segments.push(`M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`);
  }
  return {
    vertical,
    width,
    height,
    points,
    cardWidth: Math.min(2 * pad - 10, 200),
    segments,
  };
}

const DWELL = 0.55; // seconds the pulse rests on a node
const END_PAUSE = 1.6; // seconds after the last node before restarting

export function NeonWorkflow({
  nodes,
  systemLabel,
  segmentDuration = 1.15,
  dim = false,
  verticalBelow = 560,
  className = '',
}: NeonWorkflowProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const reduceMotion = useReducedMotion();
  const inView = useInView(containerRef, { margin: '100px' });

  const n = nodes.length;

  useIsoLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0].contentRect.width);
      setWidth((prev) => (Math.abs(prev - w) > 1 ? w : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(
    () => (width > 0 && n > 1 ? computeGeometry(n, width, verticalBelow) : null),
    [n, width, verticalBelow]
  );

  // ---- pulse animation -------------------------------------------------
  const segRefs = useRef<(SVGPathElement | null)[]>([]);
  const trailRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const lengthsRef = useRef<number[]>([]);
  const timeRef = useRef(0);
  const lastRef = useRef<number | null>(null);
  // reached = index of the last node the pulse has reached this loop (-1 = none)
  const [reached, setReached] = useState(-1);
  const [active, setActive] = useState(-1);
  const reachedRef = useRef(-1);
  const activeRef = useRef(-1);

  useEffect(() => {
    lengthsRef.current = segRefs.current.slice(0, n - 1).map((p) => p?.getTotalLength() ?? 0);
  }, [geo, n]);

  const cycle = n * DWELL + (n - 1) * segmentDuration + END_PAUSE;
  const running = !!geo && !reduceMotion && inView;

  useAnimationFrame((t) => {
    if (!running) {
      lastRef.current = null;
      return;
    }
    const dt = lastRef.current == null ? 0 : Math.min((t - lastRef.current) / 1000, 0.1);
    lastRef.current = t;
    timeRef.current = (timeRef.current + dt) % cycle;
    let time = timeRef.current;

    // Walk the schedule: dwell(0) seg(0) dwell(1) seg(1) ... dwell(n-1) endPause
    let node = -1;
    let seg = -1;
    let segProgress = 0;
    for (let i = 0; i < n; i++) {
      if (time < DWELL) {
        node = i;
        break;
      }
      time -= DWELL;
      if (i === n - 1) {
        node = n; // end pause
        break;
      }
      if (time < segmentDuration) {
        seg = i;
        segProgress = time / segmentDuration;
        break;
      }
      time -= segmentDuration;
    }

    const nowReached = node >= 0 ? Math.min(node, n - 1) : seg;
    const nowActive = node >= 0 && node < n ? node : -1;
    if (nowReached !== reachedRef.current) {
      reachedRef.current = nowReached;
      setReached(nowReached);
    }
    if (nowActive !== activeRef.current) {
      activeRef.current = nowActive;
      setActive(nowActive);
    }

    const dot = dotRef.current;
    const trail = trailRef.current;
    if (!dot || !trail) return;

    if (seg >= 0) {
      const path = segRefs.current[seg];
      const len = lengthsRef.current[seg] || 1;
      // ease in-out so the pulse accelerates away and lands softly
      const e = segProgress < 0.5 ? 2 * segProgress * segProgress : 1 - Math.pow(-2 * segProgress + 2, 2) / 2;
      const at = e * len;
      const p = path?.getPointAtLength(at);
      if (p) {
        dot.setAttribute('transform', `translate(${p.x} ${p.y})`);
        dot.style.opacity = '1';
      }
      const trailLen = Math.min(70, at);
      trail.setAttribute('d', path?.getAttribute('d') ?? '');
      trail.style.strokeDasharray = `${trailLen} ${len + 100}`;
      trail.style.strokeDashoffset = `${-(at - trailLen)}`;
      trail.style.opacity = '1';
    } else {
      // Resting on a node (hidden under the card) or in the end pause
      dot.style.opacity = '0';
      trail.style.opacity = '0';
    }
  });

  // reset per-loop node state when paused/out of view
  useEffect(() => {
    if (!running) {
      setActive(-1);
      activeRef.current = -1;
    }
  }, [running]);

  const staticMode = !!reduceMotion;
  const height = geo?.height ?? (n * 132);

  return (
    <div
      ref={containerRef}
      className={`relative w-full select-none ${dim ? 'pointer-events-none' : ''} ${className}`}
      style={{ height: geo ? geo.height : undefined, minHeight: geo ? undefined : 280 }}
      aria-hidden={dim || undefined}
      role={dim ? undefined : 'img'}
      aria-label={dim ? undefined : nodes.map((nd) => nd.label).join(' ← ')}
      dir="ltr"
    >
      {systemLabel && !dim && (
        <div className="absolute -top-7 right-0 flex items-center gap-2 font-mono text-[11px] tracking-wide text-cyan-300/80" dir="ltr">
          <span className="relative flex h-2 w-2">
            {!staticMode && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-60" />}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-400" />
          </span>
          {systemLabel}
        </div>
      )}

      {geo && (
        <svg
          className="absolute inset-0 overflow-visible"
          width={geo.width}
          height={height}
          viewBox={`0 0 ${geo.width} ${height}`}
          aria-hidden
        >
          <defs>
            <filter id={`glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id={`line-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={CYAN} />
              <stop offset="100%" stopColor={PURPLE} />
            </linearGradient>
          </defs>

          {geo.segments.map((d, i) => (
            <g key={i}>
              {/* faint wide glow under the line */}
              <path d={d} fill="none" stroke={`url(#line-${uid})`} strokeOpacity={0.08} strokeWidth={8} strokeLinecap="round" />
              <path
                ref={(el) => {
                  segRefs.current[i] = el;
                }}
                d={d}
                fill="none"
                stroke={`url(#line-${uid})`}
                strokeOpacity={staticMode || reached > i ? 0.55 : 0.22}
                strokeWidth={1.5}
                strokeLinecap="round"
                style={{ transition: 'stroke-opacity 400ms ease' }}
              />
            </g>
          ))}

          {!staticMode && (
            <>
              <path
                ref={trailRef}
                fill="none"
                stroke={CYAN}
                strokeWidth={3}
                strokeLinecap="round"
                filter={`url(#glow-${uid})`}
                style={{ opacity: 0 }}
              />
              <g ref={dotRef} style={{ opacity: 0 }} filter={`url(#glow-${uid})`}>
                <circle r={9} fill={CYAN} opacity={0.35} />
                <circle r={4.5} fill="#ECFEFF" />
              </g>
            </>
          )}
        </svg>
      )}

      {geo &&
        nodes.map((node, i) => {
          const pt = geo.points[i];
          const isActive = active === i;
          const isDone = staticMode || reached >= i;
          return (
            <NodeCard
              key={`${node.label}-${i}`}
              node={node}
              index={i}
              x={pt.x}
              y={pt.y}
              width={geo.cardWidth}
              active={isActive}
              done={isDone}
              staticMode={staticMode}
              dim={dim}
            />
          );
        })}
    </div>
  );
}

function NodeCard({
  node,
  index,
  x,
  y,
  width,
  active,
  done,
  staticMode,
  dim,
}: {
  node: WorkflowNode;
  index: number;
  x: number;
  y: number;
  width: number;
  active: boolean;
  done: boolean;
  staticMode: boolean;
  dim: boolean;
}) {
  const Icon = node.icon;
  const status = node.status ?? '✓ done';
  const accent = index % 2 === 0 ? CYAN : PURPLE;

  return (
    <div
      className="absolute"
      style={{ left: x, top: y, width, transform: 'translate(-50%, -50%)' }}
      dir="rtl"
    >
      <div
        className="relative rounded-2xl border px-3 py-2.5 transition-[box-shadow,border-color,transform] duration-300"
        style={{
          background: 'rgba(10, 12, 22, 0.88)',
          borderColor: active ? accent : done ? 'rgba(163, 230, 53, 0.35)' : 'rgba(34, 211, 238, 0.18)',
          boxShadow: active
            ? `0 0 0 1px ${accent}55, 0 0 28px ${accent}66, inset 0 0 18px ${accent}22`
            : '0 8px 24px rgba(0,0,0,0.35)',
          transform: active ? 'scale(1.05)' : 'scale(1)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-300"
            style={{
              background: active ? `${accent}26` : 'rgba(255,255,255,0.04)',
              color: active ? accent : done ? LIME : 'rgba(226,232,240,0.75)',
              boxShadow: active ? `0 0 14px ${accent}55` : 'none',
            }}
          >
            <Icon size={18} strokeWidth={2} />
          </span>
          <span className={`text-[13px] font-semibold leading-snug ${dim ? 'text-white/70' : 'text-white/90'}`}>
            {node.label}
          </span>
        </div>
        <div className="mt-1.5 h-4 font-mono text-[10.5px] leading-4 text-lime-300" dir="ltr" style={{ textAlign: 'left' }}>
          {staticMode ? (
            <span>{status}</span>
          ) : done ? (
            <TypeOut key={`on-${index}`} text={status} />
          ) : (
            <span className="text-white/25">waiting…</span>
          )}
        </div>
      </div>
    </div>
  );
}

function TypeOut({ text }: { text: string }) {
  const chars = Array.from(text);
  return (
    <span aria-label={text}>
      {chars.map((c, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 + i * 0.035, duration: 0.01 }}
        >
          {c}
        </motion.span>
      ))}
    </span>
  );
}
