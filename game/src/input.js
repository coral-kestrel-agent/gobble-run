// Keyboard, touch and mouse input: jump (with a small buffer so a press just
// before landing still counts), duck, and start/restart clicks.

export function createInput(canvas, onAction) {
  const state = { duckHeld: false, jumpQueuedAt: -1 };

  function queueJump() {
    state.jumpQueuedAt = performance.now();
    onAction("jump");
  }

  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      queueJump();
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      state.duckHeld = true;
      onAction("duck");
    } else if (e.code === "Enter") {
      onAction("confirm");
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowDown" || e.code === "KeyS") state.duckHeld = false;
  });

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const y = (e.clientY - rect.top) / rect.height;
    if (y > 0.62) {
      state.duckHeld = true;
      onAction("duck");
      setTimeout(() => (state.duckHeld = false), 260);
    } else {
      queueJump();
    }
    onAction("tap");
  });

  // A jump pressed within 120 ms before landing still fires on landing.
  state.consumeJump = () => {
    const fresh = performance.now() - state.jumpQueuedAt < 120;
    state.jumpQueuedAt = -1;
    return fresh;
  };
  state.hasQueuedJump = () => performance.now() - state.jumpQueuedAt < 120;
  return state;
}
