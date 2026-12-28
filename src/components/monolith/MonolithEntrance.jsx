import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { EntranceTypography } from './EntranceTypography.jsx';
import { EnterButton } from './EnterButton.jsx';
import { EntranceTransition } from './EntranceTransition.jsx';
import { MonolithFallback } from './MonolithFallback.jsx';
import { WebGLErrorBoundary } from '../entrance/WebGLErrorBoundary.jsx';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import { useWebGLSupport } from '../../hooks/useWebGLSupport.js';
import { MONOLITH_COPY } from '../../data/brand.js';
import { cn } from '../../utils/cn.js';

const LazyMonolithScene = lazy(() => import('./MonolithScene.jsx'));

/**
 * Root orchestrator for The Floating Monolith cinematic entrance.
 * Preserves full modularity, adaptive mobile performance, reduced-motion mode,
 * graceful WebGL fallback, and guaranteed single-fire homepage transition.
 */
export function MonolithEntrance({ onEnterComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();

  const [useFallback, setUseFallback] = useState(!webglSupported);
  const [isSceneReady, setIsSceneReady] = useState(!webglSupported);
  const [isTextVisible, setIsTextVisible] = useState(!webglSupported || prefersReducedMotion);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const contentWrapRef = useRef(null);
  const hasCompletedRef = useRef(false);
  const revealTimerRef = useRef(null);
  const exitTimerRef = useRef(null);
  const fallbackTimerRef = useRef(null);

  // Track responsive viewport breakpoint cleanly for particle optimization
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cleanup any pending timers on unmount
  useEffect(() => {
    return () => {
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  // Safety timeout ensuring loader never traps the visitor
  useEffect(() => {
    if (isSceneReady) return undefined;
    const timer = window.setTimeout(() => {
      setIsSceneReady(true);
      setIsTextVisible(true);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [isSceneReady]);

  // Smoothly reveal typography right after the monolith scene comes online
  useEffect(() => {
    if (!isSceneReady || isTextVisible) return undefined;
    const delay = prefersReducedMotion ? 0 : 420;
    revealTimerRef.current = window.setTimeout(() => {
      setIsTextVisible(true);
    }, delay);
    return () => window.clearTimeout(revealTimerRef.current);
  }, [isSceneReady, isTextVisible, prefersReducedMotion]);

  const completeOnce = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    setIsExiting(true);

    const exitDelay = prefersReducedMotion ? 160 : 460;
    exitTimerRef.current = window.setTimeout(() => {
      if (onEnterComplete) {
        onEnterComplete();
      }
    }, exitDelay);
  }, [onEnterComplete, prefersReducedMotion]);

  const handleSceneReady = useCallback(() => {
    setIsSceneReady(true);
  }, []);

  const handleFallbackTrigger = useCallback(() => {
    setUseFallback(true);
    setIsSceneReady(true);
    setIsTextVisible(true);
  }, []);

  const handleEnterClick = useCallback(() => {
    if (isTransitioning || hasCompletedRef.current) return;
    setIsTransitioning(true);

    if (contentWrapRef.current) {
      if (prefersReducedMotion) {
        contentWrapRef.current.style.opacity = '0';
      } else {
        gsap.to(contentWrapRef.current, {
          opacity: 0,
          y: -16,
          duration: 0.45,
          ease: 'power2.in',
        });
      }
    }

    if (useFallback) {
      const delay = prefersReducedMotion ? 200 : 850;
      fallbackTimerRef.current = window.setTimeout(() => {
        completeOnce();
      }, delay);
    }
  }, [isTransitioning, prefersReducedMotion, useFallback, completeOnce]);

  return (
    <section
      data-testid="monolith-entrance"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-webgl-fallback={useFallback ? 'true' : 'false'}
      data-transitioning={isTransitioning ? 'true' : 'false'}
      data-mobile={isMobile ? 'true' : 'false'}
      aria-label="Floating Monolith Entrance"
      className={cn(
        'fixed inset-0 z-50 flex min-h-dvh w-full items-end justify-center overflow-hidden bg-deep-black lg:items-center lg:justify-start'
      )}
    >
      {/* 3D Floating Monolith Scene (or graceful CSS fallback) */}
      <div className="absolute inset-0">
        {useFallback ? (
          <MonolithFallback isTransitioning={isTransitioning} />
        ) : (
          <WebGLErrorBoundary
            onError={handleFallbackTrigger}
            fallback={<MonolithFallback isTransitioning={isTransitioning} />}
          >
            <Suspense fallback={null}>
              <LazyMonolithScene
                isTransitioning={isTransitioning}
                reducedMotion={prefersReducedMotion}
                isMobile={isMobile}
                onReady={handleSceneReady}
                onTransitionComplete={completeOnce}
                onContextLost={handleFallbackTrigger}
              />
            </Suspense>
          </WebGLErrorBoundary>
        )}
      </div>

      {/* Subtle directional gradient scrim ensuring typography legibility */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(9,9,9,0.88) 0%, rgba(9,9,9,0.34) 42%, rgba(9,9,9,0.12) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block"
        style={{
          background:
            'linear-gradient(to right, rgba(9,9,9,0.78) 0%, rgba(9,9,9,0.36) 38%, rgba(9,9,9,0) 64%)',
        }}
        aria-hidden="true"
      />

      {/* Editorial typography & ENTER MY WORLD button (unobstructed positioning) */}
      <div
        ref={contentWrapRef}
        className="relative z-10 flex w-full flex-col items-center px-6 pb-12 sm:px-10 sm:pb-14 lg:max-w-[44rem] lg:items-start lg:px-16 lg:pb-0"
      >
        <EntranceTypography visible={isTextVisible} />
        <EnterButton
          visible={isTextVisible && isSceneReady}
          disabled={!isSceneReady}
          isTransitioning={isTransitioning}
          onClick={handleEnterClick}
          className="mt-8"
        />
      </div>

      {/* Cinematic dark transition veil */}
      <EntranceTransition active={isExiting} />

      {/* Minimal loading state while Three.js chunk initializes */}
      <div
        role="status"
        aria-live="polite"
        data-testid="monolith-loader"
        className={cn(
          'fixed inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isSceneReady ? 'pointer-events-none opacity-0' : 'opacity-100'
        )}
      >
        <p className="type-eyebrow text-off-white/85">
          {MONOLITH_COPY.loadingLabel}
        </p>
        <div className="relative h-px w-48 overflow-hidden bg-charcoal">
          <div className="entrance-loader-bar h-full w-1/2 bg-electric-red" />
        </div>
      </div>
    </section>
  );
}
