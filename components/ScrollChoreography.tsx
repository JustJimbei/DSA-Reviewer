'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollChoreographyProps {
  onScrollStageChange: (stage: number) => void;
}

export default function ScrollChoreography({
  onScrollStageChange,
}: ScrollChoreographyProps) {
  const lastStageRef = useRef(-1);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // 1. Scroll-scrubbed clip-path polygon slab transitions
      const slabs = gsap.utils.toArray<HTMLElement>('[data-slab-transition]');
      slabs.forEach((slab) => {
        gsap.fromTo(
          slab,
          { clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 18%)' },
          {
            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
            ease: 'none',
            scrollTrigger: {
              trigger: slab,
              start: 'top 92%',
              end: 'top 42%',
              scrub: 0.4,
            },
          }
        );
      });

      // 2. Scroll-driven translucent cursor block morph across lesson headers
      const cursors = gsap.utils.toArray<HTMLElement>('.lesson-cursor-block');
      cursors.forEach((cursor) => {
        gsap.fromTo(
          cursor,
          { scaleX: 0.25, opacity: 0.15, transformOrigin: 'left center' },
          {
            scaleX: 1,
            opacity: 0.35,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: cursor,
              start: 'top 85%',
              end: 'top 40%',
              scrub: 0.5,
            },
          }
        );
      });

      // 3. Global scroll progress driving SVG emblem color, stage & rotation morph in TopHeader
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const idx = Math.min(4, Math.floor(self.progress * 5));
          if (idx !== lastStageRef.current) {
            lastStageRef.current = idx;
            onScrollStageChange(idx);
          }

          const rotTarget = document.getElementById('scroll-emblem-rotator');
          if (rotTarget) {
            const rot = Math.round(self.progress * 180);
            gsap.set(rotTarget, { rotate: rot });
          }
        },
      });
    });

    return () => ctx.revert();
  }, [onScrollStageChange]);

  return null;
}
