import * as THREE from "three";

export const DEW_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Gentle organic surface tension breathe on dew droplets
    pos += normal * (sin(uTime * 1.4 + position.y * 8.0) * 0.004);
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const DEW_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uHighlightColor;
  uniform float uOpacity;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.4);
    float spec = pow(max(dot(reflect(-normalize(vec3(0.4, 0.8, 0.6)), normal), viewDir), 0.0), 28.0);
    float caustic = 0.5 + 0.5 * sin(vUv.x * 12.0 + uTime * 0.6) * cos(vUv.y * 12.0 - uTime * 0.4);
    vec3 color = mix(uBaseColor, uHighlightColor, clamp(fresnel * 0.85 + caustic * 0.12, 0.0, 1.0));
    color += vec3(1.0, 0.99, 0.95) * spec * 0.85;
    float alpha = clamp(uOpacity * (0.35 + fresnel * 0.65 + spec * 0.35), 0.0, 0.96);
    gl_FragColor = vec4(color, alpha);
  }
`;

export const FIBRE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  uniform float uCurl;
  uniform float uTime;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec3 pos = position;
    float wave = sin(pos.x * 2.4 + uTime * 0.5) * 0.045 * (1.0 - uCurl);
    // Gentle paper curvature across width as sheet transitions from globe/to bottle
    float bend = sin(uv.x * 3.14159265) * 0.28 * uCurl;
    pos.z += wave + bend;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const FIBRE_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  uniform float uOpacity;
  uniform float uTime;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // Directional plant cellulose & kraft fibres
    float coarse = noise(vUv * vec2(14.0, 46.0));
    float strandA = noise(vUv * vec2(65.0, 9.0) + vec2(0.0, coarse * 0.6));
    float strandB = noise(vUv * vec2(12.0, 90.0) - vec2(coarse * 0.5, 0.0));
    float fleck = step(0.86, hash21(floor(vUv * 180.0)));

    vec3 kraftBase = vec3(0.80, 0.70, 0.54);
    vec3 warmCream = vec3(0.94, 0.89, 0.79);
    vec3 fibreDark = vec3(0.42, 0.33, 0.22);
    vec3 leafHint = vec3(0.24, 0.44, 0.28);

    vec3 col = mix(kraftBase, warmCream, coarse * 0.55 + strandA * 0.25);
    col = mix(col, fibreDark, smoothstep(0.58, 0.9, strandB) * 0.36);
    col = mix(col, leafHint, fleck * 0.22);

    // Subtle morning daylight rim
    float light = 0.78 + 0.22 * max(dot(normalize(vNormal), normalize(vec3(0.35, 0.7, 0.6))), 0.0);
    col *= light;

    // Subtle crease lines for origami fold anticipation
    float creaseV = smoothstep(0.015, 0.0, abs(fract(vUv.x * 4.0) - 0.5));
    col = mix(col, fibreDark, creaseV * 0.14);

    gl_FragColor = vec4(col, uOpacity);
  }
`;

export const FOLD_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  uniform float uFoldProgress;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Cylindrical origami wrap from flat sheet (0) to vessel silhouette (1)
    float angle = (uv.x - 0.5) * 6.2831853 * uFoldProgress;
    float radius = mix(1.6, 0.42, uFoldProgress);
    vec3 folded;
    folded.x = mix(pos.x, sin(angle) * radius, uFoldProgress);
    folded.z = mix(pos.z, cos(angle) * radius - radius * (1.0 - uFoldProgress), uFoldProgress);
    // Taper top shoulder cleanly into bottle neck
    float neckTaper = smoothstep(0.68, 0.98, uv.y) * uFoldProgress;
    folded.x *= (1.0 - neckTaper * 0.62);
    folded.z *= (1.0 - neckTaper * 0.62);
    folded.y = pos.y * mix(0.85, 1.15, uFoldProgress);

    vec3 n = normalize(mix(normal, vec3(sin(angle), 0.15 * neckTaper, cos(angle)), uFoldProgress));
    vNormal = normalize(normalMatrix * n);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(folded, 1.0);
  }
`;

export const FOLD_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  uniform float uPrintProgress;
  uniform float uOpacity;

  void main() {
    vec3 kraft = vec3(0.80, 0.71, 0.57);
    vec3 warliBlack = vec3(0.06, 0.065, 0.055);
    vec3 ivory = vec3(0.98, 0.95, 0.88);

    // Printed black finish sweeps upward cleanly as sheet folds
    float printMask = smoothstep(vUv.y - 0.12, vUv.y + 0.08, uPrintProgress * 1.18);
    vec3 base = mix(kraft, warliBlack, printMask);

    // Stylized Warli tree trunk + diamond foliage rings revealed with printMask
    float cx = abs(vUv.x - 0.5);
    float trunk = smoothstep(0.018, 0.005, cx) * step(0.16, vUv.y) * step(vUv.y, 0.65);
    float branch1 = smoothstep(0.012, 0.003, abs((vUv.y - 0.36) - cx * 1.1)) * step(cx, 0.2);
    float branch2 = smoothstep(0.012, 0.003, abs((vUv.y - 0.49) - cx * 1.1)) * step(cx, 0.15);
    float border = (step(0.09, vUv.y) * step(vUv.y, 0.13) + step(0.70, vUv.y) * step(vUv.y, 0.73))
      * step(0.5, fract(vUv.x * 24.0));
    float motif = clamp(trunk + branch1 + branch2 + border * 0.75, 0.0, 1.0) * printMask;

    vec3 col = mix(base, ivory, motif * 0.96);
    float diffuse = 0.76 + 0.24 * max(dot(normalize(vNormal), normalize(vec3(0.4, 0.7, 0.6))), 0.0);
    gl_FragColor = vec4(col * diffuse, uOpacity);
  }
`;

export const DISSOLVE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  uniform float uDissolve;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec3 pos = position;
    // Soft downward drift toward soil as material dissolves
    pos.y -= uDissolve * 0.42 * (0.5 + 0.5 * sin(position.x * 6.0));
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const DISSOLVE_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  uniform float uDissolve;
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform vec3 uEdgeColor;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    float n = noise3(vWorldPos * 3.8 + vec3(0.0, vUv.y * 2.0, 0.0));
    float threshold = uDissolve * 1.15;
    if (n < threshold) discard;

    float edge = 1.0 - smoothstep(threshold, threshold + 0.11, n);
    float light = 0.65 + 0.35 * max(dot(normalize(vNormal), normalize(vec3(0.3, 0.8, 0.5))), 0.0);
    vec3 col = mix(uColor * light, uEdgeColor, edge * 0.85);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createDewMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: DEW_VERTEX_SHADER,
    fragmentShader: DEW_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#d9ecd8") },
      uHighlightColor: { value: new THREE.Color("#ffffff") },
      uOpacity: { value: 0.92 },
    },
    transparent: true,
    depthWrite: false,
  });
}

export function createFibreMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: FIBRE_VERTEX_SHADER,
    fragmentShader: FIBRE_FRAGMENT_SHADER,
    uniforms: {
      uCurl: { value: 0 },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
    },
    transparent: true,
    side: THREE.DoubleSide,
  });
}

export function createFoldMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: FOLD_VERTEX_SHADER,
    fragmentShader: FOLD_FRAGMENT_SHADER,
    uniforms: {
      uFoldProgress: { value: 0 },
      uPrintProgress: { value: 0 },
      uOpacity: { value: 1 },
    },
    transparent: true,
    side: THREE.DoubleSide,
  });
}

export function createDissolveMaterial(baseHex = "#2d6a4f", edgeHex = "#c5a55a") {
  return new THREE.ShaderMaterial({
    vertexShader: DISSOLVE_VERTEX_SHADER,
    fragmentShader: DISSOLVE_FRAGMENT_SHADER,
    uniforms: {
      uDissolve: { value: 0 },
      uOpacity: { value: 1 },
      uColor: { value: new THREE.Color(baseHex) },
      uEdgeColor: { value: new THREE.Color(edgeHex) },
    },
    transparent: true,
    side: THREE.DoubleSide,
  });
}
