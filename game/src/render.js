// Canvas rendering: bright construction yard, huge crane, oversized arcade HUD.
import { CRATE_KINDS, CRATE_SIZE, GROUND_Y, HUD_HEIGHT, JIB_Y, VIEW, comboMultiplier, dockRect } from './config.js';
import { magnetPosition } from './world.js';

const INK = '#17202b';
const CRANE = '#ffb400';
const CRANE_DARK = '#c47f00';

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function boldText(ctx, text, x, y, size, colour, align = 'center', weight = 900) {
  ctx.font = `${weight} ${size}px "Arial Black", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 9);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(23,32,43,0.9)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
}

function drawSky(ctx, world) {
  const gradient = ctx.createLinearGradient(0, HUD_HEIGHT, 0, GROUND_Y);
  gradient.addColorStop(0, '#8fdcff');
  gradient.addColorStop(0.55, '#c9f2ff');
  gradient.addColorStop(1, '#fff3c4');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, HUD_HEIGHT, VIEW.width, GROUND_Y - HUD_HEIGHT);
  // Sun with rays, top right behind the jib.
  ctx.save();
  ctx.translate(1160, 196);
  ctx.strokeStyle = 'rgba(255,183,0,0.55)';
  ctx.lineWidth = 7;
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 + world.time * 0.05;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 58, Math.sin(angle) * 58);
    ctx.lineTo(Math.cos(angle) * 82, Math.sin(angle) * 82);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e09c00';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
  // Clouds drift with the wind so gusts are visible before they bite.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const drift = (world.time * (6 + world.wind * 0.7)) % 1500;
  for (const [baseX, y, scale] of [[140, 205, 1], [520, 175, 0.75], [900, 225, 0.9], [300, 300, 0.6]]) {
    const x = ((baseX + drift) % 1500) - 110;
    ctx.beginPath();
    ctx.ellipse(x, y, 74 * scale, 27 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 48 * scale, y + 8 * scale, 48 * scale, 21 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 52 * scale, y + 8 * scale, 52 * scale, 22 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant half-built towers, pale so crates stay the loudest thing on screen.
  ctx.fillStyle = 'rgba(120,165,190,0.4)';
  for (const [x, w, h] of [[24, 120, 300], [196, 86, 210], [1006, 104, 260], [1150, 110, 350]]) {
    ctx.fillRect(x, GROUND_Y - h, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let row = 0; row < h / 44; row += 1) {
      for (let col = 0; col < w / 30; col += 1) ctx.fillRect(x + 12 + col * 30, GROUND_Y - h + 16 + row * 44, 16, 22);
    }
    ctx.fillStyle = 'rgba(120,165,190,0.4)';
  }
}

function drawCrane(ctx, world) {
  // Tower lattice on the left, from the ground to the jib.
  ctx.strokeStyle = CRANE_DARK;
  ctx.lineWidth = 9;
  ctx.strokeRect(52, JIB_Y - 6, 56, GROUND_Y - JIB_Y + 6);
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let y = JIB_Y; y < GROUND_Y - 40; y += 52) {
    ctx.moveTo(52, y);
    ctx.lineTo(108, y + 52);
    ctx.moveTo(108, y);
    ctx.lineTo(52, y + 52);
  }
  ctx.stroke();
  ctx.fillStyle = CRANE;
  ctx.fillRect(38, GROUND_Y - 18, 84, 18);
  // Operator cab.
  roundedRect(ctx, 104, JIB_Y - 44, 66, 52, 8);
  ctx.fillStyle = '#fff7dd';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#57b6e8';
  ctx.fillRect(114, JIB_Y - 36, 46, 30);
  // The huge yellow jib across the whole yard, with truss diagonals.
  ctx.fillStyle = CRANE;
  ctx.fillRect(30, JIB_Y - 26, VIEW.width - 60, 30);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(30, JIB_Y - 26, VIEW.width - 60, 30);
  ctx.strokeStyle = CRANE_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = 46; x < VIEW.width - 70; x += 56) {
    ctx.moveTo(x, JIB_Y + 4);
    ctx.lineTo(x + 56, JIB_Y - 26);
  }
  ctx.stroke();
  // Tie bars from the tower peak and a counterweight block.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(80, JIB_Y - 74);
  ctx.lineTo(VIEW.width - 60, JIB_Y - 22);
  ctx.moveTo(80, JIB_Y - 74);
  ctx.lineTo(34, JIB_Y - 22);
  ctx.stroke();
  ctx.fillStyle = CRANE;
  ctx.fillRect(66, JIB_Y - 78, 28, 54);
  ctx.strokeRect(66, JIB_Y - 78, 28, 54);
  ctx.fillStyle = '#3a4149';
  ctx.fillRect(18, JIB_Y + 8, 54, 64);
  ctx.strokeRect(18, JIB_Y + 8, 54, 64);
  // Drop chutes the crates fall from.
  for (const x of [300, 640, 980]) {
    ctx.fillStyle = '#3a4149';
    ctx.beginPath();
    ctx.moveTo(x - 44, JIB_Y + 6);
    ctx.lineTo(x + 44, JIB_Y + 6);
    ctx.lineTo(x + 26, JIB_Y + 42);
    ctx.lineTo(x - 26, JIB_Y + 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Trolley riding the jib.
  const trolleyX = world.trolley.x;
  roundedRect(ctx, trolleyX - 44, JIB_Y - 34, 88, 46, 9);
  ctx.fillStyle = '#e63b2e';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  for (const dx of [-26, 26]) {
    ctx.beginPath();
    ctx.arc(trolleyX + dx, JIB_Y - 11, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  boldText(ctx, 'MAGNET', trolleyX, JIB_Y - 24, 15, '#ffffff');
}

function drawCableAndMagnet(ctx, world) {
  const magnet = magnetPosition(world);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(magnet.pivotX, magnet.pivotY);
  ctx.lineTo(magnet.x, magnet.y - 26);
  ctx.stroke();
  ctx.save();
  ctx.translate(magnet.x, magnet.y);
  ctx.rotate(world.cable.angle * 0.85);
  // Horseshoe magnet: red body, white pole tips, dark outline.
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.fillStyle = '#e63b2e';
  ctx.beginPath();
  ctx.arc(0, -6, 36, Math.PI, 0);
  ctx.lineTo(36, 30);
  ctx.lineTo(13, 30);
  ctx.lineTo(13, -2);
  ctx.arc(0, -2, 13, 0, Math.PI, true);
  ctx.lineTo(-13, 30);
  ctx.lineTo(-36, 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-36, 16, 23, 14);
  ctx.fillRect(13, 16, 23, 14);
  ctx.strokeRect(-36, 16, 23, 14);
  ctx.strokeRect(13, 16, 23, 14);
  ctx.restore();
  if (world.magnetOn && !world.carried) {
    ctx.strokeStyle = `rgba(255,210,63,${0.55 + Math.sin(world.time * 9) * 0.3})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(magnet.x, magnet.y + 22, 58 + Math.sin(world.time * 9) * 7, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }
}

function drawShapeMark(ctx, shape, size, colour) {
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (shape === 'circle') ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
  else if (shape === 'triangle') { ctx.moveTo(0, -size * 0.34); ctx.lineTo(size * 0.34, size * 0.28); ctx.lineTo(-size * 0.34, size * 0.28); ctx.closePath(); }
  else if (shape === 'square') ctx.rect(-size * 0.27, -size * 0.27, size * 0.54, size * 0.54);
  else if (shape === 'diamond') { ctx.moveTo(0, -size * 0.38); ctx.lineTo(size * 0.3, 0); ctx.lineTo(0, size * 0.38); ctx.lineTo(-size * 0.3, 0); ctx.closePath(); }
  else if (shape === 'star') {
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? size * 0.4 : size * 0.17;
      const angle = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.fill();
}

function drawCrate(ctx, crate, world) {
  const size = crate.kindIndex === 'gold' ? CRATE_SIZE + 8 : CRATE_SIZE;
  ctx.save();
  ctx.translate(crate.x, crate.y);
  ctx.rotate(crate.angle);
  if (crate.kindIndex === 'bomb') {
    ctx.fillStyle = crate.kind.face;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 4, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(-8, -36, 16, 14);
    ctx.strokeRect(-8, -36, 16, 14);
    // Sparking fuse, brighter as it falls.
    const spark = 6 + Math.abs(Math.sin(world.time * 14 + crate.id)) * 8;
    ctx.strokeStyle = '#ff8a1e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.quadraticCurveTo(14, -48, 22, -42);
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(24, -42, spark * 0.55, 0, Math.PI * 2);
    ctx.fill();
    boldText(ctx, '!', 0, 6, 38, '#ffd23f');
  } else {
    roundedRect(ctx, -size / 2, -size / 2, size, size, 9);
    ctx.fillStyle = crate.kind.face;
    ctx.fill();
    ctx.strokeStyle = crate.kind.edge;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-size / 2 + 5, -size / 2 + 5);
    ctx.lineTo(size / 2 - 5, size / 2 - 5);
    ctx.moveTo(size / 2 - 5, -size / 2 + 5);
    ctx.lineTo(-size / 2 + 5, size / 2 - 5);
    ctx.stroke();
    drawShapeMark(ctx, crate.kind.shape, size, crate.kind.ink);
    if (crate.kindIndex === 'gold') boldText(ctx, '500', 0, size / 2 + 15, 19, '#9a6b00');
  }
  ctx.restore();
}

function drawDocks(ctx, world) {
  // Concrete yard floor with hazard stripes along the dock line.
  ctx.fillStyle = '#d8dde3';
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, GROUND_Y, VIEW.width, 14);
  ctx.clip();
  for (let x = -30; x < VIEW.width + 30; x += 44) {
    ctx.fillStyle = '#ffb400';
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 14);
    ctx.lineTo(x + 22, GROUND_Y);
    ctx.lineTo(x + 44, GROUND_Y);
    ctx.lineTo(x + 22, GROUND_Y + 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  const carriedKind = world.carried ? world.carried.kindIndex : null;
  for (let i = 0; i < 4; i += 1) {
    const dock = dockRect(i);
    const kind = CRATE_KINDS[i];
    const wanted = carriedKind === i || carriedKind === 'gold';
    roundedRect(ctx, dock.x, dock.y + 20, dock.width, dock.height - 28, 12);
    ctx.fillStyle = kind.face;
    ctx.globalAlpha = wanted ? 1 : 0.88;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = wanted ? '#ffffff' : kind.edge;
    ctx.lineWidth = wanted ? 7 : 5;
    ctx.stroke();
    ctx.save();
    ctx.translate(dock.x + 42, dock.y + 58);
    drawShapeMark(ctx, kind.shape, 54, '#ffffff');
    ctx.restore();
    boldText(ctx, kind.label, dock.x + dock.width / 2 + 22, dock.y + 58, 40, '#ffffff');
    boldText(ctx, 'DOCK', dock.x + dock.width / 2 + 22, dock.y + 88, 17, 'rgba(255,255,255,0.9)');
  }
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 34, size / 34);
  ctx.beginPath();
  ctx.moveTo(0, 13);
  ctx.bezierCurveTo(-22, -4, -15, -20, -6, -20);
  ctx.bezierCurveTo(-2, -20, 0, -16, 0, -12);
  ctx.bezierCurveTo(0, -16, 2, -20, 6, -20);
  ctx.bezierCurveTo(15, -20, 22, -4, 0, 13);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff4757' : 'rgba(255,255,255,0.22)';
  ctx.fill();
  ctx.strokeStyle = filled ? '#ffffff' : 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, world) {
  ctx.fillStyle = '#17202b';
  ctx.fillRect(0, 0, VIEW.width, HUD_HEIGHT);
  ctx.fillStyle = CRANE;
  ctx.fillRect(0, HUD_HEIGHT - 6, VIEW.width, 6);
  boldText(ctx, `WAVE ${world.wave}`, 26, HUD_HEIGHT / 2 - 2, 52, '#ffd23f', 'left');
  boldText(ctx, 'SCORE', VIEW.width / 2, 24, 24, '#9fd8ff');
  boldText(ctx, String(world.score), VIEW.width / 2, 60, 50, '#ffffff');
  const mult = comboMultiplier(world.combo);
  if (world.combo >= 2) {
    boldText(ctx, `COMBO x${mult}`, 842, 46, 36, '#7dff8a');
  }
  // Wind readout beside the wave, so gusts read as a rule, not bad luck.
  if (Math.abs(world.wind) > 6) {
    const arrow = world.wind > 0 ? 'WIND >>' : '<< WIND';
    boldText(ctx, arrow, 252, 46, 28, '#9fd8ff', 'left');
  }
  // Lives pill: label plus three huge hearts.
  roundedRect(ctx, VIEW.width - 332, 10, 312, 66, 33);
  ctx.fillStyle = '#232d3a';
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 4;
  ctx.stroke();
  boldText(ctx, 'LIVES', VIEW.width - 306, 44, 34, '#ffffff', 'left');
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, VIEW.width - 176 + i * 56, 46, 44, i < world.lives);
  }
}

function drawEffects(ctx, world) {
  for (const particle of world.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, particle.life * 1.8));
    ctx.fillStyle = particle.colour;
    ctx.fillRect(particle.x - particle.size / 2, particle.y - particle.size / 2, particle.size, particle.size);
  }
  ctx.globalAlpha = 1;
  for (const floater of world.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, floater.life));
    boldText(ctx, floater.text, floater.x, floater.y, floater.size, floater.colour);
  }
  ctx.globalAlpha = 1;
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(230,59,46,${world.flash * 0.55})`;
    ctx.fillRect(0, HUD_HEIGHT, VIEW.width, VIEW.height - HUD_HEIGHT);
  }
}

function drawBanner(ctx, world) {
  if (world.bannerTimer <= 0 || !world.banner) return;
  const scale = 1 + Math.max(0, world.bannerTimer - 1.55) * 0.7;
  ctx.save();
  ctx.translate(VIEW.width / 2, 268);
  ctx.scale(scale, scale);
  roundedRect(ctx, -360, -52, 720, 104, 20);
  ctx.fillStyle = 'rgba(23,32,43,0.88)';
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 6;
  ctx.stroke();
  boldText(ctx, world.banner, 0, 2, 56, '#ffd23f');
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(16,42,67,0.45)';
  ctx.fillRect(0, HUD_HEIGHT, VIEW.width, VIEW.height - HUD_HEIGHT);
  roundedRect(ctx, 190, 150, 900, 420, 28);
  ctx.fillStyle = 'rgba(255,251,235,0.96)';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.stroke();
  boldText(ctx, 'MAGNET YARD', VIEW.width / 2, 222, 92, '#ffb400');
  boldText(ctx, 'Catch each crate. Drop it in its colour dock.', VIEW.width / 2, 292, 34, INK);
  boldText(ctx, 'A/D or mouse: trolley    W/S: cable    SPACE: magnet', VIEW.width / 2, 348, 31, '#2470e0');
  boldText(ctx, 'Gold crate = 500.  Bombs: let them fall.  Miss = lose a life.', VIEW.width / 2, 398, 29, '#8f1d14');
  const pulse = 1 + Math.sin(world.time * 5) * 0.04;
  ctx.save();
  ctx.translate(VIEW.width / 2, 486);
  ctx.scale(pulse, pulse);
  roundedRect(ctx, -270, -40, 540, 80, 40);
  ctx.fillStyle = '#1fa855';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.stroke();
  boldText(ctx, 'PRESS ENTER TO START', 0, 2, 38, '#ffffff');
  ctx.restore();
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(16,22,33,0.62)';
  ctx.fillRect(0, HUD_HEIGHT, VIEW.width, VIEW.height - HUD_HEIGHT);
  roundedRect(ctx, 300, 168, 680, 392, 28);
  ctx.fillStyle = 'rgba(255,251,235,0.97)';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.stroke();
  boldText(ctx, 'GAME OVER', VIEW.width / 2, 240, 84, '#e63b2e');
  boldText(ctx, 'FINAL SCORE', VIEW.width / 2, 318, 36, '#2470e0');
  boldText(ctx, String(world.score), VIEW.width / 2, 386, 88, INK);
  boldText(ctx, `WAVE ${world.wave}   DELIVERED ${world.totalDelivered}   BEST COMBO ${world.bestCombo}`, VIEW.width / 2, 452, 30, '#0d5c2e');
  boldText(ctx, 'PRESS R OR ENTER — INSTANT RESTART', VIEW.width / 2, 512, 32, '#ffb400');
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(16,22,33,0.5)';
  ctx.fillRect(0, HUD_HEIGHT, VIEW.width, VIEW.height - HUD_HEIGHT);
  boldText(ctx, 'PAUSED', VIEW.width / 2, 330, 84, '#ffffff');
  boldText(ctx, 'P to resume', VIEW.width / 2, 400, 34, '#ffd23f');
}

export function renderWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const amount = world.shake * 18;
    ctx.translate(Math.sin(world.time * 91) * amount, Math.cos(world.time * 113) * amount * 0.6);
  }
  drawSky(ctx, world);
  drawDocks(ctx, world);
  drawCrane(ctx, world);
  for (const crate of world.crates) {
    if (crate.state !== 'carried') drawCrate(ctx, crate, world);
  }
  drawCableAndMagnet(ctx, world);
  if (world.carried) drawCrate(ctx, world.carried, world);
  drawEffects(ctx, world);
  ctx.restore();
  drawHud(ctx, world);
  drawBanner(ctx, world);
  if (world.mode === 'title') drawTitle(ctx, world);
  if (world.mode === 'over') drawGameOver(ctx, world);
  if (world.mode === 'paused') drawPaused(ctx);
}
