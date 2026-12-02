'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { scrollToProgress, useElementSize, useIsDesktop } from './hooks';

export type OrbitItem = {
  key: string;
  title: string;
  subtitle: string;
  image: string;
  icon: React.ReactNode;
};

const CARD_W = 136;
const CARD_H = 182;

function OrbitCard({
  item, index, count, rot, rx, ry, active, onPick,
}: {
  item: OrbitItem;
  index: number;
  count: number;
  rot: MotionValue<number>;
  rx: MotionValue<number>;
  ry: MotionValue<number>;
  active: boolean;
  onPick: (i: number) => void;
}) {
  const step = 360 / count;
  // theta = this card's angle round the ring; 0 means it is at the front, nearest the viewer.
  const theta = useTransform(rot, (r) => ((index * step + r) * Math.PI) / 180);
  const x = useTransform([theta, rx] as MotionValue<number>[], ([t, r]: number[]) => Math.sin(t) * r);
  const y = useTransform([theta, ry] as MotionValue<number>[], ([t, r]: number[]) => Math.cos(t) * r);
  const depth = useTransform(theta, (t) => (Math.cos(t) + 1) / 2); // 1 = front, 0 = back
  const scale = useTransform(depth, (d) => 0.52 + 0.55 * d);
  const opacity = useTransform(depth, (d) => 0.3 + 0.7 * d);
  const zIndex = useTransform(depth, (d) => Math.round(d * 100));

  return (
    <motion.button
      type="button"
      onClick={() => onPick(index)}
      aria-label={item.title}
      style={{ x, y, scale, opacity, zIndex, width: CARD_W, height: CARD_H, marginLeft: -CARD_W / 2, marginTop: -CARD_H / 2 }}
      className={`absolute left-1/2 top-1/2 rounded-3xl overflow-hidden text-left shadow-lg will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
        active ? 'ring-2 ring-emerald-500' : 'ring-1 ring-black/5'
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.image} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
      <div className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white [&>svg]:w-4 [&>svg]:h-4">
        {item.icon}
      </div>
      <p className="absolute inset-x-0 bottom-0 p-3 text-white font-semibold text-sm leading-snug">{item.title}</p>
    </motion.button>
  );
}

/**
 * A ring of cards orbiting a centre piece. The ring turns as the page scrolls (scroll-linked, sticky stage),
 * the card at the front is "active", and clicking any card scrolls it round to the front.
 */
function OrbitStage({
  items, center, eyebrow, heading, intro, onOpen, id,
}: {
  items: OrbitItem[];
  center: React.ReactNode;
  eyebrow: string;
  heading: React.ReactNode;
  intro: string;
  onOpen: (index: number) => void;
  id?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [stageRef, size] = useElementSize<HTMLDivElement>();
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4 });
  const count = items.length;
  // Negative so the cards advance in list order as you scroll down.
  // At progress p the card with index p*(count-1) is at the front.
  const rot = useTransform(smooth, (p) => -p * 360 * ((count - 1) / count));
  const barWidth = useTransform(smooth, (p) => `${p * 100}%`);

  const rx = useMotionValue(480);
  const ry = useMotionValue(170);
  useEffect(() => {
    // A rounder ring: tall enough that neighbouring cards fan out instead of stacking.
    rx.set(Math.min(size.width * 0.4, 600));
    ry.set(Math.min(size.height * 0.212, 202));
  }, [size.width, size.height, rx, ry]);

  useMotionValueEvent(rot, 'change', (r) => {
    const step = 360 / count;
    setActive((((Math.round(-r / step) % count) + count) % count));
  });

  const current = items[active];

  return (
    <section id={id} ref={sectionRef} className="relative bg-white" style={{ height: '380vh' }}>
      <div ref={stageRef} className="sticky top-0 h-screen overflow-hidden">
        {/* soft glow behind the ring */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[640px] rounded-[50%] bg-gradient-to-b from-emerald-50 via-emerald-50/40 to-transparent" />
        </div>

        <div className="absolute inset-x-0 top-[88px] px-6 z-[120] pointer-events-none text-center">
          <p className="text-sm font-medium text-emerald-600 mb-2">{eyebrow}</p>
          <h2 className="text-4xl lg:text-5xl font-bold text-[#1d1d1f] tracking-tight leading-[1.05]">{heading}</h2>
          <p className="text-base text-[#6e6e73] leading-relaxed max-w-lg mx-auto mt-3">{intro}</p>
        </div>

        {/* the ring */}
        <div className="absolute inset-x-0 top-[57%] h-0">
          <div className="absolute left-1/2 top-0 z-[50] -translate-x-1/2 -translate-y-1/2">{center}</div>
          {items.map((item, i) => (
            <OrbitCard
              key={item.key}
              item={item}
              index={i}
              count={count}
              rot={rot}
              rx={rx}
              ry={ry}
              active={i === active}
              onPick={(idx) => scrollToProgress(sectionRef.current, idx / Math.max(1, count - 1))}
            />
          ))}
        </div>

        {/* what is at the front right now */}
        <div className="absolute inset-x-0 bottom-5 z-[130] px-6">
          <div className="mx-auto max-w-3xl flex items-center gap-4 rounded-2xl bg-white/90 backdrop-blur border border-black/5 shadow-lg px-5 py-3">
            <span className="text-xs tabular-nums text-[#86868b] shrink-0">
              <span className="font-semibold text-[#1d1d1f]">{String(active + 1).padStart(2, '0')}</span> / {String(count).padStart(2, '0')}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-[#1d1d1f] leading-tight truncate">{current.title}</h3>
              <p className="text-sm text-[#6e6e73] truncate">{current.subtitle}</p>
              <span className="mt-1.5 block h-0.5 rounded bg-black/5 overflow-hidden">
                <motion.span className="block h-full bg-emerald-600" style={{ width: barWidth }} />
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpen(active)}
              className="shrink-0 inline-flex items-center gap-1.5 bg-[#1d1d1f] hover:bg-black text-white px-5 py-2.5 rounded-full text-sm font-medium transition-colors"
            >
              Explore <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

type Props = React.ComponentProps<typeof OrbitStage> & { fallback: React.ReactNode };

/** Desktop gets the scroll-driven ring; phones and tablets get the simpler layout passed as `fallback`. */
export default function OrbitGallery({ fallback, ...props }: Props) {
  const desktop = useIsDesktop(1024);
  if (desktop === null) return <section id={props.id} className="min-h-[60vh] bg-white" />;
  if (!desktop) return <>{fallback}</>;
  return <OrbitStage {...props} />;
}
