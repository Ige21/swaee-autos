import * as THREE from 'three';

// Dotted 3D globe with shipping routes flowing into Lagos. Drag to spin.
const R = 1.6;
const HOME = [6.52, 3.38]; // Lagos
const ORIGINS = [
  [40.71, -74.0], // New York
  [29.76, -95.37], // Houston
  [43.65, -79.38], // Toronto
  [25.2, 55.27], // Dubai
  [53.55, 9.99], // Hamburg
  [51.5, -0.12], // London
];

function latLon(lat, lon, r = R) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const th = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

export class Globe {
  // `container` gets its own canvas, removed again on dispose()
  constructor(container) {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y';
    container.appendChild(canvas);
    this.canvas = canvas;
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (err) {
      canvas.remove();
      throw err;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    this.camera.position.set(0, 0, 6.2);
    this.globe = new THREE.Group();
    this.scene.add(this.globe);
    this.travellers = [];

    this.build();

    this.globe.rotation.set(0.25, -1.75, 0); // Africa facing camera
    this.drag = false;
    this.px = 0;
    this.vel = 0.0025;
    this.onDown = (e) => {
      this.drag = true;
      this.px = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    this.onMove = (e) => {
      if (!this.drag) return;
      const dx = e.clientX - this.px;
      this.vel = dx * 0.0004;
      this.globe.rotation.y += dx * 0.006;
      this.px = e.clientX;
    };
    this.onUp = () => (this.drag = false);
    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointermove', this.onMove);
    canvas.addEventListener('pointerup', this.onUp);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(canvas);
    this.visible = false;
    this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting));
    this.io.observe(canvas);
    this.resize();

    this.clock = new THREE.Clock();
    this.time = 0;
    this.tick = this.tick.bind(this);
    this.raf = requestAnimationFrame(this.tick);
  }

  build() {
    const N = 2600;
    const pts = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = i * 2.399963;
      pts.set([Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R], i * 3);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    this.globe.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x4d8dff, size: 0.032, transparent: true, opacity: 0.9 })));
    this.globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 48), new THREE.MeshBasicMaterial({ color: 0x05060a })));
    this.scene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.12, 48, 48),
        new THREE.MeshBasicMaterial({ color: 0x1e6bff, transparent: true, opacity: 0.08, side: THREE.BackSide }),
      ),
    );

    const home = latLon(...HOME);
    this.homeDot = this.dot(home, 0x3de0ff, 0.045);
    ORIGINS.forEach(([la, lo], i) => {
      const a = latLon(la, lo);
      this.dot(a, 0xffffff, 0.025);
      const mid = a.clone().add(home).multiplyScalar(0.5);
      mid.normalize().multiplyScalar(R + a.distanceTo(home) * 0.45);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, home);
      this.globe.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 64, 0.006, 6),
          new THREE.MeshBasicMaterial({ color: 0x1e6bff, transparent: true, opacity: 0.7 }),
        ),
      );
      this.travellers.push({ mesh: this.dot(a, 0x3de0ff, 0.03), curve, off: i / ORIGINS.length });
    });
  }

  dot(v, color, size) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 16), new THREE.MeshBasicMaterial({ color }));
    m.position.copy(v);
    this.globe.add(m);
    return m;
  }

  resize() {
    const w = this.canvas.clientWidth;
    if (!w) return;
    this.renderer.setSize(w, w, false);
  }

  tick() {
    this.raf = requestAnimationFrame(this.tick);
    const dt = this.clock.getDelta();
    if (!this.visible) return;
    this.time += dt;
    if (!this.drag) {
      this.globe.rotation.y += this.vel;
      this.vel += (0.0025 - this.vel) * 0.02;
    }
    this.travellers.forEach((o) => o.mesh.position.copy(o.curve.getPoint((this.time * 0.25 + o.off) % 1)));
    this.homeDot.scale.setScalar(1 + Math.sin(this.time * 4) * 0.35);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('pointerdown', this.onDown);
    this.canvas.removeEventListener('pointermove', this.onMove);
    this.canvas.removeEventListener('pointerup', this.onUp);
    this.resizeObs.disconnect();
    this.io.disconnect();
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }
}
