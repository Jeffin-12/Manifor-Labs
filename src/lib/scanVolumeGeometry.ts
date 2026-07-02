// A uniform cube lattice reads as a procedural exercise, not measured data.
// This instead builds an elongated, asymmetric capsule volume out of radial
// "slices" (like a tomographic reconstruction) with per-slice concentric
// rings, then carves density clusters out of it with low-frequency 3D noise
// — so it holds together as a coherent scanned object while still varying
// like real tissue/fluid density rather than a lattice or scattered noise.

function hash3(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function fade(t: number) {
  return t * t * (3 - 2 * t);
}

// Cheap trilinear value-noise. Runs once at build time (not per-frame), so
// clarity wins over raw speed here.
function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const u = fade(xf);
  const v = fade(yf);
  const w = fade(zf);

  const c000 = hash3(xi, yi, zi);
  const c100 = hash3(xi + 1, yi, zi);
  const c010 = hash3(xi, yi + 1, zi);
  const c110 = hash3(xi + 1, yi + 1, zi);
  const c001 = hash3(xi, yi, zi + 1);
  const c101 = hash3(xi + 1, yi, zi + 1);
  const c011 = hash3(xi, yi + 1, zi + 1);
  const c111 = hash3(xi + 1, yi + 1, zi + 1);

  const x00 = lerp(c000, c100, u);
  const x10 = lerp(c010, c110, u);
  const x01 = lerp(c001, c101, u);
  const x11 = lerp(c011, c111, u);
  const y0 = lerp(x00, x10, v);
  const y1 = lerp(x01, x11, v);
  return lerp(y0, y1, w);
}

export interface ScanVolumeData {
  positions: Float32Array;
  count: number;
  halfLength: number;
  maxRadius: number;
}

export function buildScanVolume(): ScanVolumeData {
  const points: number[] = [];

  const halfLength = 9.5;
  const maxRadius = 3.1;
  const slices = 210;
  const maxRingsPerSlice = 13;

  for (let s = 0; s < slices; s++) {
    const t = (s / (slices - 1)) * 2 - 1; // -1..1 along the scan axis

    const z = t * halfLength;

    // Asymmetric taper: not a clean ellipsoid — one end blunter than the
    // other, with a slight waist, so the silhouette reads as a specific
    // measured object rather than a generic procedural primitive.
    const taper = Math.pow(Math.max(0, 1 - t * t), 0.5 + 0.15 * Math.sin(t * 1.7));
    const waist = 1 - 0.16 * Math.exp(-Math.pow((t - 0.15) * 3.2, 2));
    const radiusHere = maxRadius * taper * waist;
    if (radiusHere < 0.04) continue;

    const rings = Math.max(2, Math.round(maxRingsPerSlice * taper));

    for (let ring = 1; ring <= rings; ring++) {
      const ringRadius = (ring / rings) * radiusHere;
      const circumference = 2 * Math.PI * ringRadius;
      const pointsOnRing = Math.max(6, Math.round(circumference * 3.6));
      const angleOffset = hash3(s, ring, 0.5) * Math.PI * 2;

      for (let p = 0; p < pointsOnRing; p++) {
        const angle = (p / pointsOnRing) * Math.PI * 2 + angleOffset;
        const x = Math.cos(angle) * ringRadius;
        const y = Math.sin(angle) * ringRadius;

        // Density clustering: carve the ring lattice with low-frequency
        // noise so some bands are dense, some sparse — measured variance,
        // not a uniform mesh.
        const density = noise3(x * 0.4 + 30, y * 0.4 + 30, z * 0.22 + 5);
        if (density < 0.15) continue;

        // Fine structural jitter, small enough to keep the rings legible.
        const jx = x + (hash3(x, y, z) - 0.5) * 0.05;
        const jy = y + (hash3(y, z, x) - 0.5) * 0.05;
        const jz = z + (hash3(z, x, y) - 0.5) * 0.09;

        points.push(jx, jy, jz);
      }
    }
  }

  return {
    positions: new Float32Array(points),
    count: points.length / 3,
    halfLength,
    maxRadius,
  };
}
