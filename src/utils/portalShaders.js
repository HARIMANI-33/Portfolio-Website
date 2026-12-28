/**
 * Custom GLSL shaders for the circular AI Energy Portal.
 * Lightweight procedural plasma & dimensional vortex shaders using the
 * brand palette: Deep Black (#090909), Crimson Red (#B5121B), Electric Red (#E32636).
 */

export const ENERGY_RING_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    vUv = uv;
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ENERGY_RING_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uReveal;
  varying vec2 vUv;
  varying vec3 vPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float r = length(centered);
    float angle = atan(centered.y, centered.x);

    // Narrow glowing band hugging the inner metallic aperture
    float band = smoothstep(0.56, 0.72, r) * (1.0 - smoothstep(0.75, 0.99, r));
    float sharpArc = exp(-pow((r - 0.735) * 18.0, 2.0));

    // Seamless angular coordinates for continuous flow around the ring
    vec2 flowA = vec2(cos(angle + uTime * 0.55), sin(angle + uTime * 0.55)) * 2.6;
    vec2 flowB = vec2(cos(angle - uTime * 0.85), sin(angle - uTime * 0.85)) * 4.2;

    float n1 = fbm(flowA + vec2(uTime * 0.18, -uTime * 0.12));
    float n2 = fbm(flowB + vec2(-uTime * 0.25, uTime * 0.15));

    // Flowing directional pulses travelling around the circumference
    float stream1 = pow(0.5 + 0.5 * sin(angle * 3.0 - uTime * 1.9 + n1 * 3.2), 2.5);
    float stream2 = pow(0.5 + 0.5 * sin(angle * 5.0 + uTime * 2.6 - n2 * 2.4), 3.0);

    float energy = (band * (0.45 + 0.85 * n1) + sharpArc * (0.75 + stream1 * 0.9 + stream2 * 0.65));

    vec3 crimson = vec3(0.710, 0.071, 0.106);    // #B5121B
    vec3 electric = vec3(0.890, 0.149, 0.212);   // #E32636
    vec3 hotCore = vec3(1.0, 0.86, 0.84);

    vec3 color = mix(crimson, electric, clamp(n1 * 0.8 + stream1 * 0.55, 0.0, 1.0));
    color = mix(color, hotCore, clamp(sharpArc * stream1 * 0.62 * uIntensity, 0.0, 0.85));

    float alpha = clamp(energy * uReveal * (0.55 + 0.35 * uIntensity), 0.0, 1.0);
    gl_FragColor = vec4(color * energy * uIntensity * uReveal, alpha);
  }
`;

export const PORTAL_CORE_VERT = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const PORTAL_CORE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uOpen;
  uniform float uReveal;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float angle = atan(p.y, p.x);

    // Spiralling vortex coordinates pulling inward toward the portal axis
    float swirl = angle + r * 3.8 - uTime * (0.45 + uOpen * 2.2);
    vec2 uvFlow = vec2(cos(swirl), sin(swirl)) * (1.2 + r * 2.0) - vec2(uTime * 0.2);
    float nebula = fbm(uvFlow);

    // Radial dimensional energy streams
    float rays = pow(0.5 + 0.5 * sin(swirl * 6.0 + nebula * 3.0), 3.0);

    // Deep abyss core at idle; luminous gateway blooming outward when opening
    float edgeGlow = smoothstep(0.55, 0.99, r) * (0.65 + nebula * 0.7);
    float innerIris = exp(-pow(r * (2.6 - uOpen * 1.4), 2.0)) * (0.14 + uOpen * 1.45);
    float warpBloom = smoothstep(0.95, 0.0, r) * uOpen * (0.55 + rays * 0.65);

    vec3 deepBlack = vec3(0.035, 0.035, 0.035); // #090909
    vec3 crimson = vec3(0.710, 0.071, 0.106);   // #B5121B
    vec3 electric = vec3(0.890, 0.149, 0.212);  // #E32636
    vec3 incandescent = vec3(1.0, 0.88, 0.88);

    vec3 col = deepBlack;
    col += crimson * (edgeGlow * 0.9 + nebula * smoothstep(0.15, 0.95, r) * 0.42);
    col += electric * (rays * smoothstep(0.25, 0.98, r) * (0.35 + uOpen * 0.85) + innerIris * 0.75);
    col += incandescent * clamp(warpBloom * 0.55 + innerIris * uOpen * 0.6, 0.0, 1.0);

    col *= (0.45 + uIntensity * 0.42) * uReveal;

    // Soft feathered outer edge so aperture blends cleanly inside metallic ring
    float apertureMask = 1.0 - smoothstep(0.93, 1.0, r);
    float alpha = apertureMask * clamp(0.88 + uOpen * 0.12, 0.0, 1.0);

    gl_FragColor = vec4(col, alpha);
  }
`;
