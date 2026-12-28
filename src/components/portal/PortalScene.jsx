import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { PortalLighting } from './PortalLighting.jsx';
import { PortalRingAssembly } from './PortalRingAssembly.jsx';
import { NeuralNetworkField } from './NeuralNetworkField.jsx';
import { GeometricStructures } from './GeometricStructures.jsx';
import {
  createBrushedMetalTextures,
  createSlitFloorGlowTexture,
} from '../../utils/createMetalTextures.js';

function computePortalCameraZ(aspect) {
  const fovRad = THREE.MathUtils.degToRad(40);
  const tanHalf = Math.tan(fovRad / 2);
  // Ensure the full circular portal outer ring (diameter ~6.75) + padding fit
  const targetHeight = 7.9;
  const targetWidth = 7.4;

  const distForHeight = targetHeight / 2 / tanHalf;
  const distForWidth = targetWidth / 2 / (tanHalf * Math.max(aspect, 0.35));

  return THREE.MathUtils.clamp(Math.max(distForHeight, distForWidth), 9.6, 20.5);
}

/**
 * Orchestrates the 3D AI portal world, staged GSAP reveal timeline,
 * continuous idle motion, mouse parallax, and camera warp-through transition.
 */
function PortalWorld({
  isEntering,
  reducedMotion,
  onReady,
  onRevealStage,
  onEnterSequenceComplete,
}) {
  const { camera, size } = useThree();

  const portalRootRef = useRef(null);
  const outerRingRef = useRef(null);
  const midRingRef = useRef(null);
  const innerRingRef = useRef(null);
  const accentMatRef = useRef(null);
  const coreLightRef = useRef(null);
  const spillLightRef = useRef(null);
  const floorGlowMatRef = useRef(null);

  const readyFiredRef = useRef(false);
  const enteringStartedRef = useRef(false);
  const revealTlRef = useRef(null);
  const enterTlRef = useRef(null);

  const pointerRef = useRef({ x: 0, y: 0 });
  const baseZRef = useRef(10.2);
  const cameraZOffsetRef = useRef({ value: 0 });
  const neuralRevealRef = useRef({ value: reducedMotion ? 1 : 0 });
  const warpRef = useRef({ value: 0 });

  // Procedural GPU textures disposed cleanly on unmount
  const textures = useMemo(() => createBrushedMetalTextures(), []);
  const floorGlowTex = useMemo(() => createSlitFloorGlowTexture(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
      floorGlowTex.dispose();
    };
  }, [textures, floorGlowTex]);

  // Persistent shader uniforms (updated smoothly inside useFrame & GSAP)
  const energyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uReveal: { value: reducedMotion ? 1 : 0 },
    }),
    [reducedMotion]
  );

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uOpen: { value: 0 },
      uReveal: { value: reducedMotion ? 1 : 0 },
    }),
    [reducedMotion]
  );

  // Responsive camera framing for desktop, laptop, tablet, and mobile
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const nextZ = computePortalCameraZ(aspect);
    baseZRef.current = nextZ;
    if (!enteringStartedRef.current) {
      camera.position.z = nextZ;
    }
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // Fine-pointer mouse parallax tracking (ignored on touch devices & reduced motion)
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

  // Staged entrance reveal timeline (Stages 1 → 6)
  useEffect(() => {
    if (!portalRootRef.current) return undefined;

    if (reducedMotion) {
      portalRootRef.current.scale.setScalar(1);
      energyUniforms.uReveal.value = 1;
      coreUniforms.uReveal.value = 1;
      neuralRevealRef.current.value = 1;
      if (onRevealStage) {
        onRevealStage('ready');
      }
      return undefined;
    }

    portalRootRef.current.scale.setScalar(0.8);
    energyUniforms.uReveal.value = 0;
    coreUniforms.uReveal.value = 0;
    neuralRevealRef.current.value = 0;

    const tl = gsap.timeline();
    revealTlRef.current = tl;

    // Stage 2: Gradually reveal the circular metallic portal
    tl.to(
      portalRootRef.current.scale,
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 1.05,
        ease: 'power3.out',
      },
      0.12
    );

    // Stage 3: Crimson energy begins flowing around the portal
    tl.to(
      energyUniforms.uReveal,
      { value: 1, duration: 0.9, ease: 'power2.out' },
      0.55
    );
    tl.to(
      coreUniforms.uReveal,
      { value: 1, duration: 0.95, ease: 'power2.out' },
      0.6
    );
    if (coreLightRef.current) {
      tl.fromTo(
        coreLightRef.current,
        { intensity: 0 },
        { intensity: 12, duration: 0.9, ease: 'power2.out' },
        0.55
      );
    }

    // Stage 4: Neural connections & digital particles fade in subtly
    tl.to(
      neuralRevealRef.current,
      { value: 1, duration: 0.85, ease: 'power2.out' },
      0.92
    );

    // Stage 5 & 6: Trigger overlay text then ENTER MY WORLD button
    tl.call(
      () => {
        if (onRevealStage) onRevealStage('text');
      },
      [],
      1.1
    );
    tl.call(
      () => {
        if (onRevealStage) onRevealStage('ready');
      },
      [],
      1.5
    );

    return () => {
      tl.kill();
      revealTlRef.current = null;
    };
  }, [reducedMotion, energyUniforms, coreUniforms, onRevealStage]);

  // Dimensional opening & camera warp-through transition when user clicks ENTER MY WORLD
  useEffect(() => {
    if (!isEntering || enteringStartedRef.current) return undefined;
    enteringStartedRef.current = true;

    if (revealTlRef.current) {
      revealTlRef.current.kill();
    }

    if (reducedMotion) {
      energyUniforms.uIntensity.value = 1.9;
      coreUniforms.uOpen.value = 0.7;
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
    enterTlRef.current = tl;

    // Power surge: increase energy, open dimensional vortex iris, accelerate ring spin
    tl.to(
      warpRef.current,
      { value: 1, duration: 1.5, ease: 'power2.inOut' },
      0
    );
    tl.to(
      energyUniforms.uIntensity,
      { value: 2.8, duration: 1.1, ease: 'power2.in' },
      0
    );
    tl.to(
      coreUniforms.uIntensity,
      { value: 2.5, duration: 1.1, ease: 'power2.in' },
      0
    );
    tl.to(
      coreUniforms.uOpen,
      { value: 1, duration: 1.25, ease: 'power3.inOut' },
      0.08
    );

    if (coreLightRef.current) {
      tl.to(
        coreLightRef.current,
        { intensity: 58, duration: 1.15, ease: 'power2.inOut' },
        0
      );
    }
    if (spillLightRef.current) {
      tl.to(
        spillLightRef.current,
        { intensity: 64, duration: 1.2, ease: 'power2.inOut' },
        0.1
      );
    }
    if (floorGlowMatRef.current) {
      tl.to(
        floorGlowMatRef.current,
        { opacity: 0.95, duration: 1.0, ease: 'power2.out' },
        0
      );
    }

    // Camera flies physically forward straight through the portal into the tunnel
    tl.to(
      cameraZOffsetRef.current,
      {
        value: -(baseZRef.current + 3.2),
        duration: 1.55,
        ease: 'power3.in',
      },
      0.18
    );

    // Subtle zoom expansion on outer portal framing as we pass through the aperture
    if (portalRootRef.current) {
      tl.to(
        portalRootRef.current.scale,
        {
          x: 1.24,
          y: 1.24,
          z: 1.24,
          duration: 1.3,
          ease: 'power2.in',
        },
        0.35
      );
    }

    return () => {
      tl.kill();
      enterTlRef.current = null;
    };
  }, [
    isEntering,
    reducedMotion,
    energyUniforms,
    coreUniforms,
    onEnterSequenceComplete,
  ]);

  // Continuous animation loop (rings, shaders, parallax, first-frame ready signal)
  useFrame((state, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      if (onReady) onReady();
    }

    const dt = Math.min(delta, 0.05);
    const warp = warpRef.current.value;

    // Flowing crimson energy shaders
    const speedMult = reducedMotion ? 0.15 : 1 + warp * 3.4;
    energyUniforms.uTime.value += dt * speedMult;
    coreUniforms.uTime.value += dt * speedMult;

    if (!reducedMotion) {
      // Counter-rotating concentric metallic rings
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z += dt * (0.09 + warp * 1.4);
      }
      if (midRingRef.current) {
        midRingRef.current.rotation.z -= dt * (0.16 + warp * 2.1);
        midRingRef.current.rotation.x =
          Math.sin(state.clock.elapsedTime * 0.45) * (0.16 + warp * 0.12);
        midRingRef.current.rotation.y =
          Math.cos(state.clock.elapsedTime * 0.38) * (0.14 + warp * 0.12);
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.z += dt * (0.28 + warp * 3.1);
      }

      // Gentle breathing accent pulse on casing bolts
      if (accentMatRef.current) {
        accentMatRef.current.emissiveIntensity =
          1.45 + Math.sin(state.clock.elapsedTime * 1.8) * 0.35 + warp * 1.8;
      }
    }

    // Subtle pointer parallax (fades to dead center while travelling through portal)
    const activeParallax = !reducedMotion && !enteringStartedRef.current;
    const targetX = activeParallax ? pointerRef.current.x * 0.58 : 0;
    const targetY = activeParallax ? pointerRef.current.y * 0.28 : 0;
    const targetZ = baseZRef.current + cameraZOffsetRef.current.value;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 3.6, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 3.6, dt);
    camera.position.z = enteringStartedRef.current
      ? targetZ
      : THREE.MathUtils.damp(camera.position.z, targetZ, 4.2, dt);

    if (portalRootRef.current) {
      const targetRotY = activeParallax ? pointerRef.current.x * 0.055 : 0;
      const targetRotX = activeParallax ? -pointerRef.current.y * 0.032 : 0;
      portalRootRef.current.rotation.y = THREE.MathUtils.damp(
        portalRootRef.current.rotation.y,
        targetRotY,
        3.2,
        dt
      );
      portalRootRef.current.rotation.x = THREE.MathUtils.damp(
        portalRootRef.current.rotation.x,
        targetRotX,
        3.2,
        dt
      );
    }

    camera.lookAt(0, 0, -18.0);
  });

  return (
    <>
      <PortalLighting
        coreLightRef={coreLightRef}
        spillLightRef={spillLightRef}
      />

      <GeometricStructures
        textures={textures}
        floorGlowTex={floorGlowTex}
        floorGlowMatRef={floorGlowMatRef}
      />

      <NeuralNetworkField
        revealRef={neuralRevealRef}
        reducedMotion={reducedMotion}
        warpRef={warpRef}
      />

      <PortalRingAssembly
        ref={portalRootRef}
        textures={textures}
        outerRingRef={outerRingRef}
        midRingRef={midRingRef}
        innerRingRef={innerRingRef}
        energyUniforms={energyUniforms}
        coreUniforms={coreUniforms}
        accentMatRef={accentMatRef}
      />
    </>
  );
}

/**
 * Full-screen React Three Fiber Canvas hosting the AI Energy Portal.
 */
export function PortalScene({
  isEntering,
  reducedMotion,
  onReady,
  onRevealStage,
  onEnterSequenceComplete,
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
      camera={{ position: [0, 0, 10.2], fov: 40, near: 0.1, far: 60 }}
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
      <PortalWorld
        isEntering={isEntering}
        reducedMotion={reducedMotion}
        onReady={onReady}
        onRevealStage={onRevealStage}
        onEnterSequenceComplete={onEnterSequenceComplete}
      />
    </Canvas>
  );
}

export default PortalScene;
