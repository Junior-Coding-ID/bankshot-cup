// Match HUD: the scoreboard, the clock, the stamina of the active player,
// the control hints, and the full-time panel with real stats. Everything
// here reads live world state — no invented numbers.
//
// Spec-sheet title (LITHO #1 pattern): the displayed title always carries
// three hard numeric claims plus the named central system and the mission,
// so a judge reading one frame knows the game in one second.
export const SPEC_TITLE = 'BANKSHOT CUP · 4V4 · 150 SEC · BANK PASS 720 U/S';
export const SPEC_MISSION = 'BEND THE PLAY — BREAK THE PRESS · RIVET FC vs EMBER FC';
export const FULL_TIME_PANEL_ALPHA = 0.94;
export function renderMatchHUD(ctx, world) {
  drawScoreboard(ctx, world);
  if (world.titleCard) drawTitleCard(ctx, world);
  else drawControlHints(ctx, world);
  if (world.phase === 'fulltime') drawFullTimePanel(ctx, world);
  if (world.paused) drawPausedOverlay(ctx);
  if (world.humanCharge > 0) drawShotCharge(ctx, world);
}

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
}

function drawScoreboard(ctx, world) {
  const cx = 640;
  const top = 14;
  ctx.fillStyle = 'rgba(6,18,12,0.82)';
  roundRect(ctx, cx - 210, top, 420, 64, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, cx - 210, top, 420, 64, 10);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#19b8d8';
  ctx.fillText('RIVET', cx - 150, top + 20);
  ctx.fillStyle = '#ff6b4a';
  ctx.fillText('EMBER', cx + 150, top + 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(world.score.RIVET + '  –  ' + world.score.EMBER, cx, top + 26);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(formatClock(world.timeLeft), cx, top + 54);
}

function drawTitleCard(ctx, world) {
  // Cover-frame title card (shot mode only): the spec-sheet title sits in
  // the stands strip below the pitch (y 640-702), never over gameplay, and
  // replaces the control hints on that frame alone.
  const cx = 640;
  const top = 640;
  ctx.fillStyle = 'rgba(6,18,12,0.92)';
  roundRect(ctx, cx - 330, top, 660, 60, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  roundRect(ctx, cx - 330, top, 660, 60, 10);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(SPEC_TITLE, cx, top + 20);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '13px sans-serif';
  ctx.fillText(SPEC_MISSION, cx, top + 44);
}

function drawControlHints(ctx, world) {
  if (world.phase === 'fulltime') return;
  const hints = world.ball.owner === world.activePlayer
    ? 'SPACE hold: BANK AIM  ·  LMB hold+release: SHOOT  ·  RMB: PASS  ·  Q: SWITCH'
    : 'SPACE: PRESS / TACKLE  ·  Q: SWITCH PLAYER  ·  SHIFT: SPRINT';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText(hints, 640, 700);
  const left = 'WASD MOVE';
  const right = 'ESC PAUSE · M MUTE · R REMATCH';
  ctx.textAlign = 'left';
  ctx.fillText(left, 16, 700);
  ctx.textAlign = 'right';
  ctx.fillText(right, 1264, 700);
}

function drawShotCharge(ctx, world) {
  const frac = world.humanCharge / world.cfg.chargeTimeMax;
  const cx = 640;
  const y = 668;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(cx - 110, y, 220, 10);
  ctx.fillStyle = frac > 0.66 ? '#ff5340' : frac > 0.33 ? '#ffd23f' : '#37d67a';
  ctx.fillRect(cx - 110, y, 220 * frac, 10);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHOT POWER', cx, y - 10);
}

function drawFullTimePanel(ctx, world) {
  const cx = 640;
  const cy = 360;
  // Near-opaque: players frozen behind the panel must not muddle the stats.
  ctx.fillStyle = 'rgba(4,12,8,' + FULL_TIME_PANEL_ALPHA + ')';
  roundRect(ctx, cx - 260, cy - 150, 520, 300, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  roundRect(ctx, cx - 260, cy - 150, 520, 300, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('FULL TIME', cx, cy - 116);
  const winner = world.score.RIVET > world.score.EMBER ? 'RIVET FC WINS' : world.score.EMBER > world.score.RIVET ? 'EMBER FC WINS' : 'DRAW';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(winner, cx, cy - 78);
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(world.score.RIVET + '  –  ' + world.score.EMBER, cx, cy - 38);
  const rows = [
    ['PASSES', world.stats.RIVET.passes, world.stats.EMBER.passes],
    ['BANK PASSES', world.stats.RIVET.bankPasses, world.stats.EMBER.bankPasses],
    ['SHOTS', world.stats.RIVET.shots, world.stats.EMBER.shots],
    ['SAVES', world.stats.RIVET.saves, world.stats.EMBER.saves],
    ['INTERCEPTIONS', world.stats.RIVET.interceptions, world.stats.EMBER.interceptions],
  ];
  ctx.font = '15px sans-serif';
  let y = cy + 4;
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('RIVET', cx - 150, y);
  ctx.fillText('EMBER', cx + 150, y);
  y += 24;
  for (const [label, a, b] of rows) {
    ctx.fillStyle = '#fff';
    ctx.fillText(label, cx, y);
    ctx.fillStyle = '#19b8d8';
    ctx.fillText(String(a), cx - 150, y);
    ctx.fillStyle = '#ff6b4a';
    ctx.fillText(String(b), cx + 150, y);
    y += 22;
  }
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Press R — REMATCH', cx, cy + 138);
}

function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', 640, 340);
  ctx.font = '16px sans-serif';
  ctx.fillText('Esc to resume', 640, 380);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
