// MAGNET YARD tuning: yard geometry, crate colours and wave pressure in one place.
export const VIEW = { width: 1280, height: 720 };
export const HUD_HEIGHT = 86;
export const JIB_Y = 128;
export const GROUND_Y = 612;
export const CRATE_SIZE = 56;
export const MAGNET_REACH = 78;
export const START_LIVES = 3;

export const CRATE_KINDS = [
  { id: 'red', label: 'RED', shape: 'circle', face: '#e63b2e', edge: '#8f1d14', ink: '#ffffff' },
  { id: 'blue', label: 'BLUE', shape: 'triangle', face: '#2470e0', edge: '#123f7d', ink: '#ffffff' },
  { id: 'green', label: 'GREEN', shape: 'square', face: '#1fa855', edge: '#0d5c2e', ink: '#ffffff' },
  { id: 'purple', label: 'PURPLE', shape: 'diamond', face: '#8b3fd9', edge: '#4c1d7a', ink: '#ffffff' },
];
export const GOLD_KIND = { id: 'gold', label: 'GOLD', shape: 'star', face: '#ffc61a', edge: '#9a6b00', ink: '#5c3d00' };
export const BOMB_KIND = { id: 'bomb', label: 'BOMB', shape: 'bomb', face: '#23272e', edge: '#05070a', ink: '#ffd23f' };

// Four delivery docks share the yard floor; index matches CRATE_KINDS order.
export function dockRect(index) {
  const margin = 36;
  const gap = 14;
  const width = (VIEW.width - margin * 2 - gap * 3) / 4;
  return { x: margin + index * (width + gap), y: GROUND_Y, width, height: VIEW.height - GROUND_Y };
}

export function dockIndexAt(x) {
  for (let i = 0; i < 4; i += 1) {
    const dock = dockRect(i);
    if (x >= dock.x && x <= dock.x + dock.width) return i;
  }
  return -1;
}

// Each wave: crates fall faster, arrive sooner, and the wind shoves harder.
export function waveTuning(wave) {
  return {
    fallSpeed: 92 + wave * 17,
    spawnEvery: Math.max(0.85, 2.15 - wave * 0.17),
    wind: Math.min(64, (wave - 1) * 11),
    bombChance: Math.min(0.2, 0.07 + wave * 0.016),
    goldChance: 0.07,
    deliveriesToClear: 5 + wave * 2,
  };
}

export function comboMultiplier(combo) {
  return Math.min(5, 1 + Math.floor(combo / 3));
}
