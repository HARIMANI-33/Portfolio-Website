import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createFacadeTextures } from '../../utils/createCityTextures.js';

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Instanced AI Megacity skyscrapers that physically grow upward from y = 0
 * at individual organic speeds (small → medium → monumental towers), with
 * stepped upper crowns, antenna spires, and progressive window illumination.
 * Only 4 GPU draw calls for the entire skyline.
 */
export function CityBuildings({ buildings, elapsedRef, lightProgressRef, reducedMotion }) {
  const bodiesRef = useRef(null);
  const crownsRef = useRef(null);
  const spiresRef = useRef(null);
  const beaconsRef = useRef(null);
  const bodyMatRef = useRef(null);
  const beaconMatRef = useRef(null);

  const facadeTex = useMemo(() => createFacadeTextures(), []);

  // Bottom-aligned unit box so scaling Y grows cleanly upward from the ground (y = 0)
  const unitBoxGeo = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    return geo;
  }, []);

  const spireGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.05, 0.14, 1, 6);
    geo.translate(0, 0.5, 0);
    return geo;
  }, []);

  const beaconGeo = useMemo(() => new THREE.SphereGeometry(0.24, 10, 10), []);

  const crownList = useMemo(() => buildings.filter((b) => b.hasCrown), [buildings]);
  const spireList = useMemo(() => buildings.filter((b) => b.hasSpire), [buildings]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  // Assign per-instance beacon colors (strategic red vs crisp off-white)
  useEffect(() => {
    if (!beaconsRef.current) return;
    spireList.forEach((b, i) => {
      colorObj.set(b.beaconColor === 'red' ? '#E32636' : '#F5F5F5');
      beaconsRef.current.setColorAt(i, colorObj);
    });
    if (beaconsRef.current.instanceColor) {
      beaconsRef.current.instanceColor.needsUpdate = true;
    }
  }, [spireList, colorObj]);

  useEffect(() => {
    return () => {
      facadeTex.dispose();
      unitBoxGeo.dispose();
      spireGeo.dispose();
      beaconGeo.dispose();
    };
  }, [facadeTex, unitBoxGeo, spireGeo, beaconGeo]);

  useFrame(() => {
    const t = reducedMotion ? 10 : elapsedRef.current;
    const lightP = reducedMotion ? 1 : lightProgressRef.current;

    // Progressive window & beacon illumination after towers emerge
    if (bodyMatRef.current) {
      bodyMatRef.current.emissiveIntensity = 0.04 + lightP * 1.18;
    }
    if (beaconMatRef.current) {
      beaconMatRef.current.emissiveIntensity = lightP * 2.4;
    }

    // 1. Primary growing skyscraper shafts
    if (bodiesRef.current) {
      for (let i = 0; i < buildings.length; i++) {
        const b = buildings[i];
        const raw = (t - b.startTime) / b.duration;
        const p = Math.min(Math.max(raw, 0), 1);
        const eased = easeOutCubic(p);
        const h = Math.max(0.001, b.targetHeight * eased);

        dummy.position.set(b.x, 0, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w, h, b.d);
        dummy.updateMatrix();
        bodiesRef.current.setMatrixAt(i, dummy.matrix);
      }
      bodiesRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Upper stepped setback crowns emerging near completion of each tower
    if (crownsRef.current) {
      for (let i = 0; i < crownList.length; i++) {
        const b = crownList[i];
        const raw = (t - (b.startTime + b.duration * 0.55)) / (b.duration * 0.55);
        const p = easeOutCubic(Math.min(Math.max(raw, 0), 1));
        const bodyP = easeOutCubic(Math.min(Math.max((t - b.startTime) / b.duration, 0), 1));
        const crownH = Math.max(0.001, (b.tier === 'large' ? 4.4 : 2.1) * p);

        dummy.position.set(b.x, b.targetHeight * bodyP, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w * 0.64, crownH, b.d * 0.64);
        dummy.updateMatrix();
        crownsRef.current.setMatrixAt(i, dummy.matrix);
      }
      crownsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Tall architectural antenna spires
    if (spiresRef.current && beaconsRef.current) {
      for (let i = 0; i < spireList.length; i++) {
        const b = spireList[i];
        const bodyP = easeOutCubic(Math.min(Math.max((t - b.startTime) / b.duration, 0), 1));
        const spireRaw = (t - (b.startTime + b.duration * 0.78)) / 0.85;
        const spireP = easeOutCubic(Math.min(Math.max(spireRaw, 0), 1));
        const crownOffset = b.hasCrown ? (b.tier === 'large' ? 4.4 : 2.1) * bodyP : 0;
        const baseTopY = b.targetHeight * bodyP + crownOffset;
        const spireH = Math.max(0.001, 5.2 * spireP);

        dummy.position.set(b.x, baseTopY, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, spireH, 1);
        dummy.updateMatrix();
        spiresRef.current.setMatrixAt(i, dummy.matrix);

        // Tip beacon appears only as spire finishes extending
        dummy.position.set(b.x, baseTopY + spireH, b.z);
        dummy.scale.setScalar(Math.max(0.001, spireP * lightP));
        dummy.updateMatrix();
        beaconsRef.current.setMatrixAt(i, dummy.matrix);
      }
      spiresRef.current.instanceMatrix.needsUpdate = true;
      beaconsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="ai-megacity-buildings">
      {/* Main building bodies */}
      <instancedMesh
        ref={bodiesRef}
        args={[unitBoxGeo, null, buildings.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          ref={bodyMatRef}
          map={facadeTex.map}
          emissiveMap={facadeTex.emissiveMap}
          emissive="#ffffff"
          emissiveIntensity={0.04}
          color="#24272f"
          metalness={0.62}
          roughness={0.42}
        />
      </instancedMesh>

      {/* Stepped upper architectural crowns */}
      <instancedMesh
        ref={crownsRef}
        args={[unitBoxGeo, null, crownList.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#1a1c22"
          metalness={0.78}
          roughness={0.32}
        />
      </instancedMesh>

      {/* Skyline antenna spires */}
      <instancedMesh
        ref={spiresRef}
        args={[spireGeo, null, spireList.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#2a2d36"
          metalness={0.92}
          roughness={0.25}
        />
      </instancedMesh>

      {/* Glowing crown beacons (red & off-white) */}
      <instancedMesh
        ref={beaconsRef}
        args={[beaconGeo, null, spireList.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          ref={beaconMatRef}
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
