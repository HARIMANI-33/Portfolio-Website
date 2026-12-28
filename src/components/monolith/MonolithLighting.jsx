import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Controlled dark atmospheric lighting rig for the Floating Monolith:
 * Programmatic RoomEnvironment reflections, soft directional shadow key,
 * restrained crimson/electric-red rims, and internal fault-seam illumination.
 */
export function MonolithLighting({ coreLightRef, rimLightRef }) {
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
      <fog attach="fog" args={['#090909', 8.5, 24]} />

      {/* Restrained base fill preserving rich matte-black monolith shadow sides */}
      <hemisphereLight args={['#343440', '#180507', 0.4]} />

      {/* Primary cool-neutral key sculpting beveled obsidian edges */}
      <directionalLight
        position={[4.8, 6.2, 6.5]}
        intensity={1.75}
        color="#f0f0f5"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
      />

      {/* Opposing restrained crimson rim light tracing outer silhouette */}
      <spotLight
        ref={rimLightRef}
        position={[-5.8, 2.4, 3.2]}
        angle={0.52}
        penumbra={0.92}
        intensity={44}
        distance={16}
        decay={2}
        color="#B5121B"
      />

      {/* Rear subtle electric-red backlight separating dark fragments from #090909 */}
      <spotLight
        position={[4.6, -0.8, -4.4]}
        angle={0.62}
        penumbra={0.95}
        intensity={38}
        distance={16}
        decay={2}
        color="#E32636"
      />

      {/* Subtle overhead crown glint */}
      <pointLight
        position={[0.4, 4.6, 1.8]}
        intensity={7.5}
        distance={10}
        decay={2}
        color="#e4e4ec"
      />

      {/* Internal monolith fault-line crimson heart light (GSAP-driven) */}
      <pointLight
        ref={coreLightRef}
        position={[0, 0, 0]}
        intensity={8.5}
        distance={12}
        decay={1.9}
        color="#E32636"
      />
    </>
  );
}
