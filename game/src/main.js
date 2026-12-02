// MAGNET YARD entry point: fixed-step loop, mode keys, sound events, canvas fitting.
import { VIEW } from './config.js';
import { makeAudio } from './audio.js';
import { makeInput } from './input.js';
import { seedFromUrl } from './random.js';
import { renderWorld } from './render.js';
import { applyShot } from './shots.js';
import { createWorld, startRun, toggleMagnet, updateWorld } from './world.js';

const canvas = document.getElementById('yard');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const input = makeInput(canvas, VIEW);
const audio = makeAudio();
const world = createWorld(seedFromUrl(window.location.search));
const shotName = new URLSearchParams(window.location.search).get('shot');
const frozenShot = shotName ? applyShot(world, shotName) : false;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
  canvas.style.left = `${Math.round((window.innerWidth - VIEW.width * scale) / 2)}px`;
  canvas.style.top = `${Math.round((window.innerHeight - VIEW.height * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce() {
  status.textContent = `Score ${world.score}, wave ${world.wave}, lives ${world.lives}, combo ${world.combo}.`;
}

function handleTap(key) {
  audio.unlock();
  if (key === 'r' && world.mode !== 'title') { startRun(world); return; }
  if (world.mode === 'title' && (key === 'enter' || key === 'space' || key === 'click')) { startRun(world); return; }
  if (world.mode === 'over' && (key === 'enter' || key === 'space' || key === 'click')) { startRun(world); return; }
  if ((key === 'p' || key === 'escape') && (world.mode === 'playing' || world.mode === 'paused')) {
    world.mode = world.mode === 'playing' ? 'paused' : 'playing';
    return;
  }
  if (world.mode === 'playing' && (key === 'space' || key === 'click')) toggleMagnet(world);
}

function playEvents() {
  for (const event of world.events.splice(0)) {
    if (event === 'grab') audio.grab();
    else if (event === 'release') audio.release();
    else if (event === 'deliver') audio.deliver(world.combo);
    else if (event === 'gold') audio.gold();
    else if (event === 'wrong') audio.wrong();
    else if (event === 'crash') audio.crash();
    else if (event === 'boom') audio.boom();
    else if (event === 'wave') audio.wave();
    else if (event === 'over') audio.over();
    announce();
  }
}

let lastTimestamp = performance.now();
let accumulator = 0;
const STEP = 1 / 120;

function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = Math.min(0.1, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  for (const tap of input.takeTaps()) handleTap(tap);
  if (!frozenShot) {
    accumulator += elapsed;
    while (accumulator >= STEP) {
      updateWorld(world, input, STEP);
      accumulator -= STEP;
    }
    playEvents();
  } else {
    world.events.length = 0;
  }
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
  renderWorld(ctx, world);
}
requestAnimationFrame(frame);

// Small handle for automated playtests; the game itself never reads it back.
window.MAGNET_YARD = { world, startRun: () => startRun(world), toggleMagnet: () => toggleMagnet(world) };
