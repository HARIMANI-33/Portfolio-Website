import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { JOURNEY_STEPS } from '../data/portfolio.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Clean honest engineering learning timeline with scroll-drawn vertical
 * crimson progress indicator. Zero invented internships, awards or dates.
 */
export function JourneySection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const progressLineRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 65%',
              end: 'bottom 78%',
              scrub: 0.4,
            },
          }
        );
      }

      gsap.from('[data-journey-step]', {
        x: -20,
        opacity: 0,
        duration: 0.72,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 74%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="journey"
      ref={sectionRef}
      aria-labelledby="journey-heading"
      className="relative border-t border-off-white/10 bg-[#0b0b0d] py-24 sm:py-32"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left sticky editorial header */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="type-eyebrow flex items-center gap-3 text-ink-muted">
                <span className="inline-block h-px w-8 bg-electric-red" aria-hidden="true" />
                <span>05 — Learning Path</span>
              </p>
              <h2
                id="journey-heading"
                className="serif-masthead mt-5 text-[clamp(2.25rem,1.2rem+4.8vw,4.5rem)]"
              >
                Journey
              </h2>
              <p className="mt-5 max-w-[38ch] text-sm leading-relaxed text-ink-muted sm:text-base">
                An ongoing path of learning, experimenting and building real
                software—step by step, project by project.
              </p>
            </div>
          </div>

          {/* Right vertical crimson timeline */}
          <div className="relative pl-9 lg:col-span-7 lg:pl-12">
            {/* Base faint rail */}
            <div
              className="absolute top-2 bottom-2 left-2.5 w-px bg-off-white/12 lg:left-3"
              aria-hidden="true"
            />
            {/* Scroll-drawn electric-red rail */}
            <div
              ref={progressLineRef}
              className="absolute top-2 bottom-2 left-2.5 w-px origin-top bg-electric-red lg:left-3"
              style={prefersReducedMotion ? undefined : { transform: 'scaleY(0)' }}
              aria-hidden="true"
            />

            <ol className="flex flex-col gap-12">
              {JOURNEY_STEPS.map((item) => (
                <li
                  key={item.step}
                  data-journey-step
                  className="relative flex flex-col gap-2"
                >
                  {/* Node marker */}
                  <span
                    className="absolute top-2 -left-[1.98rem] h-2.5 w-2.5 rounded-full border border-electric-red bg-deep-black lg:-left-[2.58rem]"
                    aria-hidden="true"
                  />

                  <p className="font-mono text-xs tracking-[0.2em] text-electric-red uppercase">
                    {item.step} — {item.phase}
                  </p>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-off-white sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="max-w-[52ch] text-sm leading-relaxed text-ink-muted sm:text-base">
                    {item.summary}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
