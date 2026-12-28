import { forwardRef, useMemo } from 'react';
import * as THREE from 'three';
import {
  ENERGY_RING_FRAG,
  ENERGY_RING_VERT,
  PORTAL_CORE_FRAG,
  PORTAL_CORE_VERT,
} from '../../utils/portalShaders.js';

function createRadialItems(count, radius, startAngle = 0) {
  return Array.from({ length: count }, (_, i) => {
    const angle = startAngle + (i / count) * Math.PI * 2;
    return {
      index: i,
      angle,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  });
}

/**
 * Multi-ring machined metallic circular AI Energy Portal.
 * Exposes refs so PortalScene's GSAP timelines smoothly drive staged reveals,
 * counter-rotating rings, glowing crimson energy flow, and dimensional opening.
 */
export const PortalRingAssembly = forwardRef(function PortalRingAssembly(
  {
    textures,
    outerRingRef,
    midRingRef,
    innerRingRef,
    energyUniforms,
    coreUniforms,
    accentMatRef,
  },
  ref
) {
  const outerArmorBlocks = useMemo(() => createRadialItems(12, 3.16), []);
  const statorFins = useMemo(() => createRadialItems(24, 2.76), []);
  const gyroNodes = useMemo(() => createRadialItems(8, 2.42, Math.PI / 8), []);
  const innerEmitters = useMemo(() => createRadialItems(16, 1.98), []);

  const ringMaterialProps = useMemo(
    () => ({
      color: '#1b1b1f',
      metalness: 0.9,
      roughness: 0.3,
      bumpMap: textures?.bumpMap ?? null,
      bumpScale: 0.015,
      roughnessMap: textures?.roughnessMap ?? null,
    }),
    [textures]
  );

  const darkArmorProps = useMemo(
    () => ({
      color: '#121215',
      metalness: 0.86,
      roughness: 0.38,
      bumpMap: textures?.bumpMap ?? null,
      bumpScale: 0.012,
    }),
    [textures]
  );

  const brightSteelProps = useMemo(
    () => ({
      color: '#32323a',
      metalness: 0.96,
      roughness: 0.2,
    }),
    []
  );

  return (
    <group ref={ref} name="ai-energy-portal-assembly">
      {/* Outer Static Monolith Casing */}
      <group name="portal-outer-casing">
        <mesh castShadow receiveShadow>
          <torusGeometry args={[3.14, 0.16, 20, 96]} />
          <meshStandardMaterial {...darkArmorProps} />
        </mesh>

        {/* Outer thin brushed steel flange */}
        <mesh position={[0, 0, 0.14]} castShadow receiveShadow>
          <torusGeometry args={[3.28, 0.045, 14, 96]} />
          <meshStandardMaterial {...brightSteelProps} />
        </mesh>

        {/* 12 radial machined armor clamp blocks */}
        {outerArmorBlocks.map((item) => (
          <group
            key={`armor-${item.index}`}
            position={[item.x, item.y, 0]}
            rotation={[0, 0, item.angle]}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.38, 0.34, 0.42]} />
              <meshStandardMaterial {...ringMaterialProps} />
            </mesh>
            {/* Thin glowing crimson bolt slit on major compass points */}
            {item.index % 3 === 0 && (
              <mesh position={[0.2, 0, 0.19]}>
                <boxGeometry args={[0.04, 0.22, 0.05]} />
                <meshStandardMaterial
                  ref={item.index === 0 ? accentMatRef : undefined}
                  color="#E32636"
                  emissive="#E32636"
                  emissiveIntensity={1.6}
                  toneMapped={false}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Ring 1 — Primary Machined Stator Ring (rotates around Z) */}
      <group ref={outerRingRef} name="portal-ring-stator">
        <mesh castShadow receiveShadow>
          <torusGeometry args={[2.76, 0.125, 22, 96]} />
          <meshStandardMaterial {...ringMaterialProps} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <torusGeometry args={[2.68, 0.032, 12, 96]} />
          <meshStandardMaterial {...brightSteelProps} />
        </mesh>
        <mesh position={[0, 0, -0.09]}>
          <torusGeometry args={[2.82, 0.03, 12, 96]} />
          <meshStandardMaterial {...brightSteelProps} />
        </mesh>

        {/* 24 radial stator fins catching sweeping rim reflections */}
        {statorFins.map((item) => (
          <mesh
            key={`fin-${item.index}`}
            position={[item.x, item.y, 0.04]}
            rotation={[0, 0, item.angle]}
            castShadow
          >
            <boxGeometry
              args={[item.index % 2 === 0 ? 0.24 : 0.15, 0.05, 0.24]}
            />
            <meshStandardMaterial {...brightSteelProps} />
          </mesh>
        ))}
      </group>

      {/* Ring 2 — Dual-Axis Gyroscopic Telemetry Ring */}
      <group ref={midRingRef} name="portal-ring-gyro">
        <mesh castShadow receiveShadow>
          <torusGeometry args={[2.42, 0.068, 18, 96]} />
          <meshStandardMaterial {...brightSteelProps} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.32, 0.018, 10, 96]} />
          <meshStandardMaterial
            color="#B5121B"
            emissive="#E32636"
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>

        {/* 8 illuminated telemetry node pods */}
        {gyroNodes.map((item) => (
          <group
            key={`node-${item.index}`}
            position={[item.x, item.y, 0]}
            rotation={[0, 0, item.angle]}
          >
            <mesh castShadow>
              <boxGeometry args={[0.16, 0.14, 0.18]} />
              <meshStandardMaterial {...ringMaterialProps} />
            </mesh>
            <mesh position={[0, 0, 0.1]}>
              <sphereGeometry args={[0.042, 12, 12]} />
              <meshStandardMaterial
                color="#ffdede"
                emissive="#E32636"
                emissiveIntensity={2.4}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Ring 3 — Inner Accelerator Ring with inward-pointing emitter vanes */}
      <group ref={innerRingRef} name="portal-ring-accelerator">
        <mesh castShadow receiveShadow>
          <torusGeometry args={[2.06, 0.088, 20, 96]} />
          <meshStandardMaterial {...ringMaterialProps} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <torusGeometry args={[1.98, 0.024, 12, 96]} />
          <meshStandardMaterial {...brightSteelProps} />
        </mesh>

        {innerEmitters.map((item) => (
          <group
            key={`emit-${item.index}`}
            position={[item.x, item.y, 0]}
            rotation={[0, 0, item.angle]}
          >
            <mesh position={[-0.08, 0, 0]}>
              <boxGeometry args={[0.18, 0.048, 0.12]} />
              <meshStandardMaterial {...brightSteelProps} />
            </mesh>
            <mesh position={[-0.16, 0, 0]}>
              <boxGeometry args={[0.04, 0.032, 0.08]} />
              <meshStandardMaterial
                color="#E32636"
                emissive="#E32636"
                emissiveIntensity={2.1}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Custom GLSL Flowing Crimson Energy Ring */}
      <mesh position={[0, 0, 0.05]} renderOrder={2}>
        <planeGeometry args={[5.55, 5.55]} />
        <shaderMaterial
          uniforms={energyUniforms}
          vertexShader={ENERGY_RING_VERT}
          fragmentShader={ENERGY_RING_FRAG}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Custom GLSL Dimensional Core Vortex Membrane */}
      <mesh position={[0, 0, -0.06]} renderOrder={1}>
        <circleGeometry args={[2.04, 96]} />
        <shaderMaterial
          uniforms={coreUniforms}
          vertexShader={PORTAL_CORE_VERT}
          fragmentShader={PORTAL_CORE_FRAG}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  );
});
