import { gameState } from "./gameState.js";
import { quizzes, cores, leetcodeQuestions, SUBJECTS } from "./content.js";
import { AudioManager } from "./AudioManager.js";

const $ = (id) => document.getElementById(id);

export const UIManager = {
  paused: false,
  blocking: false,
  handlers: {},

  init(h) {
    this.handlers = h;
    $("btn-enter").onclick = () => h.enterCampus();
    $("btn-demo").onclick = () => h.enableDemo();
    $("btn-landing-upload").onclick = () => this.show("menu-archive");
    $("btn-landing-ai").onclick = () => this.show("menu-archive");
    $("error-home").onclick = () => h.returnCampus();
    $("popup-continue").onclick = () => h.closePopup();
    $("pause-resume").onclick = () => h.resume();
    $("pause-campus").onclick = () => h.returnCampus();
    $("pause-settings").onclick = () => this.show("menu-settings");
    $("pause-reset").onclick = () => h.resetDemo();
    $("results-again").onclick = () => h.playAgain();
    $("results-campus").onclick = () => h.returnCampus();
    $("results-other").onclick = () => h.playOther();
    $("btn-upload").onclick = () => this.showComingSoon();
    $("btn-ai-chat").onclick = () => this.showComingSoon();
    $("coming-back").onclick = () => {
      this.hide("coming-soon");
    };
    $("pause-tutorial").onclick = () => {
      this.hide("pause");
      this.paused = true;
      this.showTutorials();
    };
    $("pause-reload").onclick = () => location.reload();
    $("btn-start").onclick = () => this.finishSplash();
    $("video-back").onclick = () => this.closeVideo();
    document.querySelectorAll(".video-card").forEach((b) => {
      b.onclick = () => this.openVideo(b.dataset.yt, b.dataset.title);
    });
    $("btn-jump").onpointerdown = (e) => { e.preventDefault(); h.jump(); };
    $("btn-pause-m").onclick = () => h.togglePause();
    $("btn-interact").onclick = (e) => {
      e.preventDefault();
      if (h.interact) h.interact();
    };

    $("build-enter").onclick = () => {
      this.hide("building-interact");
      this.blocking = false;
      h.startSubject(this.currentInteractSubject);
    };
    $("build-tutorial").onclick = () => {
      this.hide("building-interact");
      this.blocking = false;
      this.showTutorials(this.currentInteractSubject);
    };
    $("build-cancel").onclick = () => {
      this.hide("building-interact");
      this.blocking = false;
      h.cancelBuildingInteract();
    };

    document.querySelectorAll("[data-open]").forEach((b) => {
      b.onclick = () => {
        if (b.dataset.open === "archive") this.show("menu-archive");
        else if (b.dataset.open === "tutorial") this.showTutorials();
        else this.show("menu-" + b.dataset.open);
        if (b.dataset.open === "progress") h.refreshProgress();
        if (b.dataset.open === "quests") h.refreshQuests();
        if (b.dataset.open === "settings") this.syncSettings();
      };
    });
    document.querySelectorAll("[data-close]").forEach((b) => {
      b.onclick = () => {
        this.hide("menu-" + b.dataset.close);
        if (b.dataset.close === "tutorial") {
          this.paused = false;
          h.cancelBuildingInteract();
        }
        if (b.dataset.close === "coding") {
          this.blocking = false;
          if (gameState.screen === "level") {
            PlayerController.blocked = false;
          } else {
            h.cancelBuildingInteract();
          }
        }
      };
    });
    document.querySelectorAll("[data-start]").forEach((b) => {
      b.onclick = () => h.startSubject(b.dataset.start);
    });

    $("set-sound").onchange = (e) => h.setSetting("sound", e.target.checked);
    $("set-music").onchange = (e) => h.setSetting("music", e.target.checked);
    $("set-motion").onchange = (e) => h.setSetting("reducedMotion", e.target.checked);
    $("set-autorun").onchange = (e) => h.setSetting("autoRun", e.target.checked);
    $("set-demo").onchange = (e) => h.setSetting("demoMode", e.target.checked);
    $("set-graphics").querySelectorAll("button").forEach((b) => {
      b.onclick = () => h.setGraphics(b.dataset.q);
    });
  },

  show(id) { const el = $(id); if (el) el.classList.remove("hidden"); },
  hide(id) { const el = $(id); if (el) el.classList.add("hidden"); },

  resetFlow() {
    this.blocking = false;
    this.paused = false;
    [
      "pause", "results", "popup", "code-station", "final-challenge",
      "coming-soon", "menu-archive", "menu-quests", "menu-progress",
      "menu-settings", "menu-tutorial", "video-player", "boot-splash",
      "error-screen", "quiz-banner", "building-interact", "menu-coding",
    ].forEach((id) => this.hide(id));
    this.stopVideo();
    this.updateMobileControls();
  },

  showLanding() {
    this.show("landing");
    this.hide("hud");
    this.hide("hud-bottom");
    this.hide("minimap");
    this.updateMobileControls();
  },

  hideLanding() { this.hide("landing"); },

  showPlayHud() {
    this.show("hud");
    this.show("hud-bottom");
    this.show("minimap");
    this.updateHud();
    this.updateMobileControls();
  },

  updateHud() {
    $("hud-level").textContent = String(gameState.playerLevel).padStart(2, "0");
    $("hud-xp").textContent = String(gameState.xp);
    const sub = gameState.subject;
    let m = gameState.mastery;
    if (sub === "automata") m = gameState.automata.mastery;
    if (sub === "java") m = gameState.java.mastery;
    $("hud-mastery").textContent = `${m}%`;
    if (gameState.screen === "campus") {
      $("hud-realm").textContent = "ACADEMIC CAMPUS";
      $("hud-quest").textContent = "Explore the plaza";
      if (this.isMobile) {
        $("knowledge-bar").textContent = "Walk to a glowing portal";
        const hint = $("control-hint");
        if (hint) hint.textContent = "Use Joystick to move · Tap JUMP · Tap portal or INTERACT";
      } else {
        $("knowledge-bar").textContent = "Walk to a glowing portal · Press E to enter";
        const hint = $("control-hint");
        if (hint) hint.textContent = "WASD move · Space jump · E enter · Esc pause";
      }
    } else if (sub && SUBJECTS[sub]) {
      $("hud-realm").textContent = SUBJECTS[sub].name;
      $("hud-quest").textContent = SUBJECTS[sub].quest;
      const hint = $("control-hint");
      if (hint) {
        const auto = gameState.settings.autoRun || gameState.settings.demoMode;
        if (this.isMobile) {
          hint.textContent = auto
            ? "Auto-run on · Drag joystick left/right to change lane · Tap JUMP"
            : "Drag joystick up to run · Drag left/right to change lane · Tap JUMP";
        } else {
          hint.textContent = auto
            ? "Auto-run on · A/D change lane · Space jump · Esc pause"
            : "Hold W to run · A/D lanes · Space jump · Esc pause";
        }
      }
    }
  },

  setKnowledge(cur, max) {
    if (gameState.screen !== "level") return;
    $("knowledge-bar").innerHTML = `Knowledge collected: <span id="hud-knowledge">${cur} / ${max}</span>`;
  },

  setQuestStrip(html) {
    $("quest-strip").innerHTML = html;
  },

  toast(text) {
    const layer = $("toast-layer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = text;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  },

  xpPop(n) {
    const layer = $("xp-float-layer");
    const el = document.createElement("div");
    el.className = "xp-pop";
    el.textContent = `+${n} XP`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  },

  showPopup(kicker, title, body, idea) {
    this.blocking = true;
    $("popup-kicker").textContent = kicker;
    $("popup-title").textContent = title;
    $("popup-body").textContent = body;
    const ideaEl = $("popup-idea");
    if (ideaEl) {
      ideaEl.textContent = idea ? `Idea: ${idea}` : "";
      ideaEl.classList.toggle("hidden", !idea);
    }
    this.show("popup");
    this.updateMobileControls();
  },

  hidePopup() {
    this.blocking = false;
    this.hide("popup");
    this.updateMobileControls();
  },

  showQuiz(kicker, question, options) {
    $("quiz-kicker").textContent = kicker;
    $("quiz-question").textContent = question;
    const box = $("quiz-options");
    if (box) {
      box.innerHTML = (options || [])
        .map((opt, i) => `<span><b>${String.fromCharCode(65 + i)}</b> ${opt}</span>`)
        .join("");
    }
    this.show("quiz-banner");
  },

  hideQuiz() { this.hide("quiz-banner"); },

  showCode(snippet, choices, onPick) {
    this.blocking = true;
    $("code-snippet").textContent = snippet;
    const grid = $("code-choices");
    grid.innerHTML = "";
    choices.forEach((c, i) => {
      const b = document.createElement("button");
      b.textContent = c.text;
      b.onclick = () => onPick(i);
      grid.appendChild(b);
    });
    this.show("code-station");
    this.updateMobileControls();
  },

  hideCode() {
    this.blocking = false;
    this.hide("code-station");
    this.updateMobileControls();
  },

  showCore(kicker, title, percent, question, choices, onPick) {
    this.blocking = true;
    $("core-kicker").textContent = kicker;
    $("core-title").textContent = title;
    $("core-fill").style.width = `${percent}%`;
    $("core-meter-label").textContent = `MASTERY CORE ${percent}%`;
    $("core-question").textContent = question;
    const grid = $("core-choices");
    grid.innerHTML = "";
    choices.forEach((text, i) => {
      const b = document.createElement("button");
      b.textContent = text;
      b.onclick = () => onPick(i);
      grid.appendChild(b);
    });
    this.show("final-challenge");
    this.updateMobileControls();
  },

  hideCore() {
    this.blocking = false;
    this.hide("final-challenge");
    this.updateMobileControls();
  },

  showResults(title, stats, otherLabel) {
    this.blocking = true;
    $("results-title").textContent = title;
    $("results-other").textContent = otherLabel;
    const ul = $("results-stats");
    ul.innerHTML = stats
      .map(([k, v]) => `<li>${k}<strong>${v}</strong></li>`)
      .join("");
    this.show("results");
    this.updateMobileControls();
  },

  hideResults() { this.blocking = false; this.hide("results"); this.updateMobileControls(); },

  showPause() { this.show("pause"); this.paused = true; this.updateMobileControls(); },
  hidePause() { this.hide("pause"); this.paused = false; this.updateMobileControls(); },

  showError() {
    this.show("error-screen");
  },

  prompt(text, visible) {
    const el = $("prompt");
    $("prompt-text").textContent = text;
    el.classList.toggle("hidden", !visible);
    
    // Show/hide mobile interact button
    const btnInteract = $("btn-interact");
    if (btnInteract) {
      const inGame = gameState.screen === "campus" || gameState.screen === "level";
      const showInteract = visible && this.isMobile && inGame && !this.paused && !this.blocking;
      btnInteract.classList.toggle("hidden", !showInteract);
    }
  },

  finishSplash() {
    this.hide("boot-splash");
    this.show("landing");
    if (this.handlers.resumeAudio) this.handlers.resumeAudio();
  },

  startSplash() {
    const hint = $("splash-hint");
    const btn = $("btn-start");
    setTimeout(() => {
      if (hint) hint.textContent = "Ready — click Start to open the campus.";
      if (btn) btn.classList.remove("hidden");
    }, 1200);
  },

  openVideo(id, title) {
    this.hide("menu-tutorial");
    $("video-title").textContent = title || "Tutorial";
    const frame = $("video-frame");
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
    const link = $("video-yt-link");
    link.href = `https://www.youtube.com/watch?v=${id}`;
    this.show("video-player");
  },

  stopVideo() {
    const frame = $("video-frame");
    if (frame) frame.src = "about:blank";
  },

  closeVideo() {
    this.stopVideo();
    this.hide("video-player");
    this.show("menu-tutorial");
  },

  showComingSoon() {
    this.hide("menu-archive");
    this.show("coming-soon");
    this.updateMobileControls();
  },

  showTutorials(subject) {
    this.show("menu-tutorial");
    this.paused = true;
    const autoSec = $("tut-section-automata");
    const javaSec = $("tut-section-java");
    if (autoSec && javaSec) {
      autoSec.classList.remove("highlight-automata");
      javaSec.classList.remove("highlight-java");
      if (subject === "automata") {
        autoSec.classList.add("highlight-automata");
        autoSec.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (subject === "java") {
        javaSec.classList.add("highlight-java");
        javaSec.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    this.updateMobileControls();
  },

  showBuildingInteract(subject) {
    this.blocking = true;
    this.currentInteractSubject = subject;
    
    const title = subject === "automata" ? "Automata Theory" : "Java Programming";
    const desc = subject === "automata" 
      ? "Repair the Lost Automaton. Learn about Deterministic Finite Automata (DFA), states, and transitions through a 3D study runner quest."
      : "Repair the Broken Program. Master variables, loops, objects, classes, and object-oriented programming concepts.";
    
    $("build-title").textContent = title;
    $("build-desc").textContent = desc;
    $("build-enter").textContent = subject === "automata" ? "Enter Realm" : "Enter City";
    
    this.show("building-interact");
    this.updateMobileControls();
  },

  syncSettings() {
    const s = gameState.settings;
    $("set-sound").checked = s.sound;
    $("set-music").checked = s.music;
    $("set-motion").checked = s.reducedMotion;
    $("set-autorun").checked = s.autoRun;
    $("set-demo").checked = s.demoMode;
    $("set-graphics").querySelectorAll("button").forEach((b) => {
      b.classList.toggle("on", b.dataset.q === s.graphics);
    });
  },

  setMobile(on) {
    this.isMobile = on;
    this.updateMobileControls();
    this.updateHud();
  },

  showCoding(onComplete) {
    this.blocking = true;
    this.show("menu-coding");
    this.onCodingComplete = onComplete;
    if (!this.codingInitialized) {
      this.initCoding();
    }
    this.selectCodingQuestion(this.selectedQIndex || 0);
    this.updateMobileControls();
  },

  hideCoding() {
    this.blocking = false;
    this.hide("menu-coding");
    if (gameState.screen === "level") {
      PlayerController.blocked = false;
    } else {
      this.handlers.cancelBuildingInteract();
    }
    this.updateMobileControls();
  },

  codingInitialized: false,
  selectedQIndex: 0,
  userSolutions: {},

  initCoding() {
    this.codingInitialized = true;
    
    // Bind question buttons
    document.querySelectorAll(".question-sidebar .q-btn[data-q]").forEach((btn) => {
      btn.onclick = () => {
        const idx = parseInt(btn.dataset.q, 10);
        this.selectCodingQuestion(idx);
      };
    });

    // Bind upcoming questions click
    document.querySelectorAll(".question-sidebar .q-upcoming").forEach((btn) => {
      btn.onclick = () => {
        this.toast("This challenge is coming soon!");
      };
    });

    // Reset solution button
    $("btn-reset-code").onclick = () => {
      const q = leetcodeQuestions[this.selectedQIndex];
      if (q) {
        $("code-editor").value = q.starterCode;
        this.userSolutions[q.id] = q.starterCode;
      }
    };

    // Run Code button
    $("btn-run-code").onclick = () => {
      this.runCodingTests(false);
    };

    // Submit Solution button
    $("btn-submit-code").onclick = () => {
      this.runCodingTests(true);
    };
  },

  selectCodingQuestion(idx) {
    this.selectedQIndex = idx;
    
    // Toggle active classes in sidebar
    document.querySelectorAll(".question-sidebar .q-btn[data-q]").forEach((btn) => {
      const btnIdx = parseInt(btn.dataset.q, 10);
      if (btnIdx === idx) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    const q = leetcodeQuestions[idx];
    if (q) {
      $("q-title").innerText = q.title;
      $("q-desc").innerHTML = q.desc;
      
      // Load user solution or default starter code
      const currentCode = this.userSolutions[q.id] !== undefined ? this.userSolutions[q.id] : q.starterCode;
      $("code-editor").value = currentCode;
      
      // Listen to code changes to save state
      $("code-editor").oninput = (e) => {
        this.userSolutions[q.id] = e.target.value;
      };

      $("console-output").innerText = 'Press "Run Code" to compile and execute test cases.';
      $("console-output").style.color = "var(--text-mute)";
    }
  },

  transpileJavaToJS(javaCode, methodName) {
    // Remove class Solution signature
    let code = javaCode.replace(/class\s+Solution\s*\{/, "");
    // Remove last closing brace of the class Solution
    const lastBraceIdx = code.lastIndexOf("}");
    if (lastBraceIdx === -1) {
      throw new Error("Compilation Error: Missing closing class brace '}'");
    }
    code = code.substring(0, lastBraceIdx);

    // Matches e.g. "public int[] twoSum(int[] nums, int target) {"
    const sigRegex = new RegExp(`(?:public|private|protected|static|\\s)+\\w+(?:\\[\\]|<>|\\w+)?\\s+${methodName}\\s*\\(([^)]*)\\)\\s*\\{`);
    const match = code.match(sigRegex);
    if (!match) {
      throw new Error(`Compilation Error: Method '${methodName}' signature not found or incorrectly declared.`);
    }

    const params = match[1].split(",")
      .map(p => p.trim().split(/\s+/).pop())
      .filter(p => p)
      .join(", ");

    let body = code.substring(code.indexOf(match[0]) + match[0].length);

    // Find the correct closing brace of the method body
    let braceCount = 1;
    let endIdx = -1;
    for (let i = 0; i < body.length; i++) {
      if (body[i] === "{") braceCount++;
      else if (body[i] === "}") braceCount--;
      if (braceCount === 0) {
        endIdx = i;
        break;
      }
    }

    if (endIdx === -1) {
      throw new Error(`Compilation Error: Missing closing method brace '}' for ${methodName}`);
    }

    body = body.substring(0, endIdx);

    // Transpile basic Java to JS
    // 1. Variable type declarations (int x = 0; -> let x = 0;)
    body = body.replace(/(?:^|[^a-zA-Z0-9_])(int|double|float|long|char|boolean|String|List<[^>]*>|Map<[^>]*>|Stack<[^>]*>|int\[\]|char\[\]|String\[\])\s+([a-zA-Z_][a-zA-Z0-9_]*)/g, (m, type, varName) => {
      return m.replace(type, "let");
    });

    // 2. Arrays instantiations (new int[]{1, 2} -> [1, 2])
    body = body.replace(/new\s+(?:int|double|float|String|char)\[\]\s*(\{[^}]*\})/g, (m, arr) => {
      return arr.replace("{", "[").replace("}", "]");
    });

    // 3. Collection allocations (new ArrayList<>() / new Stack<>() -> [])
    body = body.replace(/new\s+(?:ArrayList|Stack|LinkedList|HashSet)<[^>]*>\s*\(\)/g, "[]");

    // 4. List / Stack methods
    body = body.replace(/\.add\(/g, ".push(");
    body = body.replace(/\.isEmpty\(\)/g, ".length === 0");

    // 5. String methods
    body = body.replace(/\.length\(\)/g, ".length");
    body = body.replace(/\.charAt\(([^)]+)\)/g, "[$1]");
    body = body.replace(/\.equals\(([^)]+)\)/g, " === $1");
    body = body.replace(/String\.valueOf\(/g, "String(");
    body = body.replace(/Integer\.toString\(/g, "String(");

    // 6. Integer division
    body = body.replace(/([a-zA-Z0-9_]+)\s*\/=\s*([a-zA-Z0-9_]+)/g, "$1 = Math.floor($1 / $2)");
    body = body.replace(/([a-zA-Z0-9_]+)\s*=\s*([a-zA-Z0-9_]+)\s*\/\s*([a-zA-Z0-9_]+)/g, "$1 = Math.floor($2 / $3)");

    return `function ${methodName}(${params}) {
      ${body}
    }
    return ${methodName};`;
  },

  deepEqual(a, b) {
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!this.deepEqual(a[i], b[i])) return false;
      }
      return true;
    }
    return false;
  },

  runCodingTests(isSubmit) {
    const q = leetcodeQuestions[this.selectedQIndex];
    if (!q) return;

    const userCode = $("code-editor").value;
    const outputConsole = $("console-output");
    outputConsole.innerText = "Compiling solution...\n";
    outputConsole.style.color = "#a5d6ff";

    setTimeout(() => {
      try {
        const jsCode = this.transpileJavaToJS(userCode, q.jsEvalName);
        const compiledFn = new Function(jsCode)();
        
        let allPassed = true;
        let testLogs = [];

        q.testCases.forEach((tc, idx) => {
          // Clone inputs to avoid mutation by reference during evaluation
          const inputClone = JSON.parse(JSON.stringify(tc.input));
          
          let output;
          if (q.jsEvalName === "reverseString") {
            // Reverse string modifies the input array in-place
            const targetArr = [...inputClone[0]];
            compiledFn(targetArr);
            output = targetArr;
          } else {
            output = compiledFn(...inputClone);
          }

          const expected = tc.expected;
          const passed = this.deepEqual(output, expected);
          if (!passed) allPassed = false;

          testLogs.push(`Test Case ${idx + 1}:
  Input: ${JSON.stringify(tc.input)}
  Expected: ${JSON.stringify(expected)}
  Output: ${JSON.stringify(output)}
  Result: ${passed ? "✔ PASSED" : "❌ FAILED"}`);
        });

        outputConsole.innerText = testLogs.join("\n\n");

        if (allPassed) {
          outputConsole.innerText += `\n\n🎉 Success! All test cases passed!`;
          outputConsole.style.color = "#34d399";
          if (isSubmit) {
            outputConsole.innerText += `\nSubmitting... (+50 XP)`;
            gameState.xp += 50;
            this.syncStats();
            AudioManager.success(); // play success sound
            if (this.onCodingComplete) {
              setTimeout(() => {
                const cb = this.onCodingComplete;
                this.onCodingComplete = null;
                cb();
              }, 1500);
            }
          }
        } else {
          outputConsole.innerText += `\n\n❌ Some test cases failed. Keep debugging!`;
          outputConsole.style.color = "#f87171";
          AudioManager.fail(); // play fail sound
        }

      } catch (err) {
        outputConsole.innerText = `Compilation / Execution Error:\n${err.message}`;
        outputConsole.style.color = "#f87171";
        AudioManager.fail();
      }
    }, 400);
  },

  updateMobileControls() {
    const isMobile = !!this.isMobile;
    const inGame = gameState.screen === "campus" || gameState.screen === "level";
    const showControls = isMobile && inGame && !this.paused && !this.blocking;
    $("mobile-controls").classList.toggle("hidden", !showControls);
    
    // Also update interact button state when updating controls
    const btnInteract = $("btn-interact");
    if (btnInteract) {
      const showInteract = showControls && (gameState.screen === "campus") && !$("prompt").classList.contains("hidden");
      btnInteract.classList.toggle("hidden", !showInteract);
    }
  },
};
