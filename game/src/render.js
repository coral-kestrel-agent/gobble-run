// All drawing for Gobble Run: an autumn farm at scrolling parallax, a round
// panicked turkey, a farmer who gains, and the HUD. Canvas only, no images.

import { ESCAPE_AT_M, GROUND_Y, TURKEY_H, TURKEY_W, TURKEY_X, VIEW_H, VIEW_W } from "./config.js";
import { OBSTACLES } from "./world.js";

const SKY = ["#f7c873", "#f2a65a", "#e2703a"];
const INK = "#2d1a12";

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

function drawBackground(c, w) {
  const sky = c.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, SKY[0]);
  sky.addColorStop(0.7, SKY[1]);
  sky.addColorStop(1, SKY[2]);
  c.fillStyle = sky;
  c.fillRect(0, 0, VIEW_W, GROUND_Y);
  // Sun, low and smug.
  c.fillStyle = "#ffe9a8";
  c.beginPath();
  c.arc(838, 84, 40, 0, Math.PI * 2);
  c.fill();
  // Far barn and silo (slow parallax).
  const off = (w.distanceM * 6) % 1400;
  for (let base = -off; base < VIEW_W; base += 1400) {
    c.fillStyle = "#a63d2a";
    c.fillRect(base + 620, GROUND_Y - 128, 150, 128);
    c.fillStyle = "#7e2d1f";
    c.beginPath();
    c.moveTo(base + 606, GROUND_Y - 128);
    c.lineTo(base + 695, GROUND_Y - 178);
    c.lineTo(base + 784, GROUND_Y - 128);
    c.closePath();
    c.fill();
    c.fillStyle = "#d9d3c3";
    c.fillRect(base + 806, GROUND_Y - 168, 42, 168);
    c.fillStyle = "#8f2f23";
    c.beginPath();
    c.arc(base + 827, GROUND_Y - 168, 21, 0, Math.PI, true);
    c.fill();
  }
  // Fence line (faster parallax).
  const fenceOff = (w.distanceM * 21) % 96;
  c.fillStyle = "#8a5a33";
  for (let x = -fenceOff; x < VIEW_W; x += 96) {
    c.fillRect(x, GROUND_Y - 44, 8, 44);
    c.fillRect(x, GROUND_Y - 38, 96, 6);
    c.fillRect(x, GROUND_Y - 18, 96, 6);
  }
  // Ground: ploughed field with scrolling furrows.
  c.fillStyle = "#7a4a21";
  c.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  c.fillStyle = "#96632e";
  c.fillRect(0, GROUND_Y, VIEW_W, 8);
  c.strokeStyle = "rgba(45,26,18,0.35)";
  c.lineWidth = 3;
  const furrowOff = (w.distanceM * 42) % 72;
  for (let x = -furrowOff; x < VIEW_W; x += 72) {
    c.beginPath();
    c.moveTo(x, VIEW_H - 12);
    c.lineTo(x + 34, GROUND_Y + 14);
    c.stroke();
  }
  // The woods, visible once the escape is close.
  if (w.distanceM > ESCAPE_AT_M - 220) {
    const edge = VIEW_W - ((w.distanceM - (ESCAPE_AT_M - 220)) / 220) * 420;
    c.fillStyle = "#2e5339";
    for (let i = 0; i < 7; i++) {
      const tx = edge + i * 62;
      c.beginPath();
      c.moveTo(tx, GROUND_Y);
      c.lineTo(tx + 26, GROUND_Y - 150 - (i % 3) * 26);
      c.lineTo(tx + 52, GROUND_Y);
      c.closePath();
      c.fill();
    }
  }
}

function drawTurkey(c, w) {
  const t = w.turkey;
  const x = TURKEY_X;
  const y = t.y;
  const blink = t.invulnT > 0 && Math.floor(w.time * 14) % 2 === 0;
  c.save();
  if (blink) c.globalAlpha = 0.35;
  const duck = t.ducking ? 12 : 0;
  const bob = t.jumps === 0 && !t.ducking ? Math.sin(t.runPhase * 2) * 2.5 : 0;
  // Tail feathers, fanned in panic.
  const fan = ["#b3541e", "#d97b29", "#8f3b12"];
  for (let i = 0; i < 3; i++) {
    c.fillStyle = fan[i];
    c.save();
    c.translate(x + 8, y + 30 + duck * 0.4);
    c.rotate(-0.7 + i * 0.38);
    roundRect(c, -34, -7, 38, 14, 7);
    c.fill();
    c.restore();
  }
  // Body.
  c.fillStyle = "#8a4b1f";
  roundRect(c, x, y + 6 + duck * 0.4 + bob, TURKEY_W, TURKEY_H - 10 - duck * 0.4, 22);
  c.fill();
  c.fillStyle = "#a55f27";
  roundRect(c, x + 8, y + 14 + duck * 0.4 + bob, TURKEY_W - 18, TURKEY_H - 26 - duck * 0.4, 16);
  c.fill();
  // Wing, flapping while airborne.
  c.fillStyle = "#6e3a16";
  const flap = t.jumps > 0 ? Math.sin(w.time * 26) * 0.5 : 0.15;
  c.save();
  c.translate(x + 30, y + 30 + bob);
  c.rotate(flap);
  roundRect(c, -4, -6, 30, 13, 6);
  c.fill();
  c.restore();
  // Head on a stretched neck, eye wide.
  const hx = x + TURKEY_W - 8;
  const hy = y + 2 + duck + bob;
  c.strokeStyle = "#8a4b1f";
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(hx - 8, y + 22 + bob);
  c.lineTo(hx + 2, hy + 10);
  c.stroke();
  c.fillStyle = "#96602c";
  c.beginPath();
  c.arc(hx + 4, hy + 4, 13, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(hx + 8, hy + 2, 6, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = INK;
  c.beginPath();
  c.arc(hx + 10, hy + 2, 3, 0, Math.PI * 2);
  c.fill();
  // Wattle and beak.
  c.fillStyle = "#c22f2f";
  c.beginPath();
  c.arc(hx + 12, hy + 12, 4.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#f2a007";
  c.beginPath();
  c.moveTo(hx + 14, hy + 4);
  c.lineTo(hx + 26, hy + 7);
  c.lineTo(hx + 14, hy + 10);
  c.closePath();
  c.fill();
  // Legs, scissoring.
  if (t.jumps === 0) {
    c.strokeStyle = "#e07b24";
    c.lineWidth = 4;
    const s = Math.sin(t.runPhase * 2) * 10;
    c.beginPath();
    c.moveTo(x + 22, y + TURKEY_H - 4);
    c.lineTo(x + 22 + s, GROUND_Y);
    c.moveTo(x + 40, y + TURKEY_H - 4);
    c.lineTo(x + 40 - s, GROUND_Y);
    c.stroke();
  }
  c.restore();
}

function drawFarmer(c, w) {
  const x = TURKEY_X - w.farmerGap - 58;
  if (x < -90) {
    // Off-screen: a warning shout tells the player he is close or far.
    return;
  }
  const bob = Math.abs(Math.sin(w.time * 7)) * 5;
  const y = GROUND_Y - 118 - bob;
  c.save();
  // Legs in overalls.
  c.fillStyle = "#33526e";
  const stride = Math.sin(w.time * 7) * 13;
  c.fillRect(x + 16, y + 74, 13, 44 - Math.max(0, stride));
  c.fillRect(x + 36, y + 74, 13, 44 - Math.max(0, -stride));
  // Body: plaid shirt + overalls bib.
  c.fillStyle = "#b3402a";
  roundRect(c, x + 8, y + 26, 50, 54, 8);
  c.fill();
  c.fillStyle = "#33526e";
  c.fillRect(x + 20, y + 44, 26, 36);
  // Arm reaching for the turkey, carving knife in the other hand.
  c.strokeStyle = "#e8b08a";
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(x + 52, y + 36);
  c.lineTo(x + 78, y + 26 + Math.sin(w.time * 7) * 4);
  c.stroke();
  c.beginPath();
  c.moveTo(x + 10, y + 38);
  c.lineTo(x - 8, y + 58);
  c.stroke();
  c.save();
  c.translate(x - 10, y + 60);
  c.rotate(0.7);
  c.fillStyle = "#cfd6dd";
  c.fillRect(0, -4, 30, 8);
  c.fillStyle = "#7a4a21";
  c.fillRect(-10, -3, 10, 6);
  c.restore();
  // Head with hat and a determined grin.
  c.fillStyle = "#e8b08a";
  c.beginPath();
  c.arc(x + 33, y + 14, 15, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#d9a441";
  c.fillRect(x + 14, y - 2, 38, 7);
  c.fillRect(x + 22, y - 12, 22, 11);
  c.fillStyle = INK;
  c.beginPath();
  c.arc(x + 39, y + 12, 2.2, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x + 38, y + 18, 6, 0.3, Math.PI - 0.6);
  c.stroke();
  if (w.farmerMood === "closing" || w.farmerMood === "lunging") {
    c.fillStyle = "#c22f2f";
    c.font = "bold 22px system-ui, sans-serif";
    c.fillText("!", x + 58, y - 8);
  }
  c.restore();
}

function drawItem(c, item) {
  const def = OBSTACLES[item.type];
  const { x, y } = item;
  c.save();
  switch (item.type) {
    case "oven": {
      c.fillStyle = "#3c4148";
      roundRect(c, x, y, def.w, def.h, 6);
      c.fill();
      c.fillStyle = "#20242a";
      roundRect(c, x + 10, y + 26, def.w - 20, 34, 4);
      c.fill();
      c.fillStyle = "#ff7b33";
      roundRect(c, x + 14, y + 30, def.w - 28, 26, 3);
      c.fill();
      c.fillStyle = "#cfd6dd";
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(x + 12 + i * 17, y + 13, 4.5, 0, Math.PI * 2);
        c.fill();
      }
      break;
    }
    case "crate": {
      c.fillStyle = "#b3813f";
      roundRect(c, x, y, def.w, def.h, 4);
      c.fill();
      c.strokeStyle = "#7a4a21";
      c.lineWidth = 4;
      c.strokeRect(x + 3, y + 3, def.w - 6, def.h - 6);
      c.beginPath();
      c.moveTo(x + 3, y + 3);
      c.lineTo(x + def.w - 3, y + def.h - 3);
      c.moveTo(x + def.w - 3, y + 3);
      c.lineTo(x + 3, y + def.h - 3);
      c.stroke();
      break;
    }
    case "fence": {
      c.fillStyle = "#e8e2d2";
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        const px = x + 4 + i * 21;
        c.moveTo(px, y + def.h);
        c.lineTo(px, y + 8);
        c.lineTo(px + 7, y);
        c.lineTo(px + 14, y + 8);
        c.lineTo(px + 14, y + def.h);
        c.closePath();
        c.fill();
      }
      c.fillRect(x, y + 14, def.w, 6);
      c.fillRect(x, y + 28, def.w, 6);
      break;
    }
    case "knife": {
      c.translate(x + def.w / 2, y + def.h / 2);
      c.rotate(-0.5);
      c.fillStyle = "#d7dee6";
      c.beginPath();
      c.moveTo(-def.w / 2, 0);
      c.lineTo(def.w / 2 - 14, -9);
      c.lineTo(def.w / 2 - 14, 9);
      c.closePath();
      c.fill();
      c.fillStyle = "#5a3a1a";
      roundRect(c, def.w / 2 - 14, -5, 16, 10, 4);
      c.fill();
      break;
    }
    case "cleaver": {
      c.translate(x + def.w / 2, y + def.h / 2);
      c.rotate(0.35);
      c.fillStyle = "#c3ccd4";
      roundRect(c, -def.w / 2, -def.h / 2 + 8, def.w - 8, def.h - 12, 3);
      c.fill();
      c.fillStyle = "#5a3a1a";
      roundRect(c, -6, -def.h / 2, 22, 9, 4);
      c.fill();
      break;
    }
    case "corn": {
      c.translate(x + def.w / 2, y + def.h / 2);
      c.rotate(0.6);
      c.fillStyle = "#f7c948";
      roundRect(c, -8, -15, 16, 30, 8);
      c.fill();
      c.strokeStyle = "#d99a06";
      c.lineWidth = 1.6;
      for (let i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(i * 5, -14);
        c.lineTo(i * 5, 14);
        c.stroke();
      }
      c.fillStyle = "#4c7a3f";
      c.beginPath();
      c.moveTo(-8, 8);
      c.lineTo(-16, 20);
      c.lineTo(-2, 14);
      c.closePath();
      c.fill();
      break;
    }
    case "pie": {
      c.fillStyle = "#c9741f";
      c.beginPath();
      c.ellipse(x + def.w / 2, y + def.h / 2, def.w / 2, def.h / 2, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#e09a3e";
      c.beginPath();
      c.ellipse(x + def.w / 2, y + def.h / 2 - 2, def.w / 2 - 5, def.h / 2 - 4, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#a55a17";
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(x + 8, y + 6);
      c.lineTo(x + def.w - 8, y + def.h - 8);
      c.moveTo(x + def.w - 8, y + 6);
      c.lineTo(x + 8, y + def.h - 8);
      c.stroke();
      break;
    }
  }
  c.restore();
}

function drawHUD(c, w) {
  c.save();
  c.fillStyle = "rgba(45,26,18,0.82)";
  roundRect(c, 14, 12, 330, 58, 10);
  c.fill();
  c.fillStyle = "#ffe9a8";
  c.font = "bold 21px system-ui, sans-serif";
  c.fillText(`Score ${w.score}`, 28, 38);
  c.font = "15px system-ui, sans-serif";
  c.fillStyle = "#f5e8cf";
  c.fillText(`${Math.floor(w.distanceM)} m of ${ESCAPE_AT_M} m to the woods`, 28, 60);
  // Lives as drumsticks.
  for (let i = 0; i < 3; i++) {
    const x = VIEW_W - 42 - i * 38;
    c.globalAlpha = i < w.lives ? 1 : 0.22;
    c.fillStyle = "#e8b08a";
    c.beginPath();
    c.ellipse(x, 30, 10, 13, 0.5, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#fff4e0";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x + 6, 40);
    c.lineTo(x + 12, 50);
    c.stroke();
  }
  c.globalAlpha = 1;
  // Escape progress bar, centred at the top where nothing else sits.
  c.fillStyle = "rgba(45,26,18,0.82)";
  roundRect(c, VIEW_W / 2 - 130, 12, 260, 14, 7);
  c.fill();
  c.fillStyle = "#7fb069";
  const p = Math.min(1, w.distanceM / ESCAPE_AT_M);
  if (p > 0.01) {
    roundRect(c, VIEW_W / 2 - 128, 14, 256 * p, 10, 5);
    c.fill();
  }
  c.fillStyle = "#f5e8cf";
  c.font = "11px system-ui, sans-serif";
  c.textAlign = "center";
  c.fillText("THE WOODS →", VIEW_W / 2, 40);
  c.textAlign = "left";
  c.restore();
}

function centreText(c, text, y, size, colour = "#fff7e6", weight = "bold") {
  c.save();
  c.fillStyle = colour;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = "center";
  c.shadowColor = "rgba(45,26,18,0.55)";
  c.shadowBlur = 6;
  c.shadowOffsetY = 2;
  c.fillText(text, VIEW_W / 2, y);
  c.restore();
}

export function drawScene(c, w) {
  drawBackground(c, w);
  for (const item of w.items) drawItem(c, item);
  drawFarmer(c, w);
  drawTurkey(c, w);
  if (w.phase === "run") drawHUD(c, w);
  if (w.phase === "title") {
    c.fillStyle = "rgba(45,26,18,0.45)";
    c.fillRect(0, 0, VIEW_W, VIEW_H);
    centreText(c, "GOBBLE RUN", 168, 74, "#ffe9a8");
    centreText(c, "Thanksgiving is coming. The farmer is faster than he looks.", 214, 21, "#fff7e6", "normal");
    centreText(c, "Jump the ovens, fences and crates. Duck the flying knives.", 248, 19, "#fff7e6", "normal");
    centreText(c, "Grab corn, hug the near misses, and reach the woods at 1,500 m.", 276, 19, "#fff7e6", "normal");
    c.fillStyle = "#e4572e";
    roundRect(c, VIEW_W / 2 - 118, 306, 236, 54, 12);
    c.fill();
    centreText(c, "RUN, TURKEY!", 342, 25, "#ffffff");
    centreText(c, "Space / ↑ / tap to jump — twice for a double jump · ↓ to duck · M to mute", 402, 16, "#f5e8cf", "normal");
  }
  if (w.phase === "caught" || w.phase === "escaped") {
    c.fillStyle = "rgba(45,26,18,0.55)";
    c.fillRect(0, 0, VIEW_W, VIEW_H);
    if (w.phase === "caught") {
      centreText(c, "CAUGHT!", 178, 64, "#ff9d7a");
      centreText(c, `The farmer got his Thanksgiving dinner at ${Math.floor(w.distanceM)} m.`, 226, 20, "#fff7e6", "normal");
    } else {
      centreText(c, "ESCAPED!", 178, 64, "#b7e4a8");
      centreText(c, "You reached the woods — no dinner table this year.", 226, 20, "#fff7e6", "normal");
    }
    centreText(c, `Final score ${w.score} · corn streaks, near misses ${w.nearMisses}`, 264, 19, "#ffe9a8", "normal");
    c.fillStyle = "#e4572e";
    roundRect(c, VIEW_W / 2 - 118, 292, 236, 54, 12);
    c.fill();
    centreText(c, "RUN AGAIN", 328, 25, "#ffffff");
    centreText(c, "Press Enter or tap to run again", 384, 16, "#f5e8cf", "normal");
  }
}
