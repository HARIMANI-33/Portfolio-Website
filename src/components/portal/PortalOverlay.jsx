import { forwardRef } from 'react';
import { PrimaryButton } from '../ui/index.js';
import { PORTAL_COPY } from '../../data/brand.js';
import { cn } from '../../utils/cn.js';

/**
 * Minimal, high-contrast entrance typography & CTA integrated cleanly inside
 * the circular AI Energy Portal aperture.
 */
export const PortalOverlay = forwardRef(function PortalOverlay(
  { revealStage, isEntering, isSceneReady, onEnterClick },
  ref
) {
  const showText = revealStage === 'text' || revealStage === 'ready';
  const showButton = revealStage === 'ready' && isSceneReady;

  return (
    <div
      ref={ref}
      className="relative z-10 flex w-full max-w-[36rem] flex-col items-center px-6 text-center"
    >
      <h1
        className={cn(
          'type-display text-off-white uppercase transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
          showText ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        )}
        style={{
          letterSpacing: '0.06em',
          textShadow:
            '0 6px 32px rgba(9, 9, 9, 0.96), 0 2px 10px rgba(9, 9, 9, 0.95)',
        }}
      >
        {PORTAL_COPY.name}
      </h1>

      <p
        className={cn(
          'mt-4 font-display text-xs font-semibold tracking-[0.22em] text-electric-red uppercase transition-[opacity,transform] delay-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:delay-0 motion-reduce:duration-150 sm:text-sm',
          showText ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        )}
        style={{
          textShadow: '0 4px 20px rgba(9, 9, 9, 0.96)',
        }}
      >
        {PORTAL_COPY.subtitle}
      </p>

      <p
        className={cn(
          'mt-5 max-w-[44ch] font-sans text-sm leading-relaxed text-off-white/88 transition-[opacity,transform] delay-200 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:delay-0 motion-reduce:duration-150 sm:text-base',
          showText ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        )}
        style={{
          textShadow: '0 4px 20px rgba(9, 9, 9, 0.96)',
        }}
      >
        &ldquo;{PORTAL_COPY.quote}&rdquo;
      </p>

      {/* Wrapper carries focus-visible outline since chamfer clip-path clips the button's own outline */}
      <div
        className={cn(
          'mt-9 rounded-xs transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-electric-red motion-reduce:duration-150',
          showButton ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        )}
      >
        <PrimaryButton
          size="lg"
          onClick={onEnterClick}
          disabled={!showButton || isEntering}
          aria-busy={isEntering}
          className="portal-cta-chamfer min-w-[14.5rem] px-9 py-4 tracking-[0.22em] focus-visible:outline-none"
        >
          <span
            className={cn(
              'inline-block h-1.5 w-1.5 rounded-full bg-off-white transition-transform duration-300',
              isEntering && 'scale-125'
            )}
            aria-hidden="true"
          />
          <span>
            {isEntering ? PORTAL_COPY.enteringLabel : PORTAL_COPY.ctaLabel}
          </span>
        </PrimaryButton>
      </div>
    </div>
  );
});
