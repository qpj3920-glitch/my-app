export const noiseChunk = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      value += amplitude * vnoise(p);
      p = rot * p * 2.02;
      amplitude *= 0.5;
    }
    return value;
  }
`;

export const windowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const windowFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uBlend;
  uniform float uWave;
  uniform float uRain;
  ${noiseChunk}

  vec3 cityLayer(vec2 uv, float scale, float seed, float baseY) {
    float id = floor(uv.x * scale);
    float h = 0.22 + 0.42 * hash21(vec2(id, seed));
    float top = baseY + h;
    float inside = step(uv.y, top) * step(baseY - 0.1, uv.y);
    vec3 tone = mix(vec3(0.015, 0.022, 0.045), vec3(0.05, 0.045, 0.1), hash21(vec2(id, seed + 4.0)));
    vec2 cell = vec2(floor(uv.x * scale * 2.2), floor((uv.y - baseY) * 46.0));
    float lit = step(0.86, hash21(cell + seed));
    float flicker = 0.55 + 0.45 * sin(uTime * 2.0 + hash21(cell) * 40.0);
    vec3 warm = mix(vec3(1.0, 0.66, 0.32), vec3(0.35, 0.9, 1.0), step(0.5, hash21(cell + 7.0)));
    vec3 windows = warm * lit * inside * 0.55 * flicker;
    return tone * inside + windows;
  }

  void main() {
    vec2 uv = vUv;

    vec3 dayTop = vec3(0.36, 0.56, 0.68);
    vec3 dayHorizon = vec3(0.98, 0.82, 0.62);
    vec3 day = mix(dayHorizon, dayTop, smoothstep(0.0, 0.9, uv.y));

    float clouds = fbm(uv * vec2(3.4, 5.6) + vec2(uTime * 0.008, 0.0));
    day += smoothstep(0.52, 0.86, clouds) * 0.16;
    float sun = smoothstep(0.46, 0.0, distance(uv, vec2(0.7, 0.7)));
    day += vec3(1.0, 0.78, 0.5) * sun * 0.28;
    day *= 0.92 + 0.08 * smoothstep(0.0, 0.5, uv.y);

    vec3 nightTop = vec3(0.012, 0.025, 0.065);
    vec3 nightHorizon = vec3(0.09, 0.04, 0.14);
    vec3 night = mix(nightHorizon, nightTop, smoothstep(0.0, 0.85, uv.y));

    float stars = step(0.9965, hash21(floor(uv * vec2(220.0, 150.0)))) * smoothstep(0.3, 0.9, uv.y);
    night += vec3(0.75, 0.88, 1.0) * stars * 0.9;

    vec3 farCity = cityLayer(uv, 9.0, 3.0, 0.03);
    vec3 midCity = cityLayer(uv, 14.0, 11.0, 0.0);
    vec3 nearCity = cityLayer(uv, 22.0, 27.0, -0.02);
    night += farCity * 0.55 + midCity * 0.9 + nearCity * 1.15;

    float signMask = step(0.8, hash21(vec2(floor(uv.x * 7.0), 2.0))) * step(0.18, uv.y) * step(uv.y, 0.42);
    float signFlicker = 0.65 + 0.35 * step(0.3, vnoise(vec2(uTime * 3.0, uv.x * 20.0)));
    night += mix(vec3(1.0, 0.15, 0.45), vec3(0.1, 0.95, 1.0), step(0.55, hash21(vec2(floor(uv.x * 7.0), 7.0))))
      * signMask * 0.6 * signFlicker;

    float rain = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 ruv = uv * vec2(60.0 + fi * 26.0, 5.0 + fi * 2.0);
      ruv.y += uTime * (2.2 + fi * 0.7);
      ruv.x += uv.y * 0.35;
      vec2 cell = floor(ruv);
      float drop = step(0.965, hash21(cell + fi * 12.0));
      float streak = smoothstep(0.5, 0.0, abs(fract(ruv.x) - 0.5)) * smoothstep(0.4, 0.0, abs(fract(ruv.y) - 0.5));
      rain += drop * streak;
    }
    night += vec3(0.55, 0.7, 0.9) * rain * 0.16 * uRain;

    vec3 col = mix(day, night, uBlend);
    col = mix(col, col * 0.6 + vec3(0.2, 0.5, 0.62), uWave * 0.35);

    float edge = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x)
      * smoothstep(0.0, 0.1, uv.y) * smoothstep(1.0, 0.9, uv.y);
    col *= 0.88 + 0.12 * edge;

    vec2 refl = uv - vec2(0.5);
    col += vec3(0.55, 0.68, 0.8) * smoothstep(0.7, 0.0, length(refl)) * 0.035 * (1.0 - uBlend);
    col += vec3(1.0, 0.2, 0.4) * smoothstep(0.55, 0.0, length(refl + vec2(0.3, -0.1))) * 0.03 * uBlend;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const hologramVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const hologramFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  uniform float uTime;
  uniform float uActive;
  uniform float uBlend;
  uniform vec3 uColor;
  uniform vec3 uAlt;
  ${noiseChunk}

  void main() {
    float fresnel = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 2.2);
    float scan = 0.55 + 0.45 * sin(vUv.y * 190.0 - uTime * 5.0);
    float drift = 0.8 + 0.2 * sin(vUv.y * 40.0 + uTime * 1.4);
    float flicker = 0.86 + 0.14 * vnoise(vec2(uTime * 9.0, vUv.y * 3.0));
    float bands = smoothstep(0.85, 1.0, fract(vUv.y * 4.0 - uTime * 0.15)) * 0.4;

    vec3 col = mix(uColor, uAlt, uBlend * 0.7);
    col += vec3(0.4, 1.0, 0.95) * scan * 0.18;

    float alpha = (fresnel * 0.9 + bands + 0.06) * flicker * drift;
    alpha *= mix(0.45, 1.25, uActive);
    alpha *= 0.55 + 0.45 * uBlend;
    gl_FragColor = vec4(col * 1.35, alpha);
  }
`;

export const shockwaveVertex = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPos = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const shockwaveFragment = /* glsl */ `
  precision highp float;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vPos;
  uniform float uProgress;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  ${noiseChunk}

  void main() {
    float fresnel = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 2.6);
    float noise = fbm(vPos.xz * 1.6 + vPos.y * 0.9 + uTime * 0.4);
    float bands = smoothstep(0.45, 0.8, noise) * 0.7;
    float fade = smoothstep(0.0, 0.12, uProgress) * (1.0 - smoothstep(0.55, 1.0, uProgress));
    vec3 col = mix(uColorA, uColorB, clamp(uProgress * 1.4, 0.0, 1.0));
    float alpha = (fresnel * 0.85 + bands * 0.35) * fade;
    gl_FragColor = vec4(col * (1.2 + bands), alpha);
  }
`;

export const screenGlowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const screenGlowFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  void main() {
    float d = distance(vUv, vec2(0.5));
    float glow = smoothstep(0.62, 0.0, d);
    float flicker = 0.96 + 0.04 * sin(uTime * 8.0);
    gl_FragColor = vec4(uColor, glow * uIntensity * flicker);
  }
`;
