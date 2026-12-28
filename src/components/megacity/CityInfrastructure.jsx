import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createGroundGridTextures,
  createHologramTexture,
} from '../../utils/createCityTextures.js';

const STREAM_COUNT = 52;

/**
 * Futuristic AI megacity ground plane, arterial crimson glow rails,
 * elevated skybridges, animated digital data streams, subtle holographic
 * displays, and drifting atmospheric particles.
 */
export function CityInfrastructure({
  bridges,
  holograms,
  elapsedRef,
  groundGlowRef,
  lightProgressRef,
  isMobile,
  reducedMotion,
}) {
  const groundMatRef = useRef(null);
  const railMatRef = useRef(null);
  const bridgeGroupRefs = useRef([]);
  const holoMatRefs = useRef([]);
  const streamMeshRef = useRef(null);
  const particlesRef = useRef(null);

  const gridTex = useMemo(() => createGroundGridTextures(), []);
  const holoTex = useMemo(() => createHologramTexture(), []);
  const streamGeo = useMemo(() => new THREE.BoxGeometry(0.14, 0.08, 3.2), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  // Deterministic flowing avenue data stream metadata
  const streams = useMemo(() => {
    let seed = 6611;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const count = isMobile ? 28 : STREAM_COUNT;
    return Array.from({ length: count }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return {
        x: side * (1.2 + rand() * 2.9),
        y: 0.14 + (rand() > 0.72 ? rand() * 11 : 0),
        zOffset: rand() * 95,
        speed: 9 + rand() * 14,
        dir: side === -1 ? 1 : -1,
        isRed: rand() > 0.42,
      };
    });
  }, [isMobile]);

  // Subtle floating digital dust particles
  const particleCount = isMobile ? 55 : 130;
  const particleGeo = useMemo(() => {
    let seed = 3301;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (rand() - 0.5) * 68;
      positions[i * 3 + 1] = 1 + rand() * 34;
      positions[i * 3 + 2] = -60 + rand() * 100;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [particleCount]);

  // Color data streams crimson vs crisp off-white
  useEffect(() => {
    if (!streamMeshRef.current) return;
    streams.forEach((s, i) => {
      tmpColor.set(s.isRed ? '#E32636' : '#F5F5F5');
      streamMeshRef.current.setColorAt(i, tmpColor);
    });
    if (streamMeshRef.current.instanceColor) {
      streamMeshRef.current.instanceColor.needsUpdate = true;
    }
  }, [streams, tmpColor]);

  useEffect(() => {
    return () => {
      gridTex.dispose();
      holoTex.dispose();
      streamGeo.dispose();
      particleGeo.dispose();
    };
  }, [gridTex, holoTex, streamGeo, particleGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reducedMotion ? 10 : elapsedRef.current;
    const gGlow = reducedMotion ? 1 : groundGlowRef.current;
    const lightP = reducedMotion ? 1 : lightProgressRef.current;

    // 1. Progressive ground crimson energy glow
    if (groundMatRef.current) {
      groundMatRef.current.emissiveIntensity = gGlow * 0.95;
    }
    if (railMatRef.current) {
      railMatRef.current.emissiveIntensity = 0.2 + gGlow * 2.2;
    }

    // 2. Elevated skybridges extend gracefully once flanking towers rise
    for (let i = 0; i < bridges.length; i++) {
      const grp = bridgeGroupRefs.current[i];
      if (!grp) continue;
      const start = 2.6 + i * 0.28;
      const p = Math.min(Math.max((t - start) / 1.15, 0), 1);
      const eased = 1 - Math.pow(1 - p, 3);
      grp.scale.x = Math.max(0.001, eased);
      grp.visible = p > 0.01;
    }

    // 3. Subtle holographic telemetry displays fade in as city illuminates
    for (let i = 0; i < holoMatRefs.current.length; i++) {
      const mat = holoMatRefs.current[i];
      if (mat) {
        mat.opacity = lightP * (0.42 + Math.sin(state.clock.elapsedTime * 1.4 + i) * 0.08);
      }
    }

    // 4. Animated flowing digital data streams along the central canyon
    if (streamMeshRef.current) {
      const animTime = reducedMotion ? 0 : state.clock.elapsedTime;
      for (let i = 0; i < streams.length; i++) {
        const s = streams[i];
        const zRaw = (s.zOffset + animTime * s.speed * s.dir) % 95;
        const zWrapped = ((zRaw + 95) % 95) - 55;
        dummy.position.set(s.x, s.y, zWrapped);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, Math.max(0.001, lightP));
        dummy.updateMatrix();
        streamMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      streamMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Slow drifting atmospheric dust
    if (!reducedMotion && particlesRef.current) {
      particlesRef.current.rotation.y += dt * 0.008;
      particlesRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.35;
    }
  });

  return (
    <group name="ai-megacity-infrastructure">
      {/* Dark reflective landscape grid awakening with subtle crimson energy */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -18]} receiveShadow>
        <planeGeometry args={[140, 150]} />
        <meshStandardMaterial
          ref={groundMatRef}
          map={gridTex.map}
          emissiveMap={gridTex.emissiveMap}
          emissive="#E32636"
          emissiveIntensity={0}
          roughness={0.42}
          metalness={0.74}
        />
      </mesh>

      {/* Central arterial crimson light rails leading into the city heart */}
      {[-4.4, 4.4].map((x) => (
        <mesh key={x} position={[x, 0.04, -18]}>
          <boxGeometry args={[0.12, 0.04, 108]} />
          <meshStandardMaterial
            ref={x < 0 ? railMatRef : undefined}
            color="#E32636"
            emissive="#E32636"
            emissiveIntensity={0.2}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Subtle centerline guide strip */}
      <mesh position={[0, 0.03, -18]}>
        <boxGeometry args={[0.08, 0.02, 104]} />
        <meshStandardMaterial
          color="#B5121B"
          emissive="#B5121B"
          emissiveIntensity={0.9}
          toneMapped={false}
        />
      </mesh>

      {/* Elevated skybridges spanning high above the camera avenue */}
      {bridges.map((br, idx) => (
        <group
          key={br.z}
          ref={(el) => {
            bridgeGroupRefs.current[idx] = el;
          }}
          position={[0, br.y, br.z]}
          visible={false}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[br.span, br.height, 1.5]} />
            <meshStandardMaterial
              color="#1b1e25"
              metalness={0.86}
              roughness={0.34}
            />
          </mesh>
          <mesh position={[0, -br.height / 2 - 0.04, 0]}>
            <boxGeometry args={[br.span - 0.4, 0.08, 0.24]} />
            <meshStandardMaterial
              color={br.redTrim ? '#E32636' : '#F5F5F5'}
              emissive={br.redTrim ? '#E32636' : '#F5F5F5'}
              emissiveIntensity={1.65}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Subtle translucent holographic data panels flanking the deep avenue */}
      {holograms.map((h, idx) => (
        <mesh
          key={`holo-${idx}`}
          position={h.pos}
          rotation={[0, h.rotY, 0]}
        >
          <planeGeometry args={h.size} />
          <meshBasicMaterial
            ref={(el) => {
              holoMatRefs.current[idx] = el;
            }}
            map={holoTex}
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Flowing digital energy & traffic light streaks */}
      <instancedMesh
        ref={streamMeshRef}
        args={[streamGeo, null, streams.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Subtle floating digital dust particles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          color="#f2d6d8"
          size={0.14}
          sizeAttenuation
          transparent
          opacity={0.38}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
