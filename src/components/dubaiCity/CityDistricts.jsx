import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Instanced secondary districts extending smoothly to the distant horizon:
 *   - Luxury waterfront podium bases
 *   - Chamfered octagonal glass mid-rise towers
 *   - Sleek cylindrical glass towers
 *   - Soft atmospheric horizon skyline silhouettes
 * Every single building physically grows upward from y = 0.
 */
export function CityDistricts({
  layout,
  glassTextures,
  elapsedRef,
  lightProgressRef,
  reducedMotion,
}) {
  const podiumMeshRef = useRef(null);
  const chamferMeshRef = useRef(null);
  const cylinderMeshRef = useRef(null);
  const horizonMeshRef = useRef(null);
  const glassMatRef = useRef(null);
  const cylMatRef = useRef(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Bottom-aligned sculpted geometries (NO basic cubes!)
  const podiumGeo = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    return geo;
  }, []);

  const chamferGeo = useMemo(() => {
    const s = new THREE.Shape();
    const a = 0.5;
    const c = 0.14;
    s.moveTo(-a + c, -a);
    s.lineTo(a - c, -a);
    s.lineTo(a, -a + c);
    s.lineTo(a, a - c);
    s.lineTo(a - c, a);
    s.lineTo(-a + c, a);
    s.lineTo(-a, a - c);
    s.lineTo(-a, -a + c);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const cylGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.46, 0.52, 1, 16);
    geo.translate(0, 0.5, 0);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      podiumGeo.dispose();
      chamferGeo.dispose();
      cylGeo.dispose();
    };
  }, [podiumGeo, chamferGeo, cylGeo]);

  useFrame(() => {
    const t = reducedMotion ? 12 : elapsedRef.current;
    const lp = reducedMotion ? 1 : lightProgressRef.current;

    if (glassMatRef.current) {
      glassMatRef.current.emissiveIntensity = 0.03 + lp * 1.08;
    }
    if (cylMatRef.current) {
      cylMatRef.current.emissiveIntensity = 0.03 + lp * 1.08;
    }

    const updateGroup = (mesh, list) => {
      if (!mesh) return;
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        const raw = (t - b.startTime) / b.duration;
        const p = easeOutCubic(Math.min(Math.max(raw, 0), 1));
        const h = Math.max(0.001, b.targetHeight * p);

        dummy.position.set(b.x, 0, b.z);
        dummy.rotation.set(0, b.rotY ?? 0, 0);
        dummy.scale.set(b.w, h, b.d);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    updateGroup(podiumMeshRef.current, layout.podiums);
    updateGroup(chamferMeshRef.current, layout.chamferTowers);
    updateGroup(cylinderMeshRef.current, layout.cylinderTowers);
    updateGroup(horizonMeshRef.current, layout.horizonTowers);
  });

  return (
    <group name="city-districts-and-horizon">
      {/* Luxury low-rise waterfront podiums */}
      <instancedMesh
        ref={podiumMeshRef}
        args={[podiumGeo, null, layout.podiums.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#161921"
          metalness={0.78}
          roughness={0.34}
        />
      </instancedMesh>

      {/* Midground chamfered glass towers */}
      <instancedMesh
        ref={chamferMeshRef}
        args={[chamferGeo, null, layout.chamferTowers.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          ref={glassMatRef}
          map={glassTextures.map}
          emissiveMap={glassTextures.emissiveMap}
          roughnessMap={glassTextures.roughnessMap}
          emissive="#ffffff"
          emissiveIntensity={0.03}
          color="#222834"
          metalness={0.82}
          roughness={0.3}
        />
      </instancedMesh>

      {/* Midground cylindrical glass towers */}
      <instancedMesh
        ref={cylinderMeshRef}
        args={[cylGeo, null, layout.cylinderTowers.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          ref={cylMatRef}
          map={glassTextures.map}
          emissiveMap={glassTextures.emissiveMap}
          emissive="#ffffff"
          emissiveIntensity={0.03}
          color="#1e2430"
          metalness={0.85}
          roughness={0.26}
        />
      </instancedMesh>

      {/* Distant atmospheric skyline silhouettes */}
      <instancedMesh
        ref={horizonMeshRef}
        args={[podiumGeo, null, layout.horizonTowers.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#101218"
          metalness={0.5}
          roughness={0.68}
        />
      </instancedMesh>
    </group>
  );
}
