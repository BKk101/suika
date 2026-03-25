import { DROP_LINE_Y, LOSS_LINE_Y, WALL_PADDING } from "./config.js";
import { clamp } from "./utils.js";

export function drawGame(context, state, theme, bounds) {
  context.clearRect(0, 0, bounds.width, bounds.height);
  drawBoard(context, bounds.width);
  drawGuide(context, state, theme, bounds.width);
  state.bodies.forEach((body) => drawBody(context, theme, body));
}

function drawBoard(context, gameWidth) {
  context.save();
  context.strokeStyle = "rgba(99, 76, 46, 0.28)";
  context.lineWidth = 2;
  context.setLineDash([8, 8]);
  context.beginPath();
  context.moveTo(0, LOSS_LINE_Y);
  context.lineTo(gameWidth, LOSS_LINE_Y);
  context.stroke();
  context.restore();
}

function drawGuide(context, state, theme, gameWidth) {
  const meta = theme.byLevel.get(state.nextLevel);
  const x = clamp(state.cursorX, WALL_PADDING + meta.radius, gameWidth - WALL_PADDING - meta.radius);

  context.save();
  context.strokeStyle = "rgba(87, 59, 26, 0.3)";
  context.setLineDash([6, 10]);
  context.beginPath();
  context.moveTo(x, 0);
  context.lineTo(x, DROP_LINE_Y);
  context.stroke();
  context.restore();

  drawBody(context, theme, { level: state.nextLevel, x, y: DROP_LINE_Y, radius: meta.radius }, 0.45);
}

function drawBody(context, theme, body, alpha = 1) {
  const meta = theme.byLevel.get(body.level);
  context.save();
  context.globalAlpha = alpha;
  context.translate(body.x, body.y);
  drawShapePath(context, meta.shape, body.radius);

  if (meta.image) {
    context.save();
    context.clip();
    context.drawImage(meta.image, -body.radius, -body.radius, body.radius * 2, body.radius * 2);
    context.restore();
    context.strokeStyle = meta.stroke || "rgba(48, 34, 18, 0.18)";
    context.lineWidth = 2;
    context.stroke();
  } else {
    context.fillStyle = meta.fill;
    context.strokeStyle = meta.stroke || "rgba(48, 34, 18, 0.18)";
    context.lineWidth = 2;
    context.fill();
    context.stroke();
  }

  if (meta.label) {
    context.fillStyle = meta.labelColor || "#fffdf6";
    context.font = `700 ${Math.max(14, body.radius * 0.72)}px "Segoe UI", sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(meta.label, 0, 1);
  }

  context.restore();
}

function drawShapePath(context, shape, radius) {
  switch (shape) {
    case "square":
      drawSquare(context, radius);
      break;
    case "diamond":
      drawDiamond(context, radius);
      break;
    case "roundedSquare":
      drawRoundedSquare(context, radius);
      break;
    default:
      drawCircle(context, radius);
      break;
  }
}

function drawCircle(context, radius) {
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
}

function drawSquare(context, radius) {
  const size = radius * 2;
  context.beginPath();
  context.rect(-radius, -radius, size, size);
}

function drawRoundedSquare(context, radius) {
  const size = radius * 2;
  const corner = radius * 0.42;
  context.beginPath();
  context.roundRect(-radius, -radius, size, size, corner);
}

function drawDiamond(context, radius) {
  context.beginPath();
  context.moveTo(0, -radius);
  context.lineTo(radius, 0);
  context.lineTo(0, radius);
  context.lineTo(-radius, 0);
  context.closePath();
}
