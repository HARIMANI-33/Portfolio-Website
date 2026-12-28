import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ABOUT_HIGHLIGHTS, PROFILE } from '../data/portfolio.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Reference 2–inspired theatrical serif chapter:
 * Monumental edge-to-edge metallic-silver Cinzel masthead, crisp 3-column
 * metadata strip, honest B.Tech engineering narrative, and subtle crimson
 * horizon ring depth echoing the AI Energy Portal.
 */
export function AboutSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('[data-about-reveal]', {
        y: 30,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative overflow-clip border-t border-off-white/10 bg-deep-black py-24 sm:py-32"
    >
      {/* Subtle atmospheric crimson horizon echo */}
      <div
        className="portal-horizon-ring pointer-events-none absolute -bottom-56 left-1/2 -z-10 h-[32rem] w-[min(92vw,42rem)] -translate-x-1/2 rounded-full opacity-30"
        aria-hidden="true"
      />

      <div className="editorial-container">
        {/* Eyebrow marker */}
        <p data-about-reveal className="type-eyebrow flex items-center gap-3 text-ink-muted">
          <span className="inline-block h-px w-8 bg-electric-red" aria-hidden="true" />
          <span>02 — Introduction</span>
        </p>

        {/* Full-width metallic silver serif masthead (Ref 2 signature) */}
        <h2
          id="about-heading"
          data-about-reveal
          className="serif-masthead mt-6 text-[clamp(2.5rem,1.2rem+6.2vw,6.25rem)]"
        >
          About Me
        </h2>

        {/* Clinical 3-column metadata strip spanning full width (Ref 2 signature) */}
        <div
          data-about-reveal
          className="mt-8 grid grid-cols-1 gap-6 border-y border-off-white/12 py-6 sm:grid-cols-3"
        >
          {ABOUT_HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.label}
              className={
                idx === 1
                  ? 'sm:text-center'
                  : idx === 2
                    ? 'sm:text-right'
                    : ''
              }
            >
              <p className="font-mono text-[0.65rem] tracking-[0.22em] text-ink-muted uppercase">
                {item.label}
              </p>
              <p className="mt-1.5 font-sans text-sm font-medium text-off-white sm:text-base">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Asymmetric editorial narrative — honest student perspective */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div data-about-reveal className="lg:col-span-6">
            <p className="font-display text-2xl leading-[1.28] font-medium tracking-tight text-off-white sm:text-3xl lg:text-[2.15rem]">
              Learning through curiosity, experimenting with code, and turning
              ambitious ideas into working software
              <span className="text-electric-red">.</span>
            </p>
          </div>

          <div
            data-about-reveal
            className="flex flex-col gap-5 text-base leading-relaxed text-ink-muted lg:col-span-6"
          >
            <p>
              I am <strong className="font-semibold text-off-white">{PROFILE.fullName}</strong>,
              a B.Tech student deeply interested in software development,
              artificial intelligence and emerging technologies. I enjoy
              breaking down real-world problems and figuring out how thoughtful
              engineering can make systems clearer and more helpful.
            </p>
            <p>
              I am still early in my journey—learning continuously, exploring
              modern web and backend tools, and sharpening my fundamentals by
              actually building and publishing projects rather than just reading
              about them.
            </p>
            <p className="pt-2 font-mono text-xs tracking-[0.2em] text-off-white/85 uppercase">
              {PROFILE.tagline}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
