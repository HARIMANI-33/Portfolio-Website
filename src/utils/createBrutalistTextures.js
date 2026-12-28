import * as THREE from 'three';

function makeRng(seedStart) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Procedural dark architectural concrete wall panel textures (echoing the
 * towering brutalist atrium walls in the reference image).
 */
export function createBrutalistWallTextures() {
  const size = 512;
  const rand = makeRng(1041);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  aCtx.fillStyle = '#1b2126';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle concrete grain & vertical weathering streaks
  for (let i = 0; i < 650; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const w = 1 + Math.floor(rand() * 3);
    const h = 14 + Math.floor(rand() * 72);
    const tone = rand() > 0.5 ? 255 : 0;
    const alpha = 0.015 + rand() * 0.04;
    aCtx.fillStyle = `rgba(${tone},${tone},${tone},${alpha})`;
    aCtx.fillRect(x, y, w, h);
    bCtx.fillStyle = `rgba(${tone},${tone},${tone},${alpha * 1.6})`;
    bCtx.fillRect(x, y, w, h);
  }

  // Crisp architectural panel seam lines
  const grid = 4;
  const step = size / grid;
  aCtx.strokeStyle = 'rgba(5, 6, 8, 0.72)';
  aCtx.lineWidth = 2;
  bCtx.strokeStyle = 'rgba(20, 20, 20, 0.9)';
  bCtx.lineWidth = 3;

  for (let i = 0; i <= grid; i++) {
    const p = i * step;
    aCtx.beginPath();
    aCtx.moveTo(p, 0);
    aCtx.lineTo(p, size);
    aCtx.stroke();
    aCtx.beginPath();
    aCtx.moveTo(0, p);
    aCtx.lineTo(size, p);
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(p, 0);
    bCtx.lineTo(p, size);
    bCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, p);
    bCtx.lineTo(size, p);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return {
    map,
    bumpMap,
    dispose() {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Procedural cracked dark concrete floor with irregular alpha cutouts so the
 * real planar Reflector shows through as dark mirror rainwater puddles.
 */
export function createWetFloorTextures() {
  const size = 512;
  const rand = makeRng(2807);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const alCtx = alphaCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  // Dry damp concrete base
  cCtx.fillStyle = '#15181c';
  cCtx.fillRect(0, 0, size, size);
  alCtx.fillStyle = 'rgb(228,228,228)';
  alCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(155,155,155)';
  rCtx.fillRect(0, 0, size, size);

  // Fine asphalt speckle
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 3.5;
    const bright = rand() > 0.5 ? 255 : 0;
    const a = 0.03 + rand() * 0.08;
    cCtx.fillStyle = `rgba(${bright},${bright},${bright},${a})`;
    cCtx.fillRect(x, y, s, s);
  }

  // Organic irregular puddle pools (darker roughness + lowered alpha so Reflector shines!)
  const puddles = [
    { x: 256, y: 270, rx: 95, ry: 52 },
    { x: 252, y: 185, rx: 72, ry: 34 },
    { x: 145, y: 245, rx: 84, ry: 38 },
    { x: 380, y: 258, rx: 78, ry: 40 },
    { x: 260, y: 348, rx: 118, ry: 44 },
    { x: 96, y: 320, rx: 58, ry: 28 },
    { x: 422, y: 328, rx: 64, ry: 30 },
  ];

  puddles.forEach((p) => {
    const g = alCtx.createRadialGradient(p.x, p.y, p.ry * 0.15, p.x, p.y, p.rx);
    g.addColorStop(0.0, 'rgba(38, 38, 38, 1)');
    g.addColorStop(0.68, 'rgba(65, 65, 65, 1)');
    g.addColorStop(1.0, 'rgba(228, 228, 228, 1)');
    alCtx.save();
    alCtx.translate(p.x, p.y);
    alCtx.scale(1, p.ry / p.rx);
    alCtx.fillStyle = g;
    alCtx.beginPath();
    alCtx.arc(0, 0, p.rx, 0, Math.PI * 2);
    alCtx.fill();
    alCtx.restore();

    const rg = rCtx.createRadialGradient(p.x, p.y, p.ry * 0.15, p.x, p.y, p.rx);
    rg.addColorStop(0.0, 'rgba(20, 20, 20, 1)');
    rg.addColorStop(0.75, 'rgba(42, 42, 42, 1)');
    rg.addColorStop(1.0, 'rgba(155, 155, 155, 1)');
    rCtx.save();
    rCtx.translate(p.x, p.y);
    rCtx.scale(1, p.ry / p.rx);
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(0, 0, p.rx, 0, Math.PI * 2);
    rCtx.fill();
    rCtx.restore();
  });

  // Subtle floor slab hairline cracks
  cCtx.strokeStyle = 'rgba(4,5,7,0.65)';
  cCtx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    cCtx.beginPath();
    let cx = rand() * size;
    let cy = rand() * size;
    cCtx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (rand() - 0.5) * 90;
      cy += (rand() - 0.5) * 65;
      cCtx.lineTo(cx, cy);
    }
    cCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.8, 2.2);

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.wrapS = THREE.RepeatWrapping;
  alphaMap.wrapT = THREE.RepeatWrapping;
  alphaMap.repeat.set(1.8, 2.2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1.8, 2.2);

  return {
    map,
    alphaMap,
    roughnessMap,
    dispose() {
      map.dispose();
      alphaMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates soft volumetric mist/light shaft texture (cool skylight or crimson fissure haze).
 */
export function createMistShaftTexture(innerRgba, midRgba, outerRgba) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const hGrad = ctx.createLinearGradient(0, 0, 256, 0);
  hGrad.addColorStop(0.0, outerRgba);
  hGrad.addColorStop(0.35, midRgba);
  hGrad.addColorStop(0.5, innerRgba);
  hGrad.addColorStop(0.65, midRgba);
  hGrad.addColorStop(1.0, outerRgba);

  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 256, 512);

  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
  vGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
  vGrad.addColorStop(0.2, 'rgba(0,0,0,1)');
  vGrad.addColorStop(0.82, 'rgba(0,0,0,1)');
  vGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates textured dark basalt stone surface for the colossal monolithic statue.
 */
export function createMonolithStoneTextures() {
  const size = 256;
  const rand = makeRng(9941);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = '#0e0f12';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 8;
    const h = 4 + rand() * 34;
    const bright = rand() > 0.5 ? 255 : 0;
    const a = 0.02 + rand() * 0.055;
    cCtx.fillStyle = `rgba(${bright},${bright},${bright},${a})`;
    cCtx.fillRect(x, y, w, h);
    bCtx.fillStyle = `rgba(${bright},${bright},${bright},${a * 2})`;
    bCtx.fillRect(x, y, w, h);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 5);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 5);

  return {
    map,
    bumpMap,
    dispose() {
      map.dispose();
      bumpMap.dispose();
    },
  };
}
