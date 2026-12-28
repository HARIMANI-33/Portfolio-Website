import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Dramatic movie-still lighting matching the reference:
 * Cool misty overhead skylight bathing the atrium apex & brutalist walls,
 * contrasted sharply against the searing vertical crimson-red fissure light.
 */
export function WorldLighting({ fissureLightRef, walkerRimLightRef }) {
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
      <color attach="background" args={['#090a0d']} />
      <fogExp2 attach="fog" args={['#0d1216', 0.028]} />

      {/* Cool overcast skylight ambient contrasted against dark crimson floor bounce */}
      <hemisphereLight args={['#8aa1ac', '#2a0608', 0.62]} />

      {/* Overhead cool skylight pouring straight down on the monolith diamond apex */}
      <spotLight
        position={[0.5, 28, -4.5]}
        angle={0.62}
        penumbra={0.95}
        intensity={460}
        distance={56}
        decay={1.4}
        color="#d4e4ec"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={6}
        shadow-camera-far={44}
        shadow-bias={-0.0005}
      />

      {/* Soft cool fill carving the towering brutalist corner walls */}
      <directionalLight
        position={[8, 18, 12]}
        intensity={0.68}
        color="#9db2bc"
      />

      {/* Primary vertical crimson fissure light illuminating the full monolith left face & wet floor */}
      <pointLight
        ref={fissureLightRef}
        position={[-1.95, 2.8, -8.3]}
        intensity={54}
        distance={22}
        decay={1.6}
        color="#E32636"
      />
      <pointLight
        position={[-1.95, 6.8, -8.5]}
        intensity={40}
        distance={20}
        decay={1.65}
        color="#B5121B"
      />
      <pointLight
        position={[-1.95, 9.8, -8.7]}
        intensity={30}
        distance={18}
        decay={1.7}
        color="#B5121B"
      />

      {/* Subtle crimson edge-light tracking behind the walking man for crisp foreground separation */}
      <pointLight
        ref={walkerRimLightRef}
        position={[-0.9, 1.8, -5.8]}
        intensity={24}
        distance={14}
        decay={1.8}
        color="#E32636"
      />
    </>
  );
}
