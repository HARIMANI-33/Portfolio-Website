import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Subtle drifting atmospheric dust particles floating through the cool skylight
 * and crimson fissure mist (single draw call, adaptive mobile count).
 */
export function AtmosphereParticles({ count = 110, reducedMotion = false }) {
  const ref = useRef(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    let seed = 4421;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 18;
      positions[i * 3 + 1] = 0.2 + rand() * 16;
      positions[i * 3 + 2] = -14 + rand() * 20;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    if (reducedMotion || !ref.current) return;
    const dt = Math.min(delta, 0.05);
    ref.current.rotation.y += dt * 0.008;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.22) * 0.16;
  });

  return (
    <points ref={ref} geometry={geometry} name="atmosphere-particles">
      <pointsMaterial
        color="#d8dee2"
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.34}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
