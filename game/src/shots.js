// Deterministic screenshot states: ?shot=start|play|end&seed=N freezes the
// game in a composed scene (the same seed gives the same farm every time),
// so the maker's screenshots are real renders of the game's own code.

import { ESCAPE_AT_M, GROUND_Y } from "./config.js";
import { createWorld } from "./world.js";

export function shotWorld(kind, seed) {
  const w = createWorld(() => 0.5);
  if (kind === "start") {
    w.phase = "title";
    w.distanceM = 12;
    w.farmerGap = 250;
    return w;
  }
  if (kind === "play") {
    w.phase = "run";
    w.time = 8.4;
    w.distanceM = 640;
    w.score = 1240;
    w.lives = 2;
    w.farmerGap = 96;
    w.farmerMood = "closing";
    w.cornStreak = 3;
    w.turkey.y = GROUND_Y - 54 - 92; // mid double-jump over the oven
    w.turkey.jumps = 2;
    w.items = [
      { type: "oven", x: 300, y: GROUND_Y - 84, scored: false, passed: false },
      { type: "knife", x: 560, y: GROUND_Y - 118, scored: false, passed: false },
      { type: "corn", x: 690, y: GROUND_Y - 118, scored: false, passed: false },
      { type: "fence", x: 800, y: GROUND_Y - 40, scored: false, passed: false },
      { type: "corn", x: 452, y: GROUND_Y - 30, scored: false, passed: false },
    ];
    return w;
  }
  // end: caught, a whisker from the woods.
  w.phase = "caught";
  w.time = 40;
  w.distanceM = ESCAPE_AT_M - 60;
  w.score = 4310;
  w.lives = 0;
  w.nearMisses = 9;
  w.farmerGap = 30;
  w.farmerMood = "closing";
  w.items = [
    { type: "pie", x: 520, y: GROUND_Y - 22, scored: false, passed: false },
    { type: "cleaver", x: 660, y: GROUND_Y - 120, scored: false, passed: false },
  ];
  return w;
}

export function parseShot() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  if (!shot) return null;
  const seed = Number(params.get("seed") || 1) || 1;
  return { kind: shot, seed };
}
