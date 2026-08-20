
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";
import { gameState } from "./gameState.js";
import { AudioManager } from "./AudioManager.js";

const LANES = [-2.35, 0, 2.35];

export function createAvatar() {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1a3a52,
    metalness: 0.25,
    roughness: 0.45,
  });
  const accent = new THREE.MeshStandardMaterial({
    color: 0x3ce0d0,
    emissive: 0x145a55,
    metalness: 0.4,
    roughness: 0.3,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xf0c14b,
    emissive: 0x4a3808,
    roughness: 0.35,
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.42), bodyMat);
  torso.position.y = 1.15;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), bodyMat);
  head.position.y = 1.82;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.1), gold);
  visor.position.set(0, 1.86, 0.26);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.38, 0.16), accent);
  pack.position.set(0, 1.2, -0.28);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 20), gold);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.04;

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), bodyMat);
  leftArm.position.set(-0.48, 1.12, 0);
  const rightArm = leftArm.clone();
  rightArm.position.x = 0.48;
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.7, 0.22), accent);
  leftLeg.position.set(-0.2, 0.38, 0);
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.2;

  leftArm.castShadow = rightArm.castShadow = leftLeg.castShadow = rightLeg.castShadow = true;
  head.castShadow = true;

  root.add(torso, head, visor, pack, ring, leftArm, rightArm, leftLeg, rightLeg);
  root.userData.parts = { torso, head, leftArm, rightArm, leftLeg, rightLeg };
  root.userData.baseY = 0;
  return root;
}

export const PlayerController = {
  mesh: null,
  mode: "campus",
  lane: 1,
  targetX: 0,
  vy: 0,
  onGround: true,
  speed: 0,
  keys: Object.create(null),
  joy: { x: 0, y: 0 },
  anim: "idle",
  animT: 0,
  slowTimer: 0,
  blocked: false,
  campusBounds: { x: 16, z: 16 },
  laneHeld: false,

  init(mesh) {
    this.mesh = mesh;
    window.addEventListener("keydown", (e) => {
      this.keys[e.code] = true;
      if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
    });
    window.addEventListener("keyup", (e) => { this.keys[e.code] = false; });
    this.bindJoystick();
  },

  bindJoystick() {
    const base = document.getElementById("joystick");
    const knob = document.getElementById("joy-knob");
    if (!base) return;
    let tracking = false;
    const apply = (clientX, clientY) => {
      const r = base.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      let dx = (clientX - cx) / 48;
      let dy = (clientY - cy) / 48;
      const mag = Math.hypot(dx, dy) || 1;
      if (mag > 1) { dx /= mag; dy /= mag; }
      this.joy.x = dx;
      this.joy.y = -dy;
      knob.style.left = `${35 + dx * 28}px`;
      knob.style.top = `${35 - dy * 28}px`;
    };
    const end = () => {
      tracking = false;
      this.joy.x = 0;
      this.joy.y = 0;
      knob.style.left = "35px";
      knob.style.top = "35px";
    };
    base.addEventListener("pointerdown", (e) => { tracking = true; base.setPointerCapture(e.pointerId); apply(e.clientX, e.clientY); });
    base.addEventListener("pointermove", (e) => { if (tracking) apply(e.clientX, e.clientY); });
    base.addEventListener("pointerup", end);
    base.addEventListener("pointercancel", end);
  },

  resetCampus() {
    this.mode = "campus";
    this.mesh.position.set(0, 0, 8);
    this.mesh.rotation.y = Math.PI;
    this.speed = 0;
    this.vy = 0;
    this.onGround = true;
    this.lane = 1;
    this.laneHeld = false;
    this.anim = "idle";
    this.mesh.position.y = 0;
  },

  resetLevel() {
    this.mode = "runner";
    this.mesh.position.set(0, 0, 0);
    this.mesh.rotation.y = 0;
    this.lane = 1;
    this.targetX = 0;
    this.speed = gameState.settings.autoRun || gameState.settings.demoMode ? 9.2 : 0;
    this.vy = 0;
    this.onGround = true;
    this.slowTimer = 0;
    this.blocked = false;
    this.laneHeld = false;
    this.anim = "idle";
    this.mesh.position.y = 0;
  },

  jump() {
    if (this.blocked) return;
    if (this.onGround) {
      this.vy = 8.2;
      this.onGround = false;
      this.anim = "jump";
      AudioManager.jump();
    }
  },

  changeLane(dir) {
    this.lane = THREE.MathUtils.clamp(this.lane + dir, 0, 2);
    this.targetX = LANES[this.lane];
  },

  update(delta) {
    if (this.blocked) {
      this.animate(delta, this.anim === "success" ? "success" : "idle");
      return;
    }
    const fwd = this.keys.KeyW || this.keys.ArrowUp || this.joy.y > 0.35;
    const back = this.keys.KeyS || this.keys.ArrowDown || this.joy.y < -0.35;
    const left = this.keys.KeyA || this.keys.ArrowLeft || this.joy.x < -0.4;
    const right = this.keys.KeyD || this.keys.ArrowRight || this.joy.x > 0.4;
    if (this.keys.Space) {
      this.keys.Space = false;
      this.jump();
    }

    if (this.mode === "campus") this.updateCampus(delta, fwd, back, left, right);
    else this.updateRunner(delta, fwd, back, left, right);
  },

  updateCampus(delta, fwd, back, left, right) {
    const acc = 28;
    const max = 7.5;
    let dx = 0;
    let dz = 0;
    if (fwd) dz -= 1;
    if (back) dz += 1;
    if (left) dx -= 1;
    if (right) dx += 1;
    if (this.joy.x || this.joy.y) {
      dx += this.joy.x;
      dz -= this.joy.y;
    }
    const len = Math.hypot(dx, dz);
    if (len > 0) {
      dx /= len; dz /= len;
      this.speed = Math.min(max, this.speed + acc * delta);
      this.mesh.position.x += dx * this.speed * delta;
      this.mesh.position.z += dz * this.speed * delta;
      this.mesh.rotation.y = Math.atan2(dx, dz);
      this.anim = this.onGround ? "run" : "jump";
    } else {
      this.speed = Math.max(0, this.speed - 22 * delta);
      this.anim = this.onGround ? "idle" : "jump";
    }
    const b = this.campusBounds;
    this.mesh.position.x = THREE.MathUtils.clamp(this.mesh.position.x, -b.x, b.x);
    this.mesh.position.z = THREE.MathUtils.clamp(this.mesh.position.z, -b.z, b.z);
    this.applyJump(delta);
    this.animate(delta, this.anim);
  },

  updateRunner(delta, fwd, back, left, right) {
    const auto = gameState.settings.autoRun || gameState.settings.demoMode;
    let target = 0;
    if (auto) target = 9.6;
    else if (fwd) target = 10.2;
    else if (back) target = 3.2;
    const mul = this.slowTimer > 0 ? 0.38 : 1;
    this.slowTimer = Math.max(0, this.slowTimer - delta);
    this.speed += (target * mul - this.speed) * Math.min(1, delta * 5);
    if (this.speed < 0.05 && !auto && !fwd) this.speed = 0;
    this.mesh.position.z += this.speed * delta;

    const wantLeft = left;
    const wantRight = right;
    if (!wantLeft && !wantRight) this.laneHeld = false;
    if (!this.laneHeld) {
      if (wantLeft) { this.changeLane(-1); this.laneHeld = true; }
      else if (wantRight) { this.changeLane(1); this.laneHeld = true; }
    }
    this.mesh.position.x += (this.targetX - this.mesh.position.x) * Math.min(1, delta * 12);
    this.applyJump(delta);
    this.anim = !this.onGround ? "jump" : this.speed > 1.2 ? "run" : "idle";
    this.animate(delta, this.anim);
  },

  applyJump(delta) {
    this.vy -= 22 * delta;
    this.mesh.position.y += this.vy * delta;
    if (this.mesh.position.y <= 0) {
      this.mesh.position.y = 0;
      this.vy = 0;
      this.onGround = true;
    }
  },

  celebrate() {
    this.anim = "success";
    this.animT = 0;
  },

  animate(delta, pose) {
    const p = this.mesh.userData.parts;
    this.animT += delta;
    const t = this.animT;
    const reduce = gameState.settings.reducedMotion;
    const swing = reduce ? 0.15 : 0.7;
    if (pose === "idle") {
      p.torso.position.y = 1.15 + Math.sin(t * 2) * (reduce ? 0.01 : 0.03);
      p.leftArm.rotation.x = Math.sin(t) * 0.08;
      p.rightArm.rotation.x = -Math.sin(t) * 0.08;
      p.leftLeg.rotation.x = 0;
      p.rightLeg.rotation.x = 0;
    } else if (pose === "run") {
      p.torso.position.y = 1.15;
      const s = Math.sin(t * 12) * swing;
      p.leftArm.rotation.x = s;
      p.rightArm.rotation.x = -s;
      p.leftLeg.rotation.x = -s;
      p.rightLeg.rotation.x = s;
    } else if (pose === "jump") {
      p.torso.position.y = 1.15;
      p.leftArm.rotation.x = -0.6;
      p.rightArm.rotation.x = -0.6;
      p.leftLeg.rotation.x = 0.35;
      p.rightLeg.rotation.x = -0.2;
    } else if (pose === "success") {
      p.torso.position.y = 1.15;
      p.leftArm.rotation.x = -2.2;
      p.rightArm.rotation.x = -2.2;
    }
  },
};
