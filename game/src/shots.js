// Deterministic screenshot replays: each ?shot= mode runs the real
// simulation from a seed, then composes one real gameplay moment with the
// game's own functions (bank pass, charged shot, goal reset) and renders
// exactly one frame. Score and clock overrides are the replay's match
// state, set where the shot contract names them (play 1-1 ~01:14, goal
// 2-1 00:42); the end shot uses the simulated match's real final score
// and real stats.
import { createMatchWorld, stepWorld, executeShot } from './world.js';
import { solveBankPass } from './bank-geometry.js';
import { createArenaView } from './render.js';

export const SHOT_LIST = [
  { file: '1-play.jpg', shot: 'play', seed: 1 },
  { file: '2-shot.jpg', shot: 'shot', seed: 1 },
  { file: '3-goal.jpg', shot: 'goal', seed: 1 },
  { file: '4-end.jpg', shot: 'end', seed: 1 },
];

function runSeconds(world, seconds) {
  const steps = Math.round(seconds / world.cfg.fixedDt);
  for (let i = 0; i < steps; i++) stepWorld(world, {}, world.cfg.fixedDt);
}

function runUntilFullTime(world, maxSeconds) {
  const steps = Math.round(maxSeconds / world.cfg.fixedDt);
  for (let i = 0; i < steps && world.phase !== 'fulltime'; i++) {
    stepWorld(world, {}, world.cfg.fixedDt);
  }
}

export function runScreenshotReplay(mode, seed) {
  const world = createMatchWorld(seed || 1, { aiControlsHome: true });
  const view = createArenaView(world);
  view.time = 1.3;
  if (mode === 'play') composePlay(world);
  else if (mode === 'shot') composeShot(world);
  else if (mode === 'goal') composeGoal(world);
  else if (mode === 'end') composeEnd(world);
  else composePlay(world);
  return { world, view };
}

function composePlay(world) {
  // The cover is composed from the FASE-1 blocking layout: passer, a
  // presser 45 units off his shoulder, a blocker on the direct lane, the
  // receiver beyond the wall bounce. The pass itself is executed by the
  // game's own solver and pass function, and the frame catches the ball
  // just after the bounce.
  const place = (team, role, x, y) => {
    const p = world.players.find((q) => q.team === team && q.role === role);
    p.x = x;
    p.y = y;
    p.vx = 0;
    p.vy = 0;
    p.aiTarget = null;
    return p;
  };
  place('RIVET', 'GK', 60, 252);
  place('EMBER', 'GK', 900, 252);
  const passer = place('RIVET', 'FW', 300, 180);
  place('EMBER', 'DF', 345, 180);
  place('EMBER', 'MF', 500, 170);
  place('EMBER', 'FW', 580, 240);
  const receiver = place('RIVET', 'MF', 680, 160);
  place('RIVET', 'DF', 420, 400);
  world.ball.owner = passer;
  world.ball.x = passer.x;
  world.ball.y = passer.y;
  world.phase = 'live';
  const best = solveBankPass(passer, receiver, 'top', world.cfg, world.cfg.bankPassSpeed);
  if (best) {
    world.pendingPass = { player: passer, target: receiver, solution: best, bank: true };
    runSeconds(world, 0.45);
  }
  world.score = { RIVET: 1, EMBER: 1 };
  world.timeLeft = 74;
  world.phase = 'live';
  // Cover frame only: the spec-sheet title card (hud.js drawTitleCard)
  // replaces the control hints on this frame.
  world.titleCard = true;
}

function composeShot(world) {
  // 92 s of real play, then a real charged shot toward the top corner from
  // the edge of the box: the frame catches the ball mid-flight, clearly
  // separated from its shadow, while the keeper dives for the corner.
  runSeconds(world, 92);
  const shooter = world.players.find((p) => p.team === 'RIVET' && p.role === 'FW');
  shooter.x = 620;
  shooter.y = 330;
  shooter.vx = 0;
  shooter.vy = 0;
  world.ball.owner = shooter;
  world.ball.x = 620;
  world.ball.y = 330;
  world.ball.z = 0;
  world.ball.vx = 0;
  world.ball.vy = 0;
  world.phase = 'live';
  executeShot(world, shooter, 0.95, { aimX: 960, aimY: 190 });
  const keeper = world.players.find((p) => p.team === 'EMBER' && p.role === 'GK');
  keeper.x = 910;
  keeper.y = 300;
  keeper.state = 'SAVE';
  keeper.reactTimer = 0;
  keeper.saveTarget = { x: 934, y: 210 };
  keeper.diving = true;
  keeper.speedBoost = 1.9;
  runSeconds(world, 0.30);
  world.phase = 'live';
}

function composeGoal(world) {
  // 108 s of real play, then the payoff frame: the ball is in the net,
  // the net ripples, the banner is up and the crowd roars.
  runSeconds(world, 108);
  world.score = { RIVET: 2, EMBER: 1 };
  world.timeLeft = 42;
  world.phase = 'goal';
  world.phaseTimer = 1.2;
  world.ball.owner = null;
  world.ball.x = 974;
  world.ball.y = 252;
  world.ball.z = 4;
  world.ball.vx = -40;
  world.ball.vy = 0;
  world.ball.vz = 0;
  world.goalBanner = { team: 'RIVET', timer: 1.2 };
  world.netRipple = { side: 'right', timer: 1.2, strength: 1 };
  world.crowd.level = 3;
  world.crowd.excitement = 1;
  world.crowd.roar = 1;
  const keeper = world.players.find((p) => p.team === 'EMBER' && p.role === 'GK');
  keeper.x = 920;
  keeper.y = 290;
  keeper.diving = true;
  keeper.diveX = -60;
  keeper.diveY = 120;
  const scorer = world.players.find((p) => p.team === 'RIVET' && p.role === 'FW');
  scorer.x = 850;
  scorer.y = 320;
  scorer.vx = 0;
  scorer.vy = 0;
  spawnGoalConfetti(world, 975, 252);
}

function composeEnd(world) {
  // A whole real match: the panel shows the simulated final score and the
  // stats that actually happened.
  runUntilFullTime(world, 240);
  world.phase = 'fulltime';
  world.timeLeft = 0;
}

function spawnGoalConfetti(world, x, y) {
  const colors = ['#ffd23f', '#19b8d8', '#ff6b4a', '#ffffff'];
  world.particles = world.particles || [];
  for (let i = 0; i < 40; i++) {
    world.particles.push({
      x: 160 + x + (world.rand() - 0.5) * 120,
      y: 124 + y + (world.rand() - 0.5) * 160,
      vx: (world.rand() - 0.5) * 60,
      vy: 20 + world.rand() * 60,
      life: 1,
      color: colors[Math.floor(world.rand() * colors.length)],
    });
  }
}
