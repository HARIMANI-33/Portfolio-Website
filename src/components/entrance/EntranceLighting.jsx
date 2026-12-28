import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Dark atmospheric lighting rig using a programmatic RoomEnvironment PMREM map
 * plus strategic crimson and electric-red rim/slit illumination.
 */
export function EntranceLighting({ seamLightRef, chamberLightRef }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);

    const prevEnv = scene.environment;
    const prevIntensity = scene.environmentIntensity;

    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.28;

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
      <fog attach="fog" args={['#090909', 8.5, 22]} />

      {/* Restrained base fill keeping shadows rich and deep */}
      <hemisphereLight args={['#2b2b34', '#160708', 0.45]} />

      {/* Off-axis cool neutral key light to carve metallic bevels */}
      <directionalLight
        position={[4.2, 5.8, 6.2]}
        intensity={1.55}
        color="#f0f0f5"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0005}
      />

      {/* Left crimson rim grazing the outer door bevels & pilasters */}
      <spotLight
        position={[-5.4, 2.2, 3.2]}
        angle={0.55}
        penumbra={0.9}
        intensity={38}
        distance={14}
        decay={2}
        color="#B5121B"
      />

      {/* Right electric-red subtle rim counterweight */}
      <spotLight
        position={[5.4, 1.4, 2.6]}
        angle={0.52}
        penumbra={0.92}
        intensity={26}
        distance={13}
        decay={2}
        color="#E32636"
      />

      {/* Top subtle specular crown light */}
      <pointLight
        position={[0, 3.9, 1.9]}
        intensity={7.5}
        distance={9}
        decay={2}
        color="#d9d9e0"
      />

      {/* Central slit crimson light leaking forward along the meeting seam */}
      <pointLight
        ref={seamLightRef}
        position={[0, 0, 0.72]}
        intensity={5.5}
        distance={7.5}
        decay={2}
        color="#E32636"
      />

      {/* Inner portal chamber crimson burst light (intensifies during door open) */}
      <pointLight
        ref={chamberLightRef}
        position={[0, 0.2, -1.85]}
        intensity={14}
        distance={15}
        decay={1.8}
        color="#E32636"
      />
    </>
  );
}
