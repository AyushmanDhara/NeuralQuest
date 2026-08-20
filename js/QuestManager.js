import { gameState } from "./gameState.js";
import { UIManager } from "./UIManager.js";

export const QuestManager = {
  orbs: 0,
  orbGoal: 5,
  gates: 0,
  gateGoal: 3,
  station: false,
  core: false,
  subject: null,

  start(subject) {
    this.subject = subject;
    this.orbs = 0;
    this.gates = 0;
    this.station = false;
    this.core = false;
    this.render();
  },

  collectOrb() {
    this.orbs += 1;
    gameState.knowledgePoints += 1;
    this.render();
  },

  passGate() {
    this.gates += 1;
    this.render();
  },

  passStation() {
    this.station = true;
    this.render();
  },

  passCore() {
    this.core = true;
    this.render();
  },

  render() {
    if (gameState.screen !== "level") {
      UIManager.setKnowledge(0, 0);
      UIManager.setQuestStrip("");
      return;
    }
    UIManager.setKnowledge(this.orbs, this.orbGoal);
    const mark = (ok, text) => `${ok ? "●" : "○"} ${text}`;
    let lines;
    if (this.subject === "automata") {
      lines = [
        mark(this.orbs >= 5, "Collect 5 Knowledge Orbs"),
        mark(this.gates >= 3, "Pass 3 Learning Gates"),
        mark(this.core, "Complete State Challenge"),
        mark(this.core, "Master the State Core"),
      ];
    } else {
      lines = [
        mark(this.orbs >= 5, "Collect 5 Code Fragments"),
        mark(this.gates >= 3, "Pass 3 Quiz Gates"),
        mark(this.station, "Complete Code Station"),
        mark(this.core, "Master the Logic Core"),
      ];
    }
    UIManager.setQuestStrip(lines.join(" &nbsp;·&nbsp; "));
  },

  stats() {
    return {
      knowledge: `${Math.min(this.orbs, this.orbGoal)}/${this.orbGoal}`,
      recall: `${this.gates}/${this.gateGoal}`,
      application: this.subject === "java" ? (this.station ? "1/1" : "0/1") : `${Math.min(this.gates, 3)}/3`,
    };
  },
};
