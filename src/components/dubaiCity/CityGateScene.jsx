import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { generateDubaiCityLayout } from '../../data/dubaiCityLayout.js';
import {
  createDiagridTexture,
  createGlassCurtainTextures,
} from '../../utils/createArchTextures.js';
import { CityAtmosphere } from './CityAtmosphere.jsx';
import { ReflectiveBoulevard } from './ReflectiveBoulevard.jsx';
import { CityDistricts } from './CityDistricts.jsx';
import { HeroLandmarks } from './HeroLandmarks.jsx';

const CITY_COMPLETE_TIME = 6.8;

function getOverviewCamera(aspect) {
  if (aspect >= 1.25) {
    return { pos: [0, 16.5, 52], lookY: 16.5, fov: 46 };
  }
  if (aspect >= 0.8) {
    return { pos: [0, 18.5, 62], lookY: 18.5, fov: 50 };
  }
  return { pos: [0, 20.5, 74], lookY: 20.0, fov: 56 };
}

function SkyDustParticles({ isMobile, reducedMotion }) {
  const ref = useRef(null);
  const count = isMobile ? 50 : 120;

  const geo = useMemo(() => {
    let seed = 8819;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rand() - 0.5) * 90;
      arr[i * 3 + 1] = 2 + rand() * 52;
      arr[i * 3 + 2] = -75 + rand() * 115;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, [count]);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((state, delta) => {
    if (reducedMotion || !ref.current) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.005;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.22) * 0.3;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        color="#f0e4e6"
        size={0.18}
        sizeAttenuation
        transparent
        opacity={0.32}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Orchestrates the dark-beginning → organic city growth → progressive lighting →
 * headline reveal (ONLY after completion) → accelerating canyon fly-through.
 */
function DubaiMegacityWorld({
  isEntering,
  reducedMotion,
  isMobile,
  onReady,
  onCityComplete,
  onEnterSequenceComplete,
}) {
  const { camera, size } = useThree();

  const foundationLightRef = useRef(null);
  const horizonGlowRef = useRef(null);

  const layout = useMemo(() => generateDubaiCityLayout(isMobile), [isMobile]);
  const glassTextures = useMemo(() => createGlassCurtainTextures(), []);
  const diagridTextures = useMemo(() => createDiagridTexture(), []);

  useEffect(() => {
    return () => {
      glassTextures.dispose();
      diagridTextures.dispose();
    };
  }, [glassTextures, diagridTextures]);

  const elapsedRef = useRef(reducedMotion ? 12 : 0);
  const groundPulseRef = useRef(reducedMotion ? 1 : 0);
  const lightProgressRef = useRef(reducedMotion ? 1 : 0);

  const readyFiredRef = useRef(false);
  const completeFiredRef = useRef(reducedMotion);
  const enteringRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const overviewRef = useRef(getOverviewCamera(1.6));
  const lookTargetRef = useRef({ x: 0, y: 16.5, z: -48 });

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

  // Choreographed foundation pulse & progressive window/horizon illumination
  useEffect(() => {
    if (reducedMotion) {
      groundPulseRef.current = 1;
      lightProgressRef.current = 1;
      if (foundationLightRef.current) foundationLightRef.current.intensity = 120;
      if (horizonGlowRef.current) horizonGlowRef.current.intensity = 220;
      if (onCityComplete) onCityComplete();
      return undefined;
    }

    const tl = gsap.timeline();

    // Stage 1: Subtle ground foundation light radiates outward
    tl.to(groundPulseRef, { current: 1, duration: 2.0, ease: 'power2.out' }, 0.1);
    if (foundationLightRef.current) {
      tl.to(
        foundationLightRef.current,
        { intensity: 130, duration: 2.4, ease: 'power2.out' },
        0.2
      );
    }

    // Stage 7-8: Windows and skyline aura illuminate progressively as towers mature
    tl.to(lightProgressRef, { current: 1, duration: 3.1, ease: 'power2.inOut' }, 3.1);
    if (horizonGlowRef.current) {
      tl.to(
        horizonGlowRef.current,
        { intensity: 235, duration: 3.2, ease: 'power2.out' },
        2.8
      );
    }

    return () => tl.kill();
  }, [reducedMotion, onCityComplete]);

  // ENTER THE CITY: accelerating fly-through right down the mirror boulevard
  useEffect(() => {
    if (!isEntering || enteringRef.current) return undefined;
    enteringRef.current = true;

    if (reducedMotion) {
      const timer = window.setTimeout(() => {
        if (onEnterSequenceComplete) onEnterSequenceComplete();
      }, 220);
      return () => window.clearTimeout(timer);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (onEnterSequenceComplete) onEnterSequenceComplete();
      },
    });

    // Descend gracefully between the Twin Helical Towers toward the mirror avenue
    tl.to(
      camera.position,
      { x: 0, y: 5.4, z: 22, duration: 0.95, ease: 'power2.inOut' },
      0
    );
    tl.to(
      lookTargetRef.current,
      { x: 0, y: 11.5, z: -48, duration: 1.0, ease: 'power2.inOut' },
      0
    );

    // Accelerate straight under the 32m cantilevered sky-bridge (y=21.5) between piers
    tl.to(
      camera.position,
      { x: 0.5, y: 4.8, z: -12, duration: 1.25, ease: 'power1.in' },
      0.92
    );

    // Rush past the Museum Torus Arcology & Sail Blade Tower toward the Sovereign Spire
    tl.to(
      camera.position,
      { x: -0.35, y: 8.6, z: -38, duration: 1.15, ease: 'power2.in' },
      2.1
    );
    tl.to(
      lookTargetRef.current,
      { x: 0, y: 24, z: -56, duration: 1.2, ease: 'power2.in' },
      2.05
    );

    if (horizonGlowRef.current) {
      tl.to(
        horizonGlowRef.current,
        { intensity: 420, duration: 1.9, ease: 'power2.in' },
        1.25
      );
    }

    return () => tl.kill();
  }, [isEntering, reducedMotion, camera, onEnterSequenceComplete]);

  useFrame((_, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      if (onReady) onReady();
    }

    const dt = Math.min(delta, 0.05);

    if (!reducedMotion && elapsedRef.current < 12) {
      elapsedRef.current += dt;

      // STRICT RULE: Only fire headline reveal AFTER full city construction finishes
      if (!completeFiredRef.current && elapsedRef.current >= CITY_COMPLETE_TIME) {
        completeFiredRef.current = true;
        if (onCityComplete) onCityComplete();
      }
    }

    // Subtle pointer drift once the overview skyline has formed
    if (!reducedMotion && completeFiredRef.current && !enteringRef.current) {
      const spec = overviewRef.current;
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        spec.pos[0] + pointerRef.current.x * 2.8,
        2.2,
        dt
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        spec.pos[1] + pointerRef.current.y * 1.4,
        2.2,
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
      <CityAtmosphere
        foundationLightRef={foundationLightRef}
        horizonGlowRef={horizonGlowRef}
      />

      <ReflectiveBoulevard
        groundPulseRef={groundPulseRef}
        lightProgressRef={lightProgressRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />

      <CityDistricts
        layout={layout}
        glassTextures={glassTextures}
        elapsedRef={elapsedRef}
        lightProgressRef={lightProgressRef}
        reducedMotion={reducedMotion}
      />

      <HeroLandmarks
        glassTextures={glassTextures}
        diagridTextures={diagridTextures}
        elapsedRef={elapsedRef}
        lightProgressRef={lightProgressRef}
        reducedMotion={reducedMotion}
      />

      <SkyDustParticles isMobile={isMobile} reducedMotion={reducedMotion} />
    </>
  );
}

/**
 * Full-screen React Three Fiber Canvas hosting the Dubai × AI Megacity gate.
 */
export function CityGateScene(props) {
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
      camera={{ position: [0, 16.5, 52], fov: 46, near: 0.25, far: 220 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.16,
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
      <DubaiMegacityWorld {...props} />
    </Canvas>
  );
}

export default CityGateScene;
