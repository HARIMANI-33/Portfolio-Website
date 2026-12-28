import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Dark atmospheric lighting rig using a programmatic RoomEnvironment PMREM map
 * plus sculptural crimson/electric-red rim and core illumination.
 */
export function PortalLighting({ coreLightRef, spillLightRef }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);

    const prevEnv = scene.environment;
    const prevIntensity = scene.environmentIntensity;

    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.34;

    return () => {
      scene.environment = prevEnv;
      scene.environmentIntensity = prevIntensity;
      envTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      <color attach="background" args={['#090909']} />
      <fog attach="fog" args={['#090909', 9.5, 28]} />

      {/* Restrained base fill preserving rich obsidian shadow contrast */}
      <hemisphereLight args={['#32323d', '#1d0507', 0.42]} />

      {/* Off-axis cool neutral key light carving machined ring bevels */}
      <directionalLight
        position={[5.5, 6.4, 7.2]}
        intensity={1.7}
        color="#f2f2f7"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />

      {/* Left crimson rim sculpting outer metallic armor blocks */}
      <spotLight
        position={[-6.8, 2.8, 3.6]}
        angle={0.58}
        penumbra={0.92}
        intensity={52}
        distance={18}
        decay={2}
        color="#B5121B"
      />

      {/* Right electric-red opposing rim light */}
      <spotLight
        position={[6.8, -1.6, 4.2]}
        angle={0.56}
        penumbra={0.92}
        intensity={44}
        distance={18}
        decay={2}
        color="#E32636"
      />

      {/* Crown cool specular highlight catching upper stator ring */}
      <pointLight
        position={[0, 4.8, 2.4]}
        intensity={9}
        distance={12}
        decay={2}
        color="#e4e4ec"
      />

      {/* Portal core energy illumination spilling forward (GSAP-driven) */}
      <pointLight
        ref={coreLightRef}
        position={[0, 0, 0.3]}
        intensity={10}
        distance={16}
        decay={1.85}
        color="#E32636"
      />

      {/* Rear depth chamber light for tunnel silhouettes (GSAP-driven) */}
      <pointLight
        ref={spillLightRef}
        position={[0, 0, -4.4]}
        intensity={18}
        distance={20}
        decay={1.7}
        color="#B5121B"
      />
    </>
  );
}
