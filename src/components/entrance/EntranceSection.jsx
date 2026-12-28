import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { EntranceScene } from './EntranceScene.jsx';
import { EntranceText } from './EntranceText.jsx';
import { EnterButton } from './EnterButton.jsx';
import { EntranceFallback } from './EntranceFallback.jsx';
import { WebGLErrorBoundary } from './WebGLErrorBoundary.jsx';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import { useWebGLSupport } from '../../hooks/useWebGLSupport.js';
import { ENTRANCE_COPY } from '../../data/brand.js';
import { cn } from '../../utils/cn.js';

/**
 * Full-screen cinematic 3D entrance orchestrator.
 * Manages scene loading state, WebGL fallback, reduced-motion handling,
 * and guaranteed single-invocation `onEnterComplete` callback.
 */
export function EntranceSection({ onEnterComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();

  const [useFallback, setUseFallback] = useState(!webglSupported);
  const [isSceneReady, setIsSceneReady] = useState(!webglSupported);
  const [isOpening, setIsOpening] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const sectionRef = useRef(null);
  const overlayContentRef = useRef(null);
  const hasCompletedRef = useRef(false);
  const exitTimerRef = useRef(null);

  const completeOnce = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    setIsExiting(true);

    const exitDelay = prefersReducedMotion ? 180 : 480;
    exitTimerRef.current = window.setTimeout(() => {
      if (onEnterComplete) {
        onEnterComplete();
      }
    }, exitDelay);
  }, [onEnterComplete, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  // Safety timeout so loading overlay can never trap visitors indefinitely
  useEffect(() => {
    if (isSceneReady) return undefined;
    const timer = window.setTimeout(() => {
      setIsSceneReady(true);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [isSceneReady]);

  const handleSceneReady = useCallback(() => {
    setIsSceneReady(true);
  }, []);

  const handleFallbackTrigger = useCallback(() => {
    setUseFallback(true);
    setIsSceneReady(true);
  }, []);

  const handleEnterClick = useCallback(() => {
    if (isOpening || hasCompletedRef.current) return;
    setIsOpening(true);

    // Smoothly fade entrance typography so the parting 3D doors dominate the frame
    if (overlayContentRef.current) {
      if (prefersReducedMotion) {
        overlayContentRef.current.style.opacity = '0';
      } else {
        gsap.to(overlayContentRef.current, {
          opacity: 0,
          y: -18,
          duration: 0.55,
          ease: 'power2.inOut',
        });
      }
    }

    // Fallback path drives its own CSS door parting + completion handoff
    if (useFallback) {
      const delay = prefersReducedMotion ? 220 : 950;
      exitTimerRef.current = window.setTimeout(() => {
        completeOnce();
      }, delay);
    }
  }, [isOpening, prefersReducedMotion, useFallback, completeOnce]);

  return (
    <section
      ref={sectionRef}
      data-testid="entrance-section"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-webgl-fallback={useFallback ? 'true' : 'false'}
      data-opening={isOpening ? 'true' : 'false'}
      aria-label="Portfolio Entrance"
      className={cn(
        'fixed inset-0 z-50 flex min-h-dvh w-full items-center justify-center overflow-hidden bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-200',
        isExiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      )}
    >
      {/* 3D WebGL Scene (or graceful fallback if WebGL is unavailable/lost) */}
      <div className="absolute inset-0">
        {useFallback ? (
          <EntranceFallback isOpening={isOpening} />
        ) : (
          <WebGLErrorBoundary
            onError={handleFallbackTrigger}
            fallback={<EntranceFallback isOpening={isOpening} />}
          >
            <EntranceScene
              isOpening={isOpening}
              reducedMotion={prefersReducedMotion}
              onReady={handleSceneReady}
              onOpenComplete={completeOnce}
              onContextLost={handleFallbackTrigger}
            />
          </WebGLErrorBoundary>
        )}
      </div>

      {/* Subtle atmospheric vignette scrim guaranteeing typography contrast */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 62% at 50% 50%, rgba(9,9,9,0.52) 0%, rgba(9,9,9,0.22) 52%, rgba(9,9,9,0.68) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Centered entrance typography and CTA */}
      <div
        ref={overlayContentRef}
        className="relative z-10 flex w-full flex-col items-center justify-center px-6 py-12"
      >
        <EntranceText />
        <EnterButton
          onClick={handleEnterClick}
          disabled={!isSceneReady}
          isOpening={isOpening}
          className="mt-9"
        />
      </div>

      {/* Loading experience shown until first 3D frame renders */}
      <div
        role="status"
        aria-live="polite"
        data-testid="entrance-loader"
        className={cn(
          'fixed inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isSceneReady ? 'pointer-events-none opacity-0' : 'opacity-100'
        )}
      >
        <p className="type-eyebrow text-off-white/85">
          {ENTRANCE_COPY.loadingLabel}
        </p>
        <div className="relative h-px w-44 overflow-hidden bg-charcoal">
          <div className="entrance-loader-bar h-full w-1/2 bg-electric-red" />
        </div>
      </div>
    </section>
  );
}
