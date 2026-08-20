
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";
import { gameState } from "./gameState.js";
import { PlayerController } from "./PlayerController.js";

export const SceneManager = {
  renderer: null,
  scene: null,
  camera: null,
  clock: null,
  hemi: null,
  sun: null,
  camOffset: new THREE.Vector3(0, 5.2, -9.5),
  lookLift: new THREE.Vector3(0, 1.4, 4),
  _target: new THREE.Vector3(),
  _look: new THREE.Vector3(),

  init(canvas) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: gameState.settings.graphics !== "low",
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(this.dpr());
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = gameState.settings.graphics !== "low";
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07101c);
    this.scene.fog = new THREE.Fog(0x07101c, 22, 90);

    this.camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 320);
    this.camera.position.set(6, 8.5, 18);

    this.hemi = new THREE.HemisphereLight(0xb8d8ff, 0x0a1828, 0.9);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xe8f4ff, 1.15);
    this.sun.position.set(8, 18, 6);
    this.sun.castShadow = gameState.settings.graphics === "high";
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 60;
    this.sun.shadow.camera.left = -20;
    this.sun.shadow.camera.right = 20;
    this.sun.shadow.camera.top = 20;
    this.sun.shadow.camera.bottom = -20;
    this.scene.add(this.sun);

    const rim = new THREE.DirectionalLight(0x3ce0d0, 0.25);
    rim.position.set(-10, 4, -8);
    this.scene.add(rim);

    this.clock = new THREE.Clock();
    window.addEventListener("resize", () => this.resize());
  },

  setTheme(kind) {
    if (kind === "automata") {
      this.scene.background.set(0x06141c);
      this.scene.fog.color.set(0x06141c);
      this.scene.fog.near = 16;
      this.scene.fog.far = 72;
      this.hemi.color.set(0xa8fff4);
    } else if (kind === "java") {
      this.scene.background.set(0x120c08);
      this.scene.fog.color.set(0x120c08);
      this.scene.fog.near = 16;
      this.scene.fog.far = 72;
      this.hemi.color.set(0xffd4a8);
    } else {
      this.scene.background.set(0x07101c);
      this.scene.fog.color.set(0x07101c);
      this.scene.fog.near = 22;
      this.scene.fog.far = 90;
      this.hemi.color.set(0xb8d8ff);
    }
  },

  dpr() {
    const q = gameState.settings.graphics;
    const cap = q === "high" ? 2 : q === "low" ? 1 : 1.5;
    return Math.min(window.devicePixelRatio || 1, cap);
  },

  applyQuality() {
    this.renderer.setPixelRatio(this.dpr());
    this.renderer.shadowMap.enabled = gameState.settings.graphics !== "low";
    this.sun.castShadow = gameState.settings.graphics === "high";
    this.renderer.antialias = gameState.settings.graphics !== "low";
  },

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  },

  updateCamera(delta) {
    const p = PlayerController.mesh.position;
    const runner = PlayerController.mode === "runner";
    if (gameState.screen === "landing") {
      this._target.set(7.2, 9.2, 16.5);
      this._look.set(-2, 2.2, -4);
    } else if (runner) {
      this.camOffset.set(0, 4.8, -9.4);
      this._target.set(p.x * 0.7, p.y + this.camOffset.y, p.z + this.camOffset.z);
      this._look.set(p.x, p.y + 1.15, p.z + 5.5);
      this.sun.position.set(p.x + 8, 18, p.z + 4);
    } else {
      this.camOffset.set(0, 5.8, 10.5);
      this._target.set(p.x * 0.92, p.y + this.camOffset.y, p.z + this.camOffset.z);
      this._look.set(p.x, p.y + 1.35, p.z - 3);
    }
    const k = gameState.settings.reducedMotion ? 6 : 3.8;
    this.camera.position.lerp(this._target, 1 - Math.exp(-k * delta));
    this.camera.lookAt(this._look);
  },

  render() {
    this.renderer.render(this.scene, this.camera);
  },
};
