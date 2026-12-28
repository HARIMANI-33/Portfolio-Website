import { forwardRef, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Tailored dark-overcoat human male figure (zero robot joints or armor).
 * Sculpted silhouette matching the reference image: matte wool long coat,
 * structured shoulders & collar, fitted trousers, dark shoes, natural hair & neck.
 * Drives a smooth distance-synced biomechanical human walk cycle that blends
 * naturally into a confident grounded standing pose facing the monolith.
 */
export const WalkingCharacter = forwardRef(function WalkingCharacter(
  { startZ = 3.2, isWalking = true, reducedMotion = false, onLoaded },
  ref
) {
  const bodyGroupRef = useRef(null);
  const torsoRef = useRef(null);
  const headRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const leftKneeRef = useRef(null);
  const rightKneeRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const coatBackRef = useRef(null);

  const walkAmpRef = useRef(!reducedMotion && isWalking ? 1 : 0);
  const phaseRef = useRef(0);
  const lastZRef = useRef(startZ);

  // Matte wool fabric, hair, leather & subtle skin materials (non-metallic!)
  const materials = useMemo(
    () => ({
      coat: new THREE.MeshStandardMaterial({
        color: '#101115',
        roughness: 0.9,
        metalness: 0.05,
      }),
      coatTrim: new THREE.MeshStandardMaterial({
        color: '#16181e',
        roughness: 0.86,
        metalness: 0.08,
      }),
      trousers: new THREE.MeshStandardMaterial({
        color: '#0c0d11',
        roughness: 0.92,
        metalness: 0.04,
      }),
      shoes: new THREE.MeshStandardMaterial({
        color: '#0a0a0d',
        roughness: 0.36,
        metalness: 0.25,
      }),
      hair: new THREE.MeshStandardMaterial({
        color: '#0b0b0e',
        roughness: 0.88,
        metalness: 0.04,
      }),
      skin: new THREE.MeshStandardMaterial({
        color: '#6e5244',
        roughness: 0.78,
        metalness: 0.02,
      }),
    }),
    []
  );

  // Smooth sculpted overcoat torso profile via LatheGeometry (natural human taper)
  const coatTorsoGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, -0.34),
      new THREE.Vector2(0.215, -0.34), // tailored coat hem
      new THREE.Vector2(0.195, -0.14), // hip
      new THREE.Vector2(0.172, 0.06),  // fitted waist
      new THREE.Vector2(0.215, 0.28),  // chest / upper back
      new THREE.Vector2(0.235, 0.39),  // broad tailored shoulders
      new THREE.Vector2(0.09, 0.43),   // neck seam
      new THREE.Vector2(0.01, 0.43),
    ];
    const geo = new THREE.LatheGeometry(pts, 28);
    geo.scale(1.06, 1.0, 0.62); // natural human oval cross-section
    return geo;
  }, []);

  useEffect(() => {
    if (onLoaded) onLoaded();
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      coatTorsoGeo.dispose();
    };
  }, [materials, coatTorsoGeo, onLoaded]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Smoothly blend walking amplitude → grounded idle stance
    const targetAmp = !reducedMotion && isWalking ? 1 : 0;
    walkAmpRef.current = THREE.MathUtils.damp(walkAmpRef.current, targetAmp, 4.2, dt);
    const amp = walkAmpRef.current;

    // Tie stride phase directly to actual world Z travel so feet never slide
    const currentZ = ref && typeof ref !== 'function' && ref.current ? ref.current.position.z : lastZRef.current;
    const dz = Math.abs(lastZRef.current - currentZ);
    lastZRef.current = currentZ;

    if (amp > 0.01) {
      phaseRef.current += dz > 0.0005 ? dz * 2.55 : dt * 3.8 * amp;
    }

    const p = phaseRef.current;
    const stride = Math.sin(p);
    const oppStride = Math.sin(p + Math.PI);

    // Subtle vertical body bob & pelvis weight shift
    if (bodyGroupRef.current) {
      bodyGroupRef.current.position.y = Math.abs(Math.cos(p)) * 0.032 * amp;
      bodyGroupRef.current.rotation.z = Math.sin(p) * 0.018 * amp;
    }

    // Subtle torso counter-twist & calm admiring upward gaze
    if (torsoRef.current) {
      torsoRef.current.rotation.y = Math.sin(p) * -0.055 * amp;
      torsoRef.current.rotation.x = -0.025 * amp;
    }
    if (headRef.current) {
      headRef.current.rotation.x = -0.14 + Math.sin(p * 2) * 0.012 * amp; // gazing subtly up at monolith
      headRef.current.rotation.y = Math.sin(p) * 0.02 * amp;
    }

    // Natural hip & knee bending (flex knee only during forward swing!)
    if (leftLegRef.current && leftKneeRef.current) {
      leftLegRef.current.rotation.x = stride * 0.34 * amp;
      leftKneeRef.current.rotation.x = Math.max(0, -Math.cos(p)) * 0.42 * amp;
    }
    if (rightLegRef.current && rightKneeRef.current) {
      rightLegRef.current.rotation.x = oppStride * 0.34 * amp;
      rightKneeRef.current.rotation.x = Math.max(0, -Math.cos(p + Math.PI)) * 0.42 * amp;
    }

    // Natural relaxed arm swing opposing legs
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = oppStride * 0.24 * amp;
      leftArmRef.current.rotation.z = 0.05;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = stride * 0.24 * amp;
      rightArmRef.current.rotation.z = -0.05;
    }

    // Subtle long-coat hem sway when stepping forward
    if (coatBackRef.current) {
      coatBackRef.current.rotation.x = 0.05 + Math.abs(stride) * 0.09 * amp;
    }
  });

  // Total realistic height ≈ 1.80m standing solidly on y = 0
  return (
    <group
      ref={ref}
      name="dark-coated-human-figure"
      position={[0, 0, startZ]}
    >
      <group ref={bodyGroupRef}>
        {/* Pelvis / Hip block */}
        <mesh position={[0, 0.9, 0]} scale={[1.05, 0.65, 0.62]} castShadow receiveShadow material={materials.trousers}>
          <sphereGeometry args={[0.155, 18, 14]} />
        </mesh>

        {/* Left Leg (hip pivot at y=0.88) */}
        <group ref={leftLegRef} position={[-0.095, 0.88, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow receiveShadow material={materials.trousers}>
            <cylinderGeometry args={[0.072, 0.058, 0.44, 16]} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.44, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow receiveShadow material={materials.trousers}>
              <cylinderGeometry args={[0.056, 0.044, 0.4, 16]} />
            </mesh>
            {/* Sculpted dark leather shoe resting cleanly on y=0 */}
            <mesh position={[0, -0.415, -0.045]} scale={[0.92, 0.56, 1.8]} castShadow receiveShadow material={materials.shoes}>
              <sphereGeometry args={[0.052, 16, 12]} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.095, 0.88, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow receiveShadow material={materials.trousers}>
            <cylinderGeometry args={[0.072, 0.058, 0.44, 16]} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.44, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow receiveShadow material={materials.trousers}>
              <cylinderGeometry args={[0.056, 0.044, 0.4, 16]} />
            </mesh>
            <mesh position={[0, -0.415, -0.045]} scale={[0.92, 0.56, 1.8]} castShadow receiveShadow material={materials.shoes}>
              <sphereGeometry args={[0.052, 16, 12]} />
            </mesh>
          </group>
        </group>

        {/* Upper Body & Tailored Long Overcoat */}
        <group ref={torsoRef} position={[0, 1.07, 0]}>
          <mesh geometry={coatTorsoGeo} castShadow receiveShadow material={materials.coat} />

          {/* Flowing lower coat-tail skirt panel hanging down to upper thigh */}
          <group ref={coatBackRef} position={[0, -0.18, 0.05]}>
            <mesh position={[0, -0.16, 0.04]} rotation={[0.08, 0, 0]} castShadow receiveShadow material={materials.coat}>
              <boxGeometry args={[0.37, 0.34, 0.06]} />
            </mesh>
          </group>

          {/* Subtle broad tailored shoulder pads */}
          <mesh position={[-0.19, 0.34, 0]} scale={[1.1, 0.72, 0.88]} castShadow material={materials.coatTrim}>
            <sphereGeometry args={[0.078, 16, 12]} />
          </mesh>
          <mesh position={[0.19, 0.34, 0]} scale={[1.1, 0.72, 0.88]} castShadow material={materials.coatTrim}>
            <sphereGeometry args={[0.078, 16, 12]} />
          </mesh>

          {/* Structured overcoat collar */}
          <mesh position={[0, 0.43, 0.005]} rotation={[0.06, 0, 0]} scale={[1.05, 1, 0.9]} castShadow material={materials.coatTrim}>
            <cylinderGeometry args={[0.082, 0.1, 0.065, 20]} />
          </mesh>

          {/* Left Arm */}
          <group ref={leftArmRef} position={[-0.242, 0.33, 0]}>
            <mesh position={[0, -0.16, 0]} castShadow receiveShadow material={materials.coat}>
              <cylinderGeometry args={[0.058, 0.048, 0.32, 14]} />
            </mesh>
            <mesh position={[0, -0.41, -0.02]} rotation={[0.1, 0, 0]} castShadow receiveShadow material={materials.coat}>
              <cylinderGeometry args={[0.046, 0.036, 0.25, 14]} />
            </mesh>
            <mesh position={[0, -0.555, -0.035]} scale={[0.75, 1.1, 0.6]} material={materials.skin}>
              <sphereGeometry args={[0.036, 12, 10]} />
            </mesh>
          </group>

          {/* Right Arm */}
          <group ref={rightArmRef} position={[0.242, 0.33, 0]}>
            <mesh position={[0, -0.16, 0]} castShadow receiveShadow material={materials.coat}>
              <cylinderGeometry args={[0.058, 0.048, 0.32, 14]} />
            </mesh>
            <mesh position={[0, -0.41, -0.02]} rotation={[0.1, 0, 0]} castShadow receiveShadow material={materials.coat}>
              <cylinderGeometry args={[0.046, 0.036, 0.25, 14]} />
            </mesh>
            <mesh position={[0, -0.555, -0.035]} scale={[0.75, 1.1, 0.6]} material={materials.skin}>
              <sphereGeometry args={[0.036, 12, 10]} />
            </mesh>
          </group>

          {/* Neck & Sculpted Human Head with Dark Hair */}
          <group ref={headRef} position={[0, 0.48, 0]}>
            <mesh position={[0, 0.02, 0]} castShadow material={materials.skin}>
              <cylinderGeometry args={[0.052, 0.058, 0.1, 16]} />
            </mesh>
            <mesh position={[0, 0.155, -0.006]} scale={[0.88, 1.08, 0.96]} castShadow material={materials.skin}>
              <sphereGeometry args={[0.102, 22, 18]} />
            </mesh>
            {/* Contoured short dark hair cap */}
            <mesh position={[0, 0.178, 0.008]} scale={[0.92, 1.04, 1.0]} castShadow material={materials.hair}>
              <sphereGeometry args={[0.106, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
            </mesh>
            <mesh position={[0, 0.145, 0.038]} scale={[0.86, 0.68, 0.62]} castShadow material={materials.hair}>
              <sphereGeometry args={[0.095, 18, 14]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
});
