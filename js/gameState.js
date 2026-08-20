export const defaultState = () => ({
  screen: "landing",
  subject: null,
  playerLevel: 1,
  xp: 0,
  mastery: 0,
  knowledgePoints: 0,
  automata: { progress: 0, completed: false, mastery: 0 },
  java: { progress: 0, completed: false, mastery: 0 },
  completedQuests: [],
  badges: [],
  settings: {
    sound: true,
    music: true,
    reducedMotion: false,
    graphics: "medium",
    autoRun: false,
    demoMode: false,
  },
});

export const gameState = defaultState();

export function applySave(data) {
  if (!data || typeof data !== "object") return;
  gameState.xp = data.xp ?? gameState.xp;
  gameState.playerLevel = data.playerLevel ?? gameState.playerLevel;
  gameState.mastery = data.mastery ?? gameState.mastery;
  gameState.knowledgePoints = data.knowledgePoints ?? 0;
  if (data.automata) Object.assign(gameState.automata, data.automata);
  if (data.java) Object.assign(gameState.java, data.java);
  gameState.completedQuests = data.completedQuests || [];
  gameState.badges = data.badges || [];
  if (data.settings) Object.assign(gameState.settings, data.settings);
}

export function snapshot() {
  return {
    xp: gameState.xp,
    playerLevel: gameState.playerLevel,
    mastery: gameState.mastery,
    knowledgePoints: gameState.knowledgePoints,
    automata: { ...gameState.automata },
    java: { ...gameState.java },
    completedQuests: [...gameState.completedQuests],
    badges: [...gameState.badges],
    settings: { ...gameState.settings },
  };
}

export function addXp(n) {
  gameState.xp += n;
  const next = 1 + Math.floor(gameState.xp / 400);
  gameState.playerLevel = Math.max(1, next);
}

export function recalcMastery() {
  gameState.mastery = Math.round(
    (gameState.automata.mastery + gameState.java.mastery) / 2
  );
}
