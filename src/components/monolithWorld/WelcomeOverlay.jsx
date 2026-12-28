import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

/**
 * Welcome title overlay appearing after the dark-coated man stops before the
 * full colossal monolith. Anchored cleanly to the left wall on desktop so the
 * ENTIRE monolith (base → apex + skylight), man, and puddle reflection shine
 * completely unobstructed in the center of the frame.
 * STRICT RULE: Displays NO personal name anywhere on this entrance screen.
 */
export const WelcomeOverlay = forwardRef(function WelcomeOverlay(
  { visible = false, isEntering = false, onEnterClick },
  ref
) {
  return (
    <div
      ref={ref}
      className="pointer-events-none relative z-10 flex w-full max-w-[30rem] flex-col items-center text-center lg:items-start lg:text-start"
    >
      <h1
        className={cn(
          'poster-word text-[clamp(1.75rem,1rem+2.5vw,3.15rem)] leading-[1.06] tracking-[0.02em] text-off-white transition-[opacity,transform] duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
        )}
        style={{
          textShadow:
            '0 10px 38px rgba(9, 9, 9, 0.96), 0 2px 10px rgba(9, 9, 9, 0.96)',
        }}
      >
        <span className="block">WELCOME TO</span>
        <span className="block">MY WORLD</span>
        <span className="mt-1 block">
          OF <span className="text-electric-red">AI &amp; INNOVATION</span>
        </span>
      </h1>

      <p
        className={cn(
          'mt-5 max-w-[38ch] font-sans text-sm leading-relaxed text-off-white/90 transition-[opacity,transform] delay-150 duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:delay-0 motion-reduce:duration-150 sm:text-base',
          visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        )}
        style={{
          textShadow: '0 4px 20px rgba(9, 9, 9, 0.96)',
        }}
      >
        &ldquo;A world where curiosity meets code, ideas become intelligence,
        and imagination becomes reality.&rdquo;
      </p>

      {/* Wrapper carries focus-visible outline outside chamfer clip-path */}
      <div
        className={cn(
          'mt-8 rounded-xs transition-[opacity,transform] delay-300 duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-off-white motion-reduce:delay-0 motion-reduce:duration-150',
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
            boxShadow: '0 14px 36px -12px rgba(181, 18, 27, 0.65)',
          }}
        >
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-current"
            aria-hidden="true"
          />
          <span>{isEntering ? 'ENTERING...' : 'ENTER MY WORLD'}</span>
          {!isEntering && <span aria-hidden="true">&rarr;</span>}
        </button>
      </div>
    </div>
  );
});
