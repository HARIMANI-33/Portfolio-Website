import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { MONOLITH_FRAGMENTS } from '../../data/monolithLayout.js';
import { MonolithLighting } from './MonolithLighting.jsx';
import { MonolithStructure } from './MonolithStructure.jsx';
import { MonolithParticles } from './MonolithParticles.jsx';
import {
  createBrushedMetalTextures,
  createSlitFloorGlowTexture,
} from '../../utils/createMetalTextures.js';

function getResponsiveLayout(aspect) {
  if (aspect >= 1.25) {
    // Desktop / laptop: monolith towers right-of-center leaving left text 100% clear
    return {
      cameraZ: 8.6,
      monolithX: 1.72,
      monolithY: 0.08,
      monolithScale: 1.0,
    };
  }
  if (aspect >= 0.8) {
    // Tablet: balanced slightly high so lower typography stays completely clear
    return {
      cameraZ: 9.8,
      monolithX: 0.0,
      monolithY: 0.88,
      monolithScale: 0.9,
    };
  }
  // Mobile portrait: compact upper-center focal placement
  return {
    cameraZ: 10.8,
    monolithX: 0.0,
    monolithY: 1.22,
    monolithScale: 0.78,
  };
}

/**
 * 3D Floating Monolith world handling responsive composition, slow rotation,
 * independent fragment levitation, mouse parallax, and choreographed parting
 * + forward camera fly-through transition.
 */
function MonolithWorld({
  isTransitioning,
  reducedMotion,
  isMobile,
  onReady,
  onTransitionComplete,
}) {
  const { camera, size } = useThree();

  const rootRef = useRef(null);
  const spinGroupRef = useRef(null);
  const fragmentRefs = useRef([]);
  const coreLightRef = useRef(null);
  const rimLightRef = useRef(null);
  const coreSpineMatRef = useRef(null);
  const beamMatRef = useRef(null);
  const floorGlowMeshRef = useRef(null);
  const floorGlowMatRef = useRef(null);

  const readyFiredRef = useRef(false);
  const transitionStartedRef = useRef(false);
  const timelineRef = useRef(null);

  const pointerRef = useRef({ x: 0, y: 0 });
  const layoutRef = useRef(getResponsiveLayout(1.6));
  const openingRef = useRef({ value: 0 });
  const cameraZOffsetRef = useRef({ value: 0 });

  const textures = useMemo(() => createBrushedMetalTextures(), []);
  const floorGlowTex = useMemo(() => createSlitFloorGlowTexture(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
      floorGlowTex.dispose();
    };
  }, [textures, floorGlowTex]);

  // Adapt composition cleanly on desktop, tablet, and mobile viewports
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const next = getResponsiveLayout(aspect);
    layoutRef.current = next;

    if (rootRef.current && !transitionStartedRef.current) {
      rootRef.current.position.set(next.monolithX, next.monolithY, 0);
      rootRef.current.scale.setScalar(next.monolithScale);
    }
    if (floorGlowMeshRef.current && !transitionStartedRef.current) {
      floorGlowMeshRef.current.position.x = next.monolithX;
    }
    if (!transitionStartedRef.current) {
      camera.position.z = next.cameraZ;
    }
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // Subtle fine-pointer camera drift
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [reducedMotion]);

  // Choreographed ENTER MY WORLD transition timeline
  useEffect(() => {
    if (!isTransitioning || transitionStartedRef.current) return undefined;
    transitionStartedRef.current = true;

    if (reducedMotion) {
      if (coreLightRef.current) coreLightRef.current.intensity = 24;
      if (coreSpineMatRef.current) coreSpineMatRef.current.emissiveIntensity = 3.2;
      const timer = window.setTimeout(() => {
        if (onTransitionComplete) onTransitionComplete();
      }, 220);
      return () => window.clearTimeout(timer);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (onTransitionComplete) onTransitionComplete();
      },
    });
    timelineRef.current = tl;

    // 1. Center monolith smoothly in front of the camera so we fly through its axis
    if (rootRef.current) {
      tl.to(
        rootRef.current.position,
        { x: 0, y: 0, duration: 0.72, ease: 'power3.inOut' },
        0
      );
      tl.to(
        rootRef.current.scale,
        { x: 1.06, y: 1.06, z: 1.06, duration: 0.85, ease: 'power2.out' },
        0
      );
    }

    // 2. Align monolith front-facing cleanly as its fault lines brighten
    if (spinGroupRef.current) {
      tl.to(
        spinGroupRef.current.rotation,
        { y: 0, x: 0, duration: 0.65, ease: 'power2.out' },
        0
      );
    }

    // 3. Controlled crimson illumination surge
    tl.to(openingRef.current, { value: 1, duration: 1.5, ease: 'power2.inOut' }, 0);
    if (coreLightRef.current) {
      tl.to(
        coreLightRef.current,
        { intensity: 36, duration: 1.05, ease: 'power2.inOut' },
        0.05
      );
    }
    if (rimLightRef.current) {
      tl.to(
        rimLightRef.current,
        { intensity: 68, duration: 0.9, ease: 'power2.out' },
        0.05
      );
    }
    if (coreSpineMatRef.current) {
      tl.to(
        coreSpineMatRef.current,
        { emissiveIntensity: 4.2, duration: 0.8, ease: 'power2.out' },
        0
      );
    }
    if (beamMatRef.current) {
      tl.to(
        beamMatRef.current,
        { opacity: 0.78, duration: 0.95, ease: 'power2.out' },
        0.1
      );
    }
    if (floorGlowMeshRef.current) {
      tl.to(
        floorGlowMeshRef.current.position,
        { x: 0, duration: 0.72, ease: 'power3.inOut' },
        0
      );
    }
    if (floorGlowMatRef.current) {
      tl.to(
        floorGlowMatRef.current,
        { opacity: 0.85, duration: 0.9, ease: 'power2.out' },
        0.1
      );
    }

    // 4. Choreographed outward parting of every monolith fragment
    MONOLITH_FRAGMENTS.forEach((frag, idx) => {
      const mesh = fragmentRefs.current[idx];
      if (!mesh) return;

      tl.to(
        mesh.position,
        {
          x: frag.basePos[0] + frag.exitOffset[0],
          y: frag.basePos[1] + frag.exitOffset[1],
          z: frag.basePos[2] + frag.exitOffset[2],
          duration: 1.5,
          ease: 'power3.inOut',
        },
        0.18 + idx * 0.015
      );
      tl.to(
        mesh.rotation,
        {
          x: frag.baseRot[0] + frag.exitRot[0],
          y: frag.baseRot[1] + frag.exitRot[1],
          z: frag.baseRot[2] + frag.exitRot[2],
          duration: 1.5,
          ease: 'power3.inOut',
        },
        0.18 + idx * 0.015
      );
    });

    // 5. Camera glides smoothly forward straight through the opened space
    tl.to(
      cameraZOffsetRef.current,
      {
        value: -(layoutRef.current.cameraZ + 2.4),
        duration: 1.6,
        ease: 'power3.inOut',
      },
      0.34
    );

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [isTransitioning, reducedMotion, onTransitionComplete]);

  // Continuous slow rotation, independent fragment levitation & pointer damping
  useFrame((state, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      if (onReady) onReady();
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isIdle = !transitionStartedRef.current;

    if (!reducedMotion && isIdle) {
      // Very slow, deliberate architectural rotation
      if (spinGroupRef.current) {
        spinGroupRef.current.rotation.y += dt * 0.11;
      }

      // Subtle independent floating offsets around each fragment's anchor
      const ampScale = isMobile ? 0.55 : 1.0;
      for (let i = 0; i < MONOLITH_FRAGMENTS.length; i++) {
        const mesh = fragmentRefs.current[i];
        if (!mesh) continue;
        const f = MONOLITH_FRAGMENTS[i];
        mesh.position.y =
          f.basePos[1] + Math.sin(t * f.floatSpeed + f.floatPhase) * f.floatAmp * ampScale;
        mesh.position.x =
          f.basePos[0] + Math.cos(t * f.floatSpeed * 0.65 + f.floatPhase) * (f.floatAmp * 0.35 * ampScale);
      }

      // Calm breathing crimson core glow
      if (coreLightRef.current) {
        coreLightRef.current.intensity = 8.2 + Math.sin(t * 1.15) * 1.6;
      }
      if (coreSpineMatRef.current) {
        coreSpineMatRef.current.emissiveIntensity = 2.0 + Math.sin(t * 1.15) * 0.4;
      }
    }

    // Subtle pointer-responsive camera parallax (centers automatically during transition)
    const activeParallax = !reducedMotion && isIdle;
    const targetX = activeParallax ? pointerRef.current.x * 0.46 : 0;
    const targetY = activeParallax ? pointerRef.current.y * 0.22 : 0;
    const targetZ = layoutRef.current.cameraZ + cameraZOffsetRef.current.value;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 3.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 3.2, dt);
    camera.position.z = isIdle
      ? THREE.MathUtils.damp(camera.position.z, targetZ, 4.0, dt)
      : targetZ;

    // Keep look target far ahead so camera never flips as it passes z = 0
    camera.lookAt(activeParallax ? 0 : 0, 0, -16);
  });

  return (
    <>
      <MonolithLighting coreLightRef={coreLightRef} rimLightRef={rimLightRef} />

      <MonolithParticles
        count={isMobile ? 55 : 130}
        reducedMotion={reducedMotion}
        openingRef={openingRef}
      />

      <MonolithStructure
        ref={rootRef}
        textures={textures}
        fragmentRefs={fragmentRefs}
        coreSpineMatRef={coreSpineMatRef}
        beamMatRef={beamMatRef}
        spinGroupRef={spinGroupRef}
      />

      {/* Deep obsidian ground catching subtle soft crimson shadow spill */}
      <mesh
        position={[0, -3.15, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[38, 38]} />
        <meshStandardMaterial
          color="#0a0a0c"
          metalness={0.72}
          roughness={0.44}
          roughnessMap={textures.roughnessMap}
        />
      </mesh>
      <mesh ref={floorGlowMeshRef} position={[1.72, -3.13, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.2, 7.2]} />
        <meshBasicMaterial
          ref={floorGlowMatRef}
          map={floorGlowTex}
          transparent
          opacity={0.34}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </>
  );
}

/**
 * Full-screen React Three Fiber Canvas container for the Floating Monolith.
 */
export function MonolithScene({
  isTransitioning,
  reducedMotion,
  isMobile,
  onReady,
  onTransitionComplete,
  onContextLost,
}) {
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
      camera={{ position: [0, 0, 8.6], fov: 38, near: 0.1, far: 55 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (event) => {
          event.preventDefault();
          if (onContextLost) onContextLost();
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
      <MonolithWorld
        isTransitioning={isTransitioning}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        onReady={onReady}
        onTransitionComplete={onTransitionComplete}
      />
    </Canvas>
  );
}

export default MonolithScene;
