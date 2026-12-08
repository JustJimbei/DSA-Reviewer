'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { MotionConfig } from 'motion/react';
import { CURRICULUM_MODULES } from '@/lib/curriculum';
import {
  getMasteryClientSnapshot,
  getMasteryServerSnapshot,
  saveMasteryState,
  subscribeMastery,
  type MasteryState,
} from '@/lib/mastery';
import TopHeader from '@/components/TopHeader';
import HeroSlab from '@/components/HeroSlab';
import ScrollChoreography from '@/components/ScrollChoreography';
import ModuleSection from '@/components/ModuleSection';

export default function ManualPage() {
  const mastery = useSyncExternalStore(
    subscribeMastery,
    getMasteryClientSnapshot,
    getMasteryServerSnapshot
  );
  const [activeModuleId, setActiveModuleId] = useState('01');
  const [scrollStage, setScrollStage] = useState(0);

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('section[data-module-id]');
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-module-id');
            if (id) setActiveModuleId(id);
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleJumpToModule = (slug: string) => {
    const el = document.getElementById(slug);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePassPlayground = (moduleId: string) => {
    const current = mastery[moduleId] ?? { challengesSolved: [], playgroundPassed: false };
    if (current.playgroundPassed) return;
    const next: MasteryState = {
      ...mastery,
      [moduleId]: { ...current, playgroundPassed: true },
    };
    saveMasteryState(next);
  };

  const handleSolveChallenge = (moduleId: string, challengeId: string) => {
    const current = mastery[moduleId] ?? { challengesSolved: [], playgroundPassed: false };
    if (current.challengesSolved.includes(challengeId)) return;
    const next: MasteryState = {
      ...mastery,
      [moduleId]: {
        ...current,
        challengesSolved: [...current.challengesSolved, challengeId],
      },
    };
    saveMasteryState(next);
  };

  const activeIdx = Math.max(0, Number(activeModuleId) - 1);
  const resolvedEmblemStage = Math.max(scrollStage, Math.min(4, Math.floor(activeIdx / 2)));

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#D6D6D6] text-[#0A0A0A]">
        <TopHeader
          mastery={mastery}
          activeModuleId={activeModuleId}
          emblemStage={resolvedEmblemStage}
          onJumpToModule={handleJumpToModule}
        />

        <main>
          <HeroSlab mastery={mastery} onJumpToModule={handleJumpToModule} />

          {CURRICULUM_MODULES.map((mod, idx) => (
            <ModuleSection
              key={mod.id}
              mod={mod}
              index={idx}
              masteryRecord={
                mastery[mod.id] ?? { challengesSolved: [], playgroundPassed: false }
              }
              onPassPlayground={handlePassPlayground}
              onSolveChallenge={handleSolveChallenge}
            />
          ))}
        </main>

        <footer className="border-t border-[#0A0A0A] bg-[#0A0A0A] px-4 py-8 text-[#FFFFFF] lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 font-mono-code text-xs">
            <div>
              DATA STRUCTURES &amp; ALGORITHMS ENGINEERING MANUAL {'//'} MODULES 01–08
            </div>
            <a
              href="#top"
              className="btn-snap-dark px-3 py-1.5 text-[11px] font-bold uppercase"
            >
              [ RETURN TO TOP ]
            </a>
          </div>
        </footer>

        <ScrollChoreography onScrollStageChange={setScrollStage} />
      </div>
    </MotionConfig>
  );
}
