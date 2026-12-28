import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSkyBeamTexture } from '../../utils/createArchTextures.js';

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function growthProgress(elapsed, start, duration) {
  return easeOutCubic(Math.min(Math.max((elapsed - start) / duration, 0), 1));
}

/**
 * Generates a rounded tri-lobed Y-wing footprint (Burj-Khalifa-inspired).
 */
function createYWingShape(outerRadius, lobeWidth) {
  const s = new THREE.Shape();
  const lobes = 3;
  const pts = [];
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2 + Math.PI / 6;
    const tipX = Math.cos(a) * outerRadius;
    const tipY = Math.sin(a) * outerRadius;
    const perpX = -Math.sin(a) * lobeWidth;
    const perpY = Math.cos(a) * lobeWidth;

    const innerA = a - Math.PI / 3;
    const innerB = a + Math.PI / 3;

    pts.push(
      new THREE.Vector2(Math.cos(innerA) * outerRadius * 0.36, Math.sin(innerA) * outerRadius * 0.36),
      new THREE.Vector2(tipX - perpX, tipY - perpY),
      new THREE.Vector2(tipX * 1.04, tipY * 1.04),
      new THREE.Vector2(tipX + perpX, tipY + perpY),
      new THREE.Vector2(Math.cos(innerB) * outerRadius * 0.36, Math.sin(innerB) * outerRadius * 0.36)
    );
  }
  s.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    s.lineTo(pts[i].x, pts[i].y);
  }
  s.closePath();
  return s;
}

/**
 * Generates a curved aerodynamic sail/airfoil tower footprint.
 */
function createSailShape(w, d) {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.5, 0);
  s.quadraticCurveTo(0, d * 0.72, w * 0.5, 0);
  s.quadraticCurveTo(0, -d * 0.38, -w * 0.5, 0);
  return s;
}

/**
 * Sculpted landmark megastructures combining luxury Dubai architecture with
 * extraordinary futuristic AI civilization forms:
 *   1. Sovereign Y-Wing Spire (58m, 9 spiral setbacks + pinnacle)
 *   2. Twin Helical Twisted Glass Towers (Cayan-inspired, 18 twisted slices each)
 *   3. Cantilever Sky-Link Citadel (One-Za'abeel-inspired dual piers + 30m skybridge)
 *   4. Toroidal AI Museum Arcology (Museum-of-the-Future-inspired diagrid torus)
 *   5. Curved Aerodynamic Sail Blade Tower
 */
export function HeroLandmarks({
  glassTextures,
  diagridTextures,
  elapsedRef,
  lightProgressRef,
  reducedMotion,
}) {
  const spireTierRefs = useRef([]);
  const spireNeedleRef = useRef(null);
  const spireBeaconRef = useRef(null);

  const helixLeftRefs = useRef([]);
  const helixRightRefs = useRef([]);

  const linkPierLeftRef = useRef(null);
  const linkPierRightRef = useRef(null);
  const linkBridgeRef = useRef(null);

  const torusPlinthRef = useRef(null);
  const torusBodyRef = useRef(null);

  const sailGroupRef = useRef(null);
  const skyBeamMatRef = useRef(null);

  const glassMatRef = useRef(null);
  const trimGlowMatRef = useRef(null);

  const skyBeamTex = useMemo(() => createSkyBeamTexture(), []);

  // Build 9 spiraling Y-wing setback geometries (Burj Khalifa centerpiece)
  const spireTiers = useMemo(() => {
    const configs = [
      { y: 0, h: 7.2, r: 6.2, lw: 1.55, rot: 0 },
      { y: 7.0, h: 6.8, r: 5.3, lw: 1.35, rot: 0.14 },
      { y: 13.6, h: 6.4, r: 4.5, lw: 1.18, rot: 0.28 },
      { y: 19.8, h: 6.0, r: 3.75, lw: 1.0, rot: 0.42 },
      { y: 25.6, h: 5.6, r: 3.05, lw: 0.85, rot: 0.56 },
      { y: 31.0, h: 5.2, r: 2.4, lw: 0.72, rot: 0.7 },
      { y: 36.0, h: 4.6, r: 1.85, lw: 0.58, rot: 0.84 },
      { y: 40.4, h: 4.2, r: 1.35, lw: 0.45, rot: 0.98 },
      { y: 44.4, h: 3.8, r: 0.95, lw: 0.34, rot: 1.12 },
    ];
    return configs.map((c, idx) => {
      const shape = createYWingShape(c.r, c.lw);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: c.h,
        bevelEnabled: true,
        bevelThickness: 0.14,
        bevelSize: 0.08,
        bevelSegments: 2,
      });
      geo.rotateX(-Math.PI / 2); // vertical extrusion along +Y starting at y=0
      return { ...c, geo, start: 2.1 + idx * 0.32, dur: 1.65 };
    });
  }, []);

  // Rounded-square slice geometry for Twin Helical Towers
  const helixSliceGeo = useMemo(() => {
    const s = new THREE.Shape();
    const w = 2.65;
    const r = 0.38;
    s.moveTo(-w + r, -w);
    s.lineTo(w - r, -w);
    s.quadraticCurveTo(w, -w, w, -w + r);
    s.lineTo(w, w - r);
    s.quadraticCurveTo(w, w, w - r, w);
    s.lineTo(-w + r, w);
    s.quadraticCurveTo(-w, w, -w, w - r);
    s.lineTo(-w, -w + r);
    s.quadraticCurveTo(-w, -w, -w + r, -w);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 1.85,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  // Curved aerodynamic sail geometry
  const sailGeo = useMemo(() => {
    const shape = createSailShape(7.2, 4.4);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 29,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.1,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  // Bottom-aligned chamfered pier geometry for Cantilever Sky-Link Citadel
  const pierGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.1, -2.5);
    s.lineTo(2.1, -2.5);
    s.lineTo(2.6, -1.7);
    s.lineTo(2.6, 1.7);
    s.lineTo(2.1, 2.5);
    s.lineTo(-2.1, 2.5);
    s.lineTo(-2.6, 1.7);
    s.lineTo(-2.6, -1.7);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 33,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.08,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      skyBeamTex.dispose();
      spireTiers.forEach((t) => t.geo.dispose());
      helixSliceGeo.dispose();
      sailGeo.dispose();
      pierGeo.dispose();
    };
  }, [skyBeamTex, spireTiers, helixSliceGeo, sailGeo, pierGeo]);

  // Shared materials
  const glassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: glassTextures.map,
        emissiveMap: glassTextures.emissiveMap,
        roughnessMap: glassTextures.roughnessMap,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.04,
        color: '#202632',
        metalness: 0.86,
        roughness: 0.28,
      }),
    [glassTextures]
  );

  const titaniumMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#343944',
        metalness: 0.94,
        roughness: 0.22,
      }),
    []
  );

  const diagridMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: diagridTextures.map,
        emissiveMap: diagridTextures.emissiveMap,
        emissive: new THREE.Color('#f5f5f5'),
        emissiveIntensity: 0.05,
        metalness: 0.9,
        roughness: 0.24,
      }),
    [diagridTextures]
  );

  useEffect(() => {
    glassMatRef.current = glassMat;
    return () => {
      glassMat.dispose();
      titaniumMat.dispose();
      diagridMat.dispose();
    };
  }, [glassMat, titaniumMat, diagridMat]);

  const helixCount = 18;

  useFrame((state) => {
    const t = reducedMotion ? 12 : elapsedRef.current;
    const lp = reducedMotion ? 1 : lightProgressRef.current;

    glassMat.emissiveIntensity = 0.03 + lp * 1.28;
    diagridMat.emissiveIntensity = 0.03 + lp * 0.95;
    if (trimGlowMatRef.current) {
      trimGlowMatRef.current.emissiveIntensity = 0.2 + lp * 2.1;
    }
    if (skyBeamMatRef.current) {
      skyBeamMatRef.current.opacity =
        lp * (0.48 + Math.sin(state.clock.elapsedTime * 0.9) * 0.08);
    }

    // 1. Sovereign Y-Wing Spire — 9 tiers visibly grow skyward sequentially
    for (let i = 0; i < spireTiers.length; i++) {
      const grp = spireTierRefs.current[i];
      if (!grp) continue;
      const p = growthProgress(t, spireTiers[i].start, spireTiers[i].dur);
      grp.visible = p > 0.005;
      grp.scale.set(1, Math.max(0.001, p), 1);
    }
    if (spireNeedleRef.current) {
      const np = growthProgress(t, 4.9, 1.4);
      spireNeedleRef.current.visible = np > 0.01;
      spireNeedleRef.current.scale.set(1, Math.max(0.001, np), 1);
    }
    if (spireBeaconRef.current) {
      const bp = growthProgress(t, 5.8, 0.8);
      spireBeaconRef.current.visible = bp > 0.01;
      spireBeaconRef.current.scale.setScalar(
        Math.max(0.001, bp * (0.85 + Math.sin(state.clock.elapsedTime * 2.2) * 0.15))
      );
    }

    // 2. Twin Helical Twisted Glass Towers — slices sprout upward floor by floor
    for (let i = 0; i < helixCount; i++) {
      const sp = growthProgress(t, 1.55 + i * 0.16, 0.72);
      const scaleY = Math.max(0.001, sp);
      const l = helixLeftRefs.current[i];
      const r = helixRightRefs.current[i];
      if (l) {
        l.visible = sp > 0.005;
        l.scale.set(1, scaleY, 1);
      }
      if (r) {
        r.visible = sp > 0.005;
        r.scale.set(1, scaleY, 1);
      }
    }

    // 3. Cantilever Sky-Link Citadel — twin piers grow, then 30m skybridge extends across!
    const pierP = growthProgress(t, 2.0, 2.5);
    if (linkPierLeftRef.current) {
      linkPierLeftRef.current.visible = pierP > 0.005;
      linkPierLeftRef.current.scale.set(1, Math.max(0.001, pierP), 1);
    }
    if (linkPierRightRef.current) {
      linkPierRightRef.current.visible = pierP > 0.005;
      linkPierRightRef.current.scale.set(1, Math.max(0.001, pierP), 1);
    }
    if (linkBridgeRef.current) {
      const brP = growthProgress(t, 4.35, 1.45);
      linkBridgeRef.current.visible = brP > 0.005;
      linkBridgeRef.current.scale.set(Math.max(0.001, brP), 1, 1);
    }

    // 4. Toroidal AI Museum Arcology — plinth erupts, then tilted torus rises from it
    if (torusPlinthRef.current) {
      const pp = growthProgress(t, 1.75, 1.3);
      torusPlinthRef.current.visible = pp > 0.005;
      torusPlinthRef.current.scale.set(1, Math.max(0.001, pp), 1);
    }
    if (torusBodyRef.current) {
      const tp = growthProgress(t, 2.9, 1.8);
      torusBodyRef.current.visible = tp > 0.005;
      torusBodyRef.current.scale.set(tp, tp, tp);
      torusBodyRef.current.position.y = 3.2 + tp * 7.6;
    }

    // 5. Aerodynamic Curved Sail Tower
    if (sailGroupRef.current) {
      const sap = growthProgress(t, 2.5, 2.4);
      sailGroupRef.current.visible = sap > 0.005;
      sailGroupRef.current.scale.set(1, Math.max(0.001, sap), 1);
    }
  });

  return (
    <group name="dubai-ai-hero-landmarks">
      {/* 1. SOVEREIGN Y-WING SPIRE (Centerpiece — 58m tall at z = -48) */}
      <group position={[0, 0, -48]} name="sovereign-y-wing-spire">
        {spireTiers.map((tier, idx) => (
          <group
            key={idx}
            ref={(el) => {
              spireTierRefs.current[idx] = el;
            }}
            position={[0, tier.y, 0]}
            rotation={[0, tier.rot, 0]}
            visible={false}
          >
            <mesh geometry={tier.geo} material={glassMat} castShadow receiveShadow />
            {/* Sleek luminous architectural collar ring on alternate setbacks */}
            {idx % 2 === 0 && (
              <mesh position={[0, tier.h, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[tier.r * 0.42, tier.r * 0.68, 12]} />
                <meshStandardMaterial
                  ref={idx === 0 ? trimGlowMatRef : undefined}
                  color="#f5f5f5"
                  emissive={idx === 4 ? '#E32636' : '#f5f5f5'}
                  emissiveIntensity={0.2}
                  toneMapped={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        ))}

        {/* Tapered needle pinnacle */}
        <mesh
          ref={spireNeedleRef}
          position={[0, 48.0, 0]}
          material={titaniumMat}
          visible={false}
        >
          <cylinderGeometry args={[0.06, 0.68, 11.5, 10]} />
        </mesh>

        {/* Pinnacle beacon */}
        <mesh ref={spireBeaconRef} position={[0, 59.5, 0]} visible={false}>
          <sphereGeometry args={[0.42, 14, 14]} />
          <meshStandardMaterial
            color="#ffdede"
            emissive="#E32636"
            emissiveIntensity={3.2}
            toneMapped={false}
          />
        </mesh>

        {/* Subtle vertical atmospheric crimson-white beam crowning the apex */}
        <mesh position={[0, 62, -1]}>
          <planeGeometry args={[6.5, 36]} />
          <meshBasicMaterial
            ref={skyBeamMatRef}
            map={skyBeamTex}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* 2. TWIN HELICAL TWISTED GLASS TOWERS (Cayan-inspired — Avenue Gate at z = 4) */}
      {[-10.8, 10.8].map((xPos, sideIdx) => {
        const isLeft = sideIdx === 0;
        return (
          <group key={xPos} position={[xPos, 0, 4]} name={`helical-tower-${isLeft ? 'left' : 'right'}`}>
            {Array.from({ length: helixCount }, (_, i) => (
              <mesh
                key={i}
                ref={(el) => {
                  if (isLeft) helixLeftRefs.current[i] = el;
                  else helixRightRefs.current[i] = el;
                }}
                geometry={helixSliceGeo}
                material={glassMat}
                position={[0, i * 1.92, 0]}
                rotation={[0, (isLeft ? 1 : -1) * i * 0.075, 0]}
                scale={[1 - i * 0.008, 1, 1 - i * 0.008]}
                castShadow
                receiveShadow
                visible={false}
              />
            ))}
          </group>
        );
      })}

      {/* 3. CANTILEVER SKY-LINK CITADEL (One-Za'abeel-inspired at z = -15) */}
      <group position={[0, 0, -15]} name="cantilever-skylink-citadel">
        <mesh
          ref={linkPierLeftRef}
          position={[-10.4, 0, 0]}
          geometry={pierGeo}
          material={glassMat}
          castShadow
          receiveShadow
          visible={false}
        />
        <mesh
          ref={linkPierRightRef}
          position={[10.4, 0, 0]}
          geometry={pierGeo}
          material={glassMat}
          castShadow
          receiveShadow
          visible={false}
        />

        {/* Colossal 32m cantilevered sky-bridge spanning far overhead (y = 21.5m!) */}
        <group ref={linkBridgeRef} position={[0, 21.5, 0]} visible={false}>
          <mesh castShadow receiveShadow material={titaniumMat}>
            <boxGeometry args={[32, 3.2, 4.2]} />
          </mesh>
          {/* Illuminated continuous sky-gallery window ribbon */}
          <mesh position={[0, 0.1, 2.13]}>
            <boxGeometry args={[31.4, 1.85, 0.08]} />
            <meshStandardMaterial
              color="#d8e4f0"
              emissive="#f5f5f5"
              emissiveIntensity={1.15}
              toneMapped={false}
            />
          </mesh>
          {/* Sleek crimson underside cantilever fascia line */}
          <mesh position={[0, -1.64, 0]}>
            <boxGeometry args={[31.6, 0.16, 1.4]} />
            <meshStandardMaterial
              color="#E32636"
              emissive="#E32636"
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* 4. TOROIDAL AI MUSEUM ARCOLOGY (Museum-of-the-Future-inspired at x=12.4, z=-31) */}
      <group position={[12.4, 0, -31]} name="museum-torus-arcology">
        <mesh
          ref={torusPlinthRef}
          position={[0, 0, 0]}
          material={titaniumMat}
          castShadow
          receiveShadow
          visible={false}
        >
          <cylinderGeometry args={[6.4, 7.6, 3.2, 24]} />
        </mesh>
        <group
          ref={torusBodyRef}
          position={[0, 10.8, 0]}
          rotation={[0.08, -0.58, 0.14]}
          visible={false}
        >
          <mesh material={diagridMat} castShadow receiveShadow>
            <torusGeometry args={[5.8, 2.25, 24, 52]} />
          </mesh>
          {/* Inner glowing crimson-accent perimeter slit */}
          <mesh>
            <torusGeometry args={[3.62, 0.08, 12, 52]} />
            <meshStandardMaterial
              color="#E32636"
              emissive="#E32636"
              emissiveIntensity={1.9}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* 5. AERODYNAMIC SAIL BLADE TOWER (x = -12.6, z = -31) */}
      <group
        ref={sailGroupRef}
        position={[-12.6, 0, -31]}
        rotation={[0, 0.42, 0]}
        visible={false}
        name="aerodynamic-sail-tower"
      >
        <mesh geometry={sailGeo} material={glassMat} castShadow receiveShadow />
        {/* Gleaming vertical spine fin */}
        <mesh position={[0, 15.5, 2.3]} material={titaniumMat}>
          <boxGeometry args={[0.38, 31.5, 0.6]} />
        </mesh>
        {/* Subtle crimson spine light strip */}
        <mesh position={[0, 15.5, 2.62]}>
          <boxGeometry args={[0.1, 29.8, 0.12]} />
          <meshStandardMaterial
            color="#E32636"
            emissive="#E32636"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
