/**
 * Deterministic masterplan for the growing AI Megacity.
 * Preserves a wide, unobstructed central sky canyon avenue (|x| >= 4.9m)
 * so the ENTER THE CITY camera flies smoothly between towering skyscrapers
 * without clipping geometry.
 */

function makeRng(seedStart) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function generateCityLayout(isMobile = false) {
  const rand = makeRng(202633);
  const buildings = [];

  // Avenue corridor bounds — zero buildings inside |x| < 4.9
  const AVENUE_HALF_WIDTH = 4.9;
  const maxRows = isMobile ? 10 : 14;
  const zStart = 28;
  const zSpacing = isMobile ? 6.4 : 5.4;

  // Inner corridor towers flanking left & right of the central avenue
  for (let r = 0; r < maxRows; r++) {
    const z = zStart - r * zSpacing;
    const isHeart = r >= Math.floor(maxRows * 0.45);

    [-1, 1].forEach((side) => {
      // Tier 1 / 2 front avenue tower
      const w = 2.6 + rand() * 2.2;
      const d = 2.8 + rand() * 2.6;
      const x = side * (AVENUE_HALF_WIDTH + w / 2 + rand() * 1.4);

      const roll = rand();
      let tier = 'medium';
      let targetHeight = 9 + rand() * 8;
      let startTime = 1.05 + rand() * 1.1;
      let duration = 2.0 + rand() * 0.9;

      if (!isHeart && roll < 0.45) {
        tier = 'small';
        targetHeight = 3.2 + rand() * 4.8;
        startTime = 0.35 + rand() * 0.7;
        duration = 1.5 + rand() * 0.65;
      } else if (isHeart || roll > 0.56) {
        tier = 'large';
        targetHeight = 19 + rand() * 14;
        startTime = 1.7 + rand() * 1.05;
        duration = 2.5 + rand() * 1.0;
      }

      buildings.push({
        x,
        z,
        w,
        d,
        targetHeight,
        tier,
        startTime,
        duration,
        hasCrown: tier !== 'small' && rand() > 0.25,
        hasSpire: tier === 'large' && rand() > 0.35,
        beaconColor: rand() > 0.45 ? 'red' : 'white',
      });

      // Second flanking ring deeper outward for rich urban silhouette depth
      const countOuter = isMobile ? 2 : 3;
      for (let k = 0; k < countOuter; k++) {
        const ow = 2.8 + rand() * 3.4;
        const od = 2.8 + rand() * 3.4;
        const ox = side * (11.5 + k * (5.2 + rand() * 2.2) + rand() * 2.5);
        const oz = z + (rand() - 0.5) * 3.8;

        const oRoll = rand();
        let oTier = 'medium';
        let oH = 8 + rand() * 10;
        let oStart = 1.2 + rand() * 1.2;
        let oDur = 2.0 + rand() * 0.9;

        if (oRoll < 0.32) {
          oTier = 'small';
          oH = 2.8 + rand() * 4.5;
          oStart = 0.45 + rand() * 0.85;
          oDur = 1.5 + rand() * 0.7;
        } else if (oRoll > 0.68) {
          oTier = 'large';
          oH = 18 + rand() * 18;
          oStart = 1.9 + rand() * 1.1;
          oDur = 2.6 + rand() * 1.1;
        }

        buildings.push({
          x: ox,
          z: oz,
          w: ow,
          d: od,
          targetHeight: oH,
          tier: oTier,
          startTime: oStart,
          duration: oDur,
          hasCrown: oTier !== 'small' && rand() > 0.35,
          hasSpire: oTier === 'large' && rand() > 0.4,
          beaconColor: rand() > 0.4 ? 'red' : 'white',
        });
      }
    });
  }

  // Hero monumental twin spires anchoring the deep heart of the city skyline
  const heartZ = zStart - maxRows * zSpacing - 4;
  buildings.push(
    {
      x: -7.2,
      z: heartZ,
      w: 5.2,
      d: 5.2,
      targetHeight: 37,
      tier: 'large',
      startTime: 2.0,
      duration: 3.1,
      hasCrown: true,
      hasSpire: true,
      beaconColor: 'red',
    },
    {
      x: 7.2,
      z: heartZ,
      w: 5.2,
      d: 5.2,
      targetHeight: 35,
      tier: 'large',
      startTime: 2.15,
      duration: 3.0,
      hasCrown: true,
      hasSpire: true,
      beaconColor: 'red',
    },
    {
      x: 0,
      z: heartZ - 9,
      w: 6.4,
      d: 6.4,
      targetHeight: 42,
      tier: 'large',
      startTime: 2.25,
      duration: 3.3,
      hasCrown: true,
      hasSpire: true,
      beaconColor: 'red',
    }
  );

  // Elevated skybridges spanning gracefully high over the central canyon (y >= 13.5!)
  const bridges = [
    { z: 12, y: 14.2, span: 12.6, height: 0.65, redTrim: true },
    { z: -2, y: 17.6, span: 12.4, height: 0.72, redTrim: false },
    { z: -16, y: 15.8, span: 12.8, height: 0.68, redTrim: true },
    { z: -29, y: 20.4, span: 13.0, height: 0.8, redTrim: true },
  ];

  // Subtle holographic floating displays flanking the deep avenue
  const holograms = [
    { pos: [-5.6, 11.2, 4], rotY: 0.45, size: [2.8, 4.6] },
    { pos: [5.6, 13.4, -8], rotY: -0.45, size: [3.2, 5.2] },
    { pos: [-5.8, 15.2, -22], rotY: 0.35, size: [3.4, 5.6] },
    { pos: [5.9, 12.2, -34], rotY: -0.35, size: [3.0, 5.0] },
  ];

  return { buildings, bridges, holograms };
}
