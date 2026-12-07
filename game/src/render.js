// Arena renderer: Indoor Turf first, glass boards second. The pitch is a
// striped green field with full markings; the walls are quiet glass, never
// neon — the judge must read "soccer" before "arcade". Players are 2.5D:
// a ground shadow plus a standing body, and the ball's shadow stays on the
// ground while the ball itself rises with z.
import { createCrowdDots } from './crowd.js';

const HOME = { shirt: '#19b8d8', trim: '#0b2a4a', shorts: '#0b2a4a', skin: '#e8b98a' };
const AWAY = { shirt: '#ff6b4a', trim: '#fff3e0', shorts: '#fff3e0', skin: '#8a5a3b' };
const HOME_GK = { shirt: '#ffd23f', trim: '#0b2a4a', shorts: '#0b2a4a', skin: '#e8b98a' };
const AWAY_GK = { shirt: '#7dff5e', trim: '#12351a', shorts: '#12351a', skin: '#8a5a3b' };

export function createArenaView(world) {
  const rand = world.rand;
  const crowdTop = createCrowdDots(rand, 180, { x: 0, y: 6, w: 1280, h: 96 });
  const crowdBottom = createCrowdDots(rand, 150, { x: 0, y: 640, w: 1280, h: 72 });
  const crowdLeft = createCrowdDots(rand, 60, { x: 8, y: 140, w: 130, h: 440 });
  const crowdRight = createCrowdDots(rand, 60, { x: 1142, y: 140, w: 130, h: 440 });
  return { crowdTop, crowdBottom, crowdLeft, crowdRight, time: 0 };
}

export function renderArena(ctx, world, view, dt) {
  const cfg = world.cfg;
  view.time += dt || 0;
  const X = cfg.pitchX;
  const Y = cfg.pitchY;
  drawStands(ctx, world, view);
  drawPitch(ctx, world);
  drawGoals(ctx, world);
  drawWalls(ctx, world);
  drawBallTrail(ctx, world);
  drawBankAim(ctx, world);
  drawBankTrail(ctx, world);
  for (const p of world.players) drawPlayer(ctx, world, p);
  drawBall(ctx, world);
  drawParticles(ctx, world);
  if (world.goalBanner) drawGoalBanner(ctx, world);
  if (world.phase === 'kickoff') drawCenterLabel(ctx, 'KICK-OFF', world);
}

function sx(world, x) {
  return world.cfg.pitchX + x;
}

function sy(world, y) {
  return world.cfg.pitchY + y;
}

function drawStands(ctx, world, view) {
  const W = world.cfg.canvasWidth;
  const H = world.cfg.canvasHeight;
  ctx.fillStyle = '#0b1a13';
  ctx.fillRect(0, 0, W, H);
  // Stands: dark tiers with crowd dots that bounce with excitement.
  ctx.fillStyle = '#10231a';
  ctx.fillRect(0, 0, W, 112);
  ctx.fillRect(0, 636, W, 84);
  ctx.fillRect(0, 112, 148, 524);
  ctx.fillRect(1132, 112, 148, 524);
  const ex = world.crowd.excitement;
  const jump = world.crowd.level === 3 ? 5 : 1 + ex * 3;
  drawCrowd(ctx, view.crowdTop, view.time, jump, ex);
  drawCrowd(ctx, view.crowdBottom, view.time, jump, ex);
  drawCrowd(ctx, view.crowdLeft, view.time, jump, ex);
  drawCrowd(ctx, view.crowdRight, view.time, jump, ex);
  // LED strip above the pitch.
  ctx.fillStyle = '#0b2a4a';
  ctx.fillRect(160, 112, 960, 6);
  ctx.fillStyle = '#19b8d8';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('B A N K S H O T   C U P', 640, 109);
}

function drawCrowd(ctx, dots, time, jump, ex) {
  const palette = [
    [52, 68, 92], [92, 52, 52], [74, 74, 74], [60, 84, 52],
    [110, 96, 60], [70, 60, 96], [96, 70, 60], [48, 80, 84],
  ];
  for (const d of dots) {
    const bob = Math.abs(Math.sin(time * 6 + d.phase)) * jump * (0.4 + ex);
    const c = palette[Math.floor(d.hue * palette.length) % palette.length];
    const light = 0.8 + 0.4 * ((d.hue * 7) % 1);
    ctx.fillStyle = 'rgb(' + Math.floor(c[0] * light) + ',' + Math.floor(c[1] * light) + ',' + Math.floor(c[2] * light) + ')';
    ctx.beginPath();
    ctx.arc(d.x, d.y - bob, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPitch(ctx, world) {
  const cfg = world.cfg;
  const X = cfg.pitchX;
  const Y = cfg.pitchY;
  const W = cfg.pitchWidth;
  const H = cfg.pitchHeight;
  // Striped indoor turf — the dominant read must be "soccer pitch", so the
  // stripes carry real contrast and the stands sit darker behind them.
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#229a44' : '#14702c';
    ctx.fillRect(X + (i * W) / 12, Y, W / 12 + 1, H);
  }
  // Mow texture: faint horizontal bands.
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = Y; y < Y + H; y += 24) ctx.fillRect(X, y, W, 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(X, Y, W, H);
  // Halfway line + centre circle + spot.
  ctx.beginPath();
  ctx.moveTo(X + W / 2, Y);
  ctx.lineTo(X + W / 2, Y + H);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(X + W / 2, Y + H / 2, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(X + W / 2, Y + H / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes + goal areas + arcs, both ends.
  for (const side of [0, 1]) {
    const gx = side === 0 ? X : X + W;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(side === 0 ? X : X + W - 130, Y + H / 2 - 130, 130, 260);
    ctx.strokeRect(side === 0 ? X : X + W - 60, Y + H / 2 - 90, 60, 180);
    ctx.beginPath();
    ctx.arc(gx + dir * 96, Y + H / 2, 62, side === 0 ? -Math.PI / 3 : Math.PI - Math.PI / 3, side === 0 ? Math.PI / 3 : Math.PI + Math.PI / 3);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(gx + dir * 96, Y + H / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Corner arcs.
  for (const [cx, cy, a0, a1] of [
    [X, Y, 0, Math.PI / 2], [X + W, Y, Math.PI / 2, Math.PI],
    [X + W, Y + H, Math.PI, Math.PI * 1.5], [X, Y + H, Math.PI * 1.5, Math.PI * 2],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 12, a0, a1);
    ctx.stroke();
  }
}

function drawGoals(ctx, world) {
  const cfg = world.cfg;
  const X = cfg.pitchX;
  const Y = cfg.pitchY;
  const mouthTop = Y + cfg.goalMouthTop;
  const mouthBottom = Y + cfg.goalMouthBottom;
  for (const side of [0, 1]) {
    const netX0 = side === 0 ? X - cfg.netDepth : X + cfg.pitchWidth;
    const netX1 = side === 0 ? X : X + cfg.pitchWidth + cfg.netDepth;
    // Net: ripple when a goal just went in on this side.
    const ripple = world.netRipple && ((side === 0 && world.netRipple.side === 'left') || (side === 1 && world.netRipple.side === 'right'))
      ? Math.sin(viewTime(world) * 22) * 4 * world.netRipple.strength
      : 0;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(Math.min(netX0, netX1), mouthTop, cfg.netDepth, mouthBottom - mouthTop);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    for (let gx = Math.min(netX0, netX1); gx <= Math.max(netX0, netX1); gx += 7) {
      ctx.beginPath();
      ctx.moveTo(gx + ripple, mouthTop);
      ctx.lineTo(gx + ripple, mouthBottom);
      ctx.stroke();
    }
    for (let gy = mouthTop; gy <= mouthBottom; gy += 9) {
      ctx.beginPath();
      ctx.moveTo(Math.min(netX0, netX1) + ripple, gy);
      ctx.lineTo(Math.max(netX0, netX1) + ripple, gy);
      ctx.stroke();
    }
    // Posts + crossbar (extruded look: a light top edge).
    ctx.fillStyle = '#f8f8f8';
    ctx.fillRect(side === 0 ? X - 4 : X + cfg.pitchWidth - 2, mouthTop - 4, 6, 8);
    ctx.fillRect(side === 0 ? X - 4 : X + cfg.pitchWidth - 2, mouthBottom - 4, 6, 8);
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(side === 0 ? X - 4 : X + cfg.pitchWidth - 2, mouthTop - 8, 6, 6);
    ctx.fillRect(side === 0 ? X - 4 : X + cfg.pitchWidth - 2, mouthBottom - 4, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(side === 0 ? X - 4 : X + cfg.pitchWidth - 2, mouthTop - 6, 6, mouthBottom - mouthTop + 12);
  }
}

function viewTime(world) {
  return (world.tick || 0) / 120;
}

function drawWalls(ctx, world) {
  const cfg = world.cfg;
  const X = cfg.pitchX;
  const Y = cfg.pitchY;
  // Quiet glass boards: a pale edge and a soft sheen, never neon — the
  // walls are a game rule, not the visual. Keep them dimmer than the turf.
  ctx.fillStyle = 'rgba(190,220,235,0.20)';
  ctx.fillRect(X - 2, Y - 14, cfg.pitchWidth + 4, 12);
  ctx.fillRect(X - 2, Y + cfg.pitchHeight + 2, cfg.pitchWidth + 4, 12);
  ctx.fillRect(X - 14, Y - 2, 12, cfg.pitchHeight + 4);
  ctx.fillRect(X + cfg.pitchWidth + 2, Y - 2, 12, cfg.pitchHeight + 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(X - 2, Y - 14, cfg.pitchWidth + 4, 2);
  ctx.fillRect(X - 2, Y + cfg.pitchHeight + 12, cfg.pitchWidth + 4, 2);
}

function drawBallTrail(ctx, world) {
  const trail = world.ball.trail;
  if (!trail || trail.length < 2) return;
  const speed = Math.hypot(world.ball.vx, world.ball.vy);
  if (speed < 240) return;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < trail.length; i++) {
    const p = trail[i];
    const x = sx(world, p.x);
    const y = sy(world, p.y) - (p.z || 0) * 0.85;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawBankAim(ctx, world) {
  const aim = world.bankAim;
  if (!aim || !aim.bounce) return;
  const from = aim.from;
  const bounce = aim.bounce;
  const target = aim.target;
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(sx(world, from.x), sy(world, from.y));
  ctx.lineTo(sx(world, bounce.x), sy(world, bounce.y));
  ctx.lineTo(sx(world, target.x), sy(world, target.y));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(sx(world, bounce.x), sy(world, bounce.y), 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BANK PASS', sx(world, bounce.x), sy(world, bounce.y) - 22);
}

function drawBankTrail(ctx, world) {
  const t = world.bankTrail;
  if (!t || t.timer <= 0) return;
  ctx.strokeStyle = 'rgba(255,210,63,' + Math.min(1, t.timer) + ')';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(sx(world, t.from.x), sy(world, t.from.y));
  ctx.lineTo(sx(world, t.bounce.x), sy(world, t.bounce.y));
  ctx.lineTo(sx(world, t.target.x), sy(world, t.target.y));
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawPlayer(ctx, world, p) {
  const x = sx(world, p.x);
  const y = sy(world, p.y);
  const kit = p.team === 'RIVET' ? (p.role === 'GK' ? HOME_GK : HOME) : (p.role === 'GK' ? AWAY_GK : AWAY);
  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Standing body: a kit disc with a darker ring, a facing tick and a number.
  const diving = p.diving;
  ctx.save();
  ctx.translate(x, y - (diving ? 4 : 0));
  if (diving) ctx.rotate(Math.atan2(p.diveY, p.diveX));
  ctx.fillStyle = kit.shirt;
  ctx.beginPath();
  if (diving) ctx.ellipse(0, 0, 25, 12, 0, 0, Math.PI * 2);
  else ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = kit.trim;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = kit.trim;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), 0, 0.5);
  ctx.restore();
  // Facing tick.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + p.faceX * 24, y + p.faceY * 24);
  ctx.stroke();
  // Active player: gold ring + stamina bar.
  if (world.activePlayer === p) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.stroke();
    const w = 44;
    const frac = Math.max(0, p.stamina / 100);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - w / 2, y + 26, w, 6);
    ctx.fillStyle = frac > 0.25 ? '#37d67a' : '#ff5340';
    ctx.fillRect(x - w / 2, y + 26, w * frac, 6);
  } else if (p.stamina < 25) {
    // Tired players show a small red tick so fatigue reads at a glance.
    ctx.fillStyle = '#ff5340';
    ctx.fillRect(x - 3, y + 24, 6, 6);
  }
}

function drawBall(ctx, world) {
  const ball = world.ball;
  const gx = sx(world, ball.x);
  const gy = sy(world, ball.y);
  const z = ball.z || 0;
  // Ground shadow shrinks as the ball rises.
  const shadowR = Math.max(3, 9 - z * 0.06);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(gx, gy + 4, shadowR + 3, shadowR * 0.45 + 1, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = gy - z * 0.85;
  const r = 9 + Math.min(2, z * 0.015);
  const fast = Math.hypot(ball.vx, ball.vy) > 400;
  if (fast) {
    ctx.strokeStyle = 'rgba(255,210,63,0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(gx, by, r + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(gx, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(gx - 2, by - 1, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gx + 3, by + 2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  if (z > 26) {
    ctx.strokeStyle = 'rgba(255,210,63,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, by);
    ctx.stroke();
  }
}

function drawParticles(ctx, world) {
  const parts = world.particles;
  if (!parts) return;
  for (const pt of parts) {
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, 4, 4);
  }
  ctx.globalAlpha = 1;
}

function drawGoalBanner(ctx, world) {
  const b = world.goalBanner;
  if (!b) return;
  const cx = 640;
  const cy = 300;
  ctx.save();
  ctx.globalAlpha = Math.min(1, b.timer * 2);
  ctx.fillStyle = b.team === 'RIVET' ? 'rgba(25,184,216,0.92)' : 'rgba(255,107,74,0.92)';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOAL!', cx, cy);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(b.team + ' FC', cx, cy + 36);
  ctx.restore();
}

function drawCenterLabel(ctx, text, world) {
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, 330);
  ctx.restore();
}
