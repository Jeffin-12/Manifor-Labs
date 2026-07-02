export const vertexShader = /* glsl */ `
  uniform float uFocalZ;
  uniform float uBandWidth;
  uniform float uPixelRatio;
  // Instrument power level, 0..1. Driven by InstrumentState: 1 in
  // STANDBY/ACQUIRING/TRACKING, ramping down through TRANSITION_OUT,
  // resting at a "sparse structural" floor in DORMANT, ramping back up
  // through TRANSITION_IN. This is the shutdown/boot mechanism the state
  // machine drives — not a CSS filter layered on top of it.
  uniform float uPower;
  // Hard gate: the focal scanner itself, on (1) or off (0). Separate from
  // uPower because "disable focal plane" is meant to read as an instant
  // register flip, not something that fades.
  uniform float uFocalEnabled;

  varying float vFocal;
  varying float vDepth;
  varying float vVisible;

  // Cheap GLSL hash, used to derive a per-point "unmeasured" jitter and,
  // reusing the same function, each point's position in the reconstruction
  // order (see uPower below) — no extra attributes needed for either.
  float hash(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    float distToFocal = abs(position.z - uFocalZ);
    float focal = uFocalEnabled * (1.0 - smoothstep(0.0, uBandWidth, distToFocal));
    vFocal = focal;

    // Sparse structural reconstruction: each point has a fixed, arbitrary
    // "reveal rank" from its own hash. At low uPower only the
    // lowest-ranked (structural) points are visible; raising uPower
    // reconstructs the volume toward full density. The same deterministic
    // set of points every time -- never a different random subset -- so it
    // reads as structure resolving, not noise flickering.
    float revealRank = hash(position * 2.3 + 91.7);
    float visible = 1.0 - smoothstep(uPower - 0.05, uPower + 0.05, revealRank);
    vVisible = visible;

    // Sharpening: far from the focal plane, points sit slightly off their
    // precise measured coordinate (soft/unresolved). As the scan plane
    // reaches them they snap into their true position.
    vec3 seed = position * 4.1;
    vec3 jitter = vec3(hash(seed), hash(seed + 7.3), hash(seed + 13.7)) - 0.5;
    vec3 softened = position + jitter * 0.22 * (1.0 - focal);

    // Parting: the volume yields radially outward right at the scan plane,
    // like pressure from an instrument passing through, then relaxes.
    float radiusLen = length(position.xy);
    vec2 radialDir = radiusLen > 0.0001 ? position.xy / radiusLen : vec2(0.0);
    float part = focal * 0.3;
    vec3 deformed = softened + vec3(radialDir * part, 0.0);

    vec4 mvPosition = modelViewMatrix * vec4(deformed, 1.0);
    float dist = max(0.001, -mvPosition.z);
    vDepth = dist;

    float size = mix(2.0, 4.2, focal);
    gl_PointSize = min(size * (260.0 / dist) * uPixelRatio * visible, 6.5);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const fragmentShader = /* glsl */ `
  precision highp float;
  varying float vFocal;
  varying float vDepth;
  varying float vVisible;
  uniform vec3 uColorBase;
  uniform vec3 uColorAccent;
  uniform float uFar;

  void main() {
    if (vVisible < 0.02) discard;

    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;

    float edge = 1.0 - smoothstep(0.32, 0.5, d);

    float baseAlpha = 0.34;
    float alpha = mix(baseAlpha, 1.0, smoothstep(0.1, 0.9, vFocal)) * edge * vVisible;

    vec3 color = mix(uColorBase, uColorAccent, smoothstep(0.15, 0.85, vFocal));
    float fog = clamp(1.0 - vDepth / uFar, 0.1, 1.0);

    gl_FragColor = vec4(color * fog, alpha * fog);
  }
`;
