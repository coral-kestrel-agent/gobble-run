// The world of Gobble Run: the turkey, the farmer who chases it, and the
// stream of farm trouble between the barnyard and the woods. Pure state and
// stepping — drawing lives in render.js, sound in sound.js.

import {
  CORN_SCORE, DOUBLE_JUMP_VEL, ESCAPE_AT_M, FARMER_MAX_GAP, FARMER_MIN_GAP,
  GRAVITY, GROUND_Y, INVULN_AFTER_HIT, JUMP_VEL, LIVES, NEAR_MISS_SCORE,
  RAMP_PER_M, RUN_MAX, RUN_START, STUMBLE_FREEZE, STUMBLE_GAP, TURKEY_H, TURKEY_W, TURKEY_X,
} from "./config.js";
import { pickWeighted, randRange } from "./random.js";

export const OBSTACLES = {
  oven: { w: 74, h: 84, kind: "ground", label: "oven" },
  crate: { w: 58, h: 46, kind: "ground", label: "crate" },
  fence: { w: 84, h: 40, kind: "ground", label: "fence" },
  knife: { w: 64, h: 30, kind: "air", label: "carving knife" },
  cleaver: { w: 52, h: 44, kind: "air", label: "cleaver" },
  corn: { w: 30, h: 30, kind: "pickup", label: "corn" },
  pie: { w: 36, h: 22, kind: "ground", label: "pumpkin pie" },
};

const SPAWN_TABLE = [
  ["oven", 16], ["crate", 20], ["fence", 20], ["knife", 16],
  ["cleaver", 10], ["corn", 22], ["pie", 8],
];

export function createWorld(rng) {
  return {
    phase: "title", // title | run | caught | escaped
    time: 0,
    distanceM: 0,
    score: 0,
    lives: LIVES,
    speed: RUN_START,
    turkey: { y: GROUND_Y - TURKEY_H, vy: 0, jumps: 0, ducking: false, stumbleT: 0, invulnT: 0, runPhase: 0 },
    farmerGap: 300,
    farmerMood: "chasing", // chasing | closing | lunging | winded
    items: [],
    nextSpawnIn: 340,
    cornStreak: 0,
    nearMisses: 0,
    events: [], // sound/UI events the step produced: "jump","land","hit","corn","near","caught","escaped"
  };
}

function turkeyBox(w) {
  const duckShrink = w.turkey.ducking ? 16 : 0;
  return { x: TURKEY_X, y: w.turkey.y + duckShrink, w: TURKEY_W, h: TURKEY_H - duckShrink };
}

function itemBox(item) {
  const def = OBSTACLES[item.type];
  return { x: item.x, y: item.y, w: def.w, h: def.h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function spawnItem(w, rng) {
  const type = pickWeighted(rng, SPAWN_TABLE);
  const def = OBSTACLES[type];
  let y;
  if (def.kind === "air") y = GROUND_Y - randRange(rng, 96, 138); // duck-under height
  else if (def.kind === "pickup") y = rng() < 0.45 ? GROUND_Y - 118 : GROUND_Y - def.h; // some corn flies: jump for it
  else y = GROUND_Y - def.h;
  w.items.push({ type, x: 1020, y, scored: false, passed: false });
  const base = randRange(rng, 300, 560);
  const rampTighten = Math.max(0.62, 1 - w.distanceM / 2600);
  w.nextSpawnIn = base * rampTighten * (type === "corn" ? 0.55 : 1);
}

export function tryJump(w) {
  const t = w.turkey;
  if (w.phase !== "run" || t.stumbleT > 0) return;
  if (t.jumps === 0) {
    t.vy = -JUMP_VEL;
    t.jumps = 1;
    t.ducking = false;
    w.events.push("jump");
  } else if (t.jumps === 1) {
    t.vy = -DOUBLE_JUMP_VEL;
    t.jumps = 2;
    w.events.push("jump");
  }
}

export function stepWorld(w, dt, rng, input) {
  w.events.length = 0;
  if (w.phase !== "run") return w;
  w.time += dt;
  const t = w.turkey;

  // Speed ramps with distance; distance is metres at 42 px per metre.
  w.speed = Math.min(RUN_MAX, RUN_START + w.distanceM * RAMP_PER_M);
  w.distanceM += (w.speed * dt) / 42;
  w.score += Math.floor((w.speed * dt) / 42) * 2;

  // Turkey verticals.
  const wasAirborne = t.jumps > 0;
  t.ducking = input.duckHeld && t.jumps === 0;
  if (t.stumbleT > 0) t.stumbleT -= dt;
  if (t.invulnT > 0) t.invulnT -= dt;
  if (t.jumps > 0 || t.y < GROUND_Y - TURKEY_H) {
    t.vy += GRAVITY * dt * (input.duckHeld ? 1.9 : 1); // hold duck to dive faster
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y - TURKEY_H) {
      t.y = GROUND_Y - TURKEY_H;
      t.vy = 0;
      t.jumps = 0;
      if (wasAirborne) w.events.push("land");
      if (input.hasQueuedJump()) { input.consumeJump(); tryJump(w); }
    }
  }
  t.runPhase += dt * (6 + w.speed / 40);

  // Spawning and scrolling.
  w.nextSpawnIn -= w.speed * dt;
  if (w.nextSpawnIn <= 0) spawnItem(w, rng);
  for (const item of w.items) item.x -= w.speed * dt;
  w.items = w.items.filter((item) => item.x > -120);

  // Collisions.
  const box = turkeyBox(w);
  for (const item of w.items) {
    const def = OBSTACLES[item.type];
    const ib = itemBox(item);
    if (def.kind === "pickup") {
      if (!item.scored && overlaps(box, ib)) {
        item.scored = true;
        item.x = -999;
        w.score += CORN_SCORE;
        w.cornStreak += 1;
        w.events.push("corn");
      }
      continue;
    }
    if (!item.passed && ib.x + ib.w < box.x) {
      item.passed = true;
      // Cleared it closely? A near miss is worth points and scares the farmer back.
      if (Math.abs(box.y + box.h - ib.y) < 30 || def.kind === "air") {
        w.score += NEAR_MISS_SCORE;
        w.nearMisses += 1;
        w.events.push("near");
      }
    }
    if (t.invulnT <= 0 && t.stumbleT <= 0 && overlaps(box, ib)) {
      item.passed = true;
      w.lives -= 1;
      w.cornStreak = 0;
      w.events.push("hit");
      if (w.lives <= 0) {
        w.phase = "caught";
        w.events.push("caught");
        return w;
      }
      t.stumbleT = STUMBLE_FREEZE;
      t.invulnT = INVULN_AFTER_HIT;
    }
  }

  // The farmer: closes while the turkey stumbles or dawdles, falls back on
  // near misses and clean corn streaks, and lunges at random in the late run.
  let target = FARMER_MIN_GAP + (FARMER_MAX_GAP - FARMER_MIN_GAP) * 0.45;
  if (t.stumbleT > 0) target = STUMBLE_GAP + 4;
  if (w.cornStreak >= 3) target += 90;
  w.farmerMood = "chasing";
  if (w.distanceM > 900 && rng() < dt * 0.25) w.farmerMood = "lunging";
  if (w.farmerMood === "lunging") target = Math.max(STUMBLE_GAP + 10, target - 150);
  if (w.farmerGap < 90) w.farmerMood = "closing";
  const rate = target < w.farmerGap ? 150 : 60; // he gains faster than he tires
  w.farmerGap += Math.sign(target - w.farmerGap) * Math.min(Math.abs(target - w.farmerGap), rate * dt);
  if (t.stumbleT > 0 && w.farmerGap <= STUMBLE_GAP + 2 && w.lives > 0) {
    // A stumble right under his hands ends it early only on the last life —
    // handled by the lives check above; here he just looms.
    w.farmerMood = "closing";
  }

  if (w.distanceM >= ESCAPE_AT_M) {
    w.phase = "escaped";
    w.score += 500;
    w.events.push("escaped");
  }
  return w;
}
