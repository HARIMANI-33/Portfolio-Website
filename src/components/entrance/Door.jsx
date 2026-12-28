import { forwardRef, useMemo } from 'react';

export const DOOR_DIMENSIONS = {
  width: 1.9,
  height: 5.4,
  depth: 0.26,
  gap: 0.08,
};

/**
 * Monumental brushed-metallic futuristic door leaf mounted at its outer hinge pivot.
 * Child geometry is positioned relative to the hinge axis (local x = 0) so
 * rotating the returned group around Y swings the door realistically.
 */
export const Door = forwardRef(function Door(
  { side = 'left', textures, seamMaterialRef, ...props },
  ref
) {
  const isLeft = side === 'left';
  const dir = isLeft ? 1 : -1;
  const { width, height, depth, gap } = DOOR_DIMENSIONS;
  const hingeX = (isLeft ? -1 : 1) * (width + gap / 2);
  const centerX = dir * (width / 2);
  const innerEdgeX = dir * width;

  // Slightly varied dark titanium shades for layered depth
  const materials = useMemo(
    () => ({
      base: {
        color: '#17171a',
        metalness: 0.86,
        roughness: 0.36,
        bumpMap: textures?.bumpMap ?? null,
        bumpScale: 0.012,
        roughnessMap: textures?.roughnessMap ?? null,
      },
      frame: {
        color: '#212126',
        metalness: 0.9,
        roughness: 0.28,
        bumpMap: textures?.bumpMap ?? null,
        bumpScale: 0.008,
        roughnessMap: textures?.roughnessMap ?? null,
      },
      recess: {
        color: '#0d0d0f',
        metalness: 0.72,
        roughness: 0.48,
      },
      accentSteel: {
        color: '#2d2d33',
        metalness: 0.94,
        roughness: 0.22,
      },
    }),
    [textures]
  );

  const frontZ = depth / 2;
  const hingeYs = [-1.85, 0, 1.85];
  const finOffsets = [-0.54, 0, 0.54];
  const ribYs = [-2.05, -1.25, 1.25, 2.05];

  return (
    <group
      ref={ref}
      name={`entrance-door-${side}`}
      position={[hingeX, 0, 0]}
      {...props}
    >
      {/* Primary structural slab */}
      <mesh position={[centerX, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial {...materials.base} />
      </mesh>

      {/* Outer perimeter armor frame (top, bottom, hinge stile, center stile) */}
      <mesh position={[centerX, height / 2 - 0.16, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.02, 0.32, depth + 0.06]} />
        <meshStandardMaterial {...materials.frame} />
      </mesh>
      <mesh position={[centerX, -height / 2 + 0.16, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.02, 0.32, depth + 0.06]} />
        <meshStandardMaterial {...materials.frame} />
      </mesh>
      <mesh position={[dir * 0.13, 0, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.26, height - 0.64, depth + 0.06]} />
        <meshStandardMaterial {...materials.frame} />
      </mesh>
      <mesh position={[innerEdgeX - dir * 0.11, 0, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.22, height - 0.64, depth + 0.07]} />
        <meshStandardMaterial {...materials.frame} />
      </mesh>

      {/* Upper architectural monolith panel */}
      <mesh position={[centerX - dir * 0.02, 1.38, frontZ + 0.025]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.56, 1.88, 0.05]} />
        <meshStandardMaterial {...materials.recess} />
      </mesh>
      {/* Upper inner bevel plate */}
      <mesh position={[centerX - dir * 0.02, 1.38, frontZ + 0.055]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.72, 1.62, 0.035]} />
        <meshStandardMaterial {...materials.frame} />
      </mesh>

      {/* Lower heavy ballast panel */}
      <mesh position={[centerX - dir * 0.02, -1.38, frontZ + 0.025]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.56, 1.88, 0.05]} />
        <meshStandardMaterial {...materials.recess} />
      </mesh>
      <mesh position={[centerX - dir * 0.02, -1.38, frontZ + 0.055]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.72, 1.62, 0.035]} />
        <meshStandardMaterial {...materials.frame} />
      </mesh>

      {/* Vertical brushed steel structural fins */}
      {finOffsets.map((offset) => (
        <group key={offset}>
          <mesh
            position={[centerX - dir * 0.02 + offset * 0.68, 1.38, frontZ + 0.082]}
            castShadow
          >
            <boxGeometry args={[0.04, 1.48, 0.03]} />
            <meshStandardMaterial {...materials.accentSteel} />
          </mesh>
          <mesh
            position={[centerX - dir * 0.02 + offset * 0.68, -1.38, frontZ + 0.082]}
            castShadow
          >
            <boxGeometry args={[0.04, 1.48, 0.03]} />
            <meshStandardMaterial {...materials.accentSteel} />
          </mesh>
        </group>
      ))}

      {/* Subtle horizontal armor ribs */}
      {ribYs.map((y) => (
        <mesh key={y} position={[centerX - dir * 0.02, y, frontZ + 0.075]}>
          <boxGeometry args={[width - 0.62, 0.035, 0.025]} />
          <meshStandardMaterial {...materials.accentSteel} />
        </mesh>
      ))}

      {/* Central horizontal lock assembly band */}
      <mesh position={[centerX + dir * 0.02, 0, frontZ + 0.04]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.42, 0.66, 0.075]} />
        <meshStandardMaterial {...materials.frame} />
      </mesh>
      {/* Inner recessed lock channel */}
      <mesh position={[innerEdgeX - dir * 0.46, 0, frontZ + 0.08]}>
        <boxGeometry args={[0.72, 0.16, 0.025]} />
        <meshStandardMaterial {...materials.recess} />
      </mesh>
      {/* Thin crimson indicator bar inside lock channel */}
      <mesh position={[innerEdgeX - dir * 0.34, 0, frontZ + 0.096]}>
        <boxGeometry args={[0.42, 0.028, 0.015]} />
        <meshStandardMaterial
          color="#E32636"
          emissive="#E32636"
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>

      {/* Machined vertical handle bar near center seam */}
      <mesh position={[innerEdgeX - dir * 0.16, 0, frontZ + 0.13]} castShadow>
        <boxGeometry args={[0.05, 0.72, 0.045]} />
        <meshStandardMaterial {...materials.accentSteel} />
      </mesh>
      <mesh position={[innerEdgeX - dir * 0.16, 0.28, frontZ + 0.095]}>
        <boxGeometry args={[0.05, 0.045, 0.06]} />
        <meshStandardMaterial {...materials.accentSteel} />
      </mesh>
      <mesh position={[innerEdgeX - dir * 0.16, -0.28, frontZ + 0.095]}>
        <boxGeometry args={[0.05, 0.045, 0.06]} />
        <meshStandardMaterial {...materials.accentSteel} />
      </mesh>

      {/* Recessed vertical crimson light strip along inner seam edge */}
      <mesh position={[innerEdgeX - dir * 0.012, 0, frontZ + 0.072]}>
        <boxGeometry args={[0.028, height - 0.14, 0.022]} />
        <meshStandardMaterial
          ref={seamMaterialRef}
          color="#E32636"
          emissive="#E32636"
          emissiveIntensity={1.65}
          toneMapped={false}
        />
      </mesh>

      {/* Seam-facing interior crimson edge strip (visible as doors swing open) */}
      <mesh position={[innerEdgeX + dir * 0.002, 0, 0]}>
        <boxGeometry args={[0.016, height - 0.08, depth - 0.04]} />
        <meshStandardMaterial
          color="#B5121B"
          emissive="#E32636"
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>

      {/* Heavy cylindrical hinge knuckles mounted along outer pivot axis */}
      {hingeYs.map((y) => (
        <mesh key={y} position={[0, y, frontZ + 0.02]} castShadow>
          <cylinderGeometry args={[0.065, 0.065, 0.56, 16]} />
          <meshStandardMaterial {...materials.accentSteel} />
        </mesh>
      ))}

      {/* Back-face recessed slab so swinging doors have real depth from behind */}
      <mesh position={[centerX, 0, -frontZ - 0.02]} receiveShadow>
        <boxGeometry args={[width - 0.36, height - 0.44, 0.04]} />
        <meshStandardMaterial {...materials.recess} />
      </mesh>
    </group>
  );
});
