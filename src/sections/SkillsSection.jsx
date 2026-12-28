import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SKILL_CATEGORIES } from '../data/portfolio.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Architectural hairline skills ledger organized honestly by category.
 * Zero fabricated proficiency bars or invented technologies.
 */
export function SkillsSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('[data-skill-row]', {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className="relative border-t border-off-white/10 bg-[#0b0b0d] py-24 sm:py-32"
    >
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="type-eyebrow flex items-center gap-3 text-ink-muted">
              <span className="inline-block h-px w-8 bg-electric-red" aria-hidden="true" />
              <span>03 — Technical Toolkit</span>
            </p>
            <h2
              id="skills-heading"
              className="serif-masthead mt-5 text-[clamp(2.25rem,1.2rem+5vw,4.75rem)]"
            >
              Skills &amp; Tools
            </h2>
          </div>

          <p className="max-w-[44ch] text-sm leading-relaxed text-ink-muted">
            Technologies and tools I have actively worked with across coursework,
            this portfolio and my public GitHub repositories—listed without
            artificial proficiency scores.
          </p>
        </div>

        {/* Clean full-bleed hairline ledger rows */}
        <div className="mt-14 border-b border-off-white/10">
          {SKILL_CATEGORIES.map((category) => (
            <div
              key={category.index}
              data-skill-row
              className="skill-ledger-row grid grid-cols-1 items-center gap-5 py-7 lg:grid-cols-12 lg:gap-8 lg:py-9"
            >
              <div className="flex items-baseline gap-5 lg:col-span-5">
                <span className="font-mono text-xs tracking-[0.2em] text-electric-red">
                  {category.index}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-off-white sm:text-2xl">
                    {category.title}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted sm:text-sm">
                    {category.note}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:col-span-7 lg:justify-end">
                {category.items.map((skill) => (
                  <span key={skill} className="skill-chip">
                    <span
                      className="inline-block h-1 w-1 rounded-full bg-electric-red"
                      aria-hidden="true"
                    />
                    <span>{skill}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
