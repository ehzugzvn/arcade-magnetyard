// Keyboard and mouse input: held keys for driving, queued taps for actions.
export function makeInput(canvas, view) {
  const held = new Set();
  const taps = [];
  const pointer = { x: view.width / 2, active: false, down: false };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * view.width,
      y: ((event.clientY - rect.top) / rect.height) * view.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault();
    if (!event.repeat) taps.push(key === ' ' ? 'space' : key);
    held.add(key);
  });
  window.addEventListener('keyup', (event) => held.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointermove', (event) => {
    pointer.x = canvasPoint(event).x;
    pointer.active = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    pointer.x = canvasPoint(event).x;
    pointer.active = true;
    pointer.down = true;
    taps.push('click');
  });
  window.addEventListener('pointerup', () => { pointer.down = false; });

  return {
    held,
    pointer,
    takeTaps() { return taps.splice(0, taps.length); },
    driveAxis() {
      let axis = 0;
      if (held.has('a') || held.has('arrowleft')) axis -= 1;
      if (held.has('d') || held.has('arrowright')) axis += 1;
      return axis;
    },
    cableAxis() {
      let axis = 0;
      if (held.has('w') || held.has('arrowup')) axis -= 1;
      if (held.has('s') || held.has('arrowdown')) axis += 1;
      return axis;
    },
  };
}
