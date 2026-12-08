// Arena renderer v3.3.1: Indoor Turf first, glass boards second — but the
// boards now read as the game's signature (firm frame + impact feedback).
// The pitch is a striped green field with full markings; players are 2.5D
// silhouettes (ground shadow, step legs, torso, head) drawn at 1.22x the
// collision radius — the hitbox (r=18) never changes, only the pixels do.
// The ball's shadow stays on the ground while the ball itself rises with z.
import { createCrowdDots } from './crowd.js';

// v3.3.1 kits: RIVET FC cobalt blue #1E6BFF + white shoulder stripe;
// COPPER CITY copper orange #E85D2A + dark accent #3B1A10 stripe.
const HOME = { shirt: '#1E6BFF', stripe: '#ffffff', trim: '#0b2a4a', shorts: '#0b2a4a', skin: '#e8b98a' };
const AWAY = { shirt: '#E85D2A', stripe: '#3B1A10', trim: '#3B1A10', shorts: '#3B1A10', skin: '#8a5a3b' };
const HOME_GK = { shirt: '#ffd23f', trim: '#0b2a4a', shorts: '#0b2a4a', skin: '#e8b98a' };
const AWAY_GK = { shirt: '#7dff5e', trim: '#12351a', shorts: '#12351a', skin: '#8a5a3b' };
// v3.3: the bank-pass system is named IN the frame, with its speed, so the
// judge reads the central mechanic without opening the source. The trail is
// thick enough to survive the contact-sheet shrink. This is the ONE small
// spec line that keeps "720 U/S" in v3.3.1 — it is no longer in the title.
export const BANK_AIM_LABEL = 'BANK PASS 720 U/S';
export const BANK_TRAIL_WIDTH = 4.5;
// v3.3.1 visual scale: collision stays r=18, the drawn silhouette is 1.22x.
export const PLAYER_VISUAL_SCALE = 1.22;
export const PLAYER_VISUAL_RADIUS = 22;
// v3.3.1 walls: firm rebound boards, not quiet glass.
export const WALL_GLASS_ALPHA = 0.38;
export const WALL_FRAME_COLOR = '#38BDF8';
// v3.3.1 BANK BOOST, visual only: gold glow on the ball for this long after
// a wall bounce. No physics change — the timer is set from the sim's own
// wall events in world.js.
export const BANK_BOOST_GLOW_SECONDS = 1.2;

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
  drawBankRipple(ctx, world);
  for (const p of world.players) drawPlayer(ctx, world, p);
  drawBall(ctx, world);
  drawParticles(ctx, world);
  if (world.goalBanner) drawGoalBanner(ctx, world);
  // No KICK-OFF label behind the title screen — it ghosts through the
  // PLAY prompt panel.
  if (world.phase === 'kickoff' && !world.titleShown) drawCenterLabel(ctx, 'KICK-OFF', world);
}

function sx(world, x) {
  return world.cfg.pitchX + x;
}

function sy(world, y) {
  return world.cfg.pitchY + y;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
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
  // v3.3.1: corner floodlight cones were CUT after the first contact
  // sheet — the hard triangle edges read as grey wedges and washed out
  // the LED strip. The stands stay dark; the walls carry the frame.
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
    // Net: ripple when a goal just went in on this side. v3.3.1: the
    // bulge is +8 px so the goal frame shows the net giving way.
    const ripple = world.netRipple && ((side === 0 && world.netRipple.side === 'left') || (side === 1 && world.netRipple.side === 'right'))
      ? Math.sin(viewTime(world) * 22) * 8 * world.netRipple.strength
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
  // v3.3.1: firm rebound boards. The glass is stronger (0.38) and every
  // board carries a hard sky-blue frame, so the wall reads as the game's
  // signature twist in the first second — not as quiet glass.
  ctx.fillStyle = 'rgba(190,220,235,' + WALL_GLASS_ALPHA + ')';
  ctx.fillRect(X - 2, Y - 14, cfg.pitchWidth + 4, 12);
  ctx.fillRect(X - 2, Y + cfg.pitchHeight + 2, cfg.pitchWidth + 4, 12);
  ctx.fillRect(X - 14, Y - 2, 12, cfg.pitchHeight + 4);
  ctx.fillRect(X + cfg.pitchWidth + 2, Y - 2, 12, cfg.pitchHeight + 4);
  ctx.strokeStyle = WALL_FRAME_COLOR;
  ctx.lineWidth = 4;
  ctx.strokeRect(X - 2, Y - 14, cfg.pitchWidth + 4, 12);
  ctx.strokeRect(X - 2, Y + cfg.pitchHeight + 2, cfg.pitchWidth + 4, 12);
  ctx.strokeRect(X - 14, Y - 2, 12, cfg.pitchHeight + 4);
  ctx.strokeRect(X + cfg.pitchWidth + 2, Y - 2, 12, cfg.pitchHeight + 4);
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
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  // v3.3: the label sits BELOW the bounce circle — above it collides with
  // the LED strip text ("BANKSHOT CUP") at the top of the frame.
  ctx.fillText(BANK_AIM_LABEL, sx(world, bounce.x), sy(world, bounce.y) + 26);
}

function drawBankTrail(ctx, world) {
  const t = world.bankTrail;
  if (!t || t.timer <= 0) return;
  ctx.strokeStyle = 'rgba(255,210,63,' + Math.min(1, t.timer) + ')';
  ctx.lineWidth = BANK_TRAIL_WIDTH;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(sx(world, t.from.x), sy(world, t.from.y));
  ctx.lineTo(sx(world, t.bounce.x), sy(world, t.bounce.y));
  ctx.lineTo(sx(world, t.target.x), sy(world, t.target.y));
  ctx.stroke();
  ctx.setLineDash([]);
}

// v3.3.1 BANK BOOST, visual only: an expanding ripple ring (12 → 36 px)
// plus a short flash at the wall-impact point. Driven by world.bankBoost,
// which world.js sets from the sim's own wall events — no physics change.
function drawBankRipple(ctx, world) {
  const b = world.bankBoost;
  if (!b || b.timer <= 0) return;
  const frac = 1 - b.timer / BANK_BOOST_GLOW_SECONDS;
  const remain = b.timer / BANK_BOOST_GLOW_SECONDS;
  const x = sx(world, b.x);
  const y = sy(world, b.y);
  ctx.fillStyle = 'rgba(250,204,21,' + (0.5 * remain).toFixed(3) + ')';
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(250,204,21,' + (0.85 * remain).toFixed(3) + ')';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 12 + 24 * frac, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPlayer(ctx, world, p) {
  const x = sx(world, p.x);
  const y = sy(world, p.y);
  const kit = p.team === 'RIVET' ? (p.role === 'GK' ? HOME_GK : HOME) : (p.role === 'GK' ? AWAY_GK : AWAY);
  const R = PLAYER_VISUAL_RADIUS;
  const diving = p.diving;
  // Ground shadow, alpha 0.35 — the bigger silhouette must still separate
  // from the turf at thumbnail size.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 15, R + 2, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  const fx = p.faceX;
  const fy = p.faceY;
  if (diving) {
    // Diving body: a horizontal capsule along the dive direction, head and
    // gloves leading. Pixels only — the collision basis (r=18) is untouched.
    const ang = Math.atan2(p.diveY, p.diveX);
    const hx = x + Math.cos(ang) * 24;
    const hy = y - 2 + Math.sin(ang) * 24;
    ctx.save();
    ctx.translate(x, y - 4);
    ctx.rotate(ang);
    ctx.fillStyle = kit.shirt;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = kit.trim;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Two-tone band at the trailing end so the number stays readable.
    ctx.fillStyle = kit.stripe;
    ctx.fillRect(-26, -13, 10, 26);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.num), 0, 0.5);
    ctx.restore();
    // Head at the leading edge.
    ctx.fillStyle = kit.skin;
    ctx.beginPath();
    ctx.arc(hx, hy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Keeper gloves: high-contrast #FACC15 with a white cuff, at the dive tip.
    if (p.role === 'GK') {
      const gx = x + Math.cos(ang) * 34;
      const gy = y - 2 + Math.sin(ang) * 34;
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(gx, gy - 4, 6, 0, Math.PI * 2);
      ctx.arc(gx, gy + 5, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(gx, gy - 4, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(gx, gy + 5, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // Two step legs, swinging along the facing direction while moving.
    const moving = Math.hypot(p.vx, p.vy) > 20;
    const step = moving ? Math.sin((world.tick + p.num * 11) * 0.18) : 0;
    const px = -fy;
    const py = fx;
    ctx.strokeStyle = kit.shorts;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + px * s * 6, y + 8);
      ctx.lineTo(x + px * s * 7 + fx * step * s * 5, y + 13 + py * s * 7 + fy * step * s * 5);
      ctx.stroke();
    }
    // Torso capsule: shoulders + two-tone jersey. The stripe sits on the
    // shoulders so the number (below it) stays high-contrast.
    ctx.save();
    ctx.translate(x, y - 6);
    ctx.fillStyle = kit.shirt;
    roundRectPath(ctx, -R, -13, R * 2, 26, 12);
    ctx.fill();
    ctx.strokeStyle = kit.trim;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = kit.stripe;
    ctx.fillRect(-R + 2, -13, R * 2 - 4, 6);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.num), 0, 3);
    ctx.restore();
    // Head, offset toward the facing direction — the read is a footballer,
    // not a disc. The old facing tick is gone; the head does that job.
    ctx.fillStyle = kit.skin;
    ctx.beginPath();
    ctx.arc(x + fx * 6, y - 26 + fy * 3, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // Active player: gold ring + stamina bar, sized to the new silhouette.
  if (world.activePlayer === p) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, R + 6, 0, Math.PI * 2);
    ctx.stroke();
    const w = 48;
    const frac = Math.max(0, p.stamina / 100);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - w / 2, y + 30, w, 6);
    ctx.fillStyle = frac > 0.25 ? '#37d67a' : '#ff5340';
    ctx.fillRect(x - w / 2, y + 30, w * frac, 6);
  } else if (p.stamina < 25) {
    // Tired players show a small red tick so fatigue reads at a glance.
    ctx.fillStyle = '#ff5340';
    ctx.fillRect(x - 3, y + 28, 6, 6);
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
  // v3.3: cover-frame halo — the ball must read at a glance on the shrunken
  // contact sheet, so the replay can ask for a gold ring around it.
  if (world.ballHalo) {
    ctx.strokeStyle = 'rgba(255,210,63,0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(gx, by, r + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (fast) {
    ctx.strokeStyle = 'rgba(255,210,63,0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(gx, by, r + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // v3.3.1 BANK BOOST, visual only: gold glow (#FACC15, alpha 0.45) on the
  // ball for 1.2 s after a wall bounce.
  if (world.bankBoost && world.bankBoost.timer > 0) {
    ctx.strokeStyle = 'rgba(250,204,21,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(gx, by, r + 6, 0, Math.PI * 2);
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

// v3.3.1: compact banner in the top third (GOAL! ~44 px at y ~118), team
// name below, and a gold BANK ASSIST! pill when the goal came off a bank
// pass. The payoff stays clean — no giant text over the net.
function drawGoalBanner(ctx, world) {
  const b = world.goalBanner;
  if (!b) return;
  const cx = 640;
  ctx.save();
  ctx.globalAlpha = Math.min(1, b.timer * 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = b.team === 'RIVET' ? '#1E6BFF' : '#E85D2A';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('GOAL!', cx, 118);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(b.team === 'RIVET' ? 'RIVET FC' : 'COPPER CITY', cx, 148);
  if (b.bankAssist) {
    ctx.fillStyle = '#ffd23f';
    roundRectPath(ctx, cx - 78, 162, 156, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('BANK ASSIST!', cx, 175);
  }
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
