// World simulation: swinging magnet pendulum, falling crates, docks, lives and waves.
import {
  BOMB_KIND, CRATE_KINDS, CRATE_SIZE, GOLD_KIND, GROUND_Y, JIB_Y, MAGNET_REACH,
  START_LIVES, VIEW, comboMultiplier, dockIndexAt, waveTuning,
} from './config.js';
import { makeRandom } from './random.js';

let nextCrateId = 1;

export function makeCrate(kindIndex, x, y, fallSpeed, windPush) {
  const kind = kindIndex === 'gold' ? GOLD_KIND : kindIndex === 'bomb' ? BOMB_KIND : CRATE_KINDS[kindIndex];
  return {
    id: nextCrateId++,
    kind,
    kindIndex,
    x, y,
    vx: windPush,
    vy: fallSpeed,
    angle: 0,
    spin: 0,
    state: 'falling', // falling | carried | dropped | gone
    wobble: 0,
  };
}

export function createWorld(seed) {
  return {
    rng: makeRandom(seed),
    mode: 'title', // title | playing | paused | over
    time: 0,
    score: 0,
    lives: START_LIVES,
    wave: 1,
    combo: 0,
    bestCombo: 0,
    deliveredThisWave: 0,
    totalDelivered: 0,
    wind: 0,
    windTimer: 0,
    spawnTimer: 0.6,
    banner: '',
    bannerTimer: 0,
    shake: 0,
    flash: 0,
    trolley: { x: VIEW.width / 2, vx: 0 },
    cable: { length: 250, angle: 0, angularVelocity: 0 },
    magnetOn: false,
    carried: null,
    crates: [],
    particles: [],
    floaters: [],
    events: [],
  };
}

export function magnetPosition(world) {
  const pivotX = world.trolley.x;
  const pivotY = JIB_Y + 26;
  return {
    x: pivotX + Math.sin(world.cable.angle) * world.cable.length,
    y: pivotY + Math.cos(world.cable.angle) * world.cable.length,
    pivotX,
    pivotY,
  };
}

export function startRun(world) {
  const rng = world.rng;
  Object.assign(world, createWorld(1));
  world.rng = rng;
  world.mode = 'playing';
  world.banner = 'WAVE 1';
  world.bannerTimer = 1.6;
  world.events.push('wave');
}

function addFloater(world, x, y, text, colour, size = 34) {
  world.floaters.push({ x, y, text, colour, size, life: 1.25 });
}

function burst(world, x, y, colour, count = 16, speed = 190) {
  for (let i = 0; i < count; i += 1) {
    const angle = world.rng.range(0, Math.PI * 2);
    const velocity = world.rng.range(speed * 0.3, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 70,
      life: world.rng.range(0.35, 0.8),
      size: world.rng.range(3, 8),
      colour,
    });
  }
}

function loseLife(world, x, y, reason) {
  world.lives -= 1;
  world.combo = 0;
  world.shake = Math.max(world.shake, 0.45);
  world.flash = 0.35;
  addFloater(world, x, y - 46, reason, '#e63b2e', 38);
  world.events.push('crash');
  if (world.lives <= 0) {
    world.mode = 'over';
    world.events.push('over');
  }
}

function spawnCrate(world) {
  const tuning = waveTuning(world.wave);
  const roll = world.rng.next();
  const x = world.rng.range(90, VIEW.width - 90);
  let kindIndex = world.rng.int(0, 3);
  let fallSpeed = tuning.fallSpeed * world.rng.range(0.9, 1.12);
  if (roll < tuning.bombChance) {
    kindIndex = 'bomb';
    fallSpeed *= 0.92;
  } else if (roll < tuning.bombChance + tuning.goldChance) {
    kindIndex = 'gold';
    fallSpeed *= 1.55;
  }
  const crate = makeCrate(kindIndex, x, JIB_Y + 44, fallSpeed, world.wind * 0.35);
  crate.wobble = world.rng.range(0, Math.PI * 2);
  world.crates.push(crate);
}

function tryGrab(world) {
  const magnet = magnetPosition(world);
  let best = null;
  let bestDistance = MAGNET_REACH;
  for (const crate of world.crates) {
    if (crate.state !== 'falling' && crate.state !== 'dropped') continue;
    const distance = Math.hypot(crate.x - magnet.x, crate.y - (magnet.y + 30));
    if (distance < bestDistance) { best = crate; bestDistance = distance; }
  }
  if (!best) return;
  if (best.kindIndex === 'bomb') {
    best.state = 'gone';
    burst(world, best.x, best.y, '#ff8a1e', 30, 300);
    burst(world, best.x, best.y, '#23272e', 18, 220);
    world.events.push('boom');
    loseLife(world, best.x, best.y, 'BOMB! -1 LIFE');
    return;
  }
  best.state = 'carried';
  best.vx = 0;
  best.vy = 0;
  world.carried = best;
  world.events.push('grab');
  burst(world, magnet.x, magnet.y + 34, '#ffd23f', 8, 120);
}

function releaseCarried(world) {
  const crate = world.carried;
  if (!crate) return;
  const magnet = magnetPosition(world);
  crate.state = 'dropped';
  crate.vx = world.trolley.vx * 0.55 + Math.cos(world.cable.angle) * world.cable.angularVelocity * world.cable.length * 0.7;
  crate.vy = 40;
  crate.x = magnet.x;
  crate.y = magnet.y + 62;
  world.carried = null;
  world.events.push('release');
}

export function toggleMagnet(world) {
  if (world.mode !== 'playing') return;
  if (world.carried) {
    releaseCarried(world);
    world.magnetOn = false;
    return;
  }
  world.magnetOn = !world.magnetOn;
  if (world.magnetOn) tryGrab(world);
}

function settleDroppedCrate(world, crate) {
  const dock = dockIndexAt(crate.x);
  if (crate.kindIndex === 'gold') {
    const points = 500 * comboMultiplier(world.combo);
    world.score += points;
    world.combo += 1;
    world.bestCombo = Math.max(world.bestCombo, world.combo);
    world.deliveredThisWave += 1;
    world.totalDelivered += 1;
    addFloater(world, crate.x, GROUND_Y - 40, `GOLD +${points}`, '#b97d00', 42);
    burst(world, crate.x, GROUND_Y - 10, '#ffc61a', 26, 240);
    world.events.push('gold');
    return;
  }
  if (dock === crate.kindIndex) {
    const points = 100 * comboMultiplier(world.combo);
    world.score += points;
    world.combo += 1;
    world.bestCombo = Math.max(world.bestCombo, world.combo);
    world.deliveredThisWave += 1;
    world.totalDelivered += 1;
    const mult = comboMultiplier(world.combo);
    addFloater(world, crate.x, GROUND_Y - 40, mult > 1 ? `+${points}  COMBO x${mult}` : `+${points}`, crate.kind.edge, 38);
    burst(world, crate.x, GROUND_Y - 10, crate.kind.face, 20, 210);
    world.events.push('deliver');
    return;
  }
  world.combo = 0;
  addFloater(world, crate.x, GROUND_Y - 40, 'WRONG DOCK!', '#e63b2e', 36);
  burst(world, crate.x, GROUND_Y - 8, '#8a8f98', 14, 170);
  world.events.push('wrong');
}

function crateHitsGround(world, crate) {
  crate.state = 'gone';
  if (crate.kindIndex === 'bomb') {
    // A bomb left alone thuds into the sand pit and defuses: safe play pays a token.
    world.score += 10;
    addFloater(world, crate.x, GROUND_Y - 34, 'DEFUSED +10', '#2b6cb0', 28);
    burst(world, crate.x, GROUND_Y - 6, '#c9b18a', 12, 130);
    world.events.push('release');
    return;
  }
  if (crate.state === 'gone' && crate.wasDropped) { settleDroppedCrate(world, crate); return; }
  if (crate.kindIndex === 'gold') {
    world.combo = 0;
    addFloater(world, crate.x, GROUND_Y - 40, 'GOLD LOST', '#b97d00', 36);
    burst(world, crate.x, GROUND_Y - 8, '#ffc61a', 16, 180);
    world.events.push('wrong');
    return;
  }
  burst(world, crate.x, GROUND_Y - 8, crate.kind.face, 20, 200);
  loseLife(world, crate.x, GROUND_Y - 20, 'MISSED! -1 LIFE');
}

function updateCrane(world, input, dt) {
  const axis = input.driveAxis();
  if (axis !== 0) {
    world.trolley.vx += axis * 1500 * dt;
  } else if (input.pointer.active) {
    const wanted = Math.max(-560, Math.min(560, (input.pointer.x - world.trolley.x) * 6));
    world.trolley.vx += (wanted - world.trolley.vx) * Math.min(1, dt * 7);
  } else {
    world.trolley.vx *= Math.max(0, 1 - dt * 3.2);
  }
  world.trolley.vx = Math.max(-620, Math.min(620, world.trolley.vx));
  const previousX = world.trolley.x;
  world.trolley.x = Math.max(110, Math.min(VIEW.width - 110, world.trolley.x + world.trolley.vx * dt));
  const pivotAcceleration = dt > 0 ? (world.trolley.vx - (world.trolley.x - previousX) / dt) : 0;

  const cableAxis = input.cableAxis();
  world.cable.length = Math.max(120, Math.min(430, world.cable.length + cableAxis * 300 * dt));

  // Pendulum: gravity restores, trolley acceleration and wind push the swing.
  const gravity = 980;
  const windTorque = world.wind * 0.55;
  const angularAcceleration = (-gravity * Math.sin(world.cable.angle)
    - pivotAcceleration * 0.35 * Math.cos(world.cable.angle)
    + windTorque * Math.cos(world.cable.angle)) / world.cable.length;
  world.cable.angularVelocity += angularAcceleration * dt;
  world.cable.angularVelocity *= Math.max(0, 1 - dt * 0.22);
  world.cable.angle += world.cable.angularVelocity * dt;
  world.cable.angle = Math.max(-0.85, Math.min(0.85, world.cable.angle));
}

function updateCrates(world, dt) {
  const magnet = magnetPosition(world);
  for (const crate of world.crates) {
    if (crate.state === 'gone') continue;
    if (crate.state === 'carried') {
      crate.x = magnet.x;
      crate.y = magnet.y + 62;
      crate.angle = world.cable.angle * 0.8;
      continue;
    }
    crate.wasDropped = crate.state === 'dropped';
    if (crate.state === 'falling') {
      crate.vx += (world.wind - crate.vx) * Math.min(1, dt * 0.7);
      crate.x += crate.vx * dt;
      crate.y += crate.vy * dt;
      crate.angle = Math.sin(world.time * 2.2 + crate.wobble) * 0.09;
      // A live magnet pulls a near crate in, so a good swing still catches.
      if (world.magnetOn && !world.carried && crate.kindIndex !== 'bomb') {
        const dx = magnet.x - crate.x;
        const dy = magnet.y + 34 - crate.y;
        const distance = Math.hypot(dx, dy);
        if (distance < MAGNET_REACH + 46 && distance > 1) {
          crate.x += (dx / distance) * 260 * dt;
          crate.y += (dy / distance) * 260 * dt;
        }
        if (distance < 52) tryGrab(world);
      }
      // Even switched off, flying a bomb into the magnet is a hit.
      if (crate.kindIndex === 'bomb' && Math.hypot(crate.x - magnet.x, crate.y - magnet.y) < 52) {
        crate.state = 'gone';
        burst(world, crate.x, crate.y, '#ff8a1e', 30, 300);
        world.events.push('boom');
        loseLife(world, crate.x, crate.y, 'BOMB HIT! -1 LIFE');
        continue;
      }
    } else if (crate.state === 'dropped') {
      crate.vy += 1250 * dt;
      crate.x += crate.vx * dt;
      crate.y += crate.vy * dt;
      crate.angle += crate.vx * dt * 0.0016;
    }
    crate.x = Math.max(34, Math.min(VIEW.width - 34, crate.x));
    if (crate.y + CRATE_SIZE / 2 >= GROUND_Y) {
      crate.y = GROUND_Y - CRATE_SIZE / 2;
      crateHitsGround(world, crate);
    }
  }
  world.crates = world.crates.filter((crate) => crate.state !== 'gone');
  if (world.carried && !world.crates.includes(world.carried)) world.carried = null;
}

function updateEffects(world, dt) {
  for (const particle of world.particles) {
    particle.life -= dt;
    particle.vy += 520 * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
  }
  world.particles = world.particles.filter((particle) => particle.life > 0);
  for (const floater of world.floaters) {
    floater.life -= dt;
    floater.y -= 46 * dt;
  }
  world.floaters = world.floaters.filter((floater) => floater.life > 0);
  world.shake = Math.max(0, world.shake - dt);
  world.flash = Math.max(0, world.flash - dt);
  world.bannerTimer = Math.max(0, world.bannerTimer - dt);
}

export function updateWorld(world, input, dt) {
  world.time += dt;
  updateEffects(world, dt);
  if (world.mode !== 'playing') return;

  const tuning = waveTuning(world.wave);
  world.windTimer -= dt;
  if (world.windTimer <= 0) {
    world.windTimer = world.rng.range(3.2, 5.4);
    world.wind = tuning.wind === 0 ? 0 : world.rng.range(-tuning.wind, tuning.wind);
  }
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    world.spawnTimer = tuning.spawnEvery * world.rng.range(0.82, 1.18);
    spawnCrate(world);
  }

  updateCrane(world, input, dt);
  updateCrates(world, dt);

  if (world.deliveredThisWave >= tuning.deliveriesToClear && world.mode === 'playing') {
    world.wave += 1;
    world.deliveredThisWave = 0;
    world.banner = world.wave >= 3 ? `WAVE ${world.wave} — WIND RISING` : `WAVE ${world.wave}`;
    world.bannerTimer = 1.9;
    world.score += 250;
    addFloater(world, VIEW.width / 2, 250, 'WAVE BONUS +250', '#0d5c2e', 40);
    world.events.push('wave');
  }
}
