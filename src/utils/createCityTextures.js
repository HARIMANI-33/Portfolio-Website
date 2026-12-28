import * as THREE from 'three';

function makeRng(seedStart) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Procedural futuristic skyscraper facade textures (albedo + emissive window grid).
 * Crisp off-white architectural windows with rare strategic crimson accent strips.
 */
export function createFacadeTextures() {
  const w = 256;
  const h = 512;
  const rand = makeRng(5193);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const eCtx = emissiveCanvas.getContext('2d');

  cCtx.fillStyle = '#15171c';
  cCtx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // Subtle vertical structural steel mullions
  cCtx.fillStyle = '#1e2128';
  for (let x = 0; x < w; x += 32) {
    cCtx.fillRect(x, 0, 3, h);
  }

  // Floor-by-floor horizontal window strips
  const rows = 40;
  const rowH = h / rows;
  const cols = 16;
  const colW = w / cols;

  for (let r = 1; r < rows - 1; r++) {
    const y = r * rowH;
    // Occasional dark mechanical floor bands
    if (r % 11 === 0) {
      cCtx.fillStyle = '#0d0e11';
      cCtx.fillRect(0, y, w, rowH);
      if (rand() > 0.45) {
        // Rare strategic crimson architectural band
        eCtx.fillStyle = rand() > 0.5 ? '#E32636' : '#B5121B';
        eCtx.fillRect(0, y + rowH * 0.4, w, 2);
      }
      continue;
    }

    const floorLitProb = 0.28 + rand() * 0.36;
    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      cCtx.fillStyle = '#1d2129';
      cCtx.fillRect(x + 2, y + 3, colW - 4, rowH - 6);

      if (rand() < floorLitProb) {
        const isRedAccent = rand() < 0.08;
        if (isRedAccent) {
          eCtx.fillStyle = rand() > 0.5 ? '#E32636' : '#B5121B';
        } else {
          const shade = Math.floor(175 + rand() * 75);
          eCtx.fillStyle = `rgb(${shade},${shade},${Math.min(255, shade + 8)})`;
        }
        eCtx.fillRect(x + 3, y + 4, colW - 6, rowH - 8);
      }
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;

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
 * Procedural dark futuristic ground grid with glowing crimson arterial road lines.
 */
export function createGroundGridTextures() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const eCtx = emissiveCanvas.getContext('2d');

  cCtx.fillStyle = '#090a0d';
  cCtx.fillRect(0, 0, size, size);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // Subtle geometric city block grid
  cCtx.strokeStyle = 'rgba(245, 245, 245, 0.08)';
  cCtx.lineWidth = 1;
  eCtx.strokeStyle = 'rgba(181, 18, 27, 0.36)';
  eCtx.lineWidth = 1.5;

  const step = size / 8;
  for (let i = 0; i <= 8; i++) {
    const p = i * step;
    cCtx.beginPath();
    cCtx.moveTo(p, 0);
    cCtx.lineTo(p, size);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(0, p);
    cCtx.lineTo(size, p);
    cCtx.stroke();

    if (i % 2 === 0) {
      eCtx.beginPath();
      eCtx.moveTo(p, 0);
      eCtx.lineTo(p, size);
      eCtx.stroke();
      eCtx.beginPath();
      eCtx.moveTo(0, p);
      eCtx.lineTo(size, p);
      eCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(14, 16);

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.repeat.set(14, 16);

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
 * Generates translucent holographic vertical data panel texture.
 */
export function createHologramTexture() {
  const w = 128;
  const h = 256;
  const rand = makeRng(8241);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Subtle vertical border lines
  ctx.strokeStyle = 'rgba(227, 38, 54, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Minimal horizontal data bars (abstract AI telemetry motif)
  for (let y = 18; y < h - 18; y += 12) {
    const barW = 24 + rand() * (w - 48);
    const isRed = rand() < 0.35;
    ctx.fillStyle = isRed
      ? `rgba(227, 38, 54, ${0.35 + rand() * 0.45})`
      : `rgba(245, 245, 245, ${0.18 + rand() * 0.38})`;
    ctx.fillRect(14, y, barW, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
