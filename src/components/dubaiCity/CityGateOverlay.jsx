import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

/**
 * Revealed ONLY after the complete AI megacity finishes growing from the ground.
 * STRICT RULE: Displays zero personal name anywhere on the entrance gate.
 */
export const CityGateOverlay = forwardRef(function CityGateOverlay(
  { visible = false, isEntering = false, onEnterClick },
  ref
) {
  return (
    <div
      ref={ref}
      className="pointer-events-none relative z-10 flex w-full max-w-[60rem] flex-col items-center px-6 text-center"
    >
      <h1
        className={cn(
          'poster-word text-[clamp(1.85rem,1rem+4vw,4.6rem)] leading-[1.04] tracking-[0.02em] text-off-white transition-[opacity,transform] duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
        )}
        style={{
          textShadow:
            '0 10px 44px rgba(9, 9, 9, 0.92), 0 2px 12px rgba(9, 9, 9, 0.95)',
        }}
      >
        WELCOME TO THE WORLD OF{' '}
        <span className="text-electric-red">AI</span>
      </h1>

      <p
        className={cn(
          'mt-4 max-w-[44ch] font-sans text-sm leading-relaxed text-off-white/90 transition-[opacity,transform] delay-150 duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:delay-0 motion-reduce:duration-150 sm:text-base',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        )}
        style={{
          textShadow: '0 4px 20px rgba(9, 9, 9, 0.95)',
        }}
      >
        Where imagination builds the future.
      </p>

      <div
        className={cn(
          'mt-7 rounded-xs transition-[opacity,transform] delay-300 duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-off-white motion-reduce:delay-0 motion-reduce:duration-150',
          visible
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        )}
      >
        <button
          type="button"
          onClick={onEnterClick}
          disabled={!visible || isEntering}
          aria-busy={isEntering}
          className="cta-chamfer inline-flex min-h-12 min-w-[14.5rem] cursor-pointer items-center justify-center gap-3 bg-crimson-red px-8 py-3.5 font-mono text-xs font-semibold tracking-[0.22em] text-off-white uppercase transition-[background-color,color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-off-white hover:text-deep-black focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55"
          style={{
            boxShadow: '0 14px 36px -12px rgba(181, 18, 27, 0.72)',
          }}
        >
          <span>{isEntering ? 'ENTERING CITY...' : 'ENTER THE CITY'}</span>
          {!isEntering && <span aria-hidden="true">&rarr;</span>}
        </button>
      </div>
    </div>
  );
});
