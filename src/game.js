import { FIXED_TIMESTEP_MS, MAX_FRAME_MS } from "./config.js";
import { createInitialState, spawnNextBody } from "./game-state.js";
import { updatePhysics } from "./physics.js";
import { drawGame } from "./renderer.js";
import { buildThemeMaps, loadTheme, loadThemesIndex } from "./theme-loader.js";

export class SuikaGame {
  constructor({ canvas, themeSelect, scoreValue, nextItemName, resetButton, statusBanner }) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.themeSelect = themeSelect;
    this.scoreValue = scoreValue;
    this.nextItemName = nextItemName;
    this.resetButton = resetButton;
    this.statusBanner = statusBanner;

    this.bounds = {
      width: canvas.width,
      height: canvas.height,
    };

    this.themesIndex = [];
    this.activeTheme = null;
    this.state = null;
    this.lastTimestamp = 0;
    this.accumulatedFrameMs = 0;
    this.animationFrameId = null;
  }

  async bootstrap() {
    this.themesIndex = await loadThemesIndex();
    this.populateThemeOptions();
    await this.activateTheme(this.themesIndex[0].path);
    this.bindEvents();
    this.tick(0);
  }

  async activateTheme(themePath) {
    this.activeTheme = await buildThemeMaps(await loadTheme(themePath));
    this.restartGame();
  }

  restartGame() {
    this.state = createInitialState(this.activeTheme, this.bounds.width);
    this.lastTimestamp = 0;
    this.accumulatedFrameMs = 0;
    this.syncHud();
    this.hideStatus();
  }

  populateThemeOptions() {
    this.themeSelect.innerHTML = "";
    this.themesIndex.forEach((themeEntry) => {
      const option = document.createElement("option");
      option.value = themeEntry.path;
      option.textContent = themeEntry.name;
      this.themeSelect.append(option);
    });
  }

  bindEvents() {
    this.canvas.addEventListener("pointermove", (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.bounds.width / rect.width;
      this.state.cursorX = (event.clientX - rect.left) * scaleX;
    });

    this.canvas.addEventListener("click", () => {
      if (performance.now() >= this.state.pendingSpawnAt) {
        spawnNextBody(this.state, this.activeTheme, this.bounds.width);
        this.syncHud();
      }
    });

    this.themeSelect.addEventListener("change", async (event) => {
      await this.activateTheme(event.target.value);
    });

    this.resetButton.addEventListener("click", () => {
      this.restartGame();
    });
  }

  syncHud() {
    this.scoreValue.textContent = String(this.state.score);
    this.nextItemName.textContent = this.activeTheme.byLevel.get(this.state.nextLevel)?.name ?? "-";
  }

  showStatus(message) {
    this.statusBanner.hidden = false;
    this.statusBanner.textContent = message;
  }

  hideStatus() {
    this.statusBanner.hidden = true;
    this.statusBanner.textContent = "";
  }

  tick = (timestamp) => {
    if (!this.lastTimestamp) {
      this.lastTimestamp = timestamp;
    }

    if (!this.state.isGameOver) {
      const frameMs = Math.min(timestamp - this.lastTimestamp, MAX_FRAME_MS);
      this.accumulatedFrameMs += frameMs;

      while (this.accumulatedFrameMs >= FIXED_TIMESTEP_MS) {
        updatePhysics(this.state, this.activeTheme, this.bounds, timestamp, FIXED_TIMESTEP_MS / 1000);
        this.accumulatedFrameMs -= FIXED_TIMESTEP_MS;
      }

      this.syncHud();
    } else {
      this.showStatus("Game Over");
    }

    this.lastTimestamp = timestamp;
    drawGame(this.context, this.state, this.activeTheme, this.bounds);
    this.animationFrameId = requestAnimationFrame(this.tick);
  };
}
