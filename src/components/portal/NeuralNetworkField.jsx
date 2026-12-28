import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const NODE_COUNT = 54;
const PARTICLE_COUNT = 220;
const CONNECTION_DIST = 2.65;

/**
 * Abstract neural-network constellation & floating digital particles
 * enveloping the outer periphery of the AI Energy Portal.
 */
export function NeuralNetworkField({ revealRef, reducedMotion, warpRef }) {
  const groupRef = useRef(null);
  const particlesRef = useRef(null);
  const nodeMatRef = useRef(null);
  const lineMatRef = useRef(null);
  const particleMatRef = useRef(null);

  const { nodeGeometry, lineGeometry, particleGeometry } = useMemo(() => {
    let seed = 31337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Nodes distributed in an annular shell around the portal so text stays crisp
    const nodePositions = new Float32Array(NODE_COUNT * 3);
    const nodes = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 3.55 + rand() * 3.1;
      const z = -6.5 + rand() * 10.5;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius * 0.78;
      nodes.push(new THREE.Vector3(x, y, z));
      nodePositions[i * 3] = x;
      nodePositions[i * 3 + 1] = y;
      nodePositions[i * 3 + 2] = z;
    }

    const nGeo = new THREE.BufferGeometry();
    nGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));

    // Synaptic line connections between neighboring nodes
    const segments = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < CONNECTION_DIST) {
          segments.push(
            nodes[i].x,
            nodes[i].y,
            nodes[i].z,
            nodes[j].x,
            nodes[j].y,
            nodes[j].z
          );
        }
      }
    }

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.Float32BufferAttribute(segments, 3));

    // Subtle floating digital dust particles
    const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 1.6 + rand() * 6.8;
      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = Math.sin(angle) * radius * 0.85;
      particlePositions[i * 3 + 2] = -9.5 + rand() * 16.0;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    return {
      nodeGeometry: nGeo,
      lineGeometry: lGeo,
      particleGeometry: pGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      nodeGeometry.dispose();
      lineGeometry.dispose();
      particleGeometry.dispose();
    };
  }, [nodeGeometry, lineGeometry, particleGeometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const reveal = revealRef?.current?.value ?? 1;
    const warp = warpRef?.current?.value ?? 0;

    if (nodeMatRef.current) {
      nodeMatRef.current.opacity = reveal * (0.72 + warp * 0.28);
    }
    if (lineMatRef.current) {
      lineMatRef.current.opacity = reveal * (0.24 + warp * 0.36);
    }
    if (particleMatRef.current) {
      particleMatRef.current.opacity = reveal * (0.48 + warp * 0.45);
    }

    if (reducedMotion) return;

    if (groupRef.current) {
      groupRef.current.rotation.z += dt * (0.016 + warp * 0.35);
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.z -= dt * (0.012 + warp * 0.45);
      particlesRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.28) * 0.1;
      particlesRef.current.position.z = warp * 2.4;
    }
  });

  return (
    <group name="neural-network-environment">
      <group ref={groupRef}>
        {/* Synaptic connections */}
        <lineSegments geometry={lineGeometry}>
          <lineBasicMaterial
            ref={lineMatRef}
            color="#B5121B"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>

        {/* Glowing neural nodes */}
        <points geometry={nodeGeometry}>
          <pointsMaterial
            ref={nodeMatRef}
            color="#E32636"
            size={0.095}
            sizeAttenuation
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {/* Ambient floating digital particles */}
      <points ref={particlesRef} geometry={particleGeometry}>
        <pointsMaterial
          ref={particleMatRef}
          color="#f2d6d8"
          size={0.036}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
