'use client';

import React, { useState } from 'react';
import { motion, type PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export type SpecItem = {
  name: string;
  description: string;
  services: string[];
  benefits?: string;
};

export type SpecGroup = { id: string; label: string; blurb: string; items: SpecItem[] };

const CARD_W = 300;

/**
 * Tags and cards for the same list. Choosing a tag brings its card to the centre of a looping
 * carousel; swiping, arrows and the keyboard move round the loop and keep the tags in step.
 */
export default function CircularCarousel({
  groups, onEnquire, onJoin, controlled, centered,
}: {
  groups: SpecGroup[];
  /** Drive the group and active card from outside (e.g. page scroll). */
  controlled?: { groupId: string; active: number; onChange: (groupId: string, active: number) => void };
  centered?: boolean;
  onEnquire: (name: string) => void;
  onJoin: (name: string) => void;
}) {
  const [groupState, setGroupState] = useState(groups[0].id);
  const [activeState, setActiveState] = useState(0);
  const groupId = controlled?.groupId ?? groupState;
  const active = controlled?.active ?? activeState;
  const setGroupId = (g: string) => { if (controlled) controlled.onChange(g, 0); else setGroupState(g); };
  const setActive = (a: number | ((x: number) => number)) => {
    const v = typeof a === 'function' ? a(active) : a;
    if (controlled) controlled.onChange(groupId, v); else setActiveState(v);
  };
  const group = groups.find((g) => g.id === groupId) ?? groups[0];
  const n = group.items.length;

  const move = (delta: number) => setActive((a) => (((a + delta) % n) + n) % n);
  const offset = (i: number) => {
    // shortest signed distance round the loop, so the carousel wraps without a long jump
    let d = (((i - active) % n) + n) % n;
    if (d > n / 2) d -= n;
    return d;
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) move(1);
    else if (info.offset.x > 60) move(-1);
  };

  return (
    <div onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }}>
      {/* which list */}
      <div className={`flex flex-wrap gap-4 mb-5 ${centered ? 'flex-col items-center text-center' : 'items-end justify-between'}`}>
        <div className="inline-flex rounded-full bg-white/10 p-1" role="tablist" aria-label="Specialization groups">
          {groups.map((g) => (
            <button
              key={g.id}
              role="tab"
              aria-selected={g.id === groupId}
              onClick={() => { setGroupId(g.id); setActiveState(0); }}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${g.id === groupId ? 'bg-white text-[#1d1d1f]' : 'text-white/70 hover:text-white'}`}
            >
              {g.label} <span className="opacity-60 font-medium">{g.items.length}</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-white/50 max-w-md">{group.blurb}</p>
      </div>

      {/* the tags */}
      <div className={`flex flex-wrap gap-2 ${centered ? "mb-5" : "mb-10"} ${centered ? 'justify-center' : ''}`} role="tablist" aria-label="Specializations">
        {group.items.map((item, i) => (
          <button
            key={item.name}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`rounded-full px-4 py-2 text-sm transition-colors border ${
              i === active ? 'bg-emerald-500 border-emerald-500 text-white font-semibold' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/80'
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      {/* the loop (clipped so the hidden side cards cannot widen the page) */}
      <div className="relative overflow-x-clip py-2">
        <motion.div
          className={`relative ${centered ? "h-[360px]" : "h-[430px] sm:h-[400px]"} cursor-grab active:cursor-grabbing select-none`}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.15}
          onDragEnd={onDragEnd}
          style={{ perspective: 1200 }}
        >
          {group.items.map((item, i) => {
            const d = offset(i);
            const shown = Math.abs(d) <= 2;
            return (
              <motion.div
                key={`${group.id}-${item.name}`}
                animate={{
                  x: d * (CARD_W * 0.78),
                  y: d * d * 14, // the curved track: side cards sit lower than the centre
                  scale: 1 - Math.abs(d) * 0.13,
                  rotateY: -d * 14,
                  opacity: shown ? 1 - Math.abs(d) * 0.28 : 0,
                }}
                transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                style={{ width: CARD_W, marginLeft: -CARD_W / 2, zIndex: 10 - Math.abs(d), pointerEvents: shown ? 'auto' : 'none' }}
                className="absolute left-1/2 top-0 h-full"
                onClick={() => d !== 0 && setActive(i)}
                aria-hidden={d !== 0}
              >
                <div className={`h-full rounded-3xl p-6 flex flex-col border ${d === 0 ? 'bg-white text-[#1d1d1f] border-white shadow-2xl' : 'bg-white/[0.07] text-white border-white/10'}`}>
                  <span className={`text-[11px] font-semibold mb-2 ${d === 0 ? 'text-emerald-600' : 'text-emerald-300'}`}>{group.label}</span>
                  <h4 className="text-xl font-bold leading-snug mb-2">{item.name}</h4>
                  <p className={`text-sm leading-relaxed mb-3 ${d === 0 ? 'text-[#6e6e73]' : 'text-white/60'} line-clamp-4`}>{item.description}</p>
                  {item.services.length > 0 && (
                    <ul className="space-y-1 mb-3">
                      {item.services.slice(0, 3).map((s) => (
                        <li key={s} className={`text-xs flex items-start gap-2 ${d === 0 ? 'text-[#1d1d1f]' : 'text-white/70'}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />{s}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto flex gap-2">
                    <button
                      type="button"
                      tabIndex={d === 0 ? 0 : -1}
                      onClick={(e) => { e.stopPropagation(); onEnquire(item.name); }}
                      className={`flex-1 rounded-full px-3 py-2 text-xs font-semibold transition-colors ${d === 0 ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-white/10 text-white'}`}
                    >
                      I need this
                    </button>
                    <button
                      type="button"
                      tabIndex={d === 0 ? 0 : -1}
                      onClick={(e) => { e.stopPropagation(); onJoin(item.name); }}
                      className={`flex-1 rounded-full px-3 py-2 text-xs font-semibold border transition-colors ${d === 0 ? 'border-black/10 hover:bg-black/5 text-[#1d1d1f]' : 'border-white/20 text-white'}`}
                    >
                      I offer this
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        <div className="flex items-center justify-center gap-4 mt-6">
          <button type="button" onClick={() => move(-1)} aria-label="Previous" className="w-11 h-11 rounded-full border border-white/20 hover:bg-white/10 text-white flex items-center justify-center transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-sm tabular-nums text-white/60">{active + 1} / {n}</span>
          <button type="button" onClick={() => move(1)} aria-label="Next" className="w-11 h-11 rounded-full bg-white text-[#1d1d1f] hover:bg-white/90 flex items-center justify-center transition-colors">
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
