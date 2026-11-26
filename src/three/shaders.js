// GLSL for PhotoStage: full-screen photo with cover-fit, noise transition,
// RGB split on scroll speed, and headlight flares.

export const photoVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const photoFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform vec2 uRes;
  uniform vec2 uImg0;
  uniform vec2 uImg1;
  uniform vec2 uFocus0;
  uniform vec2 uFocus1;
  uniform vec2 uMouse;
  uniform float uProgress;
  uniform float uZoom;
  uniform float uTime;
  uniform float uShift;
  uniform float uFlare;
  uniform vec2 uFlareA;
  uniform vec2 uFlareB;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  // object-fit: cover, centred on a focus point, with zoom
  vec2 cover(vec2 uv, vec2 img, vec2 focus, float zoom) {
    float rs = uRes.x / uRes.y;
    float ri = img.x / img.y;
    vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
    s /= zoom;
    vec2 c = clamp(focus, s * 0.5, 1.0 - s * 0.5);
    return (uv - 0.5) * s + c;
  }

  vec3 sampleRGB(sampler2D t, vec2 uv) {
    vec2 sh = vec2(uShift * 0.012, 0.0);
    return vec3(texture2D(t, uv + sh).r, texture2D(t, uv).g, texture2D(t, uv - sh).b);
  }

  float flare(vec2 uv, vec2 p, float aspect) {
    vec2 d = (uv - p) * vec2(aspect, 1.0);
    float r = length(d);
    float glow = exp(-r * 42.0) * 0.9 + exp(-r * 9.0) * 0.3;
    float streak = exp(-abs(d.y) * 220.0) * exp(-abs(d.x) * 3.5) * 0.5;
    return glow + streak;
  }

  void main() {
    vec2 m = uMouse * 0.012;
    float n = noise(vUv * vec2(4.0, 3.0) + uTime * 0.05);
    float t = smoothstep(n * 0.6, n * 0.6 + 0.4, uProgress);

    vec2 uv0 = cover(vUv + vec2(t * 0.06 * (n - 0.2), 0.0), uImg0, uFocus0 + m, uZoom);
    vec2 uv1 = cover(vUv - vec2((1.0 - t) * 0.06 * (n - 0.2), 0.0), uImg1, uFocus1 + m, uZoom);
    vec3 col = mix(sampleRGB(uTex0, uv0), sampleRGB(uTex1, uv1), t);

    float f = uFlare * (1.0 - t);
    if (f > 0.001) {
      float aspect = uImg0.x / uImg0.y;
      float flicker = 0.92 + 0.08 * sin(uTime * 23.0) * sin(uTime * 7.0);
      float amount = (flare(uv0, uFlareA, aspect) + flare(uv0, uFlareB, aspect)) * f * flicker;
      vec3 light = clamp(vec3(0.35, 0.8, 1.0) * amount, 0.0, 1.0);
      col = 1.0 - (1.0 - clamp(col, 0.0, 1.0)) * (1.0 - light); // screen blend: glows without blowing out
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;
