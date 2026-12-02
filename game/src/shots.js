// Staged screenshot scenes (?shot=cover|title|wave|over): real world state, rendered by the game.
import { makeCrate, magnetPosition } from './world.js';

function place(world, kindIndex, x, y) {
  const crate = makeCrate(kindIndex, x, y, 0, 0);
  world.crates.push(crate);
  return crate;
}

function stageCover(world) {
  world.mode = 'playing';
  world.score = 12400;
  world.wave = 3;
  world.lives = 3;
  world.combo = 7;
  world.bestCombo = 7;
  world.wind = 34;
  world.trolley.x = 470;
  world.cable.length = 285;
  world.cable.angle = 0.24;
  world.magnetOn = true;
  const held = place(world, 0, 0, 0);
  held.state = 'carried';
  world.carried = held;
  const magnet = magnetPosition(world);
  held.x = magnet.x;
  held.y = magnet.y + 62;
  held.angle = 0.18;
  place(world, 1, 820, 300);
  place(world, 2, 1030, 430);
  place(world, 'gold', 690, 205);
  place(world, 'bomb', 1120, 255);
  place(world, 3, 215, 470);
  world.floaters.push({ x: 470, y: 540, text: '+300  COMBO x3', colour: '#0d5c2e', size: 44, life: 1.2 });
  world.floaters.push({ x: 690, y: 300, text: 'GOLD 500!', colour: '#b97d00', size: 34, life: 1.2 });
}

function stageTitle(world) {
  world.mode = 'title';
  world.score = 0;
  world.wave = 1;
  world.lives = 3;
  world.trolley.x = 640;
  world.cable.length = 240;
  world.cable.angle = -0.16;
  place(world, 1, 250, 330);
  place(world, 2, 1050, 380);
  place(world, 'gold', 640, 205);
}

function stageWave(world) {
  world.mode = 'playing';
  world.score = 9875;
  world.wave = 5;
  world.lives = 2;
  world.combo = 4;
  world.bestCombo = 9;
  world.wind = -48;
  world.trolley.x = 760;
  world.cable.length = 330;
  world.cable.angle = -0.34;
  world.magnetOn = true;
  const held = place(world, 3, 0, 0);
  held.state = 'carried';
  world.carried = held;
  const magnet = magnetPosition(world);
  held.x = magnet.x;
  held.y = magnet.y + 62;
  held.angle = -0.24;
  place(world, 0, 330, 260);
  place(world, 1, 520, 430);
  place(world, 2, 1010, 300);
  place(world, 'bomb', 1180, 450);
  place(world, 'gold', 150, 210);
  world.banner = 'WAVE 5 — WIND RISING';
  world.bannerTimer = 1.2;
}

function stageOver(world) {
  world.mode = 'over';
  world.score = 18750;
  world.wave = 6;
  world.lives = 0;
  world.combo = 0;
  world.bestCombo = 11;
  world.totalDelivered = 34;
  world.trolley.x = 560;
  world.cable.length = 300;
  world.cable.angle = 0.3;
  place(world, 0, 300, 420);
  place(world, 1, 980, 350);
  place(world, 'bomb', 1100, 500);
}

export function applyShot(world, name) {
  if (name === 'cover') stageCover(world);
  else if (name === 'title') stageTitle(world);
  else if (name === 'wave') stageWave(world);
  else if (name === 'over') stageOver(world);
  else return false;
  return true;
}
