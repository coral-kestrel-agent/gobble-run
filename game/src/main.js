// Gobble Run — boot, the fixed-step game loop, phase changes and the
// screen-reader status line. The turkey runs; the world does the rest.

import { VIEW_H, VIEW_W } from "./config.js";
import { createInput } from "./input.js";
import { mulberry32 } from "./random.js";
import { drawScene } from "./render.js";
import { parseShot, shotWorld } from "./shots.js";
import { initSound, playEvent, toggleMute } from "./sound.js";
import { createWorld, stepWorld, tryJump } from "./world.js";

const canvas = document.getElementById("game");
const status = document.getElementById("status");
const ctx = canvas.getContext("2d");
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const shot = parseShot();
let rng = mulberry32(shot ? shot.seed * 7919 + 13 : (Date.now() % 2147483647) + 1);
let world = shot ? shotWorld(shot.kind, shot.seed) : createWorld(rng);

function announce(text) {
  status.textContent = text;
}

function startRun() {
  rng = mulberry32((Date.now() % 2147483647) + 1);
  world = createWorld(rng);
  world.phase = "run";
  announce("The chase is on! Jump the ovens, duck the knives, reach the woods.");
}

const input = createInput(canvas, (action) => {
  initSound();
  if (world.phase === "title" && (action === "jump" || action === "tap" || action === "confirm")) startRun();
  else if ((world.phase === "caught" || world.phase === "escaped") && (action === "confirm" || action === "tap")) startRun();
  else if (action === "jump") tryJump(world);
});

window.addEventListener("keydown", (e) => {
  if (e.code === "KeyM") {
    const muted = toggleMute();
    announce(muted ? "Sound off." : "Sound on.");
  }
  if (e.code === "Enter" && world.phase !== "run") startRun();
});

let last = performance.now();
let acc = 0;
const STEP = 1 / 120;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  if (shot) {
    drawScene(ctx, world);
    return;
  }
  acc += dt;
  while (acc >= STEP) {
    const before = world.phase;
    stepWorld(world, STEP, rng, input);
    for (const ev of world.events) playEvent(ev);
    if (world.events.includes("hit")) announce(`Ouch! ${world.lives} ${world.lives === 1 ? "life" : "lives"} left.`);
    if (before === "run" && world.phase === "caught") announce(`Caught at ${Math.floor(world.distanceM)} metres. Final score ${world.score}.`);
    if (before === "run" && world.phase === "escaped") announce(`Escaped! Final score ${world.score}.`);
    acc -= STEP;
  }
  drawScene(ctx, world);
}
requestAnimationFrame(frame);
