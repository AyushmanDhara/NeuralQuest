import { cores, codeStation } from "./content.js";
import { UIManager } from "./UIManager.js";
import { AudioManager } from "./AudioManager.js";

export const QuizManager = {
  onXp: () => {},
  onDone: () => {},

  startCore(subject, onXp, onComplete) {
    this.onXp = onXp;
    this.onDone = onComplete;
    const pack = cores[subject];
    let i = 0;
    let correct = 0;
    const ask = () => {
      const percent = Math.round((correct / pack.questions.length) * 100);
      const q = pack.questions[i];
      let locked = false;
      UIManager.showCore(pack.kicker, pack.title, percent, q.q, q.choices, (choice) => {
        if (locked) return;
        locked = true;
        if (choice === q.correct) {
          correct += 1;
          AudioManager.success();
          this.onXp(100);
        } else {
          AudioManager.fail();
          UIManager.toast(q.explain);
        }
        i += 1;
        if (i >= pack.questions.length) {
          UIManager.hideCore();
          const mastery = Math.round((correct / pack.questions.length) * 100);
          this.onDone(mastery, correct);
        } else ask();
      });
    };
    ask();
  },

  startStation(onXp, onDone) {
    const tryPick = () => {
      let locked = false;
      UIManager.showCode(codeStation.snippet, codeStation.choices, (i) => {
        if (locked) return;
        const c = codeStation.choices[i];
        if (c.correct) {
          locked = true;
          AudioManager.success();
          UIManager.toast("COMPILE SUCCESS");
          onXp(100);
          UIManager.hideCode();
          onDone(true);
        } else {
          AudioManager.fail();
          UIManager.toast(c.explain);
        }
      });
    };
    tryPick();
  },
};
