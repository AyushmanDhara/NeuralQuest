import { gameState } from "./gameState.js";

let ctx = null;
let musicTimer = 0;
let musicNodes = [];

function context() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

function beep(freq, dur, type, gainVal) {
  if (!gameState.settings.sound) return;
  const ac = context();
  if (!ac) return;
  if (ac.state === "suspended") ac.resume();
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type || "sine";
  o.frequency.value = freq;
  g.gain.value = gainVal ?? 0.05;
  o.connect(g);
  g.connect(ac.destination);
  o.start();
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.stop(ac.currentTime + dur + 0.02);
}

export const AudioManager = {
  resume() {
    const ac = context();
    if (ac && ac.state === "suspended") ac.resume();
  },
  collect() { beep(880, 0.12, "triangle", 0.04); },
  success() { beep(523, 0.1, "sine", 0.05); setTimeout(() => beep(784, 0.16, "sine", 0.05), 90); },
  fail() { beep(180, 0.22, "sawtooth", 0.03); },
  jump() { beep(420, 0.08, "square", 0.025); },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.18, "sine", 0.04), i * 120));
  },
  startMusic() {
    this.stopMusic();
    if (!gameState.settings.music) return;
    const ac = context();
    if (!ac) return;
    const beat = () => {
      if (!gameState.settings.music) return;
      beep(110, 0.25, "sine", 0.018);
      setTimeout(() => beep(164, 0.2, "triangle", 0.012), 280);
    };
    beat();
    musicTimer = setInterval(beat, 1600);
    musicNodes.push(musicTimer);
  },
  stopMusic() {
    musicNodes.forEach((id) => clearInterval(id));
    musicNodes = [];
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = 0;
  },
};
