import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PROJECTS_DATA } from '../data/projects';
import { Project } from '../types';
import ProjectCard from './ProjectCard';
import ProjectModal from './ProjectModal';

const CARD_STEP_PX = 305; // 285px card width + 20px gap
const TOTAL_ITEMS = PROJECTS_DATA.length; // 3

interface ProjectsProps {
  onActiveCardChange?: (project: Project | null) => void;
}

export default function Projects({ onActiveCardChange }: ProjectsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const lastAutoScrollTimeRef = useRef(0);
  const lastInteractionRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  const [hoveredSlotIndex, setHoveredSlotIndex] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [visibleCount, setVisibleCount] = useState(TOTAL_ITEMS);
  const [isSectionActive, setIsSectionActive] = useState(false);

  // Triple-buffered display list for seamless infinite loop without snapping:
  // [0..3: buffer left] [4..7: active middle set] [8..11: buffer right]
  const [startIndex, setStartIndex] = useState(TOTAL_ITEMS);
  const [isJumping, setIsJumping] = useState(false);

  const displayList = [...PROJECTS_DATA, ...PROJECTS_DATA, ...PROJECTS_DATA];

  const recordInteraction = () => {
    lastInteractionRef.current = Date.now();
  };

  // Only auto-scroll when section is active in viewport
  useEffect(() => {
    if (!sectionRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        const active = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        setIsSectionActive(active);
        if (active) {
          lastInteractionRef.current = Date.now();
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75] }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibleCount = () => {
      const w = window.innerWidth;
      const count = w >= 900 ? 3 : w >= 640 ? 2 : 1;
      setVisibleCount(Math.min(count, TOTAL_ITEMS));
    };
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  // Seamless wrapping normalizer: silently resets position into middle set after smooth transition settles
  useEffect(() => {
    if (startIndex >= TOTAL_ITEMS * 2) {
      const resetTimer = setTimeout(() => {
        setIsJumping(true);
        setStartIndex((prev) => prev - TOTAL_ITEMS);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsJumping(false);
          });
        });
      }, 550);
      return () => clearTimeout(resetTimer);
    } else if (startIndex < TOTAL_ITEMS) {
      const resetTimer = setTimeout(() => {
        setIsJumping(true);
        setStartIndex((prev) => prev + TOTAL_ITEMS);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsJumping(false);
          });
        });
      }, 550);
      return () => clearTimeout(resetTimer);
    }
  }, [startIndex]);

  // Automatic horizontal scrolling (8-second interval, paused for 5 seconds on user interaction)
  useEffect(() => {
    if (selectedProject || !isSectionActive) return;

    const intervalId = window.setInterval(() => {
      const elapsed = Date.now() - lastInteractionRef.current;
      if (elapsed < 5000) return; // 5 seconds interaction pause

      setHoveredProject(null);
      setHoveredSlotIndex(null);
      setStartIndex((prev) => prev + 1);
    }, 8000); // 8-second auto-scroll

    return () => window.clearInterval(intervalId);
  }, [selectedProject, isSectionActive]);

  const handlePanLeft = () => {
    recordInteraction();
    setHoveredProject(null);
    setHoveredSlotIndex(null);
    setStartIndex((prev) => prev - 1); // Smoothly glides left into buffer with zero snap
  };

  const handlePanRight = () => {
    recordInteraction();
    setHoveredProject(null);
    setHoveredSlotIndex(null);
    setStartIndex((prev) => prev + 1);
  };

  const alignProjectsViewport = () => {
    if (!sectionRef.current) return;
    const now = performance.now();
    if (now - lastAutoScrollTimeRef.current < 900) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (Math.abs(rect.top) > 32 && Math.abs(rect.top) < window.innerHeight * 0.78) {
      lastAutoScrollTimeRef.current = now;
      sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHoverStart = (project: Project, slotIdx: number) => {
    recordInteraction();
    setHoveredProject(project);
    setHoveredSlotIndex(slotIdx);
    onActiveCardChange?.(project);
    alignProjectsViewport();
  };

  const handleHoverEnd = () => {
    recordInteraction();
    setHoveredProject(null);
    setHoveredSlotIndex(null);
    if (!selectedProject) {
      onActiveCardChange?.(null);
    }
  };

  const handleGrabSelect = (project: Project) => {
    recordInteraction();
    setSelectedProject(project);
    onActiveCardChange?.(project);
  };

  const handleCloseModal = () => {
    recordInteraction();
    setSelectedProject(null);
    onActiveCardChange?.(null);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || e.changedTouches.length === 0) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) {
        handlePanRight();
      } else {
        handlePanLeft();
      }
    }
  };

  const spotlightLeft =
    hoveredSlotIndex !== null ? `${18 + hoveredSlotIndex * 21}%` : '50%';

  const deckWidthPx = visibleCount * 285 + (visibleCount - 1) * 20;
  const realCurrentIndex = ((startIndex % TOTAL_ITEMS) + TOTAL_ITEMS) % TOTAL_ITEMS;

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative min-h-screen pt-24 sm:pt-28 pb-12 px-5 sm:px-6 bg-[#060608] border-t border-white/[0.08] overflow-hidden flex flex-col justify-center scroll-mt-16 select-none"
    >
      {/* Dynamic Atmospheric Radial Glow */}
      <div
        className="absolute top-[56%] -translate-x-1/2 -translate-y-1/2 w-[880px] h-[460px] rounded-full pointer-events-none blur-[145px] transition-all duration-700 ease-out"
        style={{
          left: spotlightLeft,
          opacity: hoveredProject ? 0.95 : 0.55,
          background:
            'radial-gradient(circle, rgba(255,255,255,0.085) 0%, rgba(161,161,170,0.025) 60%, transparent 100%)',
        }}
      />
      <div className="absolute inset-0 hardware-grid-bg opacity-45 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto w-full">
        {/* Section Header + Top Navigation Arrows */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-4">
          <div className="space-y-2.5">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white">
              Personal Projects
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base max-w-xl leading-relaxed">
              These are some of the projects I have worked on and am currently working on. Hover or tap any card to learn more about it!
            </p>
          </div>

          {/* Top-Right Navigation Arrows (Desktop & Tablet only; Mobile uses bottom controls) */}
          <div className="hidden sm:flex items-center gap-2 self-start md:self-end">
            <button
              type="button"
              onClick={handlePanLeft}
              aria-label="Previous project"
              className="w-11 h-11 rounded-xl border flex items-center justify-center font-mono text-sm transition-all bg-[#101014] border-white/25 text-white hover:bg-white hover:text-black shadow-[0_0_20px_rgba(255,255,255,0.12)] cursor-pointer"
            >
              ←
            </button>
            <button
              type="button"
              onClick={handlePanRight}
              aria-label="Next project"
              className="w-11 h-11 rounded-xl border flex items-center justify-center font-mono text-sm transition-all bg-[#101014] border-white/25 text-white hover:bg-white hover:text-black shadow-[0_0_20px_rgba(255,255,255,0.12)] cursor-pointer"
            >
              →
            </button>
          </div>
        </div>

        {/* 3D Perspective Track */}
        <div
          onMouseMove={recordInteraction}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative flex items-center justify-center"
        >
          {/* Centered Deck Window */}
          <div
            className="relative pt-6 pb-6 mx-auto"
            style={{
              width: `${deckWidthPx}px`,
              maxWidth: '100%',
              perspective: '1600px',
            }}
          >
            <motion.div
              animate={{ x: -startIndex * CARD_STEP_PX }}
              transition={
                isJumping
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 210, damping: 28, mass: 0.75 }
              }
              className="flex items-center gap-5"
            >
              {displayList.map((project, index) => {
                const slotIndex = index - startIndex;
                const isVisibleSlot =
                  slotIndex >= 0 && slotIndex < visibleCount;
                return (
                  <ProjectCard
                    key={`${project.id}-slot-${index}`}
                    project={project}
                    index={index % TOTAL_ITEMS}
                    slotIndex={slotIndex}
                    isVisibleSlot={isVisibleSlot}
                    isHovered={
                      hoveredProject?.id === project.id &&
                      hoveredSlotIndex === slotIndex
                    }
                    onHoverStart={handleHoverStart}
                    onHoverEnd={handleHoverEnd}
                    onGrabSelect={handleGrabSelect}
                  />
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* Bottom Pan Progress Dots (44px touch targets) */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePanLeft}
            aria-label="Previous project"
            className="sm:hidden w-11 h-11 rounded-full border border-white/20 bg-[#101014] text-white flex items-center justify-center font-mono text-sm hover:bg-white hover:text-black transition-colors"
          >
            ←
          </button>
          <div className="flex items-center gap-1">
            {PROJECTS_DATA.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  recordInteraction();
                  setHoveredProject(null);
                  setHoveredSlotIndex(null);
                  setStartIndex(TOTAL_ITEMS + idx);
                }}
                aria-label={`Go to project ${idx + 1}`}
                className="min-w-[36px] min-h-[44px] flex items-center justify-center cursor-pointer group"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${
                    realCurrentIndex === idx
                      ? 'w-7 bg-white'
                      : 'w-2.5 bg-white/25 group-hover:bg-white/50'
                  }`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handlePanRight}
            aria-label="Next project"
            className="sm:hidden w-11 h-11 rounded-full border border-white/20 bg-[#101014] text-white flex items-center justify-center font-mono text-sm hover:bg-white hover:text-black transition-colors"
          >
            →
          </button>
        </div>
      </div>

      {/* Maximized Project Modal */}
      <ProjectModal
        selectedProject={selectedProject}
        onClose={handleCloseModal}
      />
    </section>
  );
}
