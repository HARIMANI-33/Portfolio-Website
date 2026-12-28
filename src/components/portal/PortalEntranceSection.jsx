import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { PortalOverlay } from './PortalOverlay.jsx';
import { PortalFallback } from './PortalFallback.jsx';
import { WebGLErrorBoundary } from '../entrance/WebGLErrorBoundary.jsx';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import { useWebGLSupport } from '../../hooks/useWebGLSupport.js';
import { PORTAL_COPY } from '../../data/brand.js';
import { cn } from '../../utils/cn.js';

const LazyPortalScene = lazy(() => import('./PortalScene.jsx'));

/**
 * Full-screen futuristic AI Energy Portal entrance orchestrator.
 * Code-splits Three.js / R3F cleanly, supports reduced motion and WebGL fallback,
 * and guarantees `onEnterComplete` runs at most once.
 */
export function PortalEntranceSection({ onEnterComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();

  const [useFallback, setUseFallback] = useState(!webglSupported);
  const [isSceneReady, setIsSceneReady] = useState(!webglSupported);
  const [revealStage, setRevealStage] = useState(
    !webglSupported || prefersReducedMotion ? 'ready' : 'init'
  );
  const [isEntering, setIsEntering] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const overlayRef = useRef(null);
  const hasCompletedRef = useRef(false);
  const exitTimerRef = useRef(null);
  const fallbackTimerRef = useRef(null);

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

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
    };
  }, []);

  // Safety fallback so loading overlay can never stall visitors indefinitely
  useEffect(() => {
    if (isSceneReady) return undefined;
    const timer = window.setTimeout(() => {
      setIsSceneReady(true);
      setRevealStage('ready');
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [isSceneReady]);

  // If reduced motion toggles on dynamically, reveal text and button immediately
  useEffect(() => {
    if (prefersReducedMotion) {
      setRevealStage('ready');
    }
  }, [prefersReducedMotion]);

  const handleSceneReady = useCallback(() => {
    setIsSceneReady(true);
    if (prefersReducedMotion) {
      setRevealStage('ready');
    }
  }, [prefersReducedMotion]);

  const handleRevealStage = useCallback((stage) => {
    setRevealStage((prev) => (prev === 'ready' ? 'ready' : stage));
  }, []);

  const handleFallbackTrigger = useCallback(() => {
    setUseFallback(true);
    setIsSceneReady(true);
    setRevealStage('ready');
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
          scale: 0.96,
          y: -12,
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
  }, [isEntering, prefersReducedMotion, useFallback, completeOnce]);

  return (
    <section
      data-testid="portal-entrance-section"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-webgl-fallback={useFallback ? 'true' : 'false'}
      data-entering={isEntering ? 'true' : 'false'}
      data-reveal-stage={revealStage}
      aria-label="AI Energy Portal Entrance"
      className={cn(
        'fixed inset-0 z-50 flex min-h-dvh w-full items-center justify-center overflow-hidden bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-200',
        isExiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      )}
    >
      {/* 3D AI Energy Portal Canvas (or graceful fallback) */}
      <div className="absolute inset-0">
        {useFallback ? (
          <PortalFallback isEntering={isEntering} />
        ) : (
          <WebGLErrorBoundary
            onError={handleFallbackTrigger}
            fallback={<PortalFallback isEntering={isEntering} />}
          >
            <Suspense fallback={null}>
              <LazyPortalScene
                isEntering={isEntering}
                reducedMotion={prefersReducedMotion}
                onReady={handleSceneReady}
                onRevealStage={handleRevealStage}
                onEnterSequenceComplete={completeOnce}
                onContextLost={handleFallbackTrigger}
              />
            </Suspense>
          </WebGLErrorBoundary>
        )}
      </div>

      {/* Subtle radial contrast vignette keeping center typography ultra legible */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(9,9,9,0.58) 0%, rgba(9,9,9,0.22) 38%, rgba(9,9,9,0.68) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Staged cinematic typography & ENTER MY WORLD CTA */}
      <PortalOverlay
        ref={overlayRef}
        revealStage={revealStage}
        isEntering={isEntering}
        isSceneReady={isSceneReady}
        onEnterClick={handleEnterClick}
      />

      {/* Loading experience shown until Three.js chunk loads & renders frame 1 */}
      <div
        role="status"
        aria-live="polite"
        data-testid="portal-loader"
        className={cn(
          'fixed inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isSceneReady ? 'pointer-events-none opacity-0' : 'opacity-100'
        )}
      >
        <p className="type-eyebrow text-off-white/85">
          {PORTAL_COPY.loadingLabel}
        </p>
        <div className="relative h-px w-48 overflow-hidden bg-charcoal">
          <div className="entrance-loader-bar h-full w-1/2 bg-electric-red" />
        </div>
      </div>
    </section>
  );
}
