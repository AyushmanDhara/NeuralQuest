import { gameState, addXp, recalcMastery } from "./gameState.js";
import { SUBJECTS } from "./content.js";
import { SaveManager } from "./SaveManager.js";
import { AudioManager } from "./AudioManager.js";
import { UIManager } from "./UIManager.js";
import { PlayerController } from "./PlayerController.js";
import { WorldManager } from "./WorldManager.js";
import { CollisionManager } from "./CollisionManager.js";
import { QuestManager } from "./QuestManager.js";
import { QuizManager } from "./QuizManager.js";
import { SceneManager } from "./SceneManager.js";


import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";

const minimap = document.getElementById("minimap-canvas");
const mm = minimap.getContext("2d");

export const GameManager = {
  running: false,
  session: null,
  nearby: null,
  interactLock: false,

  boot() {
    SaveManager.loadGame();
    UIManager.init({
      enterCampus: () => this.enterCampus(),
      enableDemo: () => this.enableDemo(),
      returnCampus: () => this.returnCampus(),
      closePopup: () => this.closePopup(),
      resume: () => this.resume(),
      togglePause: () => this.togglePause(),
      resetDemo: () => this.resetDemo(),
      playAgain: () => this.playAgain(),
      playOther: () => this.playOther(),
      startSubject: (s) => this.startLevel(s),
      jump: () => PlayerController.jump(),
      refreshProgress: () => this.refreshProgress(),
      refreshQuests: () => this.refreshQuests(),
      setSetting: (k, v) => this.setSetting(k, v),
      setGraphics: (q) => this.setGraphics(q),
      resumeAudio: () => AudioManager.resume(),
      cancelBuildingInteract: () => {
        PlayerController.blocked = false;
      },
      interact: () => {
        if (this.nearby && gameState.screen === "campus" && !UIManager.blocking && !UIManager.paused) {
          this.useInteractive(this.nearby.id);
        }
      },
    });
    UIManager.syncSettings();
    UIManager.startSplash();
    this.bindGlobalKeys();
    this.setupPointer();
    UIManager.setMobile(window.matchMedia("(max-width: 900px)").matches);
    window.addEventListener("resize", () => {
      UIManager.setMobile(window.matchMedia("(max-width: 900px)").matches);
    });
    if (gameState.settings.demoMode) {
      this.seedDemo();
    }
    PlayerController.blocked = true;
    this.bindClicks();
  },

  bindClicks() {
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const canvas = document.getElementById("game-canvas");
    canvas.addEventListener("pointerdown", (ev) => {
      if (gameState.screen !== "campus" || UIManager.blocking || UIManager.paused) return;
      if (ev.target !== canvas) return;
      const r = canvas.getBoundingClientRect();
      ndc.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ndc, SceneManager.camera);
      const hits = ray.intersectObjects(WorldManager.worldRoot.children, true);
      for (const h of hits) {
        let o = h.object;
        while (o && !o.userData.kind) o = o.parent;
        if (o && o.userData.kind) {
          this.useInteractive(o.userData.kind);
          break;
        }
      }
    });
  },

  bindGlobalKeys() {
    window.addEventListener("keydown", (e) => {
      if (e.code === "Enter" || e.code === "NumpadEnter") {
        if (!document.getElementById("boot-splash").classList.contains("hidden")) {
          const start = document.getElementById("btn-start");
          if (start && !start.classList.contains("hidden")) UIManager.finishSplash();
          return;
        }
        if (!document.getElementById("popup").classList.contains("hidden")) {
          e.preventDefault();
          this.closePopup();
          return;
        }
      }
      if (e.code === "Escape") {
        if (!document.getElementById("boot-splash").classList.contains("hidden")) return;
        if (!document.getElementById("video-player").classList.contains("hidden")) {
          UIManager.closeVideo();
          return;
        }
        if (!document.getElementById("menu-coding").classList.contains("hidden")) {
          UIManager.hideCoding();
          return;
        }
        if (!document.getElementById("menu-tutorial").classList.contains("hidden")) {
          UIManager.hide("menu-tutorial");
          if (gameState.screen !== "landing") UIManager.showPause();
          return;
        }
        if (gameState.screen === "landing") return;
        if (!document.getElementById("popup").classList.contains("hidden")) {
          this.closePopup();
          return;
        }
        this.togglePause();
      }
      if (e.code === "KeyE" && this.nearby && gameState.screen === "campus" && !UIManager.blocking && !UIManager.paused) {
        this.useInteractive(this.nearby.id);
      }
    });
  },

  setupPointer() {
    const joy = document.getElementById("joystick");
    let ox = 0; let oy = 0; let active = false;
    const apply = (x, y) => {
      const dx = (x - ox) / 40;
      const dy = (y - oy) / 40;
      const m = Math.hypot(dx, dy) || 1;
      PlayerController.joy.x = Math.max(-1, Math.min(1, dx / (m > 1 ? m : 1)));
      PlayerController.joy.y = Math.max(-1, Math.min(1, -dy / (m > 1 ? m : 1)));
    };
    window.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".overlay") || e.target.closest("button") || e.target.closest(".joystick")) return;
    });
  },

  enableDemo() {
    gameState.settings.demoMode = true;
    gameState.settings.autoRun = true;
    this.seedDemo();
    SaveManager.saveGame();
    UIManager.toast("Demo Mode — short levels, auto-run on");
    this.enterCampus();
  },

  seedDemo() {
    if (gameState.xp < 50) {
      gameState.xp = 120;
      gameState.playerLevel = 2;
    }
  },

  enterCampus() {
    AudioManager.resume();
    UIManager.resetFlow();
    UIManager.hideLanding();
    PlayerController.blocked = false;
    gameState.screen = "campus";
    gameState.subject = null;
    WorldManager.loadCampus();
    PlayerController.resetCampus();
    SceneManager.setTheme("campus");
    UIManager.showPlayHud();
    QuestManager.render();
    UIManager.updateHud();
    AudioManager.startMusic();
    SaveManager.saveGame();
  },

  startLevel(subject) {
    if (!SUBJECTS[subject]?.playable) {
      UIManager.showComingSoon();
      return;
    }
    UIManager.resetFlow();
    UIManager.hideLanding();
    gameState.screen = "level";
    gameState.subject = subject;
    this.session = {
      subject,
      xpStart: gameState.xp,
      recallOk: 0,
      recallTries: 0,
      knowledgeMax: 5,
    };
    WorldManager.loadLevel(subject);
    PlayerController.resetLevel();
    SceneManager.setTheme(subject);
    QuestManager.start(subject);
    UIManager.showPlayHud();
    UIManager.updateHud();
    UIManager.prompt("", false);
    AudioManager.startMusic();
  },

  returnCampus() {
    UIManager.hide("error-screen");
    UIManager.hidePause();
    this.enterCampus();
  },

  togglePause() {
    if (gameState.screen === "landing") return;
    if (UIManager.blocking) return;
    if (UIManager.paused) this.resume();
    else {
      UIManager.showPause();
    }
  },

  resume() {
    UIManager.hidePause();
    UIManager.hide("menu-settings");
  },

  resetDemo() {
    SaveManager.resetGame();
    gameState.settings.demoMode = true;
    gameState.settings.autoRun = true;
    this.seedDemo();
    UIManager.syncSettings();
    this.enterCampus();
    UIManager.toast("Demo reset");
  },

  setSetting(k, v) {
    gameState.settings[k] = v;
    if (k === "music") {
      if (v) AudioManager.startMusic(); else AudioManager.stopMusic();
    }
    SaveManager.saveGame();
  },

  setGraphics(q) {
    gameState.settings.graphics = q;
    UIManager.syncSettings();
    SceneManager.applyQuality();
    SaveManager.saveGame();
  },

  award(n, label) {
    addXp(n);
    UIManager.xpPop(n);
    if (label) UIManager.toast(label);
    UIManager.updateHud();
    SaveManager.saveGame();
  },

  closePopup() {
    UIManager.hidePopup();
    PlayerController.blocked = false;
  },

  useInteractive(id) {
    if (id === "archive") {
      UIManager.show("menu-archive");
      return;
    }
    if (id === "tutorial") {
      PlayerController.blocked = true;
      UIManager.showTutorials();
      return;
    }
    if (id === "coding") {
      PlayerController.blocked = true;
      UIManager.showCoding();
      return;
    }
    if (id === "automata" || id === "java") {
      PlayerController.blocked = true;
      UIManager.showBuildingInteract(id);
      return;
    }
    this.startLevel(id);
  },

  update(delta) {
    if (gameState.screen === "landing") {
      PlayerController.animate(delta, "idle");
      WorldManager.update(delta);
      return;
    }
    const tutOpen = !document.getElementById("menu-tutorial").classList.contains("hidden")
      || !document.getElementById("video-player").classList.contains("hidden")
      || !document.getElementById("menu-archive").classList.contains("hidden")
      || !document.getElementById("coming-soon").classList.contains("hidden");
    if (tutOpen) {
      PlayerController.animate(delta, "idle");
      WorldManager.update(delta * 0.35);
      return;
    }
    if (UIManager.paused || UIManager.blocking) {
      PlayerController.animate(delta, PlayerController.anim === "success" ? "success" : "idle");
      WorldManager.update(delta * 0.35);
      return;
    }
    PlayerController.update(delta);
    WorldManager.update(delta);

    if (gameState.screen === "campus") {
      this.nearby = WorldManager.nearestInteractive(PlayerController.mesh.position);
      UIManager.prompt(this.nearby ? this.nearby.label : "", !!this.nearby);
    } else {
      UIManager.prompt("", false);
      this.processLevel();
    }
    this.drawMinimap();
  },

  processLevel() {
    const hits = CollisionManager.check(WorldManager.entities, PlayerController.mesh);
    for (const e of hits) {
      if (e.type === "orb") this.pickupOrb(e);
      else if (e.type === "hazard") this.hitHazard(e);
      else if (e.type === "quiz") {
        if (e._laneHit != null && !e.resolved) this.resolveQuiz(e);
        else if (!e.armed) this.armQuiz(e);
      }
      else if (e.type === "station") this.openStation(e);
      else if (e.type === "core") this.openCore(e);
    }
  },

  pickupOrb(e) {
    e.taken = true;
    e.mesh.visible = false;
    if (e.ring) e.ring.visible = false;
    AudioManager.collect();
    WorldManager.burst(e.mesh.position, 0xf0c14b);
    QuestManager.collectOrb();
    this.award(40, "KNOWLEDGE FOUND");
    PlayerController.blocked = true;
    UIManager.showPopup("Knowledge Orb", e.data.title, e.data.body, e.data.idea);
  },

  hitHazard(e) {
    e.hit = true;
    PlayerController.slowTimer = 1.1;
    AudioManager.fail();
    UIManager.toast(`${e.data.title} — ${e.data.body}`);
    PlayerController.mesh.position.z = Math.max(0, e.z - 4);
  },

  armQuiz(e) {
    e.armed = true;
    PlayerController.slowTimer = 2.4;
    UIManager.showQuiz(e.data.kicker, e.data.question, e.data.options);
  },

  resolveQuiz(e) {
    const lane = e._laneHit;
    e._laneHit = null;
    if (lane == null || !e.gates) return;
    e.armed = true;
    if (lane === e.data.correct) {
      e.resolved = true;
      UIManager.hideQuiz();
      AudioManager.success();
      this.award(100, "CONCEPT MASTERED");
      QuestManager.passGate();
      e.gates.forEach((g, i) => WorldManager.tintGate(g, i === lane ? 0x3ce0d0 : 0x224455));
      WorldManager.burst(PlayerController.mesh.position, 0x3ce0d0);
      this.session.recallOk += 1;
      if (this.session) this.session.recallTries += 1;
    } else {
      AudioManager.fail();
      WorldManager.tintGate(e.gates[lane], 0xff9a3c);
      UIManager.toast(e.data.explain);
      PlayerController.slowTimer = 1.15;
      PlayerController.mesh.position.z = e.z + 1.4;
      if (this.session) this.session.recallTries += 1;
    }
  },

  openStation(e) {
    e.resolved = true;
    PlayerController.blocked = true;
    if (gameState.subject === "java") {
      UIManager.showCoding(() => {
        QuestManager.passStation();
        UIManager.hideCoding();
      });
    } else {
      QuizManager.startStation(
        (n) => this.award(n, "COMPILE SUCCESS"),
        () => {
          QuestManager.passStation();
          PlayerController.blocked = false;
        }
      );
    }
  },

  openCore(e) {
    e.resolved = true;
    PlayerController.blocked = true;
    PlayerController.celebrate();
    QuizManager.startCore(
      gameState.subject,
      (n) => this.award(n),
      (mastery, correct) => {
        QuestManager.passCore();
        const sub = gameState.subject;
        gameState[sub].completed = true;
        gameState[sub].mastery = Math.max(gameState[sub].mastery, mastery);
        gameState[sub].progress = 100;
        if (!gameState.completedQuests.includes(sub)) gameState.completedQuests.push(sub);
        const badge = sub === "automata" ? "AUTOMATA MASTERED" : "JAVA MASTERED";
        if (!gameState.badges.includes(badge)) gameState.badges.push(badge);
        this.award(500, badge);
        recalcMastery();
        SaveManager.saveGame();
        AudioManager.win();
        this.showResults(mastery, correct);
      }
    );
  },

  showResults(mastery) {
    PlayerController.blocked = true;
    const sub = gameState.subject;
    const st = QuestManager.stats();
    const title = SUBJECTS[sub].name;
    const other = sub === "automata" ? "Java Realm" : "Automata Realm";
    UIManager.showResults(title, [
      ["Knowledge", st.knowledge],
      ["Recall", st.recall],
      ["Application", st.application],
      ["Mastery", `${mastery}%`],
      ["XP Earned", `+${gameState.xp - this.session.xpStart}`],
    ], other);
  },

  playAgain() {
    UIManager.hideResults();
    this.startLevel(gameState.subject);
  },

  playOther() {
    UIManager.hideResults();
    const next = gameState.subject === "automata" ? "java" : "automata";
    this.startLevel(next);
  },

  refreshProgress() {
    const el = document.getElementById("progress-stats");
    el.innerHTML = [
      ["Scholar Level", String(gameState.playerLevel).padStart(2, "0")],
      ["XP", String(gameState.xp)],
      ["Overall Mastery", `${gameState.mastery}%`],
      ["Knowledge Points", String(gameState.knowledgePoints)],
      ["Automata", gameState.automata.completed ? `Mastered ${gameState.automata.mastery}%` : "In progress"],
      ["Java", gameState.java.completed ? `Mastered ${gameState.java.mastery}%` : "In progress"],
    ].map(([k, v]) => `<li>${k}<strong>${v}</strong></li>`).join("");
    const badges = document.getElementById("badge-row");
    badges.innerHTML = (gameState.badges.length ? gameState.badges : ["NO BADGES YET"])
      .map((b) => `<span class="badge">${b}</span>`).join("");
  },

  refreshQuests() {
    const a = document.getElementById("quest-automata");
    const j = document.getElementById("quest-java");
    a.innerHTML = `<li>Collect knowledge orbs</li><li>Pass learning gates</li><li>Master the State Core</li>`;
    j.innerHTML = `<li>Collect code fragments</li><li>Pass quiz gates</li><li>Complete Code Station</li><li>Master the Logic Core</li>`;
  },

  drawMinimap() {
    const w = minimap.width;
    const h = minimap.height;
    mm.clearRect(0, 0, w, h);
    mm.fillStyle = "#061018";
    mm.beginPath();
    mm.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2);
    mm.fill();
    const p = PlayerController.mesh.position;
    const scale = gameState.screen === "level" ? 0.35 : 3.2;
    const sx = (x) => w / 2 + (x - p.x) * scale;
    const sy = (z) => h / 2 + (z - p.z) * scale * (gameState.screen === "level" ? -1 : 1);

    if (gameState.screen === "campus") {
      WorldManager.interactives.forEach((it) => {
        mm.fillStyle = it.id === "archive" ? "#8b7cff" : it.id === "java" ? "#ff9a3c" : "#3ce0d0";
        mm.beginPath();
        mm.arc(sx(it.pos.x), sy(it.pos.z), 6, 0, Math.PI * 2);
        mm.fill();
      });
    } else {
      WorldManager.entities.forEach((e) => {
        if (e.taken || e.resolved || e.dead) return;
        if (e.type === "orb") mm.fillStyle = "#f0c14b";
        else if (e.type === "quiz") mm.fillStyle = "#3ce0d0";
        else if (e.type === "core") mm.fillStyle = "#ffffff";
        else if (e.type === "station") mm.fillStyle = "#ff9a3c";
        else return;
        const x = e.mesh ? e.mesh.position.x : 0;
        mm.fillRect(sx(x) - 3, sy(e.z) - 3, 6, 6);
      });
    }
    mm.fillStyle = "#e8f1ff";
    mm.beginPath();
    mm.arc(w / 2, h / 2, 4, 0, Math.PI * 2);
    mm.fill();
  },
};
