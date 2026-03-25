import {
  AIR_DRAG,
  BODY_BOUNCE,
  FLOOR_FRICTION,
  GRAVITY,
  LOSS_BODY_AGE_MS,
  LOSS_LINE_Y,
  LOSS_OVERFLOW_HOLD_MS,
  LOSS_SETTLE_SPEED,
  MERGE_COOLDOWN_MS,
  MERGE_OVERLAP_RATIO,
  MERGE_SPEED_LIMIT,
  PHYSICS_STEPS_PER_FRAME,
  RESTITUTION_SLOP,
  WALL_BOUNCE,
  WALL_PADDING,
} from "./config.js";
import { buildPairKey } from "./utils.js";
import { createBody } from "./game-state.js";

export function updatePhysics(state, theme, bounds, now, deltaSeconds) {
  const mergeCandidates = new Map();
  const stepDelta = deltaSeconds / PHYSICS_STEPS_PER_FRAME;

  for (let step = 0; step < PHYSICS_STEPS_PER_FRAME; step += 1) {
    integrateBodies(state, stepDelta);
    solveWorldBounds(state, bounds);
    solveBodyCollisions(state, mergeCandidates);
  }

  handleMerges(state, theme, now, mergeCandidates);
  settleBodies(state);
  checkLoss(state, now);
}

function integrateBodies(state, deltaSeconds) {
  for (const body of state.bodies) {
    body.vy += GRAVITY * deltaSeconds;
    const drag = Math.max(0.88, 1 - AIR_DRAG * Math.abs(body.vy));
    body.vx *= drag;
    body.vy *= drag;
    body.x += body.vx * deltaSeconds;
    body.y += body.vy * deltaSeconds;
  }
}

function solveWorldBounds(state, bounds) {
  for (const body of state.bodies) {
    if (body.x - body.radius < WALL_PADDING) {
      body.x = WALL_PADDING + body.radius;
      body.vx = Math.abs(body.vx) * WALL_BOUNCE;
    } else if (body.x + body.radius > bounds.width - WALL_PADDING) {
      body.x = bounds.width - WALL_PADDING - body.radius;
      body.vx = -Math.abs(body.vx) * WALL_BOUNCE;
    }

    if (body.y + body.radius > bounds.height - WALL_PADDING) {
      body.y = bounds.height - WALL_PADDING - body.radius;
      body.vy = -Math.abs(body.vy) * WALL_BOUNCE;
      body.vx *= FLOOR_FRICTION;
    }
  }
}

function solveBodyCollisions(state, mergeCandidates) {
  for (let i = 0; i < state.bodies.length; i += 1) {
    for (let j = i + 1; j < state.bodies.length; j += 1) {
      resolveCollision(state.bodies[i], state.bodies[j], mergeCandidates);
    }
  }
}

function resolveCollision(a, b, mergeCandidates) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const minDistance = a.radius + b.radius;

  if (distance >= minDistance) {
    return;
  }

  const safeDistance = distance || 0.0001;
  const overlap = minDistance - distance;
  const nx = dx / safeDistance;
  const ny = dy / safeDistance;
  const inverseMassA = 1 / a.mass;
  const inverseMassB = 1 / b.mass;
  const inverseMassSum = inverseMassA + inverseMassB;
  const correction = Math.max(overlap - RESTITUTION_SLOP, 0) / inverseMassSum;

  a.x -= nx * correction * inverseMassA;
  a.y -= ny * correction * inverseMassA;
  b.x += nx * correction * inverseMassB;
  b.y += ny * correction * inverseMassB;

  const relativeVelocityX = b.vx - a.vx;
  const relativeVelocityY = b.vy - a.vy;
  const velocityAlongNormal = relativeVelocityX * nx + relativeVelocityY * ny;

  if (velocityAlongNormal < 0) {
    const impulseMagnitude = (-(1 + BODY_BOUNCE) * velocityAlongNormal) / inverseMassSum;
    const impulseX = impulseMagnitude * nx;
    const impulseY = impulseMagnitude * ny;

    a.vx -= impulseX * inverseMassA;
    a.vy -= impulseY * inverseMassA;
    b.vx += impulseX * inverseMassB;
    b.vy += impulseY * inverseMassB;
  }

  const tangentX = -ny;
  const tangentY = nx;
  const tangentSpeed = relativeVelocityX * tangentX + relativeVelocityY * tangentY;
  const frictionImpulseMagnitude = (-tangentSpeed * 0.08) / inverseMassSum;

  a.vx -= frictionImpulseMagnitude * tangentX * inverseMassA;
  a.vy -= frictionImpulseMagnitude * tangentY * inverseMassA;
  b.vx += frictionImpulseMagnitude * tangentX * inverseMassB;
  b.vy += frictionImpulseMagnitude * tangentY * inverseMassB;

  if (a.level === b.level) {
    const overlapRatio = overlap / minDistance;
    const relativeSpeed = Math.hypot(relativeVelocityX, relativeVelocityY);
    if (overlapRatio >= MERGE_OVERLAP_RATIO && relativeSpeed <= MERGE_SPEED_LIMIT) {
      mergeCandidates.set(buildPairKey(a.id, b.id), [a, b]);
    }
  }
}

function handleMerges(state, theme, now, mergeCandidates) {
  const removals = new Set();
  const additions = [];

  for (const pair of mergeCandidates.values()) {
    const [a, b] = pair;

    if (removals.has(a.id) || removals.has(b.id)) {
      continue;
    }

    if (now - a.bornAt < MERGE_COOLDOWN_MS || now - b.bornAt < MERGE_COOLDOWN_MS) {
      continue;
    }

    const nextLevel = a.level + 1;
    if (!theme.byLevel.has(nextLevel)) {
      continue;
    }

    const mergedBody = createBody(theme, nextLevel, (a.x + b.x) / 2, (a.y + b.y) / 2);
    mergedBody.vx = (a.vx + b.vx) / 2;
    mergedBody.vy = Math.min((a.vy + b.vy) / 2, 60);

    removals.add(a.id);
    removals.add(b.id);
    additions.push(mergedBody);
    state.score += nextLevel * 10;
  }

  if (removals.size > 0) {
    state.bodies = state.bodies.filter((body) => !removals.has(body.id));
    state.bodies.push(...additions);
  }
}

function settleBodies(state) {
  for (const body of state.bodies) {
    if (Math.abs(body.vx) < 1.5) {
      body.vx = 0;
    }

    if (Math.abs(body.vy) < 1.5) {
      body.vy = 0;
    }
  }
}

function checkLoss(state, now) {
  const hasSettledOverflow = state.bodies.some((body) => {
    const bodyTop = body.y - body.radius;
    const speed = Math.hypot(body.vx, body.vy);
    const age = now - body.bornAt;
    return bodyTop < LOSS_LINE_Y && speed <= LOSS_SETTLE_SPEED && age >= LOSS_BODY_AGE_MS;
  });

  if (!hasSettledOverflow) {
    state.overflowStartedAt = null;
    return;
  }

  if (state.overflowStartedAt === null) {
    state.overflowStartedAt = now;
    return;
  }

  if (now - state.overflowStartedAt >= LOSS_OVERFLOW_HOLD_MS) {
    state.isGameOver = true;
  }
}
