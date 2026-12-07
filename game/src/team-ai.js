// Team AI: every 150-200 ms each team re-evaluates. The carrier scores
// DIRECT / BANK_TOP / BANK_BOTTOM / DRIBBLE / SHOOT with the utility
// U = 40S + 25P + 15R + 10A - 10T, rejects any pass a defender is predicted
// to reach first (0.18 s reaction), and takes the bank pass only when the
// direct lane is unsafe or the bank beats it by 8. Defenders split into one
// presser, one lane-blocker and one goal-side cover; teammates open space.
import { solveBankPass, solveDirectPass, bankLegTime } from './bank-geometry.js';

export function createTeamBrain(team) {
  return { team, nextThink: 0, plan: null };
}

export function evaluateTeamDecisions(world, brain, dt) {
  brain.nextThink -= dt;
  if (brain.nextThink > 0) return;
  brain.nextThink = world.cfg.aiThinkInterval;
  const cfg = world.cfg;
  const carrier = world.ball.owner;
  const mine = world.players.filter((p) => p.team === brain.team);
  const theirs = world.players.filter((p) => p.team !== brain.team);
  if (carrier && carrier.team === brain.team && carrier.role !== 'GK') {
    brain.plan = decideCarrierAction(world, carrier, mine, theirs);
    executeCarrierPlan(world, carrier, brain.plan);
  }
  assignDefensiveRoles(world, mine, theirs, carrier);
  assignReceiveRuns(world, mine);
  assignSupportRuns(world, mine, carrier);
}

// The pass receiver runs to meet the ball instead of holding a formation
// slot while the pass flies past.
function assignReceiveRuns(world, mine) {
  const info = world.ball.passInfo;
  if (!info || info.fromTeam !== mine[0].team) return;
  const receiver = info.target;
  if (!receiver || receiver.team !== mine[0].team) return;
  const ix = world.ball.x + world.ball.vx * 0.18;
  const iy = world.ball.y + world.ball.vy * 0.18;
  receiver.aiTarget = { x: ix, y: iy };
  receiver.aiMode = 'receive';
  receiver.sprinting = Math.hypot(ix - receiver.x, iy - receiver.y) > 100;
}

function attackDir(team) {
  return team === 'RIVET' ? 1 : -1;
}

function goalX(team, cfg) {
  return team === 'RIVET' ? cfg.goalLineRight : cfg.goalLineLeft;
}

function decideCarrierAction(world, carrier, mine, theirs) {
  const cfg = world.cfg;
  // Settle first: for 0.6 s after receiving, dribble goal-ward unless a
  // defender is already on top of the carrier. Without this the carrier
  // passes instantly and the ball ping-pongs sideways forever.
  const settled = world.tick - (carrier.gotBallTick || 0);
  let nearestDef = 9999;
  for (const o of theirs) nearestDef = Math.min(nearestDef, Math.hypot(o.x - carrier.x, o.y - carrier.y));
  if (settled < 72 && nearestDef > 30) {
    const dir = attackDir(carrier.team);
    return {
      action: 'DRIBBLE',
      target: { x: Math.max(60, Math.min(cfg.pitchWidth - 60, carrier.x + dir * 110)), y: carrier.y },
      solution: null, u: 99, safe: true,
    };
  }
  const mates = mine.filter((p) => p !== carrier && p.role !== 'GK');
  const candidates = [];
  for (const mate of mates) {
    const direct = solveDirectPass(carrier, mate, cfg.directPassSpeed, cfg);
    if (direct) {
      candidates.push(scoreCandidate(world, carrier, mate, 'DIRECT', direct, theirs));
    }
    for (const wall of ['top', 'bottom']) {
      const bank = solveBankPass(carrier, mate, wall, cfg, cfg.bankPassSpeed);
      if (bank) {
        candidates.push(scoreCandidate(world, carrier, mate, 'BANK_' + wall.toUpperCase(), bank, theirs));
      }
    }
  }
  const shoot = scoreShoot(world, carrier, theirs);
  if (shoot) candidates.push(shoot);
  candidates.push(scoreDribble(world, carrier, theirs));
  candidates.sort((a, b) => b.u - a.u);
  const best = candidates[0];
  if (!best) return { action: 'DRIBBLE', target: null, u: 0 };
  // Shoot preference: an on-target shot from inside 320 with the keeper
  // off his line beats a pass that does not progress the attack.
  if (shoot && shoot.dist < 340 && shoot.open > 0.25) {
    const bestPass = candidates.find((c) => c.action === 'DIRECT' || c.action.startsWith('BANK'));
    if (!bestPass || (bestPass.progress || 0) < 0.4) return shoot;
  }
  if (best.action.startsWith('BANK')) {
    const directBest = candidates.find((c) => c.action === 'DIRECT');
    const directSafe = directBest && directBest.safe;
    if (directSafe && best.u < (directBest.u || 0) + 8) {
      return directBest;
    }
  }
  return best;
}

function scoreCandidate(world, carrier, mate, action, solution, theirs) {
  const cfg = world.cfg;
  const safe = passIsSafe(world, carrier, mate, solution, theirs);
  // A defender crowding the direct lane does not always intercept in time,
  // but the lane is tight: the direct pass keeps only 60% of its safety
  // value, which is exactly the gap a bank pass exists to exploit.
  let safety = safe ? 1 : 0;
  if (action === 'DIRECT' && safe) {
    const pressure = directLanePressure(world, carrier, mate, theirs);
    if (pressure < 50) safety = 0.6;
  }
  const gx = goalX(carrier.team, cfg);
  const carrierGoalDist = Math.abs(gx - carrier.x);
  const mateGoalDist = Math.abs(gx - mate.x);
  const progress = Math.max(0, Math.min(1, 0.5 + (carrierGoalDist - mateGoalDist) / 300));
  let nearestOppMate = 9999;
  let nearestOppCarrier = 9999;
  for (const o of theirs) {
    nearestOppMate = Math.min(nearestOppMate, Math.hypot(o.x - mate.x, o.y - mate.y));
    nearestOppCarrier = Math.min(nearestOppCarrier, Math.hypot(o.x - carrier.x, o.y - carrier.y));
  }
  // Room is relative: a pass earns room only by finding MORE space than the
  // carrier already has, so a safe sideways ball does not outrank progress.
  const room = Math.max(0, Math.min(1, 0.5 + (nearestOppMate - nearestOppCarrier) / 150));
  // Shooting potential of the receiver: only a mate near the goal counts.
  const angle = Math.max(0, Math.min(1, 1 - mateGoalDist / 380));
  const timeCost = Math.max(0, Math.min(1, solution.time / 1.2));
  const u = 40 * safety + 25 * progress + 15 * room + 10 * angle - 10 * timeCost;
  return { action, target: mate, solution, u, safe, progress };
}

// Closest any defender gets to the direct segment carrier -> mate.
function directLanePressure(world, carrier, mate, theirs) {
  let min = 9999;
  for (const o of theirs) {
    min = Math.min(min, distanceToSegment(o, carrier, mate));
  }
  return min;
}

function distanceToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const x = a.x + dx * t;
  const y = a.y + dy * t;
  return Math.hypot(p.x - x, p.y - y);
}

function scoreShoot(world, carrier, theirs) {
  const cfg = world.cfg;
  const gx = goalX(carrier.team, cfg);
  const dist = Math.hypot(gx - carrier.x, cfg.goalMouthCentre - carrier.y);
  if (dist > 380) return null;
  const keeper = theirs.find((p) => p.role === 'GK');
  // Openness is measured to the far post — the shot's actual target — not
  // to the middle of the goal, where the keeper usually stands.
  const farPostY = keeper && keeper.y < cfg.goalMouthCentre ? cfg.goalMouthBottom - 24 : cfg.goalMouthTop + 24;
  const keeperDist = keeper ? Math.hypot(keeper.x - gx, keeper.y - farPostY) : 0;
  const open = Math.max(0, Math.min(1, keeperDist / 160));
  const close = Math.max(0, Math.min(1, 1 - dist / 400));
  const u = 40 * open + 35 * close + 12 - 10 * 0.15;
  return { action: 'SHOOT', target: null, solution: null, u, safe: true, dist, open };
}

function scoreDribble(world, carrier, theirs) {
  const cfg = world.cfg;
  const dir = attackDir(carrier.team);
  let best = null;
  for (const ang of [0, 0.6, -0.6, 1.2, -1.2]) {
    const tx = carrier.x + Math.cos(ang) * dir * 120;
    const ty = carrier.y + Math.sin(ang) * 120;
    if (tx < 40 || tx > cfg.pitchWidth - 40 || ty < 40 || ty > cfg.pitchHeight - 40) continue;
    let nearest = 9999;
    for (const o of theirs) nearest = Math.min(nearest, Math.hypot(o.x - tx, o.y - ty));
    // Dribbling into space is worth little on its own: it must not outrank
    // a shot or a progressive pass.
    const u = 8 + Math.min(12, nearest / 15);
    if (!best || u > best.u) best = { action: 'DRIBBLE', target: { x: tx, y: ty }, solution: null, u, safe: true };
  }
  return best || { action: 'DRIBBLE', target: { x: carrier.x + dir * 60, y: carrier.y }, solution: null, u: 5, safe: true };
}

// A pass is safe when no defender reaches any point of its path before the
// ball does, allowing 0.18 s of reaction time.
function passIsSafe(world, carrier, mate, solution, theirs) {
  const cfg = world.cfg;
  const points = samplePath(carrier, mate, solution);
  for (const pt of points) {
    const ballTime = pt.t;
    for (const o of theirs) {
      const d = Math.hypot(o.x - pt.x, o.y - pt.y);
      const defSpeed = o.pressing ? cfg.sprintSpeed : cfg.walkSpeed;
      const defenderTime = cfg.defenderReaction + d / defSpeed;
      if (defenderTime < ballTime - 0.05) return false;
    }
  }
  return true;
}

function samplePath(from, target, solution) {
  const pts = [];
  if (solution.bounce) {
    const legs = [
      { from, to: solution.bounce, t0: 0, t1: solution.time * (solution.leg1 / solution.distance) },
      { from: solution.bounce, to: target, t0: solution.time * (solution.leg1 / solution.distance), t1: solution.time },
    ];
    for (const leg of legs) {
      for (let i = 1; i <= 4; i++) {
        const f = i / 4;
        pts.push({
          x: leg.from.x + (leg.to.x - leg.from.x) * f,
          y: leg.from.y + (leg.to.y - leg.from.y) * f,
          t: leg.t0 + (leg.t1 - leg.t0) * f,
        });
      }
    }
  } else {
    for (let i = 1; i <= 5; i++) {
      const f = i / 5;
      pts.push({
        x: from.x + (target.x - from.x) * f,
        y: from.y + (target.y - from.y) * f,
        t: solution.time * f,
      });
    }
  }
  return pts;
}

function executeCarrierPlan(world, carrier, plan) {
  if (!plan) return;
  if (plan.action === 'SHOOT') {
    world.pendingShot = { player: carrier, power: 0.7 + Math.min(0.3, (plan.dist || 200) / 1000) };
    return;
  }
  if (plan.action === 'DRIBBLE' && plan.target) {
    carrier.aiTarget = plan.target;
    carrier.aiMode = 'dribble';
    return;
  }
  if (plan.target && plan.solution) {
    world.pendingPass = { player: carrier, target: plan.target, solution: plan.solution, bank: plan.action.startsWith('BANK') };
  }
}

function assignDefensiveRoles(world, mine, theirs, carrier) {
  const cfg = world.cfg;
  const outfield = mine.filter((p) => p.role !== 'GK' && p.aiMode !== 'human');
  if (!carrier || carrier.team === mine[0].team) {
    if (!carrier) {
      // Loose ball: the nearest outfield player chases it, the rest hold.
      // Without this nobody ever collects a ball that rolls past a receiver.
      const sorted = [...outfield].sort((a, b) => Math.hypot(a.x - world.ball.x, a.y - world.ball.y) - Math.hypot(b.x - world.ball.x, b.y - world.ball.y));
      const chaser = sorted[0];
      for (const p of outfield) {
        if (p === chaser) {
          p.aiTarget = { x: world.ball.x, y: world.ball.y };
          p.aiMode = 'chase';
          p.sprinting = Math.hypot(p.x - world.ball.x, p.y - world.ball.y) > 80;
        } else {
          p.aiTarget = { x: p.homeX, y: p.homeY };
          p.aiMode = 'hold';
        }
      }
      return;
    }
    for (const p of outfield) {
      if (p === carrier) continue;
      p.aiTarget = { x: p.homeX, y: p.homeY };
      p.aiMode = 'hold';
    }
    return;
  }
  const sorted = [...outfield].sort((a, b) => Math.hypot(a.x - carrier.x, a.y - carrier.y) - Math.hypot(b.x - carrier.x, b.y - carrier.y));
  const presser = sorted[0];
  const blocker = sorted[1];
  const cover = sorted[2];
  if (presser) {
    const pressDist = Math.hypot(presser.x - carrier.x, presser.y - carrier.y);
    presser.aiTarget = { x: carrier.x, y: carrier.y };
    presser.aiMode = 'press';
    presser.pressing = true;
    // Sprint only to close a gap; jog once on top of the carrier so the
    // presser does not burn all stamina in seconds.
    presser.sprinting = pressDist > 70;
  }
  if (blocker) {
    const mate = world.players.find((p) => p.team === carrier.team && p.role !== 'GK' && p !== carrier);
    const ix = mate ? (carrier.x + mate.x) / 2 : carrier.x;
    const iy = mate ? (carrier.y + mate.y) / 2 : carrier.y;
    blocker.aiTarget = { x: ix, y: iy };
    blocker.aiMode = 'block';
    blocker.pressing = false;
    blocker.sprinting = false;
  }
  if (cover) {
    const gx = carrier.team === 'RIVET' ? cfg.goalLineRight : cfg.goalLineLeft;
    cover.aiTarget = { x: gx + (carrier.team === 'RIVET' ? -160 : 160), y: cfg.goalMouthCentre };
    cover.aiMode = 'cover';
    cover.pressing = false;
    cover.sprinting = false;
  }
}

function assignSupportRuns(world, mine, carrier) {
  if (!carrier || carrier.team !== mine[0].team) return;
  const mates = mine.filter((p) => p !== carrier && p.role !== 'GK' && p.aiMode !== 'human');
  const dir = attackDir(mine[0].team);
  const cfg = world.cfg;
  for (const m of mates) {
    if (m.aiMode === 'press' || m.aiMode === 'block' || m.aiMode === 'cover' || m.aiMode === 'receive' || m.aiMode === 'chase') continue;
    // Attackers push BEYOND the ball so there is always a forward pass on;
    // the defender stays behind for the recycle.
    const ahead = m.role === 'FW' ? 170 : m.role === 'MF' ? 70 : -80;
    const wide = m.role === 'FW' ? (carrier.y < cfg.goalMouthCentre ? -90 : 90) : m.role === 'MF' ? (carrier.y < cfg.goalMouthCentre ? 130 : -130) : 0;
    m.aiTarget = {
      x: Math.max(60, Math.min(cfg.pitchWidth - 60, carrier.x + dir * ahead)),
      y: Math.max(60, Math.min(cfg.pitchHeight - 60, carrier.y + wide)),
    };
    m.aiMode = 'support';
  }
}

export { bankLegTime, decideCarrierAction };
