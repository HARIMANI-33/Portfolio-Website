import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CityOverlay } from './CityOverlay.jsx';
import { CityFallback } from './CityFallback.jsx';
import { WebGLErrorBoundary } from '../entrance/WebGLErrorBoundary.jsx';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import { useWebGLSupport } from '../../hooks/useWebGLSupport.js';
import { cn } from '../../utils/cn.js';

const LazyCityScene = lazy(() => import('./CityScene.jsx'));

/**
 * Full-screen AI Megacity entrance orchestrator.
 * Manages code-split loading state, adaptive mobile tower/particle counts,
 * reduced-motion mode, graceful WebGL fallback, and single-fire handoff into
 * the real existing portfolio homepage.
 */
export function MegacityEntrance({ onEnterComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();

  const [useFallback, setUseFallback] = useState(!webglSupported);
  const [isSceneReady, setIsSceneReady] = useState(!webglSupported);
  const [showHeadline, setShowHeadline] = useState(
    !webglSupported || prefersReducedMotion
  );
  const [isEntering, setIsEntering] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const overlayRef = useRef(null);
  const hasCompletedRef = useRef(false);
  const exitTimerRef = useRef(null);
  const fallbackTimerRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  // Safety timeout ensuring loader cannot trap visitors indefinitely
  useEffect(() => {
    if (isSceneReady) return undefined;
    const timer = window.setTimeout(() => {
      setIsSceneReady(true);
      setShowHeadline(true);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [isSceneReady]);

  const completeOnce = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    setIsExiting(true);

    const exitDelay = prefersReducedMotion ? 160 : 480;
    exitTimerRef.current = window.setTimeout(() => {
      if (onEnterComplete) {
        onEnterComplete();
      }
    }, exitDelay);
  }, [onEnterComplete, prefersReducedMotion]);

  const handleSceneReady = useCallback(() => {
    setIsSceneReady(true);
  }, []);

  const handleRevealHeadline = useCallback(() => {
    setShowHeadline(true);
  }, []);

  const handleFallbackTrigger = useCallback(() => {
    setUseFallback(true);
    setIsSceneReady(true);
    setShowHeadline(true);
  }, []);

  const handleEnterClick = useCallback(() => {
    if (isEntering || hasCompletedRef.current) return;
    setIsEntering(true);

    if (overlayRef.current) {
      if (prefersReducedMotion) {
        overlayRef.current.style.opacity = '0';
      } else {
        gsap.to(overlayRef.current, {
          opacity: 0,
          y: -16,
          duration: 0.44,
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
  }, [isEntering, prefersReducedMotion, useFallback, completeOnce]);

  return (
    <section
      data-testid="megacity-entrance"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-webgl-fallback={useFallback ? 'true' : 'false'}
      data-headline-visible={showHeadline ? 'true' : 'false'}
      data-entering={isEntering ? 'true' : 'false'}
      aria-label="AI Megacity Entrance"
      className={cn(
        'fixed inset-0 z-50 flex h-dvh w-screen items-start justify-center overflow-hidden bg-deep-black pt-[10dvh] sm:pt-[12dvh]'
      )}
    >
      {/* Full-screen 3D AI Megacity Canvas (or graceful CSS fallback) */}
      <div className="absolute inset-0">
        {useFallback ? (
          <CityFallback isEntering={isEntering} />
        ) : (
          <WebGLErrorBoundary
            onError={handleFallbackTrigger}
            fallback={<CityFallback isEntering={isEntering} />}
          >
            <Suspense fallback={null}>
              <LazyCityScene
                isEntering={isEntering}
                reducedMotion={prefersReducedMotion}
                isMobile={isMobile}
                onReady={handleSceneReady}
                onRevealHeadline={handleRevealHeadline}
                onEnterSequenceComplete={completeOnce}
                onContextLost={handleFallbackTrigger}
              />
            </Suspense>
          </WebGLErrorBoundary>
        )}
      </div>

      {/* Subtle upper sky scrim ensuring headline readability without hiding skyline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[48%]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(9,9,9,0.72) 0%, rgba(9,9,9,0.34) 52%, rgba(9,9,9,0) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Exact headline, supporting line & ENTER THE CITY button (NO personal name!) */}
      <CityOverlay
        ref={overlayRef}
        visible={showHeadline && isSceneReady}
        isEntering={isEntering}
        onEnterClick={handleEnterClick}
      />

      {/* Smooth atmospheric transition veil into existing homepage */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none fixed inset-0 z-30 bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-200',
          isExiting ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Minimal loading state while Three.js chunk initializes */}
      <div
        role="status"
        aria-live="polite"
        data-testid="megacity-loader"
        className={cn(
          'fixed inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isSceneReady ? 'pointer-events-none opacity-0' : 'opacity-100'
        )}
      >
        <p className="type-eyebrow text-off-white/85">
          Initializing Environment
        </p>
        <div className="relative h-px w-48 overflow-hidden bg-charcoal">
          <div className="entrance-loader-bar h-full w-1/2 bg-electric-red" />
        </div>
      </div>
    </section>
  );
}
