import * as THREE from 'three';

function makeRng(seedStart) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * High-resolution procedural Dubai luxury curtain-wall glass facade textures.
 * Pairs glossy reflective glass bays with satin aluminum mullions, warm/cool
 * white interior office illumination, and sparse crimson architectural stripes.
 */
export function createGlassCurtainTextures() {
  const w = 512;
  const h = 1024;
  const rand = makeRng(9041);

  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = w;
  mapCanvas.height = h;
  const mCtx = mapCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const eCtx = emissiveCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');

  // Deep sapphire-charcoal glass base
  mCtx.fillStyle = '#11161f';
  mCtx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);
  // Glossy glass roughness
  rCtx.fillStyle = '#262626';
  rCtx.fillRect(0, 0, w, h);

  const floors = 56;
  const floorH = h / floors;
  const bays = 20;
  const bayW = w / bays;

  for (let f = 0; f < floors; f++) {
    const y = f * floorH;
    const isMech = f % 14 === 0 && f > 0;

    // Horizontal aluminum spandrel band
    mCtx.fillStyle = isMech ? '#0d0f13' : '#262c36';
    mCtx.fillRect(0, y, w, isMech ? floorH * 0.72 : 4);
    rCtx.fillStyle = '#787878';
    rCtx.fillRect(0, y, w, isMech ? floorH * 0.72 : 4);

    if (isMech) {
      // Sparse architectural accent strip along mechanical floors
      if (f % 28 === 0) {
        eCtx.fillStyle = '#E32636';
        eCtx.fillRect(0, y + floorH * 0.34, w, 2.5);
      } else {
        eCtx.fillStyle = 'rgba(245, 245, 245, 0.75)';
        eCtx.fillRect(0, y + floorH * 0.34, w, 2);
      }
      continue;
    }

    const litChance = 0.22 + rand() * 0.38;
    for (let b = 0; b < bays; b++) {
      const x = b * bayW;
      // Subtle varied dark reflective glass tint per bay
      const glassTone = 14 + Math.floor(rand() * 14);
      mCtx.fillStyle = `rgb(${glassTone},${glassTone + 5},${glassTone + 13})`;
      mCtx.fillRect(x + 2, y + 4, bayW - 3, floorH - 5);

      if (rand() < litChance) {
        const isCrimson = rand() < 0.055;
        const isWarm = rand() < 0.45;
        if (isCrimson) {
          eCtx.fillStyle = rand() > 0.4 ? '#E32636' : '#B5121B';
        } else if (isWarm) {
          const v = Math.floor(195 + rand() * 55);
          eCtx.fillStyle = `rgb(${v},${Math.floor(v * 0.92)},${Math.floor(v * 0.8)})`;
        } else {
          const v = Math.floor(185 + rand() * 65);
          eCtx.fillStyle = `rgb(${Math.floor(v * 0.92)},${Math.floor(v * 0.96)},${v})`;
        }
        eCtx.fillRect(x + 3, y + 5, bayW - 5, floorH - 7);
      }
    }
  }

  // Crisp vertical curtain-wall mullions
  mCtx.fillStyle = '#2d3440';
  rCtx.fillStyle = '#858585';
  for (let b = 0; b <= bays; b++) {
    const x = b * bayW;
    mCtx.fillRect(x, 0, b % 4 === 0 ? 3 : 1.5, h);
    rCtx.fillRect(x, 0, b % 4 === 0 ? 3 : 1.5, h);
  }

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return {
    map,
    emissiveMap,
    roughnessMap,
    dispose() {
      map.dispose();
      emissiveMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Procedural metallic exoskeleton lattice texture for the AI Museum torus & spires.
 */
export function createDiagridTexture() {
  const size = 256;
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = size;
  mapCanvas.height = size;
  const ctx = mapCanvas.getContext('2d');

  ctx.fillStyle = '#181c24';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#6c7482';
  ctx.lineWidth = 4;
  for (let i = -size; i < size * 2; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + size, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  const emCanvas = document.createElement('canvas');
  emCanvas.width = size;
  emCanvas.height = size;
  const eCtx = emCanvas.getContext('2d');
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);
  eCtx.strokeStyle = 'rgba(245, 245, 245, 0.55)';
  eCtx.lineWidth = 1.5;
  for (let i = -size; i < size * 2; i += 64) {
    eCtx.beginPath();
    eCtx.moveTo(i, 0);
    eCtx.lineTo(i + size, size);
    eCtx.stroke();
  }

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 2);

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.repeat.set(6, 2);

  return {
    map,
    emissiveMap,
    dispose() {
      map.dispose();
      emissiveMap.dispose();
    },
  };
}

/**
 * Generates radial foundation pulse + boulevard grid texture.
 */
export function createBoulevardGridTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = 'rgba(10, 11, 14, 0.72)';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(245, 245, 245, 0.08)';
  ctx.lineWidth = 1;
  for (let p = 0; p <= size; p += 32) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Subtle crimson arterial avenue edge
  ctx.strokeStyle = 'rgba(227, 38, 54, 0.35)';
  ctx.lineWidth = 2;
  for (let p = 0; p <= size; p += 128) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 18);
  return tex;
}

/**
 * Soft vertical atmospheric beam texture for skyline light shafts.
 */
export function createSkyBeamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const hGrad = ctx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0.0, 'rgba(227, 38, 54, 0)');
  hGrad.addColorStop(0.42, 'rgba(181, 18, 27, 0.22)');
  hGrad.addColorStop(0.5, 'rgba(245, 224, 224, 0.42)');
  hGrad.addColorStop(0.58, 'rgba(181, 18, 27, 0.22)');
  hGrad.addColorStop(1.0, 'rgba(227, 38, 54, 0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 128, 512);

  ctx.globalCompositeOperation = 'destination-in';
  const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
  vGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
  vGrad.addColorStop(0.15, 'rgba(0,0,0,0.9)');
  vGrad.addColorStop(0.85, 'rgba(0,0,0,0.45)');
  vGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 128, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
