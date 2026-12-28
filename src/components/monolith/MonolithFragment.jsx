import { forwardRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';

function createFragmentShape(shape, w, h) {
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();

  switch (shape) {
    case 'chamferTop':
      s.moveTo(-hw, -hh);
      s.lineTo(hw, -hh);
      s.lineTo(hw, hh * 0.52);
      s.lineTo(hw * 0.45, hh);
      s.lineTo(-hw, hh * 0.88);
      s.closePath();
      break;
    case 'chamferBottom':
      s.moveTo(-hw, hh);
      s.lineTo(hw, hh);
      s.lineTo(hw, -hh * 0.55);
      s.lineTo(hw * 0.65, -hh);
      s.lineTo(-hw * 0.82, -hh * 0.82);
      s.closePath();
      break;
    case 'chamferLeft':
      s.moveTo(-hw, -hh);
      s.lineTo(hw, -hh);
      s.lineTo(hw, hh);
      s.lineTo(-hw * 0.5, hh);
      s.lineTo(-hw, hh * 0.64);
      s.closePath();
      break;
    case 'chamferRight':
      s.moveTo(-hw, -hh);
      s.lineTo(hw, -hh * 0.72);
      s.lineTo(hw, hh);
      s.lineTo(-hw, hh);
      s.closePath();
      break;
    case 'octaSlab': {
      const cx = hw * 0.24;
      const cy = hh * 0.22;
      s.moveTo(-hw + cx, -hh);
      s.lineTo(hw - cx, -hh);
      s.lineTo(hw, -hh + cy);
      s.lineTo(hw, hh - cy);
      s.lineTo(hw - cx, hh);
      s.lineTo(-hw + cx, hh);
      s.lineTo(-hw, hh - cy);
      s.lineTo(-hw, -hh + cy);
      s.closePath();
      break;
    }
    case 'fin':
      s.moveTo(-hw, -hh * 0.85);
      s.lineTo(hw, -hh);
      s.lineTo(hw, hh);
      s.lineTo(-hw, hh * 0.82);
      s.closePath();
      break;
    default:
      s.moveTo(-hw, -hh);
      s.lineTo(hw, -hh);
      s.lineTo(hw, hh);
      s.lineTo(-hw, hh);
      s.closePath();
      break;
  }

  return s;
}

const MATERIAL_PRESETS = {
  matte: {
    color: '#111113',
    metalness: 0.26,
    roughness: 0.72,
    bumpScale: 0.008,
  },
  metallic: {
    color: '#1d1d22',
    metalness: 0.9,
    roughness: 0.28,
    bumpScale: 0.014,
  },
  graphite: {
    color: '#242428',
    metalness: 0.72,
    roughness: 0.4,
    bumpScale: 0.01,
  },
};

/**
 * Single sculpted, beveled architectural monolith fragment with optional
 * razor-thin internal crimson fracture edge strip.
 */
export const MonolithFragment = forwardRef(function MonolithFragment(
  { fragment, textures },
  ref
) {
  const [w, h, d] = fragment.size;

  const geometry = useMemo(() => {
    const profile = createFragmentShape(fragment.shape, w, h);
    const geo = new THREE.ExtrudeGeometry(profile, {
      depth: Math.max(0.08, d - 0.06),
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.024,
      bevelSegments: 2,
      curveSegments: 1,
    });
    geo.center();
    return geo;
  }, [fragment.shape, w, h, d]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  const mat = MATERIAL_PRESETS[fragment.material] ?? MATERIAL_PRESETS.matte;

  const seamStrip = useMemo(() => {
    const hw = w / 2 + 0.008;
    const hh = h / 2 + 0.008;
    const thin = 0.014;
    const depth = d * 0.72;
    switch (fragment.edgeLight) {
      case 'right':
        return { pos: [hw, 0, 0], args: [thin, h * 0.82, depth] };
      case 'left':
        return { pos: [-hw, 0, 0], args: [thin, h * 0.82, depth] };
      case 'bottom':
        return { pos: [0, -hh, 0], args: [w * 0.82, thin, depth] };
      case 'top':
        return { pos: [0, hh, 0], args: [w * 0.82, thin, depth] };
      default:
        return null;
    }
  }, [fragment.edgeLight, w, h, d]);

  return (
    <group
      ref={ref}
      name={`monolith-fragment-${fragment.id}`}
      position={fragment.basePos}
      rotation={fragment.baseRot}
    >
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          color={mat.color}
          metalness={mat.metalness}
          roughness={mat.roughness}
          bumpMap={textures?.bumpMap ?? null}
          bumpScale={mat.bumpScale}
          roughnessMap={fragment.material === 'metallic' ? textures?.roughnessMap ?? null : null}
        />
      </mesh>

      {seamStrip && (
        <mesh position={seamStrip.pos}>
          <boxGeometry args={seamStrip.args} />
          <meshStandardMaterial
            color="#E32636"
            emissive="#E32636"
            emissiveIntensity={1.55}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
});
