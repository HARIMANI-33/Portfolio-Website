import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Movie-grade night sky gradient dome, programmatic PMREM reflections for
 * glossy glass curtain walls, directional moonlight shadows, and subtle
 * crimson horizon/avenue atmospheric illumination.
 */
export function CityAtmosphere({ foundationLightRef, horizonGlowRef }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);

    const prevEnv = scene.environment;
    const prevIntensity = scene.environmentIntensity;

    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.42;

    return () => {
      scene.environment = prevEnv;
      scene.environmentIntensity = prevIntensity;
      envTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  // Subtle vertical dark night sky dome (deep black zenith → cool smoky charcoal + faint crimson horizon)
  const skyMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uHorizonGlow: { value: 0.25 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vWorldPos;
        uniform float uHorizonGlow;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          vec3 zenith = vec3(0.032, 0.034, 0.042);
          vec3 mid = vec3(0.058, 0.064, 0.082);
          vec3 horizon = mix(vec3(0.14, 0.05, 0.06), vec3(0.28, 0.06, 0.08), uHorizonGlow);
          vec3 col = mix(horizon, mid, smoothstep(0.0, 0.22, h));
          col = mix(col, zenith, smoothstep(0.18, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => skyMat.dispose();
  }, [skyMat]);

  return (
    <>
      <color attach="background" args={['#09090b']} />
      <fogExp2 attach="fog" args={['#0c0d12', 0.0105]} />

      <mesh scale={[160, 160, 160]} material={skyMat} name="night-sky-dome">
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      {/* Cool silver-blue sky fill contrasted with restrained crimson ground bounce */}
      <hemisphereLight args={['#8aa0b8', '#2c070b', 0.58]} />

      {/* Primary moonlight directional key carving gleaming glass & titanium setbacks */}
      <directionalLight
        position={[38, 66, 42]}
        intensity={1.75}
        color="#dce6f4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={10}
        shadow-camera-far={165}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={60}
        shadow-camera-bottom={-35}
        shadow-bias={-0.0004}
      />

      {/* Secondary cool opposing edge light separating dark skyscrapers from night sky */}
      <directionalLight
        position={[-42, 34, -26]}
        intensity={0.72}
        color="#9db4cc"
      />

      {/* Foundation crimson ground energy awakening in the center */}
      <pointLight
        ref={foundationLightRef}
        position={[0, 3.0, -8]}
        intensity={0}
        distance={68}
        decay={1.55}
        color="#E32636"
      />

      {/* Monumental horizon crimson glow backlighting the Y-Wing Sovereign Spire */}
      <pointLight
        ref={horizonGlowRef}
        position={[0, 22, -62]}
        intensity={0}
        distance={95}
        decay={1.35}
        color="#B5121B"
      />
    </>
  );
}
