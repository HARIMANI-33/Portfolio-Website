import * as THREE from 'three';

/**
 * Generates lightweight procedural brushed-metal bump & roughness CanvasTextures
 * for dark architectural titanium doors. Zero external network assets needed.
 */
export function createBrushedMetalTextures() {
  const size = 256;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  // Neutral base
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#707070';
  rCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random helper so visuals are consistent across loads
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Vertical micro-brushed striations
  for (let i = 0; i < 420; i++) {
    const x = Math.floor(rand() * size);
    const width = 1 + (rand() > 0.8 ? 1 : 0);
    const alpha = 0.04 + rand() * 0.1;
    const tone = rand() > 0.5 ? 255 : 0;

    bCtx.fillStyle = `rgba(${tone},${tone},${tone},${alpha})`;
    bCtx.fillRect(x, 0, width, size);

    const roughVal = Math.floor(75 + rand() * 95);
    rCtx.fillStyle = `rgba(${roughVal},${roughVal},${roughVal},${alpha * 1.4})`;
    rCtx.fillRect(x, 0, width, size);
  }

  // Subtle horizontal machining sheen bands
  for (let j = 0; j < 28; j++) {
    const y = Math.floor(rand() * size);
    const h = 1 + Math.floor(rand() * 3);
    rCtx.fillStyle = `rgba(180,180,180,${0.02 + rand() * 0.035})`;
    rCtx.fillRect(0, y, size, h);
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 4);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 4);

  return {
    bumpMap,
    roughnessMap,
    dispose() {
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates a soft radial crimson portal core glow texture for the inner chamber.
 */
export function createPortalGlowTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090909';
  ctx.fillRect(0, 0, size, size);

  const gradient = ctx.createRadialGradient(
    size * 0.5,
    size * 0.52,
    size * 0.02,
    size * 0.5,
    size * 0.52,
    size * 0.54
  );
  gradient.addColorStop(0.0, 'rgba(255, 224, 224, 0.96)');
  gradient.addColorStop(0.14, 'rgba(227, 38, 54, 0.92)');
  gradient.addColorStop(0.38, 'rgba(181, 18, 27, 0.62)');
  gradient.addColorStop(0.7, 'rgba(92, 8, 14, 0.22)');
  gradient.addColorStop(1.0, 'rgba(9, 9, 9, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a subtle radial floor glow texture that spills forward from the seam.
 */
export function createSlitFloorGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  const gradient = ctx.createRadialGradient(
    size * 0.5,
    size * 0.15,
    size * 0.01,
    size * 0.5,
    size * 0.25,
    size * 0.55
  );
  gradient.addColorStop(0.0, 'rgba(227, 38, 54, 0.72)');
  gradient.addColorStop(0.32, 'rgba(181, 18, 27, 0.34)');
  gradient.addColorStop(0.72, 'rgba(181, 18, 27, 0.07)');
  gradient.addColorStop(1.0, 'rgba(9, 9, 9, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
