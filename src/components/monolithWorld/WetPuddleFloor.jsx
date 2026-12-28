import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import {
  createMistShaftTexture,
  createWetFloorTextures,
} from '../../utils/createBrutalistTextures.js';

/**
 * Vast dark wet concrete floor with real planar mirror puddles reflecting
 * both the blazing vertical crimson fissure AND the dark walking man silhouette.
 */
export function WetPuddleFloor() {
  const reflectorHostRef = useRef(null);

  const floorTextures = useMemo(() => createWetFloorTextures(), []);
  const spillTex = useMemo(
    () =>
      createMistShaftTexture(
        'rgba(227, 38, 54, 0.62)',
        'rgba(181, 18, 27, 0.25)',
        'rgba(9, 9, 9, 0)'
      ),
    []
  );

  useEffect(() => {
    const host = reflectorHostRef.current;
    if (!host) return undefined;

    const geo = new THREE.PlaneGeometry(42, 42);
    const reflector = new Reflector(geo, {
      clipBias: 0.003,
      textureWidth: 512,
      textureHeight: 512,
      color: 0x52565e,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.set(0, -0.02, -4);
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
  }, []);

  useEffect(() => {
    return () => {
      floorTextures.dispose();
      spillTex.dispose();
    };
  }, [floorTextures, spillTex]);

  return (
    <group name="wet-puddle-floor">
      {/* Real planar mirror beneath puddles */}
      <group ref={reflectorHostRef} />

      {/* Cracked dark concrete floor mask revealing mirror puddles */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.0, -4]}
        receiveShadow
      >
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial
          map={floorTextures.map}
          alphaMap={floorTextures.alphaMap}
          roughnessMap={floorTextures.roughnessMap}
          transparent
          roughness={0.58}
          metalness={0.38}
          depthWrite={false}
        />
      </mesh>

      {/* Soft crimson ground spill projecting forward from the monolith base fissure */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.4, 0.015, -3.5]}>
        <planeGeometry args={[6.8, 13.5]} />
        <meshBasicMaterial
          map={spillTex}
          transparent
          opacity={0.48}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
