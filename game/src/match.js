// Match progression: kickoff, live clock, goal and reset, full-time and
// rematch. The clock only runs while the match is live; a goal freezes play
// for 1.5 s; the match can end in a draw. Stats count only real events.
export function createMatchStats() {
  return {
    RIVET: { passes: 0, bankPasses: 0, shots: 0, shotsOnTarget: 0, saves: 0, interceptions: 0, goals: 0 },
    EMBER: { passes: 0, bankPasses: 0, shots: 0, shotsOnTarget: 0, saves: 0, interceptions: 0, goals: 0 },
  };
}

export function advanceMatchState(world, dt) {
  const cfg = world.cfg;
  if (world.phase === 'kickoff') {
    world.phaseTimer -= dt;
    if (world.phaseTimer <= 0) {
      world.phase = 'live';
    }
    return;
  }
  if (world.phase === 'goal') {
    world.phaseTimer -= dt;
    if (world.phaseTimer <= 0) {
      resetKickoff(world, world.lastScoredAgainst);
    }
    return;
  }
  if (world.phase !== 'live') return;
  world.timeLeft -= dt;
  stepAntiStuck(world, dt);
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    world.phase = 'fulltime';
    world.events.push({ type: 'fulltime', score: { ...world.score } });
  }
}

// Corner trap: the ball pinned within 45 units of a corner, crowded by two
// or more players for over 0.6 s, gets an automatic bank escape so play can
// never deadlock there.
function stepAntiStuck(world, dt) {
  const cfg = world.cfg;
  const ball = world.ball;
  const corners = [
    { x: 0, y: 0 }, { x: cfg.pitchWidth, y: 0 },
    { x: 0, y: cfg.pitchHeight }, { x: cfg.pitchWidth, y: cfg.pitchHeight },
  ];
  const nearCorner = corners.some((c) => Math.hypot(ball.x - c.x, ball.y - c.y) < cfg.antiStuckRadius);
  if (!nearCorner) {
    world.antiStuckTimer = 0;
    return;
  }
  const crowd = world.players.filter((p) => Math.hypot(p.x - ball.x, p.y - ball.y) < 60).length;
  if (crowd < cfg.antiStuckCrowd) {
    world.antiStuckTimer = 0;
    return;
  }
  world.antiStuckTimer += dt;
  if (world.antiStuckTimer > cfg.antiStuckTime) {
    world.antiStuckTimer = 0;
    const carrier = ball.owner;
    if (carrier) {
      const dir = carrier.team === 'RIVET' ? 1 : -1;
      const target = world.players.find((p) => p.team === carrier.team && p.role === 'MF') || carrier;
      world.pendingPass = {
        player: carrier,
        target,
        solution: { dirX: dir, dirY: 0, time: 0.5 },
        bank: true,
        escape: true,
      };
      world.events.push({ type: 'antistuck', x: ball.x, y: ball.y });
    } else {
      ball.vx = (cfg.pitchWidth / 2 - ball.x) * 0.8;
      ball.vy = (cfg.pitchHeight / 2 - ball.y) * 0.8;
      ball.vz = 40;
      world.events.push({ type: 'antistuck', x: ball.x, y: ball.y });
    }
  }
}

export function registerGoal(world, side) {
  const cfg = world.cfg;
  if (world.phase !== 'live') return;
  const scoringTeam = side === 'left' ? 'EMBER' : 'RIVET';
  const conceding = scoringTeam === 'RIVET' ? 'EMBER' : 'RIVET';
  world.score[scoringTeam]++;
  world.stats[scoringTeam].goals++;
  world.phase = 'goal';
  world.phaseTimer = cfg.goalResetDelay;
  world.lastScoredAgainst = conceding;
  world.goalBanner = { team: scoringTeam, timer: cfg.goalResetDelay };
  world.netRipple = { side, timer: 1.2, strength: 1 };
  world.ball.owner = null;
  const gx = side === 'left' ? cfg.pitchX : cfg.pitchX + cfg.pitchWidth;
  spawnGoalConfetti(world, gx, cfg.pitchY + cfg.goalMouthCentre);
  world.events.push({ type: 'goal', team: scoringTeam, score: { ...world.score } });
}

function spawnGoalConfetti(world, x, y) {
  const colors = ['#ffd23f', '#19b8d8', '#ff6b4a', '#ffffff'];
  for (let i = 0; i < 36; i++) {
    world.particles.push({
      x: x + (world.rand() - 0.5) * 120,
      y: y + (world.rand() - 0.5) * 160,
      vx: (world.rand() - 0.5) * 60,
      vy: 20 + world.rand() * 60,
      life: 1,
      color: colors[Math.floor(world.rand() * colors.length)],
    });
  }
}

// Kickoff: both teams back to formation, the conceding team restarts.
export function resetKickoff(world, kickingTeam) {
  const cfg = world.cfg;
  const team = kickingTeam || 'RIVET';
  for (const p of world.players) {
    p.x = p.homeX;
    p.y = p.homeY;
    p.vx = 0;
    p.vy = 0;
    p.aiTarget = null;
    p.diving = false;
    p.stamina = Math.min(cfg.staminaMax, p.stamina + 20);
  }
  const kicker = world.players.find((p) => p.team === team && p.role === 'FW');
  if (kicker) {
    kicker.x = cfg.pitchWidth / 2;
    kicker.y = cfg.goalMouthCentre;
  }
  world.ball.x = cfg.pitchWidth / 2;
  world.ball.y = cfg.goalMouthCentre;
  world.ball.z = 0;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.ball.vz = 0;
  world.ball.owner = kicker || null;
  world.ball.trail = [];
  world.ball.passInfo = null;
  world.phase = 'kickoff';
  world.phaseTimer = 0.5;
  world.pendingPass = null;
  world.pendingShot = null;
  world.activePlayer = pickActivePlayer(world, team);
  world.events.push({ type: 'kickoff', team });
}

export function pickActivePlayer(world, team) {
  const outfield = world.players.filter((p) => p.team === team && p.role !== 'GK');
  const ball = world.ball;
  outfield.sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
  return outfield[0] || null;
}

// Full reset for REMATCH: score, clock and stats back to zero.
export function resetMatch(world) {
  world.score = { RIVET: 0, EMBER: 0 };
  world.stats = createMatchStats();
  world.timeLeft = world.cfg.matchDuration;
  world.tick = 0;
  world.goalBanner = null;
  world.netRipple = null;
  world.bankBoost = null;
  world.events.push({ type: 'rematch' });
  resetKickoff(world, 'RIVET');
}
