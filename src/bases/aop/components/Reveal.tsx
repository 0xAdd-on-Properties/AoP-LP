'use client';

import React, { useEffect, useRef } from 'react';

// Sections rise 32px and fade in once as they enter the viewport. No scroll listeners.
const Reveal = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-in');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`aop-reveal ${className}`}>
      {children}
    </div>
  );
};

export default Reveal;
