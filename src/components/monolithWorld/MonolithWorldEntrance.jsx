import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { WelcomeOverlay } from './WelcomeOverlay.jsx';
import { WorldFallback } from './WorldFallback.jsx';
import { WebGLErrorBoundary } from '../entrance/WebGLErrorBoundary.jsx';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import { useWebGLSupport } from '../../hooks/useWebGLSupport.js';
import { cn } from '../../utils/cn.js';

const LazyWorldScene = lazy(() => import('./WorldScene.jsx'));

/**
 * Full-screen Cinematic AI World Entrance orchestrator.
 * Features the colossal brutalist crimson-seam monolith, rigged 3D walking
 * human figure, real puddle reflections, welcome typography (no personal name),
 * and single-fire seamless handoff into the live portfolio homepage.
 */
export function MonolithWorldEntrance({ onEnterComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();

  const [useFallback, setUseFallback] = useState(!webglSupported);
  const [isSceneReady, setIsSceneReady] = useState(!webglSupported);
  const [showWelcome, setShowWelcome] = useState(!webglSupported || prefersReducedMotion);
  const [isEntering, setIsEntering] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [modelError, setModelError] = useState(false);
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

  // Safety timeout so loading overlay can never trap the visitor
  useEffect(() => {
    if (isSceneReady) return undefined;
    const timer = window.setTimeout(() => {
      setIsSceneReady(true);
      setShowWelcome(true);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [isSceneReady]);

  const completeOnce = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    setIsExiting(true);

    const exitDelay = prefersReducedMotion ? 160 : 520;
    exitTimerRef.current = window.setTimeout(() => {
      if (onEnterComplete) {
        onEnterComplete();
      }
    }, exitDelay);
  }, [onEnterComplete, prefersReducedMotion]);

  const handleSceneReady = useCallback(() => {
    setIsSceneReady(true);
  }, []);

  const handleWelcomeReveal = useCallback(() => {
    setShowWelcome(true);
  }, []);

  const handleFallbackTrigger = useCallback(() => {
    setUseFallback(true);
    setIsSceneReady(true);
    setShowWelcome(true);
  }, []);

  const handleCharacterError = useCallback(() => {
    setModelError(true);
    setIsSceneReady(true);
    setShowWelcome(true);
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
          duration: 0.48,
          ease: 'power2.in',
        });
      }
    }

    if (useFallback) {
      const delay = prefersReducedMotion ? 200 : 800;
      fallbackTimerRef.current = window.setTimeout(() => {
        completeOnce();
      }, delay);
    }
  }, [isEntering, prefersReducedMotion, useFallback, completeOnce]);

  return (
    <section
      data-testid="world-entrance"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-webgl-fallback={useFallback ? 'true' : 'false'}
      data-model-error={modelError ? 'true' : 'false'}
      data-welcome-visible={showWelcome ? 'true' : 'false'}
      data-entering={isEntering ? 'true' : 'false'}
      aria-label="Cinematic AI World Entrance"
      className={cn(
        'fixed inset-0 z-50 flex h-dvh w-screen items-end justify-center overflow-hidden bg-deep-black px-6 pb-10 sm:px-10 sm:pb-12 lg:items-center lg:justify-start lg:px-16 lg:pb-0'
      )}
    >
      {/* Full-screen 3D World Canvas (or graceful non-WebGL fallback) */}
      <div className="absolute inset-0">
        {useFallback ? (
          <WorldFallback isEntering={isEntering} />
        ) : (
          <WebGLErrorBoundary
            onError={handleFallbackTrigger}
            fallback={<WorldFallback isEntering={isEntering} />}
          >
            <Suspense fallback={null}>
              <LazyWorldScene
                isEntering={isEntering}
                reducedMotion={prefersReducedMotion}
                isMobile={isMobile}
                onReady={handleSceneReady}
                onWelcomeReveal={handleWelcomeReveal}
                onEnterSequenceComplete={completeOnce}
                onCharacterError={handleCharacterError}
                onContextLost={handleFallbackTrigger}
              />
            </Suspense>
          </WebGLErrorBoundary>
        )}
      </div>

      {/* Subtle left darkening scrim leaving the FULL center monolith & man 100% unobstructed */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(9,9,9,0.68) 0%, rgba(9,9,9,0.22) 34%, rgba(9,9,9,0) 56%)',
        }}
        aria-hidden="true"
      />

      {/* Welcome Title, Quote & ENTER MY WORLD button (NO personal name!) */}
      <WelcomeOverlay
        ref={overlayRef}
        visible={showWelcome && isSceneReady}
        isEntering={isEntering}
        onEnterClick={handleEnterClick}
      />

      {/* Cinematic fade handoff into the live homepage */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none fixed inset-0 z-30 bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-200',
          isExiting ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Loading experience shown until Three.js + rigged human GLB are ready */}
      <div
        role="status"
        aria-live="polite"
        data-testid="world-loader"
        className={cn(
          'fixed inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isSceneReady ? 'pointer-events-none opacity-0' : 'opacity-100'
        )}
      >
        <p className="type-eyebrow text-off-white/85">
          Loading Environment
        </p>
        <div className="relative h-px w-48 overflow-hidden bg-charcoal">
          <div className="entrance-loader-bar h-full w-1/2 bg-electric-red" />
        </div>
      </div>
    </section>
  );
}
