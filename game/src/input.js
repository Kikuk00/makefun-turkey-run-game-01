// Keyboard + mouse input for Gobble Dash.
// Tracks held keys, edge-triggered presses (jump / dash / hide / pause / mute / restart),
// and canvas clicks converted back into logical 1280x720 coordinates.
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let click = null;
  let clickConsumed = true;

  function keyName(event) {
    if (event.key === ' ') return 'Space';
    if (event.key.length === 1) return event.key.toLowerCase();
    return event.key;
  }

  function onKeyDown(event) {
    const key = keyName(event);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(key);
    held.add(key);
  }

  function onKeyUp(event) {
    held.delete(keyName(event));
  }

  function onClick(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    click = {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
    clickConsumed = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('click', onClick);

  return {
    isHeld(...keys) {
      return keys.some((key) => held.has(key));
    },
    wasPressed(...keys) {
      return keys.some((key) => pressed.has(key));
    },
    // Click (if any) since the last frame; null when none. Consuming is explicit
    // so menus and the dash-on-click can both see the same click in one frame.
    takeClick() {
      if (!click || clickConsumed) return null;
      clickConsumed = true;
      return click;
    },
    peekClick() {
      return click && !clickConsumed ? click : null;
    },
    endFrame() {
      pressed.clear();
      if (clickConsumed) click = null;
    },
  };
}
