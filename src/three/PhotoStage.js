import * as THREE from 'three';
import gsap from 'gsap';
import { photoVertex, photoFragment } from './shaders';

// Renders real photos through WebGL so they can move like 3D:
// noise-wipe transitions, mouse parallax, zoom, RGB split, headlight flares,
// plus a layer of floating particles rendered with a perspective camera for depth.
export class PhotoStage {
  // `container` is a positioned element; the stage creates (and later removes) its own canvas inside it.
  constructor(container, { images, particles = true }) {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    container.appendChild(canvas);
    this.canvas = canvas;
    this.images = images;
    this.textures = [];
    this.index = 0;
    this.flareLevel = 0;
    this.zoom = 1.04;
    this.shift = 0;
    this.mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    this.visible = true;
    this.disposed = false;

    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    } catch (err) {
      canvas.remove();
      throw err;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.autoClear = false;

    // full-screen photo quad
    this.uniforms = {
      uTex0: { value: null },
      uTex1: { value: null },
      uRes: { value: new THREE.Vector2(1, 1) },
      uImg0: { value: new THREE.Vector2(1, 1) },
      uImg1: { value: new THREE.Vector2(1, 1) },
      uFocus0: { value: new THREE.Vector2(0.5, 0.5) },
      uFocus1: { value: new THREE.Vector2(0.5, 0.5) },
      uMouse: { value: new THREE.Vector2() },
      uProgress: { value: 0 },
      uZoom: { value: 1 },
      uTime: { value: 0 },
      uShift: { value: 0 },
      uFlare: { value: 0 },
      uFlareA: { value: new THREE.Vector2() },
      uFlareB: { value: new THREE.Vector2() },
    };
    this.scene = new THREE.Scene();
    this.camera = new THREE.Camera();
    this.quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: photoVertex,
        fragmentShader: photoFragment,
        uniforms: this.uniforms,
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.scene.add(this.quad);

    // floating dust in real 3D space
    this.pScene = new THREE.Scene();
    this.pCam = new THREE.PerspectiveCamera(50, 1, 0.1, 50);
    this.pCam.position.z = 5;
    if (particles) this.addParticles();

    this.onPointer = (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', this.onPointer);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(canvas);
    this.io = new IntersectionObserver(([entry]) => (this.visible = entry.isIntersecting));
    this.io.observe(canvas);
    this.resize();

    this.clock = new THREE.Clock();
    this.tick = this.tick.bind(this);
    this.raf = requestAnimationFrame(this.tick);
  }

  addParticles() {
    const count = window.innerWidth < 768 ? 220 : 500;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    // soft round sprite
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);

    this.dust = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.06,
        map: new THREE.CanvasTexture(c),
        color: 0x8fc0ff,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.pScene.add(this.dust);
  }

  load(onProgress) {
    const loader = new THREE.TextureLoader();
    let done = 0;
    return Promise.all(
      this.images.map(
        (img) =>
          new Promise((resolve) => {
            loader.load(
              img.src,
              (tex) => {
                tex.minFilter = THREE.LinearFilter;
                tex.generateMipmaps = false;
                done += 1;
                onProgress?.(done / this.images.length);
                resolve(tex);
              },
              undefined,
              () => resolve(null),
            );
          }),
      ),
    ).then((textures) => {
      if (this.disposed) return;
      this.textures = textures;
      this.target = 0;
      this.setPair(0, 0);
      this.loaded = true;
    });
  }

  // image coords (0–1 from top-left) → texture uv (0–1 from bottom-left)
  static toUv(v, [x, y]) {
    return v.set(x, 1 - y);
  }

  setPair(i, j) {
    const a = this.textures[i];
    const b = this.textures[j] || a;
    if (!a) return;
    const u = this.uniforms;
    u.uTex0.value = a;
    u.uTex1.value = b;
    u.uImg0.value.set(a.image.width, a.image.height);
    u.uImg1.value.set(b.image.width, b.image.height);
    PhotoStage.toUv(u.uFocus0.value, this.images[i].focus || [0.5, 0.5]);
    PhotoStage.toUv(u.uFocus1.value, this.images[j]?.focus || [0.5, 0.5]);
    const flares = this.images[i].flares;
    this.hasFlares = !!flares;
    if (flares) {
      PhotoStage.toUv(u.uFlareA.value, flares[0]);
      PhotoStage.toUv(u.uFlareB.value, flares[1]);
    }
  }

  // Scroll-scrubbed sequence: 0 = first image, 1 = second, 1.5 = halfway to third…
  setScroll(f) {
    if (!this.loaded) return;
    const max = this.textures.length - 1;
    const v = Math.min(Math.max(f, 0), max);
    const i = Math.min(Math.floor(v), max - 1 < 0 ? 0 : max - 1);
    const p = max === 0 ? 0 : v - i;
    this.setPair(i, Math.min(i + 1, max));
    this.uniforms.uProgress.value = p;
  }

  // Animated jump to an image (used by the colour picker)
  show(j, duration = 1.1) {
    if (!this.loaded || j === this.target) return;
    this.tween?.kill();
    const from = this.target ?? this.index;
    this.target = j;
    this.setPair(from, j);
    this.uniforms.uProgress.value = 0;
    this.tween = gsap.to(this.uniforms.uProgress, {
      value: 1,
      duration,
      ease: 'power2.inOut',
      onComplete: () => {
        this.index = j;
        this.setPair(j, j);
        this.uniforms.uProgress.value = 0;
      },
    });
  }

  // Headlights "turn on" with a flicker
  ignite(delay = 0) {
    gsap
      .timeline({ delay })
      .to(this, { flareLevel: 1, duration: 0.06 })
      .to(this, { flareLevel: 0.15, duration: 0.06 })
      .to(this, { flareLevel: 0.9, duration: 0.05 })
      .to(this, { flareLevel: 0.3, duration: 0.08 })
      .to(this, { flareLevel: 1, duration: 0.25, ease: 'power2.out' });
  }

  setShift(v) {
    this.shift = Math.max(-1, Math.min(1, v));
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.uniforms.uRes.value.set(w, h);
    this.pCam.aspect = w / h;
    this.pCam.updateProjectionMatrix();
  }

  tick() {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.visible || !this.loaded) return;

    const m = this.mouse;
    m.sx += (m.x - m.sx) * 0.05;
    m.sy += (m.y - m.sy) * 0.05;
    const u = this.uniforms;
    u.uMouse.value.set(m.sx, -m.sy);
    u.uTime.value += dt;
    u.uZoom.value += (this.zoom - u.uZoom.value) * 0.08;
    this.shift *= 0.9;
    u.uShift.value += (this.shift - u.uShift.value) * 0.2;
    u.uFlare.value = this.hasFlares ? this.flareLevel : 0;

    if (this.dust) {
      this.dust.rotation.y += dt * 0.02;
      this.dust.position.y = Math.sin(u.uTime.value * 0.3) * 0.15;
      this.pCam.position.x = m.sx * 0.6;
      this.pCam.position.y = -m.sy * 0.4;
      this.pCam.lookAt(0, 0, 0);
    }

    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    if (this.dust) {
      this.renderer.clearDepth();
      this.renderer.render(this.pScene, this.pCam);
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.tween?.kill();
    gsap.killTweensOf(this);
    window.removeEventListener('pointermove', this.onPointer);
    this.resizeObs.disconnect();
    this.io.disconnect();
    this.textures.forEach((t) => t?.dispose());
    this.quad.geometry.dispose();
    this.quad.material.dispose();
    if (this.dust) {
      this.dust.geometry.dispose();
      this.dust.material.map.dispose();
      this.dust.material.dispose();
    }
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }
}
