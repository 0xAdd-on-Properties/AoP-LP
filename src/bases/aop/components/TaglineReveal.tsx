'use client';

import React, { useEffect, useRef } from 'react';

const LINES = ['Every property deserves a record you can check.', 'Before you travel, before you pay, before you sign.'];

// Large type moment: each word darkens in reading order as it crosses a line two thirds down the screen.
const TaglineReveal = () => {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const words = Array.from(root.querySelectorAll<HTMLSpanElement>('.aop-word'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-on');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -33% 0px', threshold: 1 },
    );
    words.forEach((w) => io.observe(w));
    return () => io.disconnect();
  }, []);

  return (
    <section className="bg-white py-24 sm:py-32" aria-label="Our promise">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p ref={ref} className="max-w-[880px] text-4xl font-semibold leading-tight tracking-tight [text-wrap:balance] sm:text-5xl sm:leading-tight">
          {LINES.map((line, li) => (
            <span key={li} className="block">
              {line.split(' ').map((w, wi) => (
                <span key={wi} className="aop-word">
                  {w}{' '}
                </span>
              ))}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
};

export default TaglineReveal;
