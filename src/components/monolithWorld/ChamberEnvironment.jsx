import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createBrutalistWallTextures,
  createMistShaftTexture,
  createMonolithStoneTextures,
} from '../../utils/createBrutalistTextures.js';

export const MONOLITH_HEIGHT = 10.4;
export const MONOLITH_WIDTH = 1.82;
export const MONOLITH_Z = -9.5;

/**
 * Towering brutalist concrete atrium & FULL colossal obsidian monolith statue
 * scaled so the entire structure—base, glowing left crimson fissure, sharp
 * diamond apex, and cool misty skylight headroom—fits completely in frame.
 */
export function ChamberEnvironment({ fissureMatRef, redHazeMatRef }) {
  const wallTextures = useMemo(() => createBrutalistWallTextures(), []);
  const stoneTextures = useMemo(() => createMonolithStoneTextures(), []);

  const coolSkylightTex = useMemo(
    () =>
      createMistShaftTexture(
        'rgba(206, 226, 234, 0.42)',
        'rgba(128, 156, 168, 0.16)',
        'rgba(12, 17, 21, 0)'
      ),
    []
  );

  const redHazeTex = useMemo(
    () =>
      createMistShaftTexture(
        'rgba(227, 38, 54, 0.68)',
        'rgba(181, 18, 27, 0.26)',
        'rgba(9, 9, 9, 0)'
      ),
    []
  );

  useEffect(() => {
    return () => {
      wallTextures.dispose();
      stoneTextures.dispose();
      coolSkylightTex.dispose();
      redHazeTex.dispose();
    };
  }, [wallTextures, stoneTextures, coolSkylightTex, redHazeTex]);

  const cornerOffset = (MONOLITH_WIDTH * Math.SQRT2) / 2; // ~1.287m

  return (
    <group name="brutalist-chamber-and-monolith">
      {/* Towering Left Brutalist Atrium Wall */}
      <mesh position={[-15.5, 16, -11.5]} rotation={[0, Math.PI * 0.18, 0]} receiveShadow>
        <planeGeometry args={[48, 38]} />
        <meshStandardMaterial
          map={wallTextures.map}
          bumpMap={wallTextures.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
          metalness={0.14}
        />
      </mesh>

      {/* Towering Right Brutalist Atrium Wall */}
      <mesh position={[15.5, 16, -11.5]} rotation={[0, -Math.PI * 0.18, 0]} receiveShadow>
        <planeGeometry args={[48, 38]} />
        <meshStandardMaterial
          map={wallTextures.map}
          bumpMap={wallTextures.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
          metalness={0.14}
        />
      </mesh>

      {/* Deep Back Concrete Corner Backdrop */}
      <mesh position={[0, 16, -18.5]} receiveShadow>
        <planeGeometry args={[30, 38]} />
        <meshStandardMaterial
          map={wallTextures.map}
          bumpMap={wallTextures.bumpMap}
          bumpScale={0.04}
          color="#13191e"
          roughness={0.88}
          metalness={0.14}
        />
      </mesh>

      {/* Architectural vertical corner seam pilasters framing skylight behind monolith */}
      <mesh position={[-1.42, 14, -14.5]}>
        <boxGeometry args={[0.36, 30, 0.7]} />
        <meshStandardMaterial color="#253138" roughness={0.76} metalness={0.2} />
      </mesh>
      <mesh position={[1.42, 14, -14.5]}>
        <boxGeometry args={[0.36, 30, 0.7]} />
        <meshStandardMaterial color="#12181d" roughness={0.84} metalness={0.18} />
      </mesh>

      {/* Cool overcast volumetric skylight pouring down right over the full diamond apex */}
      <mesh position={[0.1, 10.6, -10.9]}>
        <planeGeometry args={[18, 16]} />
        <meshBasicMaterial
          map={coolSkylightTex}
          transparent
          opacity={0.76}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[-1.9, 10.2, -12.8]} rotation={[0, 0, -0.05]}>
        <planeGeometry args={[9, 17]} />
        <meshBasicMaterial
          map={coolSkylightTex}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* FULL Colossal Obsidian Monolith (base y=0 → sharp apex y=10.4m, rotated 45°) */}
      <group position={[0, MONOLITH_HEIGHT / 2, MONOLITH_Z]} name="giant-monolithic-statue">
        <mesh rotation={[0, Math.PI * 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[MONOLITH_WIDTH, MONOLITH_HEIGHT, MONOLITH_WIDTH]} />
          <meshStandardMaterial
            map={stoneTextures.map}
            bumpMap={stoneTextures.bumpMap}
            bumpScale={0.03}
            color="#0c0d10"
            roughness={0.62}
            metalness={0.3}
          />
        </mesh>

        {/* Single razor-sharp vertical crimson light fissure down left outer corner */}
        <mesh position={[-(cornerOffset + 0.01), 0, 0.02]}>
          <boxGeometry args={[0.095, MONOLITH_HEIGHT - 0.08, 0.1]} />
          <meshStandardMaterial
            ref={fissureMatRef}
            color="#ffdede"
            emissive="#E32636"
            emissiveIntensity={3.9}
            toneMapped={false}
          />
        </mesh>

        {/* Thin crimson flange kissing the left textured stone edge */}
        <mesh position={[-(cornerOffset - 0.06), 0, 0.08]}>
          <boxGeometry args={[0.16, MONOLITH_HEIGHT - 0.06, 0.06]} />
          <meshStandardMaterial
            color="#B5121B"
            emissive="#B5121B"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>

        {/* Soft volumetric crimson mist bleeding rightward across left monolith face */}
        <mesh position={[-0.78, -0.45, 1.05]}>
          <planeGeometry args={[3.4, MONOLITH_HEIGHT + 0.8]} />
          <meshBasicMaterial
            ref={redHazeMatRef}
            map={redHazeTex}
            transparent
            opacity={0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Crimson bloom directly behind left vertical fissure */}
        <mesh position={[-(cornerOffset + 0.02), 0, -0.22]}>
          <planeGeometry args={[1.6, MONOLITH_HEIGHT + 1.0]} />
          <meshBasicMaterial
            map={redHazeTex}
            transparent
            opacity={0.85}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
}
