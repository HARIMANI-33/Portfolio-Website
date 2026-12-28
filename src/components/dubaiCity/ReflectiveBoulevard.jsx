import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { createBoulevardGridTexture } from '../../utils/createArchTextures.js';

/**
 * Grand reflective mirror boulevard using Three.js planar Reflector so the
 * towering glass skyscrapers, white windows, sky-link cantilever, and crimson
 * light ribbons shimmer realistically along the dark avenue floor.
 */
export function ReflectiveBoulevard({ groundPulseRef, lightProgressRef, isMobile, reducedMotion }) {
  const reflectorHostRef = useRef(null);
  const pulseRingMatRef = useRef(null);
  const pulseRingRef = useRef(null);
  const streamMeshRef = useRef(null);
  const gridMatRef = useRef(null);

  const gridTex = useMemo(() => createBoulevardGridTexture(), []);
  const streamGeo = useMemo(() => new THREE.BoxGeometry(0.16, 0.08, 3.6), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const streams = useMemo(() => {
    let seed = 4201;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const count = isMobile ? 28 : 56;
    return Array.from({ length: count }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return {
        x: side * (1.4 + rand() * 3.8),
        y: 0.14 + (rand() > 0.78 ? rand() * 14 : 0),
        zOffset: rand() * 120,
        speed: 12 + rand() * 16,
        dir: side === -1 ? 1 : -1,
        isRed: rand() > 0.52,
      };
    });
  }, [isMobile]);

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

  // Real planar mirror beneath translucent wet boulevard grid
  useEffect(() => {
    const host = reflectorHostRef.current;
    if (!host) return undefined;

    const geo = new THREE.PlaneGeometry(170, 175);
    const reflector = new Reflector(geo, {
      clipBias: 0.003,
      textureWidth: isMobile ? 256 : 512,
      textureHeight: isMobile ? 256 : 512,
      color: 0x3b4048,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.set(0, -0.02, -32);
    host.add(reflector);

    return () => {
      host.remove(reflector);
      if (reflector.getRenderTarget) {
        reflector.getRenderTarget().dispose();
      }
      geo.dispose();
      if (reflector.material?.dispose) {
        reflector.material.dispose();
      }
    };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      gridTex.dispose();
      streamGeo.dispose();
    };
  }, [gridTex, streamGeo]);

  useFrame((state) => {
    const p = reducedMotion ? 1 : groundPulseRef.current;
    const lp = reducedMotion ? 1 : lightProgressRef.current;

    if (gridMatRef.current) {
      gridMatRef.current.opacity = 0.25 + p * 0.65;
    }

    // Expanding crimson foundation ring pulse at start of construction
    if (pulseRingRef.current && pulseRingMatRef.current) {
      const rScale = 1 + p * 46;
      pulseRingRef.current.scale.set(rScale, rScale, 1);
      pulseRingMatRef.current.opacity = p < 0.02 ? 0 : Math.max(0, (1 - p) * 0.72);
    }

    // Flowing highway & canyon traffic/data streams
    if (streamMeshRef.current) {
      const animT = reducedMotion ? 0 : state.clock.elapsedTime;
      for (let i = 0; i < streams.length; i++) {
        const s = streams[i];
        const zRaw = (s.zOffset + animT * s.speed * s.dir) % 120;
        const z = ((zRaw + 120) % 120) - 65;
        dummy.position.set(s.x, s.y, z);
        dummy.scale.set(1, 1, Math.max(0.001, lp));
        dummy.updateMatrix();
        streamMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      streamMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="grand-reflective-boulevard">
      <group ref={reflectorHostRef} />

      {/* Translucent wet architectural street grid resting over the real mirror */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -32]} receiveShadow>
        <planeGeometry args={[170, 175]} />
        <meshStandardMaterial
          ref={gridMatRef}
          map={gridTex}
          transparent
          opacity={0.25}
          roughness={0.32}
          metalness={0.78}
          depthWrite={false}
        />
      </mesh>

      {/* Expanding crimson foundation energy ring (Stage 1 of city growth) */}
      <mesh
        ref={pulseRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.05, -24]}
      >
        <ringGeometry args={[0.82, 1.0, 64]} />
        <meshBasicMaterial
          ref={pulseRingMatRef}
          color="#E32636"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Arterial boulevard crimson & white light ribbons */}
      {[-5.6, 5.6].map((x) => (
        <mesh key={x} position={[x, 0.04, -22]}>
          <boxGeometry args={[0.14, 0.04, 130]} />
          <meshStandardMaterial
            color="#E32636"
            emissive="#E32636"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.035, -22]}>
        <boxGeometry args={[0.08, 0.03, 128]} />
        <meshStandardMaterial
          color="#F5F5F5"
          emissive="#F5F5F5"
          emissiveIntensity={0.85}
          toneMapped={false}
        />
      </mesh>

      {/* Flowing traffic & data streaks */}
      <instancedMesh
        ref={streamMeshRef}
        args={[streamGeo, null, streams.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={2.3}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
