'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { scrollToProgress, useElementSize, useIsDesktop } from './hooks';

export type WheelItem = { key: string; title: string; subtitle: string; icon: React.ReactNode };

const STEP = 24; // degrees between neighbouring items on the wheel

function WheelSpoke({
  item, index, active, geom, current, onPick,
}: {
  item: WheelItem;
  index: number;
  active: MotionValue<number>;
  geom: MotionValue<{ cx: number; cy: number; r: number }>;
  current: boolean;
  onPick: (i: number) => void;
}) {
  // phi: 0 is the right-hand point of the wheel, where the active item sits.
  const phi = useTransform(active, (a) => (index - a) * STEP);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pos = useTransform([phi, geom] as any, ([p, g]: [number, { cx: number; cy: number; r: number }]) => {
    const rad = (p * Math.PI) / 180;
    const { cx, cy, r } = g;
    return { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r };
  });
  const x = useTransform(pos, (v) => v.x);
  const y = useTransform(pos, (v) => v.y);
  const scale = useTransform(phi, (p) => Math.max(0.7, 1.08 - Math.abs(p) / 160));
  const opacity = useTransform(phi, (p) => Math.max(0, 1 - Math.max(0, Math.abs(p) - 40) / 70));
  const zIndex = useTransform(phi, (p) => 100 - Math.round(Math.abs(p)));

  return (
    // The wrapper carries the position and scale; the button inside is centred on that point.
    <motion.div style={{ x, y, scale, opacity, zIndex }} className="absolute left-0 top-0 will-change-transform">
      <button
        type="button"
        onClick={() => onPick(index)}
        className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-3 rounded-full pl-2 pr-5 py-2 text-left shadow-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
          current ? 'bg-emerald-600 text-white' : 'bg-white text-[#1d1d1f] hover:bg-emerald-50'
        }`}
      >
        <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 [&>svg]:w-5 [&>svg]:h-5 ${current ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-600'}`}>{item.icon}</span>
        <span className="text-sm font-semibold whitespace-nowrap">{item.title}</span>
      </button>
    </motion.div>
  );
}

function WheelStage({
  items, eyebrow, heading, intro, renderDetail, id,
}: {
  items: WheelItem[];
  eyebrow: string;
  heading: React.ReactNode;
  intro: string;
  renderDetail: (item: WheelItem, index: number) => React.ReactNode;
  id?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [stageRef, size] = useElementSize<HTMLDivElement>();
  const [current, setCurrent] = useState(0);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);
  const count = items.length;

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const active = useTransform(smooth, (p) => p * (count - 1));
  useMotionValueEvent(active, 'change', (a) => setCurrent(Math.max(0, Math.min(count - 1, Math.round(a)))));

  // The wheel is centred left of the active point, so only its right-hand arc is on screen.
  const geom = useMotionValue({ cx: 300, cy: 460, r: 420 });
  useEffect(() => {
    if (!size.height) return;
    const r = Math.min(size.height * 0.46, 440);
    const reach = Math.min(size.width * 0.38, 600); // x where the active item sits
    geom.set({ cx: reach - r, cy: size.height * 0.52, r });
  }, [size.width, size.height, geom]);

  const go = (i: number) => scrollToProgress(sectionRef.current, Math.max(0, Math.min(count - 1, i)) / Math.max(1, count - 1));
  const barWidth = useTransform(smooth, (p) => `${p * 100}%`);

  return (
    <section id={id} ref={sectionRef} className="relative bg-white" style={{ height: `${120 + count * 34}vh` }}>
      <div
        ref={stageRef}
        className="sticky top-0 h-screen overflow-hidden"
        // Dragging on the wheel side turns it: the drag is passed on to the page scroll that drives the wheel.
        onPointerDown={(e) => { if (e.clientX < window.innerWidth * 0.5) drag.current = { y: e.clientY, moved: false }; }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || e.buttons !== 1) return;
          const dy = e.clientY - d.y;
          if (Math.abs(dy) < 4 && !d.moved) return;
          d.moved = true;
          d.y = e.clientY;
          window.scrollBy({ top: -dy * 2.2, behavior: 'instant' as ScrollBehavior });
        }}
        onPointerUp={() => { setTimeout(() => { drag.current = null; }, 0); }}
        onPointerLeave={() => { drag.current = null; }}
        onClickCapture={(e) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault(); } }}
      >
        {/* the wheel: ring and ticks, then the spokes */}
        <motion.svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden>
          <motion.circle
            cx={useTransform(geom, (g) => g.cx)}
            cy={useTransform(geom, (g) => g.cy)}
            r={useTransform(geom, (g) => g.r)}
            fill="none"
            stroke="rgba(16,185,129,0.25)"
            strokeWidth="1.5"
            strokeDasharray="2 10"
          />
          <motion.circle
            cx={useTransform(geom, (g) => g.cx)}
            cy={useTransform(geom, (g) => g.cy)}
            r={useTransform(geom, (g) => Math.max(0, g.r - 70))}
            fill="none"
            stroke="rgba(0,0,0,0.05)"
            strokeWidth="1"
          />
        </motion.svg>
        <div className="absolute inset-0">
          {items.map((item, i) => (
            <WheelSpoke key={item.key} item={item} index={i} active={active} geom={geom} current={i === current} onPick={go} />
          ))}
        </div>

        {/* the core: a large minimal mark of the active principle */}
        <motion.div
          className="absolute z-[105] pointer-events-none"
          style={{ x: useTransform(geom, (g) => g.cx), y: useTransform(geom, (g) => g.cy) }}
        >
          <div className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3 w-52">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, scale: 0.8, rotate: -12 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.28 }}
                className="flex flex-col items-center gap-3"
              >
                <span className="w-32 h-32 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm [&>svg]:w-14 [&>svg]:h-14 [&>svg]:stroke-[1.25]">
                  {items[current].icon}
                </span>
                <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-emerald-700/70 text-center">
                  {items[current].title}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* a pointer at the active position */}
        <motion.div
          className="absolute z-[110] w-2.5 h-2.5 rounded-full bg-emerald-600 ring-4 ring-emerald-600/20"
          style={{ x: useTransform(geom, (g) => g.cx + g.r + 6), y: useTransform(geom, (g) => g.cy - 5) }}
        />

        {/* heading, then the active principle */}
        <div className="absolute right-6 xl:right-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] top-[84px] bottom-6 w-[46%] max-w-xl z-[115] flex flex-col gap-5">
          <div className="shrink-0">
            <p className="text-sm font-medium text-emerald-600 mb-2">{eyebrow}</p>
            <h2 className="text-4xl xl:text-5xl font-bold text-[#1d1d1f] tracking-tight leading-[1.05]">{heading}</h2>
            <p className="text-base text-[#6e6e73] mt-3">{intro}</p>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto rounded-3xl bg-[#f5f5f7] border border-black/5 p-6 xl:p-7">
            <div className="flex items-center justify-between text-xs text-[#86868b] mb-4">
              <span className="font-medium text-[#1d1d1f]">{String(current + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
              <span className="w-32 h-0.5 rounded bg-black/10 overflow-hidden"><motion.span className="block h-full bg-emerald-600" style={{ width: barWidth }} /></span>
            </div>
            {renderDetail(items[current], current)}
          </div>
        </div>
      </div>
    </section>
  );
}

type Props = React.ComponentProps<typeof WheelStage>;

/** Desktop: scroll turns the wheel. Phones and tablets: a tidy accordion of the same content. */
export default function WheelCarousel(props: Props) {
  const desktop = useIsDesktop(1100);
  const [open, setOpen] = useState<number | null>(0);
  if (desktop === null) return <section id={props.id} className="min-h-[60vh] bg-white" />;
  if (desktop) return <WheelStage {...props} />;
  return (
    <section id={props.id} className="py-16 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <p className="text-sm font-medium text-emerald-600 mb-3">{props.eyebrow}</p>
        <h2 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] tracking-tight mb-3">{props.heading}</h2>
        <p className="text-[#6e6e73] mb-8">{props.intro}</p>
        <div className="space-y-3">
          {props.items.map((item, i) => (
            <div key={item.key} className="rounded-2xl border border-black/5 bg-[#f5f5f7] overflow-hidden">
              <button type="button" onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center gap-3 p-4 text-left" aria-expanded={open === i}>
                <span className="w-10 h-10 rounded-full bg-white text-emerald-600 flex items-center justify-center shrink-0 [&>svg]:w-5 [&>svg]:h-5">{item.icon}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-[#1d1d1f]">{item.title}</span>
                  <span className="block text-xs text-[#6e6e73] line-clamp-1">{item.subtitle}</span>
                </span>
                <ChevronDown className={`w-4 h-4 text-[#86868b] transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && <div className="px-4 pb-5">{props.renderDetail(item, i)}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
