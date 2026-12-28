import { useMemo } from 'react';
import * as THREE from 'three';

const TUNNEL_Z_OFFSETS = [-2.5, -5.2, -8.1, -11.2];

/**
 * Architectural background structures giving the portal cinematic depth:
 * receding obsidian tunnel arches, flanking monolith shards, and a
 * dark reflective floor plane echoing the crimson aperture glow.
 */
export function GeometricStructures({ textures, floorGlowTex, floorGlowMatRef }) {
  const monoliths = useMemo(
    () => [
      { pos: [-5.6, 0.3, -2.8], rot: [0.06, 0.25, 0.14], scale: [0.52, 4.4, 0.65] },
      { pos: [5.8, -0.2, -3.4], rot: [-0.08, -0.28, -0.12], scale: [0.58, 4.8, 0.65] },
      { pos: [-6.8, -1.6, 0.4], rot: [0.04, 0.4, 0.08], scale: [0.42, 2.8, 0.52] },
      { pos: [6.7, 1.5, -0.2], rot: [-0.05, -0.36, -0.09], scale: [0.44, 3.0, 0.52] },
    ],
    []
  );

  return (
    <group name="portal-architectural-environment">
      {/* Receding dark octagonal tunnel frames behind the portal */}
      {TUNNEL_Z_OFFSETS.map((z, idx) => (
        <group key={z} position={[0, 0, z]}>
          <mesh>
            <torusGeometry args={[2.55 + idx * 0.22, 0.12, 8, 8]} />
            <meshStandardMaterial
              color="#111114"
              metalness={0.82}
              roughness={0.42}
            />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <torusGeometry args={[2.46 + idx * 0.22, 0.015, 8, 8]} />
            <meshStandardMaterial
              color="#B5121B"
              emissive="#E32636"
              emissiveIntensity={Math.max(0.35, 1.0 - idx * 0.2)}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Flanking abstract dark monolithic shards */}
      {monoliths.map((m, idx) => (
        <mesh
          key={`monolith-${idx}`}
          position={m.pos}
          rotation={m.rot}
          scale={m.scale}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color="#121216"
            metalness={0.84}
            roughness={0.38}
            bumpMap={textures?.bumpMap ?? null}
            bumpScale={0.01}
          />
        </mesh>
      ))}

      {/* Reflective dark obsidian floor catching crimson portal reflections */}
      <mesh
        position={[0, -3.55, 0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial
          color="#0a0a0c"
          metalness={0.8}
          roughness={0.34}
          roughnessMap={textures?.roughnessMap ?? null}
        />
      </mesh>

      {/* Subtle stepped dark threshold strips echoing Reference 2 depth */}
      {[0, 1, 2, 3].map((step) => (
        <mesh
          key={`step-${step}`}
          position={[0, -3.48 - step * 0.015, 0.4 + step * 0.85]}
          receiveShadow
        >
          <boxGeometry args={[6.4 - step * 0.5, 0.04, 0.14]} />
          <meshStandardMaterial color="#19191d" metalness={0.9} roughness={0.28} />
        </mesh>
      ))}

      {/* Radial crimson energy spill glowing across the dark floor */}
      <mesh position={[0, -3.52, 2.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.5, 8.5]} />
        <meshBasicMaterial
          ref={floorGlowMatRef}
          map={floorGlowTex}
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
