import { forwardRef } from 'react';
import { ENTRANCE_COPY } from '../../data/brand.js';
import { cn } from '../../utils/cn.js';

/**
 * Editorial entrance typography overlay balanced over the 3D door scene.
 */
export const EntranceText = forwardRef(function EntranceText(
  { className, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        'flex max-w-[38rem] flex-col items-center text-center',
        className
      )}
      {...props}
    >
      <p className="type-eyebrow flex items-center gap-3 text-off-white/90">
        <span
          className="inline-block h-px w-6 bg-electric-red"
          aria-hidden="true"
        />
        <span>{ENTRANCE_COPY.tagline}</span>
        <span
          className="inline-block h-px w-6 bg-electric-red"
          aria-hidden="true"
        />
      </p>

      <h1
        className="type-display mt-5 text-off-white"
        style={{
          textShadow: '0 6px 32px rgba(9, 9, 9, 0.92), 0 2px 10px rgba(9, 9, 9, 0.9)',
        }}
      >
        {ENTRANCE_COPY.name}
      </h1>

      <p
        className="mt-4 font-display text-base font-semibold tracking-[0.22em] text-electric-red uppercase sm:text-lg"
        style={{
          textShadow: '0 4px 20px rgba(9, 9, 9, 0.95)',
        }}
      >
        {ENTRANCE_COPY.identity}
      </p>

      <p
        className="mt-5 max-w-[44ch] font-sans text-sm leading-relaxed text-off-white/88 sm:text-base"
        style={{
          textShadow: '0 4px 20px rgba(9, 9, 9, 0.95)',
        }}
      >
        &ldquo;{ENTRANCE_COPY.quote}&rdquo;
      </p>
    </div>
  );
});
