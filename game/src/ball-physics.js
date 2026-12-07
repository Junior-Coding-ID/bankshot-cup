// Ball physics: fixed-step motion with exponential drag, elevation gravity,
// wall bounces (restitution 0.88, angle in = angle out), goal posts, the
// crossbar band, the glass above the mouth, and the net. Substeps keep the
// fastest shot (920 u/s) moving under 4 units per substep, so the ball can
// never tunnel through a wall, a post, or a goal line.
export function createBall(x, y) {
  return {
    x, y, z: 0,
    vx: 0, vy: 0, vz: 0,
    owner: null,
    trail: [],
    lastTouchTeam: null,
    airborne: false,
  };
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}

export function stepBallPhysics(ball, players, cfg, dt, emit) {
  if (ball.owner) {
    const o = ball.owner;
    ball.x = o.x + o.faceX * 22;
    ball.y = o.y + o.faceY * 22;
    ball.z = 0;
    ball.vx = o.vx;
    ball.vy = o.vy;
    ball.vz = 0;
    ball.airborne = false;
    pushBallTrail(ball, cfg);
    return;
  }
  const speed = ballSpeed(ball);
  const steps = Math.max(1, Math.ceil((speed * dt) / 4));
  const h = dt / steps;
  for (let s = 0; s < steps; s++) {
    const k = Math.exp(-cfg.ballDrag * h);
    ball.vx *= k;
    ball.vy *= k;
    ball.vz -= cfg.gravityZ * h;
    ball.z += ball.vz * h;
    if (ball.z < 0) {
      ball.z = 0;
      ball.vz = -ball.vz * cfg.elevationRestitution;
      if (Math.abs(ball.vz) < 40) ball.vz = 0;
      emit({ type: 'bounce', x: ball.x, y: ball.y });
    }
    ball.x += ball.vx * h;
    ball.y += ball.vy * h;
    stepBallWalls(ball, cfg, emit);
    stepBallPosts(ball, cfg, emit);
  }
  if (ball.z > 0.5) ball.airborne = true;
  else if (ball.z === 0 && Math.abs(ball.vz) === 0) ball.airborne = false;
  if (ball.z === 0 && ballSpeed(ball) < cfg.ballStopSpeed) {
    ball.vx = 0;
    ball.vy = 0;
  }
  pushBallTrail(ball, cfg);
}

function pushBallTrail(ball, cfg) {
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 14) ball.trail.shift();
}

function inMouth(ball, cfg) {
  return ball.y > cfg.goalMouthTop && ball.y < cfg.goalMouthBottom;
}

function stepBallWalls(ball, cfg, emit) {
  const r = cfg.wallRestitution;
  if (ball.y < cfg.wallTop) {
    ball.y = cfg.wallTop;
    ball.vy = -ball.vy * r;
    ball.vx *= r;
    emit({ type: 'wall', x: ball.x, y: ball.y, wall: 'top' });
  } else if (ball.y > cfg.wallBottom) {
    ball.y = cfg.wallBottom;
    ball.vy = -ball.vy * r;
    ball.vx *= r;
    emit({ type: 'wall', x: ball.x, y: ball.y, wall: 'bottom' });
  }
  if (ball.x < cfg.wallLeft) {
    if (inMouth(ball, cfg)) {
      stepBallGoalLine(ball, cfg, emit, 'left');
    } else {
      ball.x = cfg.wallLeft;
      ball.vx = -ball.vx * r;
      ball.vy *= r;
      emit({ type: 'wall', x: ball.x, y: ball.y, wall: 'left' });
    }
  } else if (ball.x > cfg.wallRight) {
    if (inMouth(ball, cfg)) {
      stepBallGoalLine(ball, cfg, emit, 'right');
    } else {
      ball.x = cfg.wallRight;
      ball.vx = -ball.vx * r;
      ball.vy *= r;
      emit({ type: 'wall', x: ball.x, y: ball.y, wall: 'right' });
    }
  }
}

// The ball has crossed a goal line inside the mouth. What happens depends
// on its height: low enough scores, crossbar height bounces back, above the
// bar it hits the glass and play goes on.
function stepBallGoalLine(ball, cfg, emit, side) {
  const line = side === 'left' ? cfg.goalLineLeft : cfg.goalLineRight;
  const dir = side === 'left' ? -1 : 1;
  const beyond = side === 'left' ? ball.x < line - cfg.ballRadius : ball.x > line + cfg.ballRadius;
  if (ball.z <= cfg.goalValidZ) {
    if (beyond) {
      emit({ type: 'goal', x: ball.x, y: ball.y, side });
      const netBack = line + dir * (cfg.netDepth - cfg.ballRadius);
      if ((side === 'left' && ball.x < netBack) || (side === 'right' && ball.x > netBack)) {
        ball.x = netBack;
        ball.vx *= -0.3;
        ball.vy *= 0.5;
      }
      return;
    }
    return;
  }
  if (ball.z > cfg.goalValidZ && ball.z <= cfg.crossbarBandTop) {
    ball.x = line;
    ball.vx = -ball.vx * cfg.crossbarRestitution;
    ball.vy *= cfg.crossbarRestitution;
    emit({ type: 'crossbar', x: ball.x, y: ball.y, side });
    return;
  }
  ball.x = line;
  ball.vx = -ball.vx * r0(cfg);
  ball.vy *= r0(cfg);
  emit({ type: 'glass', x: ball.x, y: ball.y, side });
}

function r0(cfg) {
  return cfg.wallRestitution;
}

function stepBallPosts(ball, cfg, emit) {
  const posts = [
    { x: cfg.goalLineLeft, y: cfg.goalMouthTop },
    { x: cfg.goalLineLeft, y: cfg.goalMouthBottom },
    { x: cfg.goalLineRight, y: cfg.goalMouthTop },
    { x: cfg.goalLineRight, y: cfg.goalMouthBottom },
  ];
  for (const p of posts) {
    const dx = ball.x - p.x;
    const dy = ball.y - p.y;
    const d = Math.hypot(dx, dy);
    const min = cfg.ballRadius + 4;
    if (d > 0 && d < min && ball.z <= cfg.crossbarZ) {
      const nx = dx / d;
      const ny = dy / d;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx -= 2 * dot * nx;
        ball.vy -= 2 * dot * ny;
        ball.vx *= cfg.wallRestitution;
        ball.vy *= cfg.wallRestitution;
        ball.x = p.x + nx * min;
        ball.y = p.y + ny * min;
        emit({ type: 'post', x: p.x, y: p.y });
      }
    }
  }
}

// Kick the ball from a player: speed in u/s, direction (dx, dy) unit,
// elevation vz in u/s (0 for a ground pass, up to ~260 for a charged shot).
export function kickBall(ball, from, dx, dy, speed, vz, team) {
  ball.owner = null;
  const len = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / len) * speed;
  ball.vy = (dy / len) * speed;
  ball.vz = vz || 0;
  ball.x = from.x + (dx / len) * 24;
  ball.y = from.y + (dy / len) * 24;
  ball.z = 0;
  ball.lastTouchTeam = team;
}
