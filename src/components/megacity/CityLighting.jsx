import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Atmospheric lighting rig for the AI Megacity:
 * Deep dark skyline fog, subtle cool moonlight reflections on dark steel towers,
 * and crimson arterial energy glow lifting from the avenue floor.
 */
export function CityLighting({ avenueGlowRef, horizonLightRef }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);

    const prevEnv = scene.environment;
    const prevIntensity = scene.environmentIntensity;

    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.24;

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
      <color attach="background" args={['#09090b']} />
      <fogExp2 attach="fog" args={['#0a0b0f', 0.0155]} />

      {/* Calm cool sky fill contrasted against deep crimson ground bounce */}
      <hemisphereLight args={['#5e6b78', '#2a0608', 0.5]} />

      {/* Cool moonlight key sculpting stepped skyscrapers */}
      <directionalLight
        position={[24, 48, 32]}
        intensity={1.35}
        color="#d8e0eb"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={5}
        shadow-camera-far={120}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={45}
        shadow-camera-bottom={-30}
        shadow-bias={-0.0005}
      />

      {/* Crimson ground-energy light rising along the central avenue */}
      <pointLight
        ref={avenueGlowRef}
        position={[0, 2.2, 6]}
        intensity={0}
        distance={54}
        decay={1.6}
        color="#E32636"
      />

      {/* Deep skyline crimson beacon aura pulling the eye toward the city heart */}
      <pointLight
        ref={horizonLightRef}
        position={[0, 14, -46]}
        intensity={0}
        distance={75}
        decay={1.45}
        color="#B5121B"
      />
    </>
  );
}
