import { forwardRef } from 'react';
import { MONOLITH_COPY } from '../../data/brand.js';
import { cn } from '../../utils/cn.js';

/**
 * Editorial entrance typography anchored left on desktop (leaving the
 * floating monolith completely unobstructed on the right) and balanced
 * over the lower horizon on tablet and mobile.
 */
export const EntranceTypography = forwardRef(function EntranceTypography(
  { visible = false, className },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        'flex max-w-[34rem] flex-col items-center text-center lg:items-start lg:text-start',
        className
      )}
    >
      <p
        className={cn(
          'flex items-center gap-3 font-mono text-[0.6875rem] font-medium tracking-[0.26em] text-off-white/80 uppercase transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        )}
      >
        <span
          className="inline-block h-px w-7 bg-electric-red"
          aria-hidden="true"
        />
        <span>{MONOLITH_COPY.subtitle}</span>
      </p>

      <h1
        className={cn(
          'poster-word mt-5 text-[clamp(2.5rem,1.3rem+4.2vw,4.75rem)] leading-[0.95] text-off-white transition-[opacity,transform] delay-75 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:delay-0 motion-reduce:duration-150',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        )}
        style={{
          textShadow:
            '0 6px 28px rgba(9, 9, 9, 0.94), 0 2px 10px rgba(9, 9, 9, 0.92)',
        }}
      >
        {MONOLITH_COPY.name}
        <span className="text-electric-red">.</span>
      </h1>

      <p
        className={cn(
          'mt-5 max-w-[42ch] font-sans text-sm leading-relaxed text-off-white/84 transition-[opacity,transform] delay-150 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:delay-0 motion-reduce:duration-150 sm:text-base',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        )}
        style={{
          textShadow: '0 4px 20px rgba(9, 9, 9, 0.95)',
        }}
      >
        &ldquo;{MONOLITH_COPY.quote}&rdquo;
      </p>
    </div>
  );
});
