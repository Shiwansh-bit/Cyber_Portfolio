import * as THREE from "three";

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const mobileQuery = window.matchMedia("(max-width: 768px)");
const smallQuery = window.matchMedia("(max-width: 480px)");

export function initHeroScene(canvas) {
  if (!canvas) return null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobileQuery.matches ? 1 : 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new SceneBundle();
  scene.mount(renderer, canvas);

  let rafId = 0;
  let running = true;

  const animate = () => {
    if (!running) return;
    rafId = requestAnimationFrame(animate);
    scene.update();
    scene.render(renderer);
  };

  if (!prefersReducedMotion) {
    animate();
  } else {
    scene.update(0);
    scene.render(renderer);
  }

  const onResize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobileQuery.matches ? 1 : 1.5));
    scene.resize(renderer, canvas);
  };

  window.addEventListener("resize", onResize, { passive: true });
  mobileQuery.addEventListener("change", onResize);

  const onVisibility = () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(rafId);
    } else if (!prefersReducedMotion) {
      running = true;
      animate();
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    destroy() {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      mobileQuery.removeEventListener("change", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.dispose();
      renderer.dispose();
    },
  };
}

class SceneBundle {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    this.camera.position.set(0, 0, 12);

    this.clock = new THREE.Clock();
    this.#buildWireframe();
  }

  mount(renderer, canvas) {
    this.resize(renderer, canvas);
  }

  resize(renderer, canvas) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.#applyLayout(w);
  }

  #applyLayout(width) {
    if (smallQuery.matches) {
      this.mesh.scale.setScalar(0.55);
      this.mesh.position.set(0, 1.2, 0);
      this.camera.position.set(0, 0, 16);
      return;
    }

    if (mobileQuery.matches) {
      this.mesh.scale.setScalar(0.7);
      this.mesh.position.set(0, 0.8, 0);
      this.camera.position.set(0, 0, 14);
      return;
    }

    this.mesh.scale.setScalar(1);
    this.mesh.position.set(2.5, -0.5, 0);
    this.camera.position.set(0, 0, 12);
  }

  update(timeOverride) {
    const elapsed = timeOverride ?? this.clock.getElapsedTime();
    this.mesh.rotation.y = elapsed * 0.015;
    this.mesh.rotation.x = 0.28;
  }

  render(renderer) {
    renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  #buildWireframe() {
    const geo = new THREE.IcosahedronGeometry(4.2, 1);
    const wire = new THREE.WireframeGeometry(geo);
    const mat = new THREE.LineBasicMaterial({
      color: 0x4a6670,
      transparent: true,
      opacity: 0.14,
    });
    const shell = new THREE.LineSegments(wire, mat);

    const ringGeo = new THREE.TorusGeometry(5.6, 0.008, 6, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x5a7a84,
      transparent: true,
      opacity: 0.08,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.2;

    this.mesh = new THREE.Group();
    this.mesh.add(shell, ring);
    this.mesh.position.x = 2.5;
    this.mesh.position.y = -0.5;
    this.scene.add(this.mesh);
  }
}
