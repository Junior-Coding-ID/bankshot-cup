// Goalkeeper: four states. GUARD holds the angle on the goal line, TRACK
// shuffles with the ball, SAVE dives at the predicted crossing point after a
// 180 ms reaction, DISTRIBUTE passes out after a catch. No teleports: the
// keeper moves at a capped speed and can only catch a slow ball or parry a
// fast one.
export function stepGoalkeeper(world, gk, dt) {
  const cfg = world.cfg;
  const ball = world.ball;
  const ownGoalX = gk.team === 'RIVET' ? cfg.goalLineLeft : cfg.goalLineRight;
  const dir = gk.team === 'RIVET' ? 1 : -1;
  if (gk.state === undefined) gk.state = 'GUARD';
  if (gk.state === 'DISTRIBUTE') {
    gk.distributeTimer -= dt;
    gk.aiTarget = { x: ownGoalX + dir * 60, y: cfg.goalMouthCentre };
    gk.aiMode = 'distribute';
    if (gk.distributeTimer <= 0) {
      distributeBall(world, gk);
      gk.state = 'GUARD';
    }
    return;
  }
  const ballComing = ball.owner === null && Math.abs(ball.vx) > 60;
  const distToGoal = Math.abs(ball.x - ownGoalX);
  const onTarget = ball.y > cfg.goalMouthTop - 20 && ball.y < cfg.goalMouthBottom + 20;
  const threat = ballComing && distToGoal < 320 && onTarget &&
    ((dir === 1 && ball.vx < 0) || (dir === -1 && ball.vx > 0));
  if (threat && gk.state !== 'SAVE') {
    gk.state = 'SAVE';
    gk.reactTimer = cfg.keeperReaction;
    const timeToLine = distToGoal / Math.max(60, Math.abs(ball.vx));
    const crossY = ball.y + ball.vy * timeToLine;
    gk.saveTarget = {
      x: ownGoalX + dir * 26,
      y: Math.max(cfg.goalMouthTop + 10, Math.min(cfg.goalMouthBottom - 10, crossY)),
    };
  }
  if (gk.state === 'SAVE') {
    if (gk.reactTimer > 0) {
      gk.reactTimer -= dt;
      gk.aiTarget = { x: ownGoalX + dir * 26, y: cfg.goalMouthCentre };
    } else if (gk.saveTarget) {
      gk.diving = true;
      gk.speedBoost = 1.9;
      const dx = gk.saveTarget.x - gk.x;
      const dy = gk.saveTarget.y - gk.y;
      const d = Math.hypot(dx, dy) || 1;
      const diveSpeed = 300;
      gk.diveX = (dx / d) * diveSpeed;
      gk.diveY = (dy / d) * diveSpeed;
      gk.aiTarget = null;
      if (d < 24 || ball.owner !== null) {
        gk.diving = false;
        gk.speedBoost = 1;
        gk.state = 'TRACK';
      }
    }
    return;
  }
  gk.diving = false;
  gk.speedBoost = 1;
  const guardX = ownGoalX + dir * 26;
  const t = Math.abs(ball.x - ownGoalX) / cfg.pitchWidth;
  const guardY = cfg.goalMouthCentre + (ball.y - cfg.goalMouthCentre) * 0.35 * Math.max(0, Math.min(1, t * 2));
  gk.aiTarget = { x: guardX, y: guardY };
  gk.aiMode = ballComing ? 'TRACK' : 'GUARD';
  gk.state = ballComing && distToGoal < 420 ? 'TRACK' : 'GUARD';
}

// After a catch the keeper owns the ball; DISTRIBUTE sends it to the
// nearest outfield teammate with a safe direct pass.
function distributeBall(world, gk) {
  const cfg = world.cfg;
  const mates = world.players.filter((p) => p.team === gk.team && p.role !== 'GK');
  if (!mates.length) return;
  mates.sort((a, b) => Math.hypot(a.x - gk.x, a.y - gk.y) - Math.hypot(b.x - gk.x, b.y - gk.y));
  const target = mates[0];
  const dx = target.x - gk.x;
  const dy = target.y - gk.y;
  const len = Math.hypot(dx, dy) || 1;
  world.ball.owner = null;
  world.ball.x = gk.x + (dx / len) * 24;
  world.ball.y = gk.y + (dy / len) * 24;
  world.ball.vx = (dx / len) * cfg.directPassSpeed;
  world.ball.vy = (dy / len) * cfg.directPassSpeed;
  world.ball.vz = 0;
  world.ball.lastTouchTeam = gk.team;
  world.ball.passInfo = { fromTeam: gk.team, from: gk, bank: false, target };
}

// Keeper catch/parry resolution, called by the world when a free ball
// reaches the keeper. Returns true when the ball was handled.
export function keeperHandleBall(world, gk) {
  const cfg = world.cfg;
  const ball = world.ball;
  const speed = Math.hypot(ball.vx, ball.vy);
  const canReach = ball.z <= 50;
  if (!canReach) return false;
  if (speed < 420) {
    ball.owner = gk;
    ball.vx = 0;
    ball.vy = 0;
    ball.vz = 0;
    gk.state = 'DISTRIBUTE';
    gk.distributeTimer = 0.8;
    // Only a ball arriving with pace counts as a save; a slow roller is a
    // routine collection.
    if (speed > 250) world.stats[gk.team].saves++;
    world.events.push({ type: 'save', team: gk.team, x: ball.x, y: ball.y, catch: true });
    return true;
  }
  const gx = gk.team === 'RIVET' ? cfg.goalLineLeft : cfg.goalLineRight;
  const away = ball.x < cfg.pitchWidth / 2 ? 1 : -1;
  ball.vx = away * Math.abs(ball.vx) * 0.45 + (ball.x > gx ? -1 : 1) * 60;
  ball.vy = (ball.y - cfg.goalMouthCentre) * 1.2 + (ball.vy * 0.3);
  ball.vz = 60;
  ball.x = gk.x + away * 20;
  world.stats[gk.team].saves++;
  world.events.push({ type: 'save', team: gk.team, x: ball.x, y: ball.y, catch: false });
  return true;
}
