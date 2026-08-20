import { gameState, snapshot, applySave, defaultState } from "./gameState.js";

const KEY = "neuralquest.save.v1";
let memory = null;

export const SaveManager = {
  saveGame() {
    const data = snapshot();
    memory = data;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* keep in-memory copy */
    }
  },
  loadGame() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        applySave(JSON.parse(raw));
        memory = snapshot();
        return true;
      }
    } catch {
      if (memory) applySave(memory);
    }
    return false;
  },
  resetGame() {
    const keepSettings = { ...gameState.settings };
    const fresh = defaultState();
    Object.keys(gameState).forEach((k) => delete gameState[k]);
    Object.assign(gameState, fresh);
    gameState.settings = keepSettings;
    memory = snapshot();
    try {
      localStorage.setItem(KEY, JSON.stringify(memory));
    } catch {
      /* ignore */
    }
  },
};
