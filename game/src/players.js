// Players: movement, stamina, tackling and first touch. A player is one
// body with a formation home, a facing, and a stamina pool that genuinely
// limits sprinting, pressing and receiving — tired legs lose races and
// mishandle fast balls.
export function createPlayer(team, role, num, x, y, cfg) {
  return {
    id: team + '-' + role,
    team,
    role,
    num,
    x, y,
    vx: 0, vy: 0,
    faceX: team === 'RIVET' ? 1 : -1,
    faceY: 0,
    homeX: x, homeY: y,
    stamina: cfg.staminaMax,
    sprinting: false,
    pressing: false,
    tackleCooldown: 0,
    recoveryTimer: 0,
    aiTarget: null,
    aiMode: 'hold',
    diveX: 0, diveY: 0,
    diving: false,
    speedBoost: 1,
  };
}

export function playerMaxSpeed(player, cfg) {
  const tired = player.stamina < cfg.tiredThreshold;
  const base = tired
    ? cfg.walkSpeed + (cfg.sprintSpeed - cfg.walkSpeed) * (player.stamina / cfg.tiredThreshold) * 0.4
    : cfg.sprintSpeed;
  const want = player.sprinting && player.stamina > 0 ? base : cfg.walkSpeed;
  return want * (player.speedBoost || 1);
}

// Move every player one fixed step toward its desired velocity, drain and
// recover stamina, and keep bodies from overlapping.
export function stepPlayers(players, ball, cfg, dt, rand) {
  for (const p of players) {
    if (p.tackleCooldown > 0) p.tackleCooldown -= dt;
    if (p.recoveryTimer > 0) p.recoveryTimer -= dt;
    const want = playerDesiredVelocity(p, cfg);
    const accel = 1400;
    p.vx = approach(p.vx, want.x, accel * dt);
    p.vy = approach(p.vy, want.y, accel * dt);
    const sp = Math.hypot(p.vx, p.vy);
    const max = playerMaxSpeed(p, cfg);
    if (sp > max) {
      p.vx = (p.vx / sp) * max;
      p.vy = (p.vy / sp) * max;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (sp > 20) {
      p.faceX = p.vx / sp;
      p.faceY = p.vy / sp;
    }
    p.x = clamp(p.x, cfg.playerRadius, cfg.pitchWidth - cfg.playerRadius);
    p.y = clamp(p.y, cfg.playerRadius, cfg.pitchHeight - cfg.playerRadius);
    stepPlayerStamina(p, cfg, dt);
  }
  separatePlayers(players, cfg);
}

function playerDesiredVelocity(p, cfg) {
  if (p.diving) return { x: p.diveX, y: p.diveY };
  if (p.aiTarget) {
    const dx = p.aiTarget.x - p.x;
    const dy = p.aiTarget.y - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 6) return { x: 0, y: 0 };
    const sp = p.sprinting ? playerMaxSpeed(p, cfg) : cfg.walkSpeed;
    return { x: (dx / d) * sp, y: (dy / d) * sp };
  }
  if (p.moveX !== undefined && (p.moveX !== 0 || p.moveY !== 0)) {
    const len = Math.hypot(p.moveX, p.moveY) || 1;
    const sp = playerMaxSpeed(p, cfg);
    return { x: (p.moveX / len) * sp, y: (p.moveY / len) * sp };
  }
  return { x: 0, y: 0 };
}

function stepPlayerStamina(p, cfg, dt) {
  const draining = p.sprinting && Math.hypot(p.vx, p.vy) > 40;
  const pressing = p.pressing && Math.hypot(p.vx, p.vy) > 40;
  if (draining) {
    p.stamina -= cfg.sprintDrain * dt;
    p.recoveryTimer = cfg.recoveryDelay;
  } else if (pressing) {
    p.stamina -= cfg.pressDrain * dt;
    p.recoveryTimer = cfg.recoveryDelay;
  } else if (p.recoveryTimer <= 0) {
    p.stamina += cfg.staminaRecovery * dt;
  }
  p.stamina = clamp(p.stamina, 0, cfg.staminaMax);
}

function separatePlayers(players, cfg) {
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i];
      const b = players[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = cfg.playerRadius * 2;
      if (d > 0 && d < min) {
        const push = (min - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      }
    }
  }
}

// A press/tackle challenge against the ball carrier. Returns 'steal',
// 'loose' or 'held'. Tired carriers and tackles from the front lose the ball;
// a fresh carrier facing away usually rides the challenge.
export function attemptTackle(tackler, carrier, ball, cfg, rand) {
  if (tackler.tackleCooldown > 0) return 'held';
  tackler.tackleCooldown = cfg.tackleCooldown;
  tackler.stamina = Math.max(0, tackler.stamina - cfg.tackleCost);
  tackler.recoveryTimer = cfg.recoveryDelay;
  const dx = carrier.x - tackler.x;
  const dy = carrier.y - tackler.y;
  const d = Math.hypot(dx, dy);
  if (d > cfg.playerRadius + cfg.ballRadius + 4) return 'held';
  const fromFront = (dx / (d || 1)) * carrier.faceX + (dy / (d || 1)) * carrier.faceY > 0.3;
  const tired = carrier.stamina < cfg.tiredThreshold;
  const roll = rand();
  if (tired || (fromFront && roll < 0.55) || roll < 0.18) {
    return 'steal';
  }
  if (roll < 0.5) return 'loose';
  return 'held';
}

// First touch: a fast ball is mishandled only when the receiver is tired
// AND the ball is still a rocket on arrival (over 600 u/s — a normal
// 620 u/s pass has decayed below that by the time it arrives), or when a
// very fast ball arrives from a bad angle.
export function firstTouchOk(receiver, ball, cfg) {
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed <= 600) return true;
  if (receiver.stamina < cfg.tiredThreshold) return false;
  if (speed > 650) {
    const dx = ball.vx / (speed || 1);
    const dy = ball.vy / (speed || 1);
    const facing = dx * receiver.faceX + dy * receiver.faceY;
    return facing > 0.5;
  }
  return true;
}

function approach(v, target, maxDelta) {
  if (v < target) return Math.min(v + maxDelta, target);
  if (v > target) return Math.max(v - maxDelta, target);
  return v;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
