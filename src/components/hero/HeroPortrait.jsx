import { useRef } from 'react';
import portraitImg from '../../assets/hari-prasad-portrait.jpg';
import { BRAND_IDENTITY } from '../../data/brand.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

/**
 * Cinematic portrait composition using Hari Prasad's exact uploaded photograph.
 * Preserves authentic facial identity, hair, and natural appearance with dark
 * editorial framing, subtle crimson rim aura, and gentle pointer tilt.
 */
export function HeroPortrait() {
  const prefersReducedMotion = useReducedMotion();
  const frameRef = useRef(null);

  const handlePointerMove = (event) => {
    if (prefersReducedMotion || event.pointerType === 'touch' || !frameRef.current) {
      return;
    }
    const rect = frameRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;

    frameRef.current.style.transform = `perspective(1100px) rotateY(${(px * 4.5).toFixed(2)}deg) rotateX(${(-py * 4.5).toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    if (!frameRef.current) return;
    frameRef.current.style.transform = 'perspective(1100px) rotateY(0deg) rotateX(0deg)';
  };

  return (
    <figure className="relative mx-auto w-full max-w-[26rem] lg:max-w-[28.5rem]">
      {/* Controlled crimson ambient halo behind the portrait */}
      <div
        className="portrait-halo pointer-events-none absolute -inset-6 -z-10 opacity-85"
        aria-hidden="true"
      />

      {/* Architectural viewfinder corner reticles */}
      <span
        className="pointer-events-none absolute -top-2.5 -left-2.5 h-6 w-6 border-t border-l border-electric-red/80"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -top-2.5 -right-2.5 h-6 w-6 border-t border-r border-off-white/25"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-2.5 -left-2.5 h-6 w-6 border-b border-l border-off-white/25"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -right-2.5 -bottom-2.5 h-6 w-6 border-r border-b border-electric-red/80"
        aria-hidden="true"
      />

      {/* Sculpted portrait monolith */}
      <div
        ref={frameRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="portrait-frame aspect-[3/4] w-full"
      >
        <img
          src={portraitImg}
          alt="Portrait of Hari Prasad wearing a dark blazer and white shirt"
          width={960}
          height={1280}
          loading="eager"
          decoding="async"
          className="portrait-photo h-full w-full object-cover object-[50%_18%]"
        />

        {/* Subtle editorial dark vignette & crimson edge lighting */}
        <div
          className="portrait-scrim pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        {/* Top subtle crimson hairline accent */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric-red/80 to-transparent"
          aria-hidden="true"
        />

        {/* Minimal lower identity plaque */}
        <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[0.6875rem] font-medium tracking-[0.22em] text-off-white uppercase">
              {BRAND_IDENTITY.name}
            </span>
            <span className="font-sans text-xs text-off-white/75">
              AI &amp; Emerging Technologies
            </span>
          </div>

          <span
            className="flex items-center gap-2 border border-electric-red/60 bg-deep-black/75 px-2.5 py-1 font-mono text-[0.625rem] font-medium tracking-[0.18em] text-off-white uppercase backdrop-blur-sm"
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-electric-red"
              aria-hidden="true"
            />
            <span>Engineer</span>
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
