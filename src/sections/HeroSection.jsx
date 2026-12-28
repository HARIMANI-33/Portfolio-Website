import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import portraitImg from '../assets/hari-prasad-portrait.jpg';
import { HERO_META, PROFILE } from '../data/portfolio.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

/**
 * Full-bleed dark backlit poster hero directly inspired by Reference 1:
 * - Centered crimson circular backlight halo behind Hari's exact portrait
 *   (feathered seamlessly into Deep Black, no boxy frame, zero face edits).
 * - Diagonal oversized white/electric-red extended name split overlapping
 *   the portrait silhouette.
 * - Architectural top-left metadata strip, vertical right-margin rail,
 *   bottom-left statement, chamfered sharp crimson CTAs, and scroll tick.
 */
export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const scopeRef = useRef(null);
  const haloRef = useRef(null);
  const portraitWrapRef = useRef(null);

  // Staged GSAP hero reveal
  useEffect(() => {
    if (prefersReducedMotion || !scopeRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('[data-poster-reveal]', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, scopeRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Subtle pointer-responsive atmospheric depth on halo & portrait
  useEffect(() => {
    if (prefersReducedMotion || !scopeRef.current) return undefined;

    const section = scopeRef.current;
    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / Math.max(window.innerWidth, 1)) - 0.5;
      const ny = (event.clientY / Math.max(window.innerHeight, 1)) - 0.5;

      if (haloRef.current) {
        gsap.to(haloRef.current, {
          x: nx * 34,
          y: ny * 22,
          duration: 0.9,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
      if (portraitWrapRef.current) {
        gsap.to(portraitWrapRef.current, {
          x: nx * 12,
          y: ny * 8,
          duration: 1.0,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => section.removeEventListener('pointermove', handlePointerMove);
  }, [prefersReducedMotion]);

  return (
    <section
      id="home"
      ref={scopeRef}
      aria-label="Hero"
      className="poster-hero relative flex min-h-dvh w-full flex-col justify-between pt-16"
    >
      {/* Subtle film grain & drifting atmospheric smoke */}
      <div
        className="hero-grain pointer-events-none absolute inset-0 -z-30"
        aria-hidden="true"
      />
      <div
        className="poster-smoke pointer-events-none absolute inset-0 -z-20"
        aria-hidden="true"
      />

      {/* Giant crimson circular backlight halo right behind Hari's head/shoulders */}
      <div
        ref={haloRef}
        className="poster-halo pointer-events-none absolute top-[48%] left-1/2 -z-10 h-[min(78vw,46rem)] w-[min(78vw,46rem)] -translate-x-1/2 -translate-y-1/2 rounded-full"
        aria-hidden="true"
      />

      {/* Full-height centered portrait silhouette emerging from darkness */}
      <div
        ref={portraitWrapRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center overflow-hidden"
      >
        <div className="relative h-[68dvh] w-[min(92vw,34rem)] sm:h-[78dvh] sm:w-[min(80vw,40rem)] lg:h-[88dvh] lg:w-[44rem]">
          <div className="poster-portrait-mask relative h-full w-full">
            <img
              src={portraitImg}
              alt="Portrait of Hari Prasad wearing a dark blazer and white shirt"
              width={960}
              height={1280}
              loading="eager"
              decoding="async"
              className="poster-portrait-img h-full w-full object-cover object-[50%_16%]"
            />
            <div
              className="poster-portrait-rim pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
          </div>
          <div
            className="poster-portrait-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 h-[44%]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Top-left stacked micro-metadata strip (Ref 1 signature) */}
      <div className="relative z-10 flex w-full items-start justify-between px-6 pt-7 sm:px-10 lg:px-12 lg:pt-10">
        <div
          data-poster-reveal
          className="flex flex-wrap gap-x-8 gap-y-4 sm:gap-x-12"
        >
          {HERO_META.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              <span className="font-mono text-[0.65rem] font-medium tracking-[0.2em] text-ink-muted uppercase">
                {item.label}
              </span>
              {item.lines.map((line) => (
                <span
                  key={line}
                  className="font-mono text-[0.7rem] leading-snug tracking-[0.06em] text-off-white/90 uppercase"
                >
                  {line}
                </span>
              ))}
            </div>
          ))}
        </div>

        {/* Right-side vertical rotated role rail (desktop) */}
        <p
          aria-hidden="true"
          className="vertical-rail-text hidden items-center gap-3 font-mono text-[0.625rem] tracking-[0.34em] text-off-white/55 uppercase lg:flex"
        >
          <span>{PROFILE.identity}</span>
          <span className="inline-block h-10 w-px bg-electric-red/65" />
        </p>
      </div>

      {/* Diagonal oversized white / electric-red split name lockup */}
      <div className="relative z-10 my-auto flex w-full flex-col justify-between gap-10 px-6 py-8 sm:px-10 lg:px-12">
        <h1
          id="main-content"
          tabIndex={-1}
          className="flex w-full flex-col justify-between gap-[16dvh] outline-none sm:gap-[20dvh] lg:gap-[18dvh]"
        >
          {/* Upper-left massive white first name overlapping portrait edge */}
          <span
            data-poster-reveal
            className="poster-word block self-start text-[clamp(3.25rem,1.4rem+8.4vw,8.75rem)] text-off-white"
            style={{
              textShadow: '0 10px 42px rgba(9, 9, 9, 0.72)',
            }}
          >
            {PROFILE.firstName}
          </span>

          {/* Lower-right massive electric-red last name sweeping chest area */}
          <span
            data-poster-reveal
            className="poster-word block self-end text-right text-[clamp(3.0rem,1.2rem+7.8vw,8.25rem)] text-electric-red"
            style={{
              textShadow: '0 10px 42px rgba(9, 9, 9, 0.85)',
            }}
          >
            {PROFILE.lastName}
          </span>
        </h1>
      </div>

      {/* Bottom editorial dock: statement left, chamfered CTAs center, scroll tick right */}
      <div
        data-poster-reveal
        className="relative z-10 grid w-full grid-cols-1 items-end gap-6 border-t border-off-white/10 bg-gradient-to-t from-deep-black via-deep-black/78 to-transparent px-6 py-6 sm:px-10 lg:grid-cols-12 lg:px-12 lg:py-7"
      >
        {/* Bottom-left concise statement + index */}
        <div className="flex items-end gap-4 lg:col-span-4">
          <span
            className="vertical-rail-text hidden font-mono text-[0.65rem] tracking-[0.2em] text-ink-muted sm:inline-block"
            aria-hidden="true"
          >
            01
          </span>
          <div className="flex flex-col gap-1.5">
            <p className="font-mono text-[0.6875rem] tracking-[0.16em] text-electric-red uppercase sm:hidden">
              {PROFILE.identity}
            </p>
            <p className="max-w-[38ch] font-sans text-xs leading-relaxed text-off-white/88 sm:text-sm">
              {PROFILE.intro}
            </p>
          </div>
        </div>

        {/* Bottom-center sharp chamfered primary CTA + secondary action */}
        <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-center">
          <a
            href="#projects"
            className="cta-chamfer inline-flex min-h-12 items-center gap-3 bg-crimson-red px-7 py-3 font-mono text-xs font-semibold tracking-[0.18em] text-off-white uppercase no-underline transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-off-white hover:text-deep-black focus-visible:bg-off-white focus-visible:text-deep-black focus-visible:outline-none"
          >
            <span>Explore My Work</span>
            <span aria-hidden="true">&rarr;</span>
          </a>

          <a
            href="#about"
            className="inline-flex min-h-12 items-center border border-off-white/24 bg-deep-black/60 px-6 py-3 font-mono text-xs font-medium tracking-[0.18em] text-off-white uppercase no-underline backdrop-blur-sm transition-colors duration-300 hover:border-electric-red hover:bg-crimson-red/25"
          >
            About Me
          </a>
        </div>

        {/* Bottom-right scroll indicator tick */}
        <div className="hidden items-center justify-end lg:col-span-3 lg:flex">
          <a
            href="#about"
            className="group inline-flex items-center gap-3 font-mono text-[0.65rem] tracking-[0.26em] text-ink-muted uppercase no-underline transition-colors hover:text-off-white"
          >
            <span>Scroll</span>
            <span
              className="scroll-cue-line relative block h-8 w-px overflow-hidden"
              aria-hidden="true"
            >
              <span className="scroll-cue-dot absolute top-0 left-0 block h-2.5 w-px bg-off-white" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
