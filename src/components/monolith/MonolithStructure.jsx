import { forwardRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { MONOLITH_FRAGMENTS } from '../../data/monolithLayout.js';
import { MonolithFragment } from './MonolithFragment.jsx';

function createSoftBeamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 128, 0);
  grad.addColorStop(0.0, 'rgba(181,18,27,0)');
  grad.addColorStop(0.45, 'rgba(181,18,27,0.22)');
  grad.addColorStop(0.5, 'rgba(227,38,54,0.42)');
  grad.addColorStop(0.55, 'rgba(181,18,27,0.22)');
  grad.addColorStop(1.0, 'rgba(181,18,27,0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 512);

  // Fade top & bottom softly so beams dissolve organically into Deep Black
  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
  vGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
  vGrad.addColorStop(0.28, 'rgba(0,0,0,1)');
  vGrad.addColorStop(0.72, 'rgba(0,0,0,1)');
  vGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Central fragmented black monolith assembly with glowing internal crimson
 * heart spine, restrained volumetric rear light beams, and 12 choreographed
 * architectural fragments.
 */
export const MonolithStructure = forwardRef(function MonolithStructure(
  {
    textures,
    fragmentRefs,
    coreSpineMatRef,
    beamMatRef,
    spinGroupRef,
  },
  ref
) {
  const beamTexture = useMemo(() => createSoftBeamTexture(), []);

  useEffect(() => {
    return () => beamTexture.dispose();
  }, [beamTexture]);

  return (
    <group ref={ref} name="floating-monolith-root">
      {/* Subtle vertical atmospheric crimson beams behind the monolith */}
      <mesh position={[-0.25, 0.2, -1.6]} rotation={[0, 0, 0.08]}>
        <planeGeometry args={[2.8, 9.4]} />
        <meshBasicMaterial
          ref={beamMatRef}
          map={beamTexture}
          transparent
          opacity={0.34}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Slowly rotating sculptural monolith assembly */}
      <group ref={spinGroupRef} name="monolith-spin-group">
        {/* Hidden crimson energy spine visible purely through intentional gaps */}
        <mesh position={[0, -0.08, -0.02]}>
          <boxGeometry args={[0.14, 3.65, 0.14]} />
          <meshStandardMaterial
            ref={coreSpineMatRef}
            color="#ffdede"
            emissive="#E32636"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>

        {/* Subtle inner horizontal fault glow bars */}
        <mesh position={[0, 1.32, -0.02]}>
          <boxGeometry args={[1.05, 0.04, 0.24]} />
          <meshStandardMaterial
            color="#E32636"
            emissive="#B5121B"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, -1.66, -0.02]}>
          <boxGeometry args={[1.02, 0.04, 0.24]} />
          <meshStandardMaterial
            color="#E32636"
            emissive="#B5121B"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {/* 12 sculpted architectural monolith fragments */}
        {MONOLITH_FRAGMENTS.map((fragment, idx) => (
          <MonolithFragment
            key={fragment.id}
            fragment={fragment}
            textures={textures}
            ref={(el) => {
              if (fragmentRefs?.current) {
                fragmentRefs.current[idx] = el;
              }
            }}
          />
        ))}
      </group>
    </group>
  );
});
