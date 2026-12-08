// The match world: one state object, one fixed-step function. The world
// owns the players, the ball, the clock, the stats and the event log; the
// browser loop and the headless tests both drive it through stepWorld at
// 120 Hz. Nothing here touches the DOM, so the simulation is fully
// deterministic from its seed.
import { createConfig } from './config.js';
import { createSeededRandom } from './random.js';
import { createBall, stepBallPhysics, kickBall, ballSpeed } from './ball-physics.js';
import { solveBankPass, solveDirectPass } from './bank-geometry.js';
import { createPlayer, stepPlayers, attemptTackle, firstTouchOk } from './players.js';
import { createTeamBrain, evaluateTeamDecisions } from './team-ai.js';
import { stepGoalkeeper, keeperHandleBall } from './goalkeeper.js';
import { createMatchStats, advanceMatchState, registerGoal, resetKickoff, resetMatch, pickActivePlayer } from './match.js';
import { updateCrowdReaction } from './crowd.js';

export function createMatchWorld(seed, options) {
  const cfg = createConfig();
  const opts = options || {};
  const rand = createSeededRandom(seed || 1);
  const players = [];
  const formation = (team) => {
    const dir = team === 'RIVET' ? 1 : -1;
    const gx = team === 'RIVET' ? 70 : cfg.pitchWidth - 70;
    return [
      ['GK', gx, cfg.goalMouthCentre],
      ['DF', team === 'RIVET' ? 300 : 660, 150],
      ['MF', team === 'RIVET' ? 300 : 660, 354],
      ['FW', team === 'RIVET' ? 430 : 530, cfg.goalMouthCentre],
    ];
  };
  for (const team of ['RIVET', 'EMBER']) {
    formation(team).forEach(([role, x, y], i) => {
      players.push(createPlayer(team, role, i + 1, x, y, cfg));
    });
  }
  const world = {
    cfg,
    rand,
    seed: seed || 1,
    tick: 0,
    timeLeft: cfg.matchDuration,
    phase: 'kickoff',
    phaseTimer: 0.5,
    score: { RIVET: 0, EMBER: 0 },
    stats: createMatchStats(),
    players,
    ball: createBall(cfg.pitchWidth / 2, cfg.goalMouthCentre),
    events: [],
    brains: { RIVET: createTeamBrain('RIVET'), EMBER: createTeamBrain('EMBER') },
    aiControlsHome: !!opts.aiControlsHome,
    activePlayer: null,
    pendingPass: null,
    pendingShot: null,
    bankAim: null,
    goalBanner: null,
    netRipple: null,
    lastScoredAgainst: 'EMBER',
    antiStuckTimer: 0,
    crowd: { level: 0, excitement: 0, roar: 0 },
    particles: [],
    bankTrail: null,
    bankBoost: null,
    humanCharge: 0,
    paused: false,
  };
  resetKickoff(world, 'RIVET');
  world.events = [];
  return world;
}

// One fixed step. `input` is a plain object; missing fields are falsy.
export function stepWorld(world, input, dt) {
  const cfg = world.cfg;
  world.tick++;
  world.events = [];
  if (world.paused) return;
  const inp = input || {};
  handleHumanInput(world, inp, dt);
  if (world.phase === 'live') {
    evaluateTeamDecisions(world, world.brains.RIVET, dt);
    evaluateTeamDecisions(world, world.brains.EMBER, dt);
    trackPassReceiver(world);
    executePendingActions(world);
  }
  for (const gk of world.players.filter((p) => p.role === 'GK')) {
    stepGoalkeeper(world, gk, dt);
  }
  if (world.phase === 'live') {
    stepPlayers(world.players, world.ball, cfg, dt, world.rand);
    stepBallPhysics(world.ball, world.players, cfg, dt, (e) => onBallEvent(world, e));
    resolveTackles(world);
    resolveBallPossession(world);
  } else if (world.phase === 'kickoff') {
    stepBallPhysics(world.ball, world.players, cfg, dt, () => {});
  }
  updateBankAim(world, inp);
  advanceMatchState(world, dt);
  updateCrowdReaction(world, dt);
  if (world.goalBanner) {
    world.goalBanner.timer -= dt;
    if (world.goalBanner.timer <= 0) world.goalBanner = null;
  }
  if (world.netRipple) {
    world.netRipple.timer -= dt;
    if (world.netRipple.timer <= 0) world.netRipple = null;
  }
  if (world.bankTrail) {
    world.bankTrail.timer -= dt;
    if (world.bankTrail.timer <= 0) world.bankTrail = null;
  }
  if (world.bankBoost) {
    world.bankBoost.timer -= dt;
    if (world.bankBoost.timer <= 0) world.bankBoost = null;
  }
  if (world.particles) {
    for (const pt of world.particles) {
      pt.x += (pt.vx || 0) * dt;
      pt.y += (pt.vy || 0) * dt;
      pt.life -= dt * 1.2;
    }
    world.particles = world.particles.filter((pt) => pt.life > 0);
  }
}

function onBallEvent(world, e) {
  if (e.type === 'goal') {
    registerGoal(world, e.side);
    return;
  }
  if (e.type === 'wall') {
    // Visual-only BANK BOOST: a ripple + flash + gold ball glow for 1.2 s
    // after a wall bounce. Set from the sim's own wall event — no physics,
    // no new state the sim reads back. Deterministic from the seed.
    world.bankBoost = { x: e.x, y: e.y, timer: 1.2 };
  }
  world.events.push(e);
}

// Every step (not just on AI think cycles) the intended receiver tracks the
// ball's predicted position, so a pass is met instead of flying past.
function trackPassReceiver(world) {
  const info = world.ball.passInfo;
  if (!info || world.ball.owner) return;
  const r = info.target;
  if (!r || r.team !== info.fromTeam) return;
  r.aiTarget = {
    x: world.ball.x + world.ball.vx * 0.25,
    y: world.ball.y + world.ball.vy * 0.25,
  };
  r.aiMode = 'receive';
  r.sprinting = Math.hypot(r.aiTarget.x - r.x, r.aiTarget.y - r.y) > 40;
}

function handleHumanInput(world, inp, dt) {
  const cfg = world.cfg;
  const active = world.activePlayer;
  if (world.aiControlsHome || !active) return;
  if (inp.switchPressed) {
    const outfield = world.players.filter((p) => p.team === 'RIVET' && p.role !== 'GK' && p !== active);
    outfield.sort((a, b) => Math.hypot(a.x - world.ball.x, a.y - world.ball.y) - Math.hypot(b.x - world.ball.x, b.y - world.ball.y));
    if (outfield[0]) {
      active.aiMode = 'human';
      world.activePlayer = outfield[0];
      world.activePlayer.aiMode = 'human';
    }
  }
  if (world.phase !== 'live') return;
  const hasBall = world.ball.owner === active;
  active.moveX = inp.moveX || 0;
  active.moveY = inp.moveY || 0;
  active.sprinting = !!inp.sprint && active.stamina > 0;
  active.pressing = false;
  if (hasBall) {
    active.faceX = Math.cos(aimAngle(world, active, inp));
    active.faceY = Math.sin(aimAngle(world, active, inp));
    if (inp.shootHeld) {
      world.humanCharge = Math.min(cfg.chargeTimeMax, world.humanCharge + dt);
    }
    if (inp.shootReleased && world.humanCharge > 0.05) {
      const power = world.humanCharge / cfg.chargeTimeMax;
      executeShot(world, active, power, inp);
      world.humanCharge = 0;
    }
    if (inp.passPressed) {
      executeHumanPass(world, active, inp, !!inp.bankAimHeld);
    }
  } else {
    if (inp.tacklePressed || inp.bankAimHeld) {
      active.pressing = true;
      active.sprinting = true;
    }
    if (inp.shootReleased) world.humanCharge = 0;
  }
  if (inp.rematchPressed && world.phase === 'fulltime') {
    resetMatch(world);
  }
}

function aimAngle(world, player, inp) {
  const ax = inp.aimX !== undefined ? inp.aimX : player.x + player.faceX * 100;
  const ay = inp.aimY !== undefined ? inp.aimY : player.y + player.faceY * 100;
  return Math.atan2(ay - player.y, ax - player.x);
}

function executePendingActions(world) {
  if (world.pendingShot) {
    const { player, power } = world.pendingShot;
    world.pendingShot = null;
    if (world.ball.owner === player) executeShot(world, player, power, null);
  }
  if (world.pendingPass) {
    const pass = world.pendingPass;
    world.pendingPass = null;
    if (world.ball.owner === pass.player) executePass(world, pass);
  }
}

function executePass(world, pass) {
  const cfg = world.cfg;
  const from = pass.player;
  const target = pass.target;
  let dirX;
  let dirY;
  let speed;
  if (pass.bank && pass.solution && pass.solution.dirX !== undefined) {
    dirX = pass.solution.dirX;
    dirY = pass.solution.dirY;
    speed = cfg.bankPassSpeed;
  } else {
    const dx = target.x - from.x;
    const dy = target.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    dirX = dx / len;
    dirY = dy / len;
    speed = cfg.directPassSpeed;
  }
  kickBall(world.ball, from, dirX, dirY, speed, 0, from.team);
  world.ball.passInfo = { fromTeam: from.team, from, bank: !!pass.bank, target };
  if (pass.bank && pass.solution && pass.solution.bounce) {
    world.bankTrail = {
      from: { x: from.x, y: from.y },
      bounce: { x: pass.solution.bounce.x, y: pass.solution.bounce.y },
      target: { x: target.x, y: target.y },
      timer: 0.9,
    };
  }
  world.events.push({ type: 'pass', team: from.team, bank: !!pass.bank, from: { x: from.x, y: from.y }, to: { x: target.x, y: target.y } });
}

function executeHumanPass(world, player, inp, bankHeld) {
  const cfg = world.cfg;
  const mates = world.players.filter((p) => p.team === player.team && p.role !== 'GK' && p !== player);
  if (!mates.length) return;
  const ax = inp.aimX !== undefined ? inp.aimX : player.x + 100;
  const ay = inp.aimY !== undefined ? inp.aimY : player.y;
  mates.sort((a, b) => {
    const da = angleTo(player, ax, ay, a);
    const db = angleTo(player, ax, ay, b);
    return da - db;
  });
  const target = mates[0];
  if (bankHeld) {
    const top = solveBankPass(player, target, 'top', cfg, cfg.bankPassSpeed);
    const bottom = solveBankPass(player, target, 'bottom', cfg, cfg.bankPassSpeed);
    const best = [top, bottom].filter(Boolean).sort((a, b) => a.time - b.time)[0];
    if (best) {
      executePass(world, { player, target, solution: best, bank: true });
      return;
    }
  }
  executePass(world, { player, target, solution: null, bank: false });
}

function angleTo(from, ax, ay, p) {
  const aim = Math.atan2(ay - from.y, ax - from.x);
  const to = Math.atan2(p.y - from.y, p.x - from.x);
  let d = Math.abs(aim - to);
  if (d > Math.PI) d = 2 * Math.PI - d;
  return d + Math.hypot(p.x - from.x, p.y - from.y) / 2000;
}

export function executeShot(world, player, power, inp) {
  const cfg = world.cfg;
  const gx = player.team === 'RIVET' ? cfg.goalLineRight : cfg.goalLineLeft;
  const keeper = world.players.find((p) => p.team !== player.team && p.role === 'GK');
  const farPostY = keeper && keeper.y < cfg.goalMouthCentre ? cfg.goalMouthBottom - 24 : cfg.goalMouthTop + 24;
  let tx = gx;
  let ty = farPostY;
  if (inp && inp.aimX !== undefined) {
    tx = inp.aimX;
    ty = inp.aimY;
  }
  const dx = tx - player.x;
  const dy = ty - player.y;
  const dist = Math.hypot(dx, dy);
  const speed = cfg.shotSpeedMin + (cfg.shotSpeedMax - cfg.shotSpeedMin) * power;
  // Elevation is distance-aware: the ball must arrive at the line low
  // enough to score (z <= 42), so vz is solved for a target arrival height
  // that rises with power — power still lifts the ball, but it lands in
  // the goal instead of sailing over the glass.
  const time = Math.max(0.1, dist / Math.max(200, speed - cfg.ballDrag * dist * 0.5));
  const targetZ = 8 + 30 * power;
  const vz = (targetZ + 0.5 * cfg.gravityZ * time * time) / time;
  const onTarget = ty > cfg.goalMouthTop && ty < cfg.goalMouthBottom;
  kickBall(world.ball, player, dx, dy, speed, vz, player.team);
  world.stats[player.team].shots++;
  if (onTarget) world.stats[player.team].shotsOnTarget++;
  world.events.push({ type: 'shot', team: player.team, power, onTarget });
}

function resolveTackles(world) {
  const carrier = world.ball.owner;
  if (!carrier) return;
  const cfg = world.cfg;
  for (const p of world.players) {
    if (p.team === carrier.team || !p.pressing) continue;
    if (p.tackleCooldown > 0) continue;
    const d = Math.hypot(p.x - carrier.x, p.y - carrier.y);
    if (d > cfg.playerRadius + cfg.ballRadius + 4) continue;
    const result = attemptTackle(p, carrier, world.ball, cfg, world.rand);
    if (result === 'steal') {
      world.ball.owner = p;
      world.events.push({ type: 'tackle', team: p.team, steal: true });
      world.activePlayer = p.team === 'RIVET' && p.role !== 'GK' ? p : world.activePlayer;
      return;
    }
    if (result === 'loose') {
      world.ball.owner = null;
      world.ball.vx = (world.rand() - 0.5) * 300;
      world.ball.vy = (world.rand() - 0.5) * 300;
      world.ball.vz = 30;
      world.ball.noTouchUntil = world.tick + 15;
      world.events.push({ type: 'tackle', team: p.team, steal: false });
      return;
    }
  }
}

function resolveBallPossession(world) {
  const ball = world.ball;
  const cfg = world.cfg;
  if (ball.owner) return;
  if (ball.z > 50) return;
  if (world.tick < (ball.noTouchUntil || 0)) return;
  for (const p of world.players) {
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    const reach = cfg.playerRadius + cfg.ballRadius;
    if (d > reach) continue;
    const isKeeper = p.role === 'GK';
    if (ball.z > 26 && !isKeeper) continue;
    // Players watch the ball: turn to face an incoming ball before the
    // first-touch check, so a receiver is not punished for facing away.
    const bs = Math.hypot(ball.vx, ball.vy);
    if (bs > 100) {
      p.faceX = ball.vx / bs;
      p.faceY = ball.vy / bs;
    }
    if (isKeeper) {
      if (keeperHandleBall(world, p)) {
        clearPassInfo(world, p);
        return;
      }
      continue;
    }
    if (!firstTouchOk(p, ball, cfg)) {
      const ang = Math.atan2(ball.vy, ball.vx) + (world.rand() - 0.5) * 1.2;
      const sp = ballSpeed(ball) * 0.5;
      ball.vx = Math.cos(ang) * sp;
      ball.vy = Math.sin(ang) * sp;
      ball.vz = 40;
      // Grace period so the deflected ball escapes the scrum instead of
      // being knocked on again by the next player in the same pile.
      ball.noTouchUntil = world.tick + 30;
      world.events.push({ type: 'knockon', team: p.team, x: ball.x, y: ball.y });
      return;
    }
    takePossession(world, p);
    return;
  }
}

function takePossession(world, p) {
  const ball = world.ball;
  const info = ball.passInfo;
  if (info) {
    if (info.fromTeam === p.team) {
      world.stats[p.team].passes++;
      if (info.bank) world.stats[p.team].bankPasses++;
      if (world.activePlayer && p.team === 'RIVET' && p.role !== 'GK') {
        world.activePlayer = p;
        p.aiMode = 'human';
      }
    } else {
      world.stats[p.team].interceptions++;
      world.events.push({ type: 'interception', team: p.team, x: ball.x, y: ball.y });
    }
  }
  ball.owner = p;
  ball.passInfo = null;
  p.aiTarget = null;
  p.gotBallTick = world.tick;
}

function clearPassInfo(world, p) {
  if (world.ball.passInfo && world.ball.passInfo.fromTeam !== p.team) {
    world.stats[p.team].interceptions++;
  }
  world.ball.passInfo = null;
}

// While the human holds Space with the ball, preview the best bank pass to
// the teammate nearest the mouse aim; the same solver runs the real pass.
function updateBankAim(world, inp) {
  const cfg = world.cfg;
  world.bankAim = null;
  const active = world.activePlayer;
  if (world.aiControlsHome || !active) return;
  if (world.ball.owner !== active) return;
  if (!inp || !inp.bankAimHeld) return;
  const mates = world.players.filter((p) => p.team === active.team && p.role !== 'GK' && p !== active);
  if (!mates.length) return;
  const ax = inp.aimX !== undefined ? inp.aimX : active.x + 100;
  const ay = inp.aimY !== undefined ? inp.aimY : active.y;
  mates.sort((a, b) => angleTo(active, ax, ay, a) - angleTo(active, ax, ay, b));
  const target = mates[0];
  const top = solveBankPass(active, target, 'top', cfg, cfg.bankPassSpeed);
  const bottom = solveBankPass(active, target, 'bottom', cfg, cfg.bankPassSpeed);
  world.bankAim = [top, bottom].filter(Boolean).sort((a, b) => a.time - b.time)[0] || null;
}

// Headless helper for tests and screenshots: step the world N seconds with
// a fixed input supplier (or none for AI-only).
export function runHeadless(world, seconds, inputFn) {
  const steps = Math.round(seconds / world.cfg.fixedDt);
  for (let i = 0; i < steps; i++) {
    stepWorld(world, inputFn ? inputFn(world, i) : {}, world.cfg.fixedDt);
  }
  return world;
}
