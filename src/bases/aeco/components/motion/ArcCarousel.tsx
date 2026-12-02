'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { scrollToProgress, useElementSize, useIsDesktop } from './hooks';

export type ArcItem = {
  key: string;
  title: string;
  tag: string;
  image: string;
  icon: React.ReactNode;
};

const CARD_W = 270;
const CARD_H = 176;
const STEP = 21; // degrees between neighbouring cards on the rim

type Geom = { cx: number; cy: number; r: number };

function ArcCard({
  item, index, count, active, geom, current, onPick,
}: {
  item: ArcItem; index: number; count: number; active: MotionValue<number>; geom: MotionValue<Geom>; current: boolean; onPick: (i: number) => void;
}) {
  // Signed distance round the loop, so cards leaving one side come back on the other.
  const d = useTransform(active, (a) => {
    let v = (((index - a) % count) + count) % count;
    if (v > count / 2) v -= count;
    return v;
  });
  const phi = useTransform(d, (v) => v * STEP); // 0 is the equator: the flat card on the right of the wheel
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pos = useTransform([phi, geom] as any, ([p, g]: [number, Geom]) => {
    const rad = (p * Math.PI) / 180;
    return { x: g.cx + Math.cos(rad) * g.r, y: g.cy + Math.sin(rad) * g.r };
  });
  const x = useTransform(pos, (v) => v.x);
  const y = useTransform(pos, (v) => v.y);
  const scale = useTransform(d, (v) => Math.max(0.78, 1.04 - Math.abs(v) * 0.09));
  const opacity = useTransform(d, (v) => Math.max(0, 1 - Math.max(0, Math.abs(v) - 2.2) * 0.9));
  const zIndex = useTransform(d, (v) => 100 - Math.round(Math.abs(v) * 10));

  return (
    <motion.div style={{ x, y, opacity, zIndex }} className="absolute left-0 top-0 will-change-transform">
      <motion.button
        type="button"
        onClick={() => onPick(index)}
        aria-label={item.title}
        style={{ rotate: phi, scale, width: CARD_W, height: CARD_H, marginLeft: -CARD_W / 2, marginTop: -CARD_H / 2 }}
        className={`absolute rounded-3xl overflow-hidden text-left shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
          current ? 'ring-2 ring-emerald-500' : 'ring-1 ring-black/5'
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center text-white [&>svg]:w-[18px] [&>svg]:h-[18px]">{item.icon}</div>
      </motion.button>
    </motion.div>
  );
}

function ArcStage({
  items, eyebrow, heading, intro, renderDetail, id,
}: {
  items: ArcItem[];
  eyebrow: string;
  heading: React.ReactNode;
  intro: string;
  renderDetail: (item: ArcItem, index: number) => React.ReactNode;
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

  // The wheel's hub sits off the left edge of the screen; the equator card is the point of the rim nearest the text.
  const geom = useMotionValue<Geom>({ cx: -100, cy: 450, r: 560 });
  const eqX = Math.min(size.width * 0.34, 520);
  useEffect(() => {
    if (!size.height) return;
    const r = Math.min(size.height * 0.64, 600);
    geom.set({ cx: eqX - r, cy: size.height * 0.52, r });
  }, [size.width, size.height, eqX, geom]);

  const go = (i: number) => scrollToProgress(sectionRef.current, Math.max(0, Math.min(count - 1, i)) / Math.max(1, count - 1));
  const barWidth = useTransform(smooth, (p) => `${p * 100}%`);

  return (
    <section id={id} ref={sectionRef} className="relative bg-[#f5f5f7]" style={{ height: `${130 + count * 40}vh` }}>
      <div
        ref={stageRef}
        className="sticky top-0 h-screen overflow-hidden"
        // Dragging on the wheel side turns it (passed on to the page scroll that drives it).
        onPointerDown={(e) => { if (e.clientX < eqX + CARD_W) drag.current = { y: e.clientY, moved: false }; }}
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
        <motion.svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden>
          <motion.circle
            cx={useTransform(geom, (g) => g.cx)}
            cy={useTransform(geom, (g) => g.cy)}
            r={useTransform(geom, (g) => g.r)}
            fill="none"
            stroke="rgba(16,185,129,0.3)"
            strokeWidth="1.5"
            strokeDasharray="2 10"
          />
          <motion.circle
            cx={useTransform(geom, (g) => g.cx)}
            cy={useTransform(geom, (g) => g.cy)}
            r={useTransform(geom, (g) => Math.max(0, g.r - 140))}
            fill="none"
            stroke="rgba(0,0,0,0.05)"
            strokeWidth="1"
          />
        </motion.svg>

        <div className="absolute inset-0">
          {items.map((item, i) => (
            <ArcCard key={item.key} item={item} index={i} count={count} active={active} geom={geom} current={i === current} onPick={go} />
          ))}
        </div>

        {/* beside the flat card: number, title and what to do with it */}
        <div
          className="absolute top-[84px] bottom-6 right-6 xl:right-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] z-[130] flex flex-col gap-4"
          style={{ left: eqX + CARD_W / 2 + 56 }}
        >
          <div className="shrink-0 max-w-xl">
            <p className="text-sm font-medium text-emerald-600 mb-2">{eyebrow}</p>
            <h2 className="text-4xl xl:text-5xl font-bold text-[#1d1d1f] tracking-tight leading-[1.05]">{heading}</h2>
            <p className="text-base text-[#6e6e73] mt-3">{intro}</p>
          </div>
          <div className="min-h-0 max-w-xl overflow-y-auto rounded-3xl bg-white border border-black/5 shadow-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold tabular-nums text-[#1d1d1f]">{String(current + 1).padStart(2, '0')} <span className="text-[#86868b] font-medium">/ {String(count).padStart(2, '0')}</span></span>
              <div className="flex items-center gap-2">
                <span className="w-24 h-0.5 rounded bg-black/10 overflow-hidden mr-2"><motion.span className="block h-full bg-emerald-600" style={{ width: barWidth }} /></span>
                <button type="button" onClick={() => go(current - 1)} disabled={current === 0} aria-label="Previous" className="w-9 h-9 rounded-full border border-black/10 hover:bg-black/5 disabled:opacity-30 flex items-center justify-center transition-colors">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => go(current + 1)} disabled={current === count - 1} aria-label="Next" className="w-9 h-9 rounded-full bg-[#1d1d1f] text-white hover:bg-black disabled:opacity-30 flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <span className="block text-xs font-semibold text-emerald-700 mb-1">{items[current].tag}</span>
            {renderDetail(items[current], current)}
          </div>
        </div>
      </div>
    </section>
  );
}

type Props = React.ComponentProps<typeof ArcStage>;

/** Desktop: scroll turns the arc. Phones and tablets: each item is its own card with its details inline. */
export default function ArcCarousel(props: Props) {
  const desktop = useIsDesktop(1024);
  if (desktop === null) return <section id={props.id} className="min-h-[60vh] bg-[#f5f5f7]" />;
  if (desktop) return <ArcStage {...props} />;
  return (
    <section id={props.id} className="py-16 bg-[#f5f5f7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <p className="text-sm font-medium text-emerald-600 mb-3">{props.eyebrow}</p>
        <h2 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] tracking-tight mb-3">{props.heading}</h2>
        <p className="text-[#6e6e73] mb-8 max-w-xl">{props.intro}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {props.items.map((item, i) => (
            <div key={item.key} className="bg-white rounded-3xl overflow-hidden border border-black/5 min-w-0">
              <div className="relative h-40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <span className="text-[11px] font-semibold text-emerald-200">{item.tag}</span>
                  <h3 className="font-bold text-lg leading-snug">{item.title}</h3>
                </div>
              </div>
              <div className="p-5">{props.renderDetail(item, i)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
