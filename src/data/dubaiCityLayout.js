/**
 * Deterministic masterplan for the Dubai × Futuristic AI Megacity.
 * Guarantees a completely clear central grand mirror boulevard (|x| >= 6.4m)
 * flanked by sculpted hero landmarks, mid-rise luxury districts, and a vast
 * horizon skyline extending to z = -112.
 */

function makeRng(seedStart) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function generateDubaiCityLayout(isMobile = false) {
  const rand = makeRng(202699);
  const podiums = [];
  const chamferTowers = [];
  const cylinderTowers = [];
  const horizonTowers = [];

  // 1. Foreground & Midground Luxury Podiums / Low-rise terrace bases
  const rows = isMobile ? 10 : 14;
  for (let r = 0; r < rows; r++) {
    const z = 24 - r * (isMobile ? 7.6 : 6.4);
    [-1, 1].forEach((side) => {
      // Skip exact footprints of hero landmarks along avenue
      const isHeroZone = Math.abs(z - 4) < 5.5 || Math.abs(z + 14) < 5.5 || Math.abs(z + 32) < 5;
      if (!isHeroZone) {
        podiums.push({
          x: side * (8.6 + rand() * 1.4),
          z,
          w: 4.2 + rand() * 2.2,
          d: 4.0 + rand() * 2.0,
          targetHeight: 2.6 + rand() * 4.4,
          startTime: 0.9 + rand() * 0.9,
          duration: 1.5 + rand() * 0.7,
        });
      }

      // Mid-rise chamfered glass skyscrapers
      const midCount = isMobile ? 2 : 3;
      for (let k = 0; k < midCount; k++) {
        const x = side * (13.8 + k * 7.8 + (rand() - 0.5) * 3.0);
        const mz = z + (rand() - 0.5) * 4.4;
        const h = 11 + rand() * 21;
        const isCyl = rand() < 0.36;

        const entry = {
          x,
          z: mz,
          w: 3.4 + rand() * 2.6,
          d: 3.4 + rand() * 2.6,
          targetHeight: h,
          startTime: 1.85 + rand() * 1.85,
          duration: 2.2 + rand() * 1.4,
          rotY: Math.floor(rand() * 4) * (Math.PI / 4),
          hasRedCap: rand() < 0.34,
        };

        if (isCyl) {
          cylinderTowers.push(entry);
        } else {
          chamferTowers.push(entry);
        }
      }
    });
  }

  // 2. Vast Background Horizon Skyline Silhouettes extending to z = -112
  const horizonCount = isMobile ? 42 : 76;
  for (let i = 0; i < horizonCount; i++) {
    const x = (rand() - 0.5) * 145;
    const z = -66 - rand() * 46;
    if (Math.abs(x) < 9.5 && z > -78) continue;
    horizonTowers.push({
      x,
      z,
      w: 3.8 + rand() * 6.5,
      d: 3.8 + rand() * 6.5,
      targetHeight: 16 + rand() * 34,
      startTime: 2.6 + rand() * 1.9,
      duration: 2.5 + rand() * 1.3,
    });
  }

  return { podiums, chamferTowers, cylinderTowers, horizonTowers };
}
