import { DROP_LINE_Y, INITIAL_SPAWN_DELAY_MS, NEXT_SPAWN_DELAY_MS, WALL_PADDING } from "./config.js";
import { clamp, sample } from "./utils.js";

export function createInitialState(theme, gameWidth) {
  return {
    score: 0,
    bodies: [],
    cursorX: gameWidth / 2,
    nextLevel: sample(theme.dropPool),
    pendingSpawnAt: performance.now() + INITIAL_SPAWN_DELAY_MS,
    isGameOver: false,
    overflowStartedAt: null,
  };
}

export function createBody(theme, level, x, y) {
  const meta = theme.byLevel.get(level);
  return {
    id: crypto.randomUUID(),
    level,
    x,
    y,
    vx: 0,
    vy: 0,
    radius: meta.radius,
    mass: Math.PI * meta.radius * meta.radius,
    bornAt: performance.now(),
  };
}

export function spawnNextBody(state, theme, gameWidth) {
  if (state.isGameOver) {
    return state;
  }

  const meta = theme.byLevel.get(state.nextLevel);
  const x = clamp(state.cursorX, WALL_PADDING + meta.radius, gameWidth - WALL_PADDING - meta.radius);
  state.bodies.push(createBody(theme, state.nextLevel, x, DROP_LINE_Y));
  state.nextLevel = sample(theme.dropPool);
  state.pendingSpawnAt = performance.now() + NEXT_SPAWN_DELAY_MS;
  return state;
}
