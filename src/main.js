import { SuikaGame } from "./game.js";

const game = new SuikaGame({
  canvas: document.getElementById("gameCanvas"),
  themeSelect: document.getElementById("themeSelect"),
  scoreValue: document.getElementById("scoreValue"),
  nextItemName: document.getElementById("nextItemName"),
  resetButton: document.getElementById("resetButton"),
  statusBanner: document.getElementById("statusBanner"),
});

game.bootstrap().catch((error) => {
  console.error(error);
  const statusBanner = document.getElementById("statusBanner");
  statusBanner.hidden = false;
  statusBanner.textContent = error.message;
});
