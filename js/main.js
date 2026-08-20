import { createAvatar, PlayerController } from "./PlayerController.js";
import { WorldManager } from "./WorldManager.js";
import { SceneManager } from "./SceneManager.js";
import { GameManager } from "./GameManager.js";
import { UIManager } from "./UIManager.js";
import { AudioManager } from "./AudioManager.js";

function showError() {
  UIManager.showError();
}

try {
  const canvas = document.getElementById("game-canvas");
  SceneManager.init(canvas);
  WorldManager.init(SceneManager.scene);
  const avatar = createAvatar();
  SceneManager.scene.add(avatar);
  PlayerController.init(avatar);
  WorldManager.loadCampus();
  PlayerController.resetCampus();
  GameManager.boot();

  let lastCountCheck = 0;
  function animate() {
    requestAnimationFrame(animate);
    try {
      const delta = Math.min(0.05, SceneManager.clock.getDelta());
      GameManager.update(delta);
      SceneManager.updateCamera(delta);
      SceneManager.render();
      lastCountCheck += delta;
      if (lastCountCheck > 4) {
        lastCountCheck = 0;
      }
    } catch (err) {
      console.error(err);
      showError();
    }
  }
  animate();

  window.addEventListener("pointerdown", () => AudioManager.resume(), { once: true });
} catch (error) {
  console.error(error);
  document.getElementById("error-screen").classList.remove("hidden");
  document.getElementById("error-home").onclick = () => location.reload();
}
