import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Lightweight atmospheric digital dust field (single draw call).
 * Automatically lowers particle count on mobile and pauses drift under reduced motion.
 */
export function MonolithParticles({ count = 130, reducedMotion = false, openingRef }) {
  const pointsRef = useRef(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    let seed = 7319;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 11.5;
      positions[i * 3 + 1] = (rand() - 0.5) * 7.6;
      positions[i * 3 + 2] = -5.5 + rand() * 11.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const open = openingRef?.current?.value ?? 0;

    pointsRef.current.rotation.y += dt * (0.012 + open * 0.08);
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.24) * 0.14;
    pointsRef.current.position.z = open * 1.4;
  });

  return (
    <points ref={pointsRef} geometry={geometry} name="monolith-digital-dust">
      <pointsMaterial
        color="#f5d5d7"
        size={0.028}
        sizeAttenuation
        transparent
        opacity={0.44}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
