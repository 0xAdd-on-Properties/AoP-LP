'use client';

import React, { useRef, useState } from 'react';
import { useMotionValueEvent, useScroll, motion, useTransform } from 'framer-motion';
import CircularCarousel, { type SpecGroup } from './CircularCarousel';
import { scrollToProgress, useIsDesktop } from './hooks';

type Props = {
  groups: SpecGroup[];
  onEnquire: (name: string) => void;
  onJoin: (name: string) => void;
};

function Title({ total }: { total: number }) {
  return (
    <div className="text-center mb-4">
      <p className="text-sm font-medium text-emerald-400 mb-3">What we do</p>
      <h2 className="text-3xl sm:text-4xl xl:text-5xl font-bold text-white tracking-tight leading-[1.05]">
        Core <span className="text-white/40">&amp;</span> <span className="text-emerald-400">extended</span> specializations
      </h2>
      <p className="text-white/50 mt-3 text-base">{total} ways we can build, advise and deliver with you.</p>
    </div>
  );
}

function PinnedStage({ groups, onEnquire, onJoin }: Props) {
  const ref = useRef<HTMLElement>(null);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const [pos, setPos] = useState({ groupId: groups[0].id, active: 0 });

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const barWidth = useTransform(scrollYProgress, (p) => `${p * 100}%`);

  const fromGlobal = (g: number) => {
    let rest = g;
    for (const grp of groups) {
      if (rest < grp.items.length) return { groupId: grp.id, active: rest };
      rest -= grp.items.length;
    }
    const last = groups[groups.length - 1];
    return { groupId: last.id, active: last.items.length - 1 };
  };
  const toGlobal = (groupId: string, active: number) => {
    let base = 0;
    for (const grp of groups) {
      if (grp.id === groupId) return base + active;
      base += grp.items.length;
    }
    return 0;
  };

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const g = Math.max(0, Math.min(total - 1, Math.round(p * (total - 1))));
    const next = fromGlobal(g);
    setPos((cur) => (cur.groupId === next.groupId && cur.active === next.active ? cur : next));
  });

  const goTo = (groupId: string, active: number) =>
    scrollToProgress(ref.current, toGlobal(groupId, active) / Math.max(1, total - 1));

  return (
    <section ref={ref} className="relative bg-[#0a0a0a]" style={{ height: `${100 + total * 26}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-start pt-24 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <Title total={total} />
          <CircularCarousel
            groups={groups}
            onEnquire={onEnquire}
            onJoin={onJoin}
            centered
            controlled={{ groupId: pos.groupId, active: pos.active, onChange: goTo }}
          />
        </div>
        {/* progress through the whole list, with a way out */}
        <div className="absolute bottom-1.5 inset-x-0 flex items-center justify-center gap-4 text-xs text-white/50">
          <span>Scroll to move through them</span>
          <span className="w-40 h-0.5 rounded bg-white/15 overflow-hidden">
            <motion.span className="block h-full bg-emerald-400" style={{ width: barWidth }} />
          </span>
          <button type="button" onClick={() => scrollToProgress(ref.current, 1)} className="rounded-full border border-white/20 hover:bg-white/10 text-white/80 px-3 py-1 font-medium transition-colors">
            Skip ahead
          </button>
        </div>
      </div>
    </section>
  );
}

/** Desktop: the section pins and scroll moves through every card before the page carries on. Smaller screens: the plain carousel. */
export default function PinnedSpecs(props: Props) {
  const desktop = useIsDesktop(1024);
  if (desktop === null) return <section className="min-h-[60vh] bg-[#0a0a0a]" />;
  if (desktop) return <PinnedStage {...props} />;
  const total = props.groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <section className="py-16 bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Title total={total} />
        <CircularCarousel {...props} centered />
      </div>
    </section>
  );
}
