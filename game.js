const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const restartButton = document.querySelector('#restart');

const keys = new Set();
const gravity = 0.72;
const friction = 0.82;
const level = {
  start: { x: 70, y: 410 },
  pearl: { x: 875, y: 95, r: 18 },
  platforms: [
    { x: 0, y: 500, w: 960, h: 40 },
    { x: 100, y: 420, w: 170, h: 22 },
    { x: 330, y: 365, w: 140, h: 22 },
    { x: 540, y: 305, w: 145, h: 22 },
    { x: 745, y: 238, w: 135, h: 22 },
    { x: 622, y: 160, w: 110, h: 20 },
    { x: 810, y: 128, w: 110, h: 20 },
    { x: 215, y: 285, w: 105, h: 18 },
  ],
  spikes: [
    { x: 292, y: 480, w: 34, h: 20 },
    { x: 478, y: 480, w: 34, h: 20 },
    { x: 696, y: 480, w: 34, h: 20 },
    { x: 410, y: 345, w: 34, h: 20 },
    { x: 648, y: 285, w: 34, h: 20 },
  ],
  bubbles: [
    { x: 160, y: 385, got: false }, { x: 382, y: 330, got: false },
    { x: 588, y: 270, got: false }, { x: 784, y: 205, got: false },
    { x: 666, y: 124, got: false }, { x: 862, y: 92, got: false }
  ]
};

let player, cameraShake, won, deaths, collected, time;
function reset(full = false) {
  player = { x: level.start.x, y: level.start.y, w: 34, h: 34, vx: 0, vy: 0, grounded: false, face: 1 };
  cameraShake = 0;
  won = false;
  collected = 0;
  time = 0;
  level.bubbles.forEach(b => b.got = false);
  if (full) deaths = 0;
}
deaths = 0; reset();

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function respawn() { deaths++; cameraShake = 18; reset(); }
function jumpPressed() { return keys.has(' ') || keys.has('arrowup') || keys.has('w'); }
function leftPressed() { return keys.has('arrowleft') || keys.has('a'); }
function rightPressed() { return keys.has('arrowright') || keys.has('d'); }

function update() {
  time++;
  if (won) return;
  const accel = 0.78;
  if (leftPressed()) { player.vx -= accel; player.face = -1; }
  if (rightPressed()) { player.vx += accel; player.face = 1; }
  player.vx *= friction;
  player.vx = Math.max(-7.2, Math.min(7.2, player.vx));
  if (jumpPressed() && player.grounded) {
    player.vy = -14.2;
    player.grounded = false;
  }
  player.vy += gravity;
  player.vy = Math.min(18, player.vy);

  player.x += player.vx;
  for (const p of level.platforms) {
    if (rectsOverlap(player, p)) {
      if (player.vx > 0) player.x = p.x - player.w;
      if (player.vx < 0) player.x = p.x + p.w;
      player.vx = 0;
    }
  }

  player.y += player.vy;
  player.grounded = false;
  for (const p of level.platforms) {
    if (rectsOverlap(player, p)) {
      if (player.vy > 0) { player.y = p.y - player.h; player.grounded = true; }
      if (player.vy < 0) player.y = p.y + p.h;
      player.vy = 0;
    }
  }

  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
  if (player.y > canvas.height + 100) respawn();
  for (const s of level.spikes) if (rectsOverlap(player, s)) respawn();

  for (const b of level.bubbles) {
    if (!b.got && Math.hypot(player.x + player.w / 2 - b.x, player.y + player.h / 2 - b.y) < 30) {
      b.got = true; collected++;
    }
  }
  if (Math.hypot(player.x + player.w / 2 - level.pearl.x, player.y + player.h / 2 - level.pearl.y) < 34) won = true;
  cameraShake *= 0.84;
}

function drawCrayfish(x, y) {
  ctx.save();
  ctx.translate(x + player.w / 2, y + player.h / 2);
  ctx.scale(player.face, 1);
  ctx.fillStyle = '#ff6b6b';
  ctx.strokeStyle = '#49131f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 3, 18, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff8e72';
  ctx.beginPath(); ctx.arc(11, -4, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(14, -8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffb4a2';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-8, 11); ctx.lineTo(-19, 18); ctx.moveTo(5, 13); ctx.lineTo(-4, 22); ctx.stroke();
  ctx.strokeStyle = '#ff6b6b';
  ctx.beginPath(); ctx.moveTo(16, 3); ctx.quadraticCurveTo(30, -10, 38, -2); ctx.moveTo(14, 8); ctx.quadraticCurveTo(31, 16, 38, 6); ctx.stroke();
  ctx.restore();
}

function draw() {
  const shakeX = (Math.random() - .5) * cameraShake;
  const shakeY = (Math.random() - .5) * cameraShake;
  ctx.save(); ctx.translate(shakeX, shakeY);
  const grd = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grd.addColorStop(0, '#0c2b48'); grd.addColorStop(.7, '#061628'); grd.addColorStop(1, '#020812');
  ctx.fillStyle = grd; ctx.fillRect(-20, -20, canvas.width + 40, canvas.height + 40);

  ctx.globalAlpha = .22;
  for (let i = 0; i < 70; i++) {
    const x = (i * 137 + time * (i % 5 + 1) * .08) % canvas.width;
    const y = (i * 83 + Math.sin(time / 50 + i) * 8) % canvas.height;
    ctx.beginPath(); ctx.arc(x, y, (i % 4) + 1, 0, Math.PI * 2); ctx.fillStyle = '#aef7ff'; ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const p of level.platforms) {
    ctx.fillStyle = '#204a64'; ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#4dd6c8'; ctx.fillRect(p.x, p.y, p.w, 5);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(p.x, p.y + p.h - 5, p.w, 5);
  }
  for (const s of level.spikes) {
    ctx.fillStyle = '#ff3d5a';
    ctx.beginPath();
    ctx.moveTo(s.x, s.y + s.h); ctx.lineTo(s.x + s.w / 2, s.y); ctx.lineTo(s.x + s.w, s.y + s.h); ctx.closePath(); ctx.fill();
  }
  for (const b of level.bubbles) if (!b.got) {
    const pulse = Math.sin(time / 12 + b.x) * 2;
    ctx.strokeStyle = '#91f7ff'; ctx.lineWidth = 3; ctx.globalAlpha = .82;
    ctx.beginPath(); ctx.arc(b.x, b.y, 10 + pulse, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }

  const pearlGlow = 10 + Math.sin(time / 14) * 4;
  ctx.shadowColor = '#fff1a8'; ctx.shadowBlur = 28 + pearlGlow;
  ctx.fillStyle = '#fff1a8'; ctx.beginPath(); ctx.arc(level.pearl.x, level.pearl.y, level.pearl.r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  drawCrayfish(player.x, player.y);
  ctx.fillStyle = '#e8f8ff'; ctx.font = '700 20px system-ui';
  ctx.fillText(`Bubbles ${collected}/${level.bubbles.length}`, 24, 36);
  ctx.fillText(`Deaths ${deaths}`, 24, 64);
  if (won) {
    ctx.fillStyle = 'rgba(1, 8, 16, .72)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff1a8'; ctx.font = '900 54px system-ui'; ctx.fillText('Pearl secured!', canvas.width / 2, 230);
    ctx.fillStyle = '#d6f8ff'; ctx.font = '700 24px system-ui'; ctx.fillText(`Bubbles: ${collected}/${level.bubbles.length} · Deaths: ${deaths}`, canvas.width / 2, 278);
    ctx.font = '600 18px system-ui'; ctx.fillText('Press R to play again', canvas.width / 2, 318);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

function loop() { update(); draw(); requestAnimationFrame(loop); }
window.addEventListener('keydown', e => { keys.add(e.key.toLowerCase()); if (e.key.toLowerCase() === 'r') reset(true); });
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
restartButton.addEventListener('click', () => reset(true));
loop();
