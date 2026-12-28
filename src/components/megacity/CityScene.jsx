import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { generateCityLayout } from '../../data/cityLayout.js';
import { CityLighting } from './CityLighting.jsx';
import { CityBuildings } from './CityBuildings.jsx';
import { CityInfrastructure } from './CityInfrastructure.jsx';

function getOverviewCamera(aspect) {
  if (aspect >= 1.25) {
    return { pos: [0, 14.5, 44], lookY: 9.5, fov: 46 };
  }
  if (aspect >= 0.8) {
    return { pos: [0, 15.8, 49], lookY: 10.2, fov: 52 };
  }
  // Mobile portrait
  return { pos: [0, 17.2, 56], lookY: 11.2, fov: 58 };
}

/**
 * 3D AI Megacity world driving:
 *   1. Dark opening landscape + progressive crimson ground-energy glow
 *   2. Organic bottom-up skyscraper growth (small → medium → monumental)
 *   3. Progressive architectural window illumination, skybridges & data streams
 *   4. Welcome headline reveal once city skyline is recognizable
 *   5. Clicking ENTER THE CITY → dramatic canyon fly-through BETWEEN towers
 */
function MegacityWorld({
  isEntering,
  reducedMotion,
  isMobile,
  onReady,
  onRevealHeadline,
  onEnterSequenceComplete,
}) {
  const { camera, size } = useThree();

  const avenueGlowRef = useRef(null);
  const horizonLightRef = useRef(null);

  const layout = useMemo(() => generateCityLayout(isMobile), [isMobile]);

  const elapsedRef = useRef(reducedMotion ? 10 : 0);
  const groundGlowRef = useRef(reducedMotion ? 1 : 0);
  const lightProgressRef = useRef(reducedMotion ? 1 : 0);

  const readyFiredRef = useRef(false);
  const revealFiredRef = useRef(reducedMotion);
  const enteringRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const overviewRef = useRef(getOverviewCamera(1.6));
  const lookTargetRef = useRef({ x: 0, y: 9.5, z: -26 });

  // Adapt overview framing cleanly across desktop, tablet, and mobile
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const spec = getOverviewCamera(aspect);
    overviewRef.current = spec;
    camera.fov = spec.fov;
    camera.updateProjectionMatrix();

    if (!enteringRef.current) {
      camera.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      lookTargetRef.current.y = spec.lookY;
    }
  }, [camera, size.width, size.height]);

  // Subtle fine-pointer camera drift while admiring the completed city
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      pointerRef.current.x = THREE.MathUtils.clamp(
        (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
        -1,
        1
      );
      pointerRef.current.y = THREE.MathUtils.clamp(
        -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1),
        -1,
        1
      );
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [reducedMotion]);

  // Choreographed opening glow & progressive light activation
  useEffect(() => {
    if (reducedMotion) {
      groundGlowRef.current = 1;
      lightProgressRef.current = 1;
      if (avenueGlowRef.current) avenueGlowRef.current.intensity = 95;
      if (horizonLightRef.current) horizonLightRef.current.intensity = 140;
      if (onRevealHeadline) onRevealHeadline();
      return undefined;
    }

    const tl = gsap.timeline();

    // Stage 1: Ground energy ignites along the dark landscape
    tl.to(groundGlowRef, { current: 1, duration: 1.5, ease: 'power2.out' }, 0.15);
    if (avenueGlowRef.current) {
      tl.to(
        avenueGlowRef.current,
        { intensity: 105, duration: 2.2, ease: 'power2.out' },
        0.2
      );
    }

    // Stage 6: Progressive window & skyline illumination after towers emerge
    tl.to(lightProgressRef, { current: 1, duration: 2.6, ease: 'power2.inOut' }, 1.9);
    if (horizonLightRef.current) {
      tl.to(
        horizonLightRef.current,
        { intensity: 165, duration: 2.6, ease: 'power2.out' },
        1.8
      );
    }

    return () => {
      tl.kill();
    };
  }, [reducedMotion, onRevealHeadline]);

  // ENTER THE CITY: cinematic camera fly-through right BETWEEN skyscrapers
  useEffect(() => {
    if (!isEntering || enteringRef.current) return undefined;
    enteringRef.current = true;

    if (reducedMotion) {
      const timer = window.setTimeout(() => {
        if (onEnterSequenceComplete) onEnterSequenceComplete();
      }, 220);
      return () => window.clearTimeout(timer);
    }

    // Ensure city is fully grown before flying right through the canyon
    elapsedRef.current = Math.max(elapsedRef.current, 6.2);
    lightProgressRef.current = 1;
    groundGlowRef.current = 1;

    const tl = gsap.timeline({
      onComplete: () => {
        if (onEnterSequenceComplete) onEnterSequenceComplete();
      },
    });

    // Drop smoothly down into the illuminated central avenue canyon
    tl.to(
      camera.position,
      {
        x: 0,
        y: 6.4,
        z: 18,
        duration: 0.95,
        ease: 'power2.inOut',
      },
      0
    );
    tl.to(
      lookTargetRef.current,
      {
        x: 0,
        y: 7.2,
        z: -56,
        duration: 1.0,
        ease: 'power2.inOut',
      },
      0
    );

    // Surge rapidly down the avenue straight BETWEEN towering skyscrapers & under skybridges
    tl.to(
      camera.position,
      {
        x: 0.45,
        y: 5.2,
        z: -16,
        duration: 1.35,
        ease: 'power1.in',
      },
      0.9
    );
    tl.to(
      camera.position,
      {
        x: -0.35,
        y: 6.6,
        z: -40,
        duration: 1.15,
        ease: 'power2.in',
      },
      2.2
    );

    // Deep skyline glow flares gently as we enter the heart of the city
    if (horizonLightRef.current) {
      tl.to(
        horizonLightRef.current,
        { intensity: 320, duration: 2.0, ease: 'power2.in' },
        1.2
      );
    }

    return () => {
      tl.kill();
    };
  }, [isEntering, reducedMotion, camera, onEnterSequenceComplete]);

  useFrame((_, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      if (onReady) onReady();
    }

    const dt = Math.min(delta, 0.05);

    // Advance organic growth master clock
    if (!reducedMotion && elapsedRef.current < 10) {
      elapsedRef.current += dt;

      // Reveal headline once the growing skyline becomes clearly recognizable
      if (!revealFiredRef.current && elapsedRef.current >= 3.6) {
        revealFiredRef.current = true;
        if (onRevealHeadline) onRevealHeadline();
      }
    }

    // Gentle damped mouse parallax on the skyline overview
    if (!reducedMotion && !enteringRef.current) {
      const spec = overviewRef.current;
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        spec.pos[0] + pointerRef.current.x * 2.4,
        2.4,
        dt
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        spec.pos[1] + pointerRef.current.y * 1.1,
        2.4,
        dt
      );
    }

    camera.lookAt(
      lookTargetRef.current.x,
      lookTargetRef.current.y,
      lookTargetRef.current.z
    );
  });

  return (
    <>
      <CityLighting
        avenueGlowRef={avenueGlowRef}
        horizonLightRef={horizonLightRef}
      />

      <CityBuildings
        buildings={layout.buildings}
        elapsedRef={elapsedRef}
        lightProgressRef={lightProgressRef}
        reducedMotion={reducedMotion}
      />

      <CityInfrastructure
        bridges={layout.bridges}
        holograms={layout.holograms}
        elapsedRef={elapsedRef}
        groundGlowRef={groundGlowRef}
        lightProgressRef={lightProgressRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

/**
 * Full-screen React Three Fiber Canvas hosting the AI Megacity entrance.
 */
export function CityScene(props) {
  const cleanupRef = useRef(null);

  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, []);

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [0, 14.5, 44], fov: 46, near: 0.2, far: 180 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (event) => {
          event.preventDefault();
          if (props.onContextLost) props.onContextLost();
        };
        canvas.addEventListener('webglcontextlost', handleLost, false);
        cleanupRef.current = () => {
          canvas.removeEventListener('webglcontextlost', handleLost, false);
        };
      }}
      className="h-full w-full"
      style={{ display: 'block' }}
      aria-hidden="true"
    >
      <MegacityWorld {...props} />
    </Canvas>
  );
}

export default CityScene;
