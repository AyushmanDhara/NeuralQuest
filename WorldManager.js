
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";
import { gameState } from "./gameState.js";
import { buildTrack, orbs, quizzes, hazards } from "./content.js";

const LANES = [-2.35, 0, 2.35];

export const WorldManager = {
  scene: null,
  worldRoot: null,
  pool: {},
  theme: "campus",
  track: [],
  entities: [],
  decorations: [],
  clouds: [],
  particleSys: null,
  particleVel: null,
  coreMesh: null,
  endZ: 260,
  interactives: [],

  init(scene) {
    this.scene = scene;
    this.worldRoot = new THREE.Group();
    scene.add(this.worldRoot);
    this.buildPool();
  },

  buildPool() {
    const p = this.pool;
    p.box = new THREE.BoxGeometry(1, 1, 1);
    p.sphere = new THREE.SphereGeometry(0.5, 12, 10);
    p.cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
    p.cone = new THREE.ConeGeometry(0.5, 1, 8);
    p.plane = new THREE.PlaneGeometry(1, 1);
    p.torus = new THREE.TorusGeometry(0.7, 0.12, 8, 16);
    p.ring = new THREE.TorusGeometry(1.1, 0.06, 6, 20);

    p.matGround = new THREE.MeshStandardMaterial({ color: 0x0c1c2e, roughness: 0.9, metalness: 0.1 });
    p.matPath = new THREE.MeshStandardMaterial({ color: 0x123046, roughness: 0.55, metalness: 0.25 });
    p.matGlowC = new THREE.MeshStandardMaterial({ color: 0x3ce0d0, emissive: 0x1a8a80, roughness: 0.3 });
    p.matGlowA = new THREE.MeshStandardMaterial({ color: 0xff9a3c, emissive: 0x7a4010, roughness: 0.3 });
    p.matGlowG = new THREE.MeshStandardMaterial({ color: 0xf0c14b, emissive: 0x6a5010, roughness: 0.35 });
    p.matGlowV = new THREE.MeshStandardMaterial({ color: 0x8b7cff, emissive: 0x3a3080, roughness: 0.3 });
    p.matBuild = new THREE.MeshStandardMaterial({ color: 0x1a2e44, roughness: 0.5, metalness: 0.35 });
    p.matGlass = new THREE.MeshStandardMaterial({ color: 0x6ec8ff, transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.6 });
    p.matTree = new THREE.MeshStandardMaterial({ color: 0x1d4a4a, roughness: 0.8 });
    p.matTrunk = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.9 });
    p.matCloud = new THREE.MeshStandardMaterial({ color: 0xc8d8f0, transparent: true, opacity: 0.22, roughness: 1 });
    p.matOrb = new THREE.MeshStandardMaterial({ color: 0xf0c14b, emissive: 0xaa7700, roughness: 0.2 });
    p.matGate = new THREE.MeshStandardMaterial({ color: 0x2a4a6a, emissive: 0x102030, metalness: 0.4, roughness: 0.4 });
    p.matHazard = new THREE.MeshStandardMaterial({ color: 0xff6b6b, emissive: 0x5a1010, roughness: 0.4 });
    p.matWhite = new THREE.MeshStandardMaterial({ color: 0xd8ecff, roughness: 0.4 });
  },

  clearWorld() {
    this.worldRoot.traverse((c) => {
      if (c.userData && c.userData.tex) c.userData.tex.dispose();
      if (c.material && c.userData && c.userData.cloneMat) {
        const mats = Array.isArray(c.material) ? c.material : [c.material];
        mats.forEach((m) => m.dispose());
      }
      if (c.geometry && c.userData && c.userData.tempGeo) {
        c.geometry.dispose();
        if (c.material && !c.userData.cloneMat) {
          const mats = Array.isArray(c.material) ? c.material : [c.material];
          mats.forEach((m) => m.dispose());
        }
      }
    });
    while (this.worldRoot.children.length) {
      this.worldRoot.remove(this.worldRoot.children[0]);
    }
    this.entities = [];
    this.decorations = [];
    this.clouds = [];
    this.interactives = [];
    this.particleSys = null;
    this.coreMesh = null;
    this.track = [];
  },

  add(obj) {
    this.worldRoot.add(obj);
    return obj;
  },

  mesh(geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = gameState.settings.graphics !== "low";
    m.receiveShadow = true;
    this.worldRoot.add(m);
    return m;
  },

  loadCampus() {
    this.clearWorld();
    this.theme = "campus";
    this.mesh(this.pool.box, this.pool.matGround, 0, -0.5, 0, 52, 1, 52);
    this.mesh(this.pool.cyl, this.pool.matPath, 0, 0.02, -2, 22, 0.06, 22);
    this.mesh(this.pool.box, this.pool.matPath, 0, 0.03, 2, 5.4, 0.05, 28);
    this.mesh(this.pool.box, this.pool.matGlowC, 0, 0.06, 2, 0.16, 0.02, 28);
    this.mesh(this.pool.ring, this.pool.matGlowC, 0, 0.08, -4, 6, 6, 6);

    this.makeBuilding(-12, 0, -6, "automata", 0x3ce0d0);
    this.makeBuilding(12, 0, -6, "java", 0xff9a3c);
    this.makeBuilding(0, 0, -14, "archive", 0x8b7cff);
    this.makeBuilding(-6, 0, -10, "tutorial", 0xa855f7);
    this.makeBuilding(6, 0, -10, "coding", 0x10b981);
    this.makePortal(-12, -6, this.pool.matGlowC);
    this.makePortal(12, -6, this.pool.matGlowA);
    this.makePortal(0, -14, this.pool.matGlowV);
    this.makePortal(-6, -10, this.pool.matGlowV);
    this.makePortal(6, -10, this.pool.matGlowC);

    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      this.makeTree(i * 4.5, 11);
      this.makeTree(i * 4.2, -1.5);
      this.makeLamp(i * 3.4, 5.5);
    }
    this.makeHoloBoard(0, 6.5);
    this.makeRobot(-4, 2.2);
    this.makeRobot(5.2, -0.8);
    this.makeClouds();
    this.makeParticles(70, 0x88ddff);
    this.interactives = [
      { id: "automata", pos: new THREE.Vector3(-12, 0, -6), r: 3.6, label: "Press E — Automata Realm (Playable)" },
      { id: "java", pos: new THREE.Vector3(12, 0, -6), r: 3.6, label: "Press E — Java City (Playable)" },
      { id: "archive", pos: new THREE.Vector3(0, 0, -14), r: 3.8, label: "Press E — Knowledge Archive" },
      { id: "tutorial", pos: new THREE.Vector3(-6, 0, -10), r: 3.6, label: "Press E — Tutorial Academy (Watch Lessons)" },
      { id: "coding", pos: new THREE.Vector3(6, 0, -10), r: 3.6, label: "Press E — Coding City (Codeable Java Challenges)" },
    ];
    this.makeSign(-12, 5.15, -3.6, "AUTOMATA", { face: "posZ", width: 3.2 });
    this.makeSign(-12, 4.35, -3.6, "PLAYABLE", { face: "posZ", width: 2.2, color: "#f0c14b", font: "700 40px Outfit, sans-serif" });
    this.makeSign(12, 5.15, -3.6, "JAVA CITY", { face: "posZ", width: 3.2, color: "#ff9a3c" });
    this.makeSign(12, 4.35, -3.6, "PLAYABLE", { face: "posZ", width: 2.2, color: "#f0c14b", font: "700 40px Outfit, sans-serif" });
    this.makeSign(0, 7.0, -11.0, "ARCHIVE", { face: "posZ", width: 3.0, color: "#8b7cff" });
    this.makeSign(0, 6.2, -11.0, "COMING SOON", { face: "posZ", width: 2.6, color: "#c9b8ff", font: "700 36px Outfit, sans-serif" });
    this.makeSign(-6, 5.15, -7.6, "TUTORIALS", { face: "posZ", width: 3.2, color: "#a855f7" });
    this.makeSign(-6, 4.35, -7.6, "ACADEMY", { face: "posZ", width: 2.6, color: "#c084fc", font: "700 36px Outfit, sans-serif" });
    this.makeSign(6, 5.15, -7.6, "CODING CITY", { face: "posZ", width: 3.4, color: "#10b981" });
    this.makeSign(6, 4.35, -7.6, "CODEABLE", { face: "posZ", width: 2.6, color: "#34d399", font: "700 36px Outfit, sans-serif" });
  },

  makeBuilding(x, y, z, kind, color) {
    const g = new THREE.Group();
    g.userData.kind = kind;
    g.position.set(x, 0, z);
    const mat = this.pool.matBuild;
    const h = kind === "archive" ? 5.2 : 4.2;
    const add = (geo, m, lx, ly, lz, sx, sy, sz) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(lx, ly, lz);
      mesh.scale.set(sx, sy, sz);
      mesh.castShadow = gameState.settings.graphics !== "low";
      mesh.receiveShadow = true;
      g.add(mesh);
      return mesh;
    };
    add(this.pool.box, mat, 0, h / 2, 0, 4.2, h, 4.2);
    add(this.pool.box, this.pool.matGlass, 0, h * 0.55, 2.05, 2.6, h * 0.55, 0.08);
    if (kind === "automata") {
      add(this.pool.sphere, this.pool.matGlowC, 0, h + 1.1, 0, 1.4, 1.4, 1.4);
      add(this.pool.torus, this.pool.matGlowC, 0, h + 1.1, 0, 1.4, 1.4, 1.4);
    } else if (kind === "java") {
      add(this.pool.box, this.pool.matGlowA, 0, h + 1.4, 0, 0.5, 2.2, 0.5);
      add(this.pool.box, this.pool.matGlowA, 0.8, h + 0.8, 0, 0.35, 1.4, 0.35);
    } else {
      add(this.pool.cone, this.pool.matGlowV, 0, h + 1.6, 0, 2.4, 2.4, 2.4);
    }
    if (gameState.settings.graphics === "high") {
      const glow = new THREE.PointLight(color, 0.8, 12);
      glow.position.set(0, 2.5, 3);
      g.add(glow);
    }
    this.worldRoot.add(g);
  },

  makeTree(x, z) {
    this.mesh(this.pool.cyl, this.pool.matTrunk, x, 0.5, z, 0.25, 1, 0.25);
    this.mesh(this.pool.sphere, this.pool.matTree, x, 1.5, z, 1.4, 1.4, 1.4);
  },

  makeLamp(x, z) {
    this.mesh(this.pool.cyl, this.pool.matBuild, x, 0.9, z, 0.12, 1.8, 0.12);
    const cap = this.mesh(this.pool.sphere, this.pool.matGlowG, x, 1.85, z, 0.35, 0.35, 0.35);
    this.decorations.push(cap);
  },

  makePortal(x, z, mat) {
    const ring = this.mesh(this.pool.torus, mat, x, 1.6, z + 2.35, 2.4, 2.4, 2.4);
    ring.rotation.x = Math.PI / 2;
    this.decorations.push(ring);
    const inner = this.mesh(this.pool.ring, mat, x, 1.6, z + 2.35, 1.8, 1.8, 1.8);
    inner.rotation.x = Math.PI / 2;
    this.decorations.push(inner);
  },

  makeHoloBoard(x, z) {
    const b = this.mesh(this.pool.box, this.pool.matGlass, x, 2.2, z, 3.2, 1.8, 0.08);
    this.decorations.push(b);
    this.mesh(this.pool.cyl, this.pool.matGlowC, x, 0.9, z, 0.12, 1.8, 0.12);
  },

  makeRobot(x, z) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(this.pool.sphere, this.pool.matWhite);
    body.scale.set(0.7, 0.7, 0.7);
    body.position.y = 0.55;
    const eye = new THREE.Mesh(this.pool.box, this.pool.matGlowC);
    eye.scale.set(0.35, 0.12, 0.12);
    eye.position.set(0, 0.62, 0.32);
    g.add(body, eye);
    g.position.set(x, 0, z);
    g.userData.bob = Math.random() * 6;
    this.worldRoot.add(g);
    this.decorations.push(g);
  },

  makeSign(x, y, z, text, opts = {}) {
    const face = opts.face || "negZ";
    const width = opts.width ?? 2.4;
    const color = opts.color || "#3ce0d0";
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const c = canvas.getContext("2d");
    c.clearRect(0, 0, 512, 128);
    c.font = opts.font || "700 42px Outfit, sans-serif";
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.miterLimit = 2;
    c.strokeStyle = "rgba(5,12,22,0.85)";
    c.lineWidth = 8;
    const label = String(text);
    c.strokeText(label, 256, 64);
    c.fillText(label, 256, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      side: THREE.FrontSide,
      depthWrite: false,
    });
    const m = new THREE.Mesh(this.pool.plane, mat);
    m.userData.cloneMat = true;
    m.position.set(x, y, z);
    m.scale.set(width, width * 0.25, 1);
    if (face === "negZ") m.rotation.y = Math.PI;
    else if (face === "posZ") m.rotation.y = 0;
    else if (face === "posX") m.rotation.y = Math.PI / 2;
    else if (face === "negX") m.rotation.y = -Math.PI / 2;
    m.userData.tex = tex;
    this.worldRoot.add(m);
    return m;
  },

  makeClouds() {
    for (let i = 0; i < 8; i++) {
      const m = this.mesh(
        this.pool.sphere, this.pool.matCloud,
        (i - 4) * 6, 10 + (i % 3), -8 + (i % 4) * 5,
        5 + (i % 3), 1.4, 3
      );
      m.castShadow = false;
      m.userData.drift = 0.15 + i * 0.02;
      this.clouds.push(m);
    }
  },

  makeParticles(n, color) {
    const geo = new THREE.BufferGeometry();
    const arr = new Float32Array(n * 3);
    const vel = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 40;
      arr[i * 3 + 1] = Math.random() * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 50;
      vel[i * 3 + 1] = 0.2 + Math.random() * 0.4;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const mat = new THREE.PointsMaterial({ color, size: 0.12, transparent: true, opacity: 0.7 });
    this.particleSys = new THREE.Points(geo, mat);
    this.particleSys.userData.tempGeo = true;
    this.particleSys.userData.cloneMat = true;
    this.particleVel = vel;
    this.worldRoot.add(this.particleSys);
  },

  loadLevel(subject) {
    this.clearWorld();
    this.theme = subject;
    const demo = gameState.settings.demoMode;
    this.track = buildTrack(subject, demo);
    this.endZ = this.track[this.track.length - 1].z + 18;
    const glow = subject === "automata" ? this.pool.matGlowC : this.pool.matGlowA;

    this.mesh(this.pool.box, this.pool.matGround, 0, -0.55, this.endZ / 2, 24, 1, this.endZ + 50);
    const pathLen = this.endZ + 24;
    this.mesh(this.pool.box, this.pool.matPath, 0, 0.02, pathLen / 2 - 8, 8.4, 0.06, pathLen);
    this.mesh(this.pool.box, glow, -4.15, 0.07, pathLen / 2 - 8, 0.1, 0.04, pathLen);
    this.mesh(this.pool.box, glow, 4.15, 0.07, pathLen / 2 - 8, 0.1, 0.04, pathLen);
    LANES.forEach((x) => this.mesh(this.pool.box, glow, x, 0.055, pathLen / 2 - 8, 0.07, 0.02, pathLen));

    if (subject === "automata") this.decorateAutomata();
    else this.decorateJava();

    this.track.forEach((seg) => this.spawnSegment(subject, seg));
    this.makeClouds();
    this.makeParticles(60, subject === "automata" ? 0x3ce0d0 : 0xff9a3c);
    this.makeRobot(-8.8, 10);
    this.makeRobot(8.8, 16);
  },

  decorateAutomata() {
    const labels = ["q0", "q1", "q2", "q3", "q4"];
    for (let i = 0; i < labels.length; i++) {
      const z = 24 + i * ((this.endZ - 50) / labels.length);
      const node = this.mesh(this.pool.sphere, this.pool.matGlowC, -9.4, 2.0, z, 1.6, 1.6, 1.6);
      this.decorations.push(node);
      this.mesh(this.pool.ring, this.pool.matGlowG, -9.4, 2.0, z, 1.2, 1.2, 1.2);
      this.makeSign(-9.4, 3.35, z, labels[i], { face: "posX", width: 1.5, font: "700 56px Outfit, sans-serif" });
      if (i < labels.length - 1) {
        const nz = 24 + (i + 1) * ((this.endZ - 50) / labels.length);
        this.mesh(this.pool.box, this.pool.matGlowC, -9.4, 2.0, (z + nz) / 2, 0.1, 0.1, Math.abs(nz - z) * 0.85);
      }
    }
    for (let z = 16; z < this.endZ; z += 22) {
      this.mesh(this.pool.box, this.pool.matBuild, 9.2, 1.4, z, 1.0, 2.8, 1.0);
      this.mesh(this.pool.torus, this.pool.matGlowC, 9.2, 3.0, z, 0.85, 0.85, 0.85);
    }
  },

  decorateJava() {
    const glyphs = ["{}", "class", ";", "();", "++"];
    for (let i = 0; i < 10; i++) {
      const z = 16 + i * (this.endZ / 11);
      const side = i % 2 === 0 ? -9.0 : 9.0;
      this.mesh(this.pool.box, this.pool.matBuild, side, 2.2, z, 1.2, 4.2, 1.2);
      this.mesh(this.pool.box, this.pool.matGlass, side + (side < 0 ? 0.7 : -0.7), 2.4, z, 0.08, 2.6, 0.9);
      this.makeSign(side, 5.15, z, glyphs[i % glyphs.length], {
        face: side < 0 ? "posX" : "negX",
        width: 2.0,
        color: "#ff9a3c",
      });
    }
  },

  spawnSegment(subject, seg) {
    if (seg.type === "orb") {
      const list = orbs[subject];
      const data = list[seg.orbIndex % list.length];
      const m = this.mesh(this.pool.sphere, this.pool.matOrb, LANES[seg.lane], 1.15, seg.z, 0.7, 0.7, 0.7);
      const ring = this.mesh(this.pool.torus, this.pool.matGlowG, LANES[seg.lane], 1.15, seg.z, 0.9, 0.9, 0.9);
      ring.rotation.x = Math.PI / 2;
      this.entities.push({ type: "orb", mesh: m, ring, z: seg.z, lane: seg.lane, data, taken: false });
    } else if (seg.type === "quiz") {
      const q = quizzes[subject][seg.quizIndex];
      if (!q || !q.options) return;
      const group = [];
      q.options.forEach((_, i) => {
        const gate = this.makeGate(LANES[i], seg.z + 8, String.fromCharCode(65 + i));
        group.push(gate);
      });
      this.entities.push({ type: "quiz", z: seg.z, data: q, gates: group, resolved: false, armed: false });
    } else if (seg.type === "hazard") {
      const h = hazards[subject][seg.hazardIndex];
      const m = this.mesh(this.pool.box, this.pool.matHazard, LANES[seg.lane], 0.9, seg.z, 1.1, 1.8, 0.7);
      this.entities.push({ type: "hazard", mesh: m, z: seg.z, lane: seg.lane, data: h, hit: false });
    } else if (seg.type === "station") {
      const term = this.mesh(this.pool.box, this.pool.matGlass, 0, 1.8, seg.z, 2.6, 2.0, 0.16);
      this.makeSign(0, 3.2, seg.z - 0.5, "CODE STATION", { face: "negZ", width: 2.8, color: "#ff9a3c" });
      this.entities.push({ type: "station", mesh: term, z: seg.z, resolved: false });
    } else if (seg.type === "core") {
      const core = this.mesh(this.pool.sphere, subject === "automata" ? this.pool.matGlowC : this.pool.matGlowA, 0, 2.6, seg.z + 6, 2.6, 2.6, 2.6);
      const halo = this.mesh(this.pool.ring, this.pool.matGlowG, 0, 2.6, seg.z + 6, 2.4, 2.4, 2.4);
      this.coreMesh = core;
      this.entities.push({ type: "core", mesh: core, halo, z: seg.z, resolved: false });
      this.makeSign(0, 5.2, seg.z + 5.2, subject === "automata" ? "STATE CORE" : "LOGIC CORE", { face: "negZ", width: 3.2, color: "#f0c14b" });
    }
  },

  makeGate(x, z, label) {
    const g = new THREE.Group();
    const l = new THREE.Mesh(this.pool.box, this.pool.matGate);
    l.scale.set(0.18, 2.4, 0.18); l.position.set(-0.78, 1.2, 0);
    const r = l.clone(); r.position.x = 0.78;
    const top = new THREE.Mesh(this.pool.box, this.pool.matGate);
    top.scale.set(1.72, 0.18, 0.18); top.position.set(0, 2.42, 0);
    const glow = new THREE.Mesh(this.pool.box, this.pool.matGlowC.clone());
    glow.scale.set(1.35, 2.05, 0.06); glow.position.set(0, 1.15, 0);
    glow.material.transparent = true;
    glow.material.opacity = 0.35;
    glow.material.side = THREE.DoubleSide;
    glow.userData.cloneMat = true;
    g.add(l, r, top, glow);
    g.position.set(x, 0, z);
    g.userData.glow = glow;
    this.worldRoot.add(g);
    this.makeSign(x, 3.12, z - 0.35, label, { face: "negZ", width: 1.15, font: "700 72px Outfit, sans-serif" });
    return g;
  },

  tintGate(gate, color) {
    const g = gate.userData.glow;
    if (!g) return;
    g.material.color.set(color);
    g.material.emissive = new THREE.Color(color);
    g.material.opacity = 0.7;
  },

  burst(pos, color) {
    if (gameState.settings.reducedMotion) return;
    const geo = new THREE.BufferGeometry();
    const n = 18;
    const arr = new Float32Array(n * 3);
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const mat = new THREE.PointsMaterial({ color, size: 0.16, transparent: true, opacity: 1 });
    const pts = new THREE.Points(geo, mat);
    pts.position.copy(pos);
    pts.userData.life = 0.45;
    pts.userData.vel = Array.from({ length: n }, () => new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 5, (Math.random() - 0.5) * 4));
    this.worldRoot.add(pts);
    this.entities.push({ type: "burst", mesh: pts, temp: true });
  },

  update(delta) {
    const t = performance.now() * 0.001;
    this.clouds.forEach((c) => {
      c.position.x += c.userData.drift * delta;
      if (c.position.x > 28) c.position.x = -28;
    });
    this.decorations.forEach((d) => {
      if (d.userData.bob != null) {
        d.position.y = Math.sin(t * 2 + d.userData.bob) * 0.15;
        d.rotation.y += delta * 0.6;
      } else if (d.isMesh) {
        d.rotation.y += delta * 0.2;
      }
    });
    if (this.coreMesh) {
      this.coreMesh.rotation.y += delta * 0.4;
      this.coreMesh.position.y = 2.6 + Math.sin(t * 1.4) * 0.18;
    }
    if (this.particleSys) {
      const pos = this.particleSys.geometry.attributes.position;
      const arr = pos.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += this.particleVel[i + 1] * delta;
        if (arr[i + 1] > 12) arr[i + 1] = 0;
      }
      pos.needsUpdate = true;
    }
    this.entities.forEach((e) => {
      if (e.type === "orb" && !e.taken) {
        e.mesh.position.y = 1.15 + Math.sin(t * 3 + e.z) * 0.18;
        e.mesh.rotation.y += delta * 2;
        if (e.ring) e.ring.rotation.z += delta;
      }
      if (e.type === "burst" && e.mesh.userData.life != null) {
        e.mesh.userData.life -= delta;
        const pos = e.mesh.geometry.attributes.position;
        e.mesh.userData.vel.forEach((v, i) => {
          pos.array[i * 3] += v.x * delta;
          pos.array[i * 3 + 1] += v.y * delta;
          pos.array[i * 3 + 2] += v.z * delta;
        });
        pos.needsUpdate = true;
        e.mesh.material.opacity = Math.max(0, e.mesh.userData.life / 0.45);
        if (e.mesh.userData.life <= 0) {
          this.worldRoot.remove(e.mesh);
          e.mesh.geometry.dispose();
          e.mesh.material.dispose();
          e.dead = true;
        }
      }
    });
    this.entities = this.entities.filter((e) => !e.dead);
  },

  nearestInteractive(pos) {
    let best = null;
    let bestD = 999;
    this.interactives.forEach((it) => {
      const d = pos.distanceTo(it.pos);
      if (d < it.r && d < bestD) { best = it; bestD = d; }
    });
    return best;
  },
};
