import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { WorldLighting } from './WorldLighting.jsx';
import { ChamberEnvironment, MONOLITH_Z } from './ChamberEnvironment.jsx';
import { WetPuddleFloor } from './WetPuddleFloor.jsx';
import { WalkingCharacter } from './WalkingCharacter.jsx';
import { AtmosphereParticles } from './AtmosphereParticles.jsx';

const WALK_START_Z = 4.6;
const STAND_TARGET_Z = -4.2;

function getFinalCameraSpec(aspect) {
  if (aspect >= 1.25) {
    // Wide movie-still framing: FULL 10.4m monolith base → apex + skylight headroom + wet puddles
    return { pos: [0, 1.55, 13.8], lookY: 4.35, fov: 38 };
  }
  if (aspect >= 0.8) {
    // Tablet
    return { pos: [0, 1.65, 15.8], lookY: 4.55, fov: 42 };
  }
  // Mobile portrait
  return { pos: [0, 1.85, 18.8], lookY: 4.85, fov: 48 };
}

/**
 * Orchestrates the exact wide cinematic composition of the reference image:
 *   1. Full colossal monolith visible from floor base to diamond apex
 *   2. Dark-overcoat male figure walks slowly forward toward the crimson seam
 *   3. Smooth low-angle follow camera settles into the exact reference wide shot
 *   4. Welcome headline reveals cleanly without covering the apex or man
 *   5. Clicking ENTER MY WORLD glides forward toward the blazing crimson fissure
 */
function CinematicWorld({
  isEntering,
  reducedMotion,
  isMobile,
  onReady,
  onWelcomeReveal,
  onEnterSequenceComplete,
  onCharacterError,
}) {
  const { camera, size } = useThree();

  const characterRef = useRef(null);
  const fissureLightRef = useRef(null);
  const walkerRimLightRef = useRef(null);
  const fissureMatRef = useRef(null);
  const redHazeMatRef = useRef(null);

  const [isWalking, setIsWalking] = useState(!reducedMotion);
  const [characterLoaded, setCharacterLoaded] = useState(false);

  const firstFrameRef = useRef(false);
  const readySentRef = useRef(false);
  const settledRef = useRef(false);
  const enteringRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const finalCamRef = useRef(getFinalCameraSpec(1.6));
  const lookTargetRef = useRef({ x: 0, y: 4.35, z: MONOLITH_Z });

  // Adapt wide framing cleanly on desktop, tablet, and mobile
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const spec = getFinalCameraSpec(aspect);
    finalCamRef.current = spec;
    camera.fov = spec.fov;
    camera.updateProjectionMatrix();

    if (settledRef.current && !enteringRef.current) {
      camera.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      lookTargetRef.current.y = spec.lookY;
    }
  }, [camera, size.width, size.height]);

  const handleCharacterLoaded = useCallback(() => {
    setCharacterLoaded(true);
  }, []);

  useEffect(() => {
    if (characterLoaded && firstFrameRef.current && !readySentRef.current) {
      readySentRef.current = true;
      if (onReady) onReady();
    }
  }, [characterLoaded, onReady]);

  // Subtle fine-pointer camera drift once settled
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return undefined;

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      pointerRef.current.x = THREE.MathUtils.clamp(
        (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
        -1,
        1
      );
      pointerRef.current.y = THREE.MathUtils.clamp(
        -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1),
        -1,
        1
      );
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [reducedMotion]);

  // Master cinematic walk → stop → settle → reveal timeline
  useEffect(() => {
    if (!characterLoaded || !characterRef.current) return undefined;

    const spec = finalCamRef.current;

    if (reducedMotion) {
      characterRef.current.position.z = STAND_TARGET_Z;
      camera.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      lookTargetRef.current.y = spec.lookY;
      settledRef.current = true;
      setIsWalking(false);
      if (onWelcomeReveal) onWelcomeReveal();
      return undefined;
    }

    // Open already showing the FULL monolith & wide wet puddle floor
    characterRef.current.position.z = WALK_START_Z;
    camera.position.set(0.45, 1.78, spec.pos[2] + 3.2);
    lookTargetRef.current = { x: 0, y: spec.lookY - 0.35, z: MONOLITH_Z };
    setIsWalking(true);

    const tl = gsap.timeline();

    // Man walks slowly straight toward the colossal monolith
    tl.to(
      characterRef.current.position,
      {
        z: STAND_TARGET_Z,
        duration: 4.4,
        ease: 'power1.inOut',
      },
      0
    );

    if (walkerRimLightRef.current) {
      tl.fromTo(
        walkerRimLightRef.current.position,
        { z: WALK_START_Z - 1.6 },
        { z: STAND_TARGET_Z - 1.6, duration: 4.4, ease: 'power1.inOut' },
        0
      );
    }

    // Smooth cinematic push settling into the exact reference wide composition
    tl.to(
      camera.position,
      {
        x: spec.pos[0],
        y: spec.pos[1],
        z: spec.pos[2],
        duration: 4.8,
        ease: 'power2.inOut',
      },
      0.1
    );

    tl.to(
      lookTargetRef.current,
      {
        y: spec.lookY,
        duration: 4.7,
        ease: 'power2.inOut',
      },
      0.15
    );

    tl.call(() => setIsWalking(false), [], 4.1);

    tl.call(
      () => {
        settledRef.current = true;
        if (onWelcomeReveal) onWelcomeReveal();
      },
      [],
      4.9
    );

    return () => {
      tl.kill();
    };
  }, [characterLoaded, reducedMotion, camera, onWelcomeReveal]);

  // Clicking ENTER MY WORLD: smooth forward cinematic push toward the crimson seam
  useEffect(() => {
    if (!isEntering || enteringRef.current) return undefined;
    enteringRef.current = true;

    if (reducedMotion) {
      const timer = window.setTimeout(() => {
        if (onEnterSequenceComplete) onEnterSequenceComplete();
      }, 220);
      return () => window.clearTimeout(timer);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (onEnterSequenceComplete) onEnterSequenceComplete();
      },
    });

    if (fissureLightRef.current) {
      tl.to(fissureLightRef.current, { intensity: 110, duration: 1.4, ease: 'power2.inOut' }, 0);
    }
    if (fissureMatRef.current) {
      tl.to(fissureMatRef.current, { emissiveIntensity: 5.5, duration: 1.2, ease: 'power2.out' }, 0);
    }
    if (redHazeMatRef.current) {
      tl.to(redHazeMatRef.current, { opacity: 0.96, duration: 1.2, ease: 'power2.out' }, 0);
    }

    tl.to(
      camera.position,
      {
        x: -0.4,
        y: 2.1,
        z: -6.4,
        duration: 1.75,
        ease: 'power3.inOut',
      },
      0.08
    );
    tl.to(
      lookTargetRef.current,
      {
        x: -1.0,
        y: 3.2,
        z: -13.0,
        duration: 1.75,
        ease: 'power3.inOut',
      },
      0.08
    );

    return () => {
      tl.kill();
    };
  }, [isEntering, reducedMotion, camera, onEnterSequenceComplete]);

  useFrame((state, delta) => {
    if (!firstFrameRef.current) {
      firstFrameRef.current = true;
      if (characterLoaded && !readySentRef.current) {
        readySentRef.current = true;
        if (onReady) onReady();
      }
    }

    const dt = Math.min(delta, 0.05);

    if (!reducedMotion && !enteringRef.current && fissureLightRef.current) {
      fissureLightRef.current.intensity = 52 + Math.sin(state.clock.elapsedTime * 1.1) * 5;
    }

    if (!reducedMotion && settledRef.current && !enteringRef.current) {
      const spec = finalCamRef.current;
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        spec.pos[0] + pointerRef.current.x * 0.42,
        3.0,
        dt
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        spec.pos[1] + pointerRef.current.y * 0.2,
        3.0,
        dt
      );
    }

    camera.lookAt(
      lookTargetRef.current.x,
      lookTargetRef.current.y,
      lookTargetRef.current.z
    );
  });

  return (
    <>
      <WorldLighting
        fissureLightRef={fissureLightRef}
        walkerRimLightRef={walkerRimLightRef}
      />

      <ChamberEnvironment
        fissureMatRef={fissureMatRef}
        redHazeMatRef={redHazeMatRef}
      />

      <WetPuddleFloor />

      <AtmosphereParticles
        count={isMobile ? 45 : 110}
        reducedMotion={reducedMotion}
      />

      <WalkingCharacter
        ref={characterRef}
        startZ={reducedMotion ? STAND_TARGET_Z : WALK_START_Z}
        isWalking={isWalking}
        reducedMotion={reducedMotion}
        onLoaded={handleCharacterLoaded}
        onError={onCharacterError}
      />
    </>
  );
}

/**
 * Full-screen React Three Fiber Canvas hosting the wide monolith world.
 */
export function WorldScene(props) {
  const cleanupRef = useRef(null);

  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, []);

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: [0.45, 1.78, 17.0], fov: 38, near: 0.1, far: 95 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (event) => {
          event.preventDefault();
          if (props.onContextLost) props.onContextLost();
        };
        canvas.addEventListener('webglcontextlost', handleLost, false);
        cleanupRef.current = () => {
          canvas.removeEventListener('webglcontextlost', handleLost, false);
        };
      }}
      className="h-full w-full"
      style={{ display: 'block' }}
      aria-hidden="true"
    >
      <CinematicWorld {...props} />
    </Canvas>
  );
}

export default WorldScene;
