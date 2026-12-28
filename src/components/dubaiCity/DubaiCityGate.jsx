import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CityGateOverlay } from './CityGateOverlay.jsx';
import { CityGateFallback } from './CityGateFallback.jsx';
import { WebGLErrorBoundary } from '../entrance/WebGLErrorBoundary.jsx';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import { useWebGLSupport } from '../../hooks/useWebGLSupport.js';
import { cn } from '../../utils/cn.js';

const LazyCityGateScene = lazy(() => import('./CityGateScene.jsx'));

/**
 * Full-screen Dubai × Futuristic AI Megacity gate orchestrator.
 * Keeps headline and ENTER THE CITY button hidden until the full city finishes
 * constructing from the ground up, then drives the cinematic canyon fly-through
 * straight into the existing live portfolio homepage.
 */
export function DubaiCityGate({ onEnterComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const webglSupported = useWebGLSupport();

  const [useFallback, setUseFallback] = useState(!webglSupported);
  const [isSceneReady, setIsSceneReady] = useState(!webglSupported);
  const [isCityComplete, setIsCityComplete] = useState(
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

  // Safety timeout preventing loader from stalling indefinitely
  useEffect(() => {
    if (isSceneReady) return undefined;
    const timer = window.setTimeout(() => {
      setIsSceneReady(true);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [isSceneReady]);

  const completeOnce = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    setIsExiting(true);

    const exitDelay = prefersReducedMotion ? 160 : 500;
    exitTimerRef.current = window.setTimeout(() => {
      if (onEnterComplete) {
        onEnterComplete();
      }
    }, exitDelay);
  }, [onEnterComplete, prefersReducedMotion]);

  const handleSceneReady = useCallback(() => {
    setIsSceneReady(true);
  }, []);

  const handleCityComplete = useCallback(() => {
    setIsCityComplete(true);
  }, []);

  const handleFallbackTrigger = useCallback(() => {
    setUseFallback(true);
    setIsSceneReady(true);
    setIsCityComplete(true);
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
          duration: 0.42,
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
      data-testid="dubai-city-gate"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-webgl-fallback={useFallback ? 'true' : 'false'}
      data-city-complete={isCityComplete ? 'true' : 'false'}
      data-entering={isEntering ? 'true' : 'false'}
      aria-label="Futuristic AI Megacity Entrance"
      className={cn(
        'fixed inset-0 z-50 flex h-dvh w-screen items-start justify-center overflow-hidden bg-deep-black pt-[8dvh] sm:pt-[10dvh]'
      )}
    >
      {/* Full-screen 3D Dubai × AI Megacity Canvas */}
      <div className="absolute inset-0">
        {useFallback ? (
          <CityGateFallback isEntering={isEntering} />
        ) : (
          <WebGLErrorBoundary
            onError={handleFallbackTrigger}
            fallback={<CityGateFallback isEntering={isEntering} />}
          >
            <Suspense fallback={null}>
              <LazyCityGateScene
                isEntering={isEntering}
                reducedMotion={prefersReducedMotion}
                isMobile={isMobile}
                onReady={handleSceneReady}
                onCityComplete={handleCityComplete}
                onEnterSequenceComplete={completeOnce}
                onContextLost={handleFallbackTrigger}
              />
            </Suspense>
          </WebGLErrorBoundary>
        )}
      </div>

      {/* Subtle upper atmospheric scrim appearing smoothly only with headline */}
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-[44%] transition-opacity duration-700',
          isCityComplete ? 'opacity-100' : 'opacity-0'
        )}
        style={{
          background:
            'linear-gradient(to bottom, rgba(9,9,9,0.72) 0%, rgba(9,9,9,0.34) 52%, rgba(9,9,9,0) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Headline & ENTER THE CITY button — hidden until city completion */}
      <CityGateOverlay
        ref={overlayRef}
        visible={isCityComplete && isSceneReady}
        isEntering={isEntering}
        onEnterClick={handleEnterClick}
      />

      {/* Seamless dark transition handoff into existing homepage */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none fixed inset-0 z-30 bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-200',
          isExiting ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Minimal loading overlay while Three.js chunk loads */}
      <div
        role="status"
        aria-live="polite"
        data-testid="city-gate-loader"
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
