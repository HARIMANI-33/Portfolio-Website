import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { Door, DOOR_DIMENSIONS } from './Door.jsx';
import { EntranceLighting } from './EntranceLighting.jsx';
import {
  createBrushedMetalTextures,
  createPortalGlowTexture,
  createSlitFloorGlowTexture,
} from '../../utils/createMetalTextures.js';

const OPEN_ANGLE = 1.52; // ~87 degrees inward
const DUST_COUNT = 120;

function computeResponsiveCameraZ(aspect) {
  const fovRad = THREE.MathUtils.degToRad(38);
  const tanHalf = Math.tan(fovRad / 2);
  const targetHeight = 6.9;
  const targetWidth = 5.4;

  const distForHeight = targetHeight / 2 / tanHalf;
  const distForWidth = targetWidth / 2 / (tanHalf * Math.max(aspect, 0.35));

  return THREE.MathUtils.clamp(Math.max(distForHeight, distForWidth), 9.0, 18.5);
}

/**
 * Subtle drifting dust particles floating in the crimson light shaft.
 */
function AtmosphericDust({ reducedMotion }) {
  const pointsRef = useRef(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(DUST_COUNT * 3);
    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < DUST_COUNT; i++) {
      positions[i * 3] = (rand() - 0.5) * 6.8;
      positions[i * 3 + 1] = (rand() - 0.5) * 5.8;
      positions[i * 3 + 2] = -2.2 + rand() * 6.2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const dt = Math.min(delta, 0.05);
    pointsRef.current.rotation.y += dt * 0.018;
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.08;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#f5d2d5"
        size={0.028}
        sizeAttenuation
        transparent
        opacity={0.42}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Architectural portal rig containing both doors, frame, floor, glow chamber,
 * mouse parallax damping, and GSAP door-opening timeline.
 */
function PortalRig({ isOpening, reducedMotion, onReady, onOpenComplete }) {
  const { camera, size } = useThree();

  const portalGroupRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const leftSeamMatRef = useRef(null);
  const rightSeamMatRef = useRef(null);
  const seamLightRef = useRef(null);
  const chamberLightRef = useRef(null);
  const chamberGlowMatRef = useRef(null);
  const floorGlowMatRef = useRef(null);
  const chamberGlowMeshRef = useRef(null);

  const readyFiredRef = useRef(false);
  const openedRef = useRef(false);
  const timelineRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const baseZRef = useRef(9.2);
  const cameraZOffsetRef = useRef({ value: 0 });

  // Procedural GPU textures disposed cleanly on unmount
  const textures = useMemo(() => createBrushedMetalTextures(), []);
  const portalGlowTex = useMemo(() => createPortalGlowTexture(), []);
  const floorGlowTex = useMemo(() => createSlitFloorGlowTexture(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
      portalGlowTex.dispose();
      floorGlowTex.dispose();
    };
  }, [textures, portalGlowTex, floorGlowTex]);

  // Responsive camera distance on resize / orientation change
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const nextZ = computeResponsiveCameraZ(aspect);
    baseZRef.current = nextZ;
    if (!openedRef.current) {
      camera.position.z = nextZ;
    }
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // Fine-pointer mouse tracking for subtle environmental response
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

  // Clean up GSAP timeline on unmount
  useEffect(() => {
    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
    };
  }, []);

  // Trigger cinematic GSAP door-opening sequence once `isOpening` becomes true
  useEffect(() => {
    if (!isOpening || openedRef.current) return;
    openedRef.current = true;

    const leftDoor = leftDoorRef.current;
    const rightDoor = rightDoorRef.current;
    if (!leftDoor || !rightDoor) {
      if (onOpenComplete) onOpenComplete();
      return;
    }

    if (reducedMotion) {
      // Respect reduced motion: snap cleanly open & reveal light with a brief pause
      leftDoor.rotation.y = OPEN_ANGLE * 0.65;
      rightDoor.rotation.y = -OPEN_ANGLE * 0.65;
      if (chamberGlowMatRef.current) chamberGlowMatRef.current.opacity = 0.95;
      if (floorGlowMatRef.current) floorGlowMatRef.current.opacity = 0.85;
      if (seamLightRef.current) seamLightRef.current.intensity = 10;
      if (chamberLightRef.current) chamberLightRef.current.intensity = 42;

      const timer = window.setTimeout(() => {
        if (onOpenComplete) onOpenComplete();
      }, 240);
      return () => window.clearTimeout(timer);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (onOpenComplete) onOpenComplete();
      },
    });
    timelineRef.current = tl;

    // 1. Subtle seam ignition before doors break free
    const seamMats = [leftSeamMatRef.current, rightSeamMatRef.current].filter(Boolean);
    if (seamMats.length > 0) {
      tl.to(
        seamMats,
        {
          emissiveIntensity: 3.4,
          duration: 0.32,
          ease: 'power2.out',
        },
        0
      );
    }

    // 2. Symmetrical door swing around realistic outer hinge pivots
    tl.to(
      leftDoor.rotation,
      {
        y: OPEN_ANGLE,
        duration: 1.55,
        ease: 'power3.inOut',
      },
      0.16
    );
    tl.to(
      rightDoor.rotation,
      {
        y: -OPEN_ANGLE,
        duration: 1.55,
        ease: 'power3.inOut',
      },
      0.16
    );

    // 3. Controlled crimson light reveal from behind the parting doors
    if (seamLightRef.current) {
      tl.to(
        seamLightRef.current,
        {
          intensity: 14,
          duration: 0.9,
          ease: 'power2.out',
        },
        0.2
      );
    }
    if (chamberLightRef.current) {
      tl.to(
        chamberLightRef.current,
        {
          intensity: 62,
          duration: 1.35,
          ease: 'power2.inOut',
        },
        0.22
      );
    }
    if (chamberGlowMatRef.current) {
      tl.to(
        chamberGlowMatRef.current,
        {
          opacity: 1,
          duration: 1.25,
          ease: 'power2.out',
        },
        0.22
      );
    }
    if (chamberGlowMeshRef.current) {
      tl.to(
        chamberGlowMeshRef.current.scale,
        {
          x: 1.32,
          y: 1.25,
          duration: 1.45,
          ease: 'power2.out',
        },
        0.22
      );
    }
    if (floorGlowMatRef.current) {
      tl.to(
        floorGlowMatRef.current,
        {
          opacity: 0.95,
          duration: 1.15,
          ease: 'power2.out',
        },
        0.22
      );
    }

    // 4. Camera gently glides toward the illuminated threshold
    tl.to(
      cameraZOffsetRef.current,
      {
        value: -3.2,
        duration: 1.5,
        ease: 'power3.inOut',
      },
      0.34
    );

    // Subtle settle on seam light before transition handoff
    tl.to({}, { duration: 0.22 });

    return undefined;
  }, [isOpening, reducedMotion, onOpenComplete]);

  // Idle seam breathing, damped pointer parallax, and first-frame ready hook
  useFrame((state, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      if (onReady) onReady();
    }

    const dt = Math.min(delta, 0.05);

    // Calm ambient seam pulse while waiting at entrance
    if (!reducedMotion && !openedRef.current) {
      const pulse = 1.55 + Math.sin(state.clock.elapsedTime * 1.45) * 0.22;
      if (leftSeamMatRef.current) leftSeamMatRef.current.emissiveIntensity = pulse;
      if (rightSeamMatRef.current) rightSeamMatRef.current.emissiveIntensity = pulse;
    }

    // Smooth pointer-driven camera and portal drift
    const targetX = reducedMotion || openedRef.current ? 0 : pointerRef.current.x * 0.52;
    const targetY = reducedMotion || openedRef.current ? 0.08 : 0.08 + pointerRef.current.y * 0.24;
    const targetZ = baseZRef.current + cameraZOffsetRef.current.value;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 3.8, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 3.8, dt);
    camera.position.z = openedRef.current
      ? targetZ
      : THREE.MathUtils.damp(camera.position.z, targetZ, 4.5, dt);

    if (portalGroupRef.current) {
      const rotY = reducedMotion || openedRef.current ? 0 : pointerRef.current.x * 0.04;
      const rotX = reducedMotion || openedRef.current ? 0 : -pointerRef.current.y * 0.018;
      portalGroupRef.current.rotation.y = THREE.MathUtils.damp(
        portalGroupRef.current.rotation.y,
        rotY,
        3.5,
        dt
      );
      portalGroupRef.current.rotation.x = THREE.MathUtils.damp(
        portalGroupRef.current.rotation.x,
        rotX,
        3.5,
        dt
      );
    }

    camera.lookAt(0, 0, -0.5);
  });

  const frameOuterX = DOOR_DIMENSIONS.width + DOOR_DIMENSIONS.gap / 2 + 0.34;
  const frameTopY = DOOR_DIMENSIONS.height / 2 + 0.28;
  const floorY = -DOOR_DIMENSIONS.height / 2 - 0.04;

  return (
    <>
      <EntranceLighting
        seamLightRef={seamLightRef}
        chamberLightRef={chamberLightRef}
      />

      <AtmosphericDust reducedMotion={reducedMotion} />

      <group ref={portalGroupRef} name="entrance-portal-assembly">
        {/* Symmetrical 3D Doors */}
        <Door
          ref={leftDoorRef}
          side="left"
          textures={textures}
          seamMaterialRef={leftSeamMatRef}
        />
        <Door
          ref={rightDoorRef}
          side="right"
          textures={textures}
          seamMaterialRef={rightSeamMatRef}
        />

        {/* Architectural Obsidian Outer Frame */}
        <mesh position={[-frameOuterX, 0, -0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.68, DOOR_DIMENSIONS.height + 0.96, 0.88]} />
          <meshStandardMaterial
            color="#111114"
            metalness={0.82}
            roughness={0.38}
            bumpMap={textures.bumpMap}
            bumpScale={0.01}
          />
        </mesh>
        <mesh position={[frameOuterX, 0, -0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.68, DOOR_DIMENSIONS.height + 0.96, 0.88]} />
          <meshStandardMaterial
            color="#111114"
            metalness={0.82}
            roughness={0.38}
            bumpMap={textures.bumpMap}
            bumpScale={0.01}
          />
        </mesh>
        {/* Inner vertical crimson accent trims inside frame pilasters */}
        <mesh position={[-(frameOuterX - 0.345), 0, 0.22]}>
          <boxGeometry args={[0.02, DOOR_DIMENSIONS.height + 0.06, 0.06]} />
          <meshStandardMaterial
            color="#B5121B"
            emissive="#B5121B"
            emissiveIntensity={0.85}
          />
        </mesh>
        <mesh position={[frameOuterX - 0.345, 0, 0.22]}>
          <boxGeometry args={[0.02, DOOR_DIMENSIONS.height + 0.06, 0.06]} />
          <meshStandardMaterial
            color="#B5121B"
            emissive="#B5121B"
            emissiveIntensity={0.85}
          />
        </mesh>
        {/* Heavy lintel beam */}
        <mesh position={[0, frameTopY, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[frameOuterX * 2 + 0.68, 0.56, 0.98]} />
          <meshStandardMaterial
            color="#141418"
            metalness={0.86}
            roughness={0.32}
            bumpMap={textures.bumpMap}
            bumpScale={0.01}
          />
        </mesh>
        {/* Threshold sill plate */}
        <mesh position={[0, floorY, 0.14]} receiveShadow>
          <boxGeometry args={[frameOuterX * 2 + 0.96, 0.12, 1.32]} />
          <meshStandardMaterial color="#18181c" metalness={0.88} roughness={0.28} />
        </mesh>

        {/* Surrounding recessed dark monolith walls */}
        <mesh position={[-6.4, 0.2, -0.35]} receiveShadow>
          <boxGeometry args={[7.8, 9.6, 0.4]} />
          <meshStandardMaterial color="#0b0b0c" metalness={0.35} roughness={0.78} />
        </mesh>
        <mesh position={[6.4, 0.2, -0.35]} receiveShadow>
          <boxGeometry args={[7.8, 9.6, 0.4]} />
          <meshStandardMaterial color="#0b0b0c" metalness={0.35} roughness={0.78} />
        </mesh>
        <mesh position={[0, 5.2, -0.35]} receiveShadow>
          <boxGeometry args={[20.6, 4.4, 0.4]} />
          <meshStandardMaterial color="#0b0b0c" metalness={0.35} roughness={0.78} />
        </mesh>

        {/* Inner chamber tunnel backdrop & luminous crimson core */}
        <mesh position={[0, 0, -2.5]}>
          <planeGeometry args={[5.4, 6.2]} />
          <meshBasicMaterial color="#120406" />
        </mesh>
        <mesh ref={chamberGlowMeshRef} position={[0, 0, -2.35]}>
          <planeGeometry args={[5.6, 6.8]} />
          <meshBasicMaterial
            ref={chamberGlowMatRef}
            map={portalGlowTex}
            transparent
            opacity={0.48}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Reflective dark obsidian floor catching crimson seam light */}
      <mesh position={[0, floorY - 0.05, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 22]} />
        <meshStandardMaterial
          color="#0b0b0d"
          metalness={0.76}
          roughness={0.34}
          roughnessMap={textures.roughnessMap}
        />
      </mesh>

      {/* Crimson floor light spill projecting forward from the door seam */}
      <mesh position={[0, floorY - 0.035, 2.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.6, 6.2]} />
        <meshBasicMaterial
          ref={floorGlowMatRef}
          map={floorGlowTex}
          transparent
          opacity={0.38}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </>
  );
}

/**
 * Full-screen React Three Fiber Canvas container for the 3D entrance experience.
 */
export function EntranceScene({
  isOpening,
  reducedMotion,
  onReady,
  onOpenComplete,
  onContextLost,
}) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.08, 9.2], fov: 38, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        const handleLost = (event) => {
          event.preventDefault();
          if (onContextLost) onContextLost();
        };
        gl.domElement.addEventListener('webglcontextlost', handleLost, false);
      }}
      className="h-full w-full"
      style={{ display: 'block' }}
      aria-hidden="true"
    >
      <PortalRig
        isOpening={isOpening}
        reducedMotion={reducedMotion}
        onReady={onReady}
        onOpenComplete={onOpenComplete}
      />
    </Canvas>
  );
}
