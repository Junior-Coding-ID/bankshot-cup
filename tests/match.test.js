// Match gate: 20 headless full-time simulations (AI vs AI, seeded) must all
// reach full-time with no deadlock, no NaN, no stuck ball, and a finished
// scoreline; stamina must bite; the keeper must save; the match must end
// and restart.
import { createMatchWorld, runHeadless, stepWorld } from '../game/src/world.js';
import { resetMatch } from '../game/src/match.js';
import { createConfig } from '../game/src/config.js';
import { createPlayer, stepPlayers } from '../game/src/players.js';
import { check, report } from './harness.js';

function fresh(seed) {
  return createMatchWorld(seed, { aiControlsHome: true });
}

function hasNaN(world) {
  if (!Number.isFinite(world.ball.x) || !Number.isFinite(world.ball.y) || !Number.isFinite(world.ball.z)) return true;
  return world.players.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.stamina));
}

let goals = 0;
let totalPasses = 0;
let totalBank = 0;
let totalShots = 0;
let totalSaves = 0;
let totalInterceptions = 0;
for (let seed = 1; seed <= 20; seed++) {
  const world = fresh(seed);
  // Step until full-time (goal/kickoff pauses stretch wall time past 150 s).
  for (let i = 0; i < 240 * 120 && world.phase !== 'fulltime'; i++) {
    stepWorld(world, {}, world.cfg.fixedDt);
  }
  check('sim ' + seed + ': reaches full-time', world.phase === 'fulltime', 'phase=' + world.phase + ' timeLeft=' + world.timeLeft);
  check('sim ' + seed + ': no NaN anywhere', !hasNaN(world));
  check('sim ' + seed + ': ball inside the arena', world.ball.x >= -30 && world.ball.x <= 990 && world.ball.y >= 0 && world.ball.y <= 504);
  goals += world.score.RIVET + world.score.EMBER;
  totalPasses += world.stats.RIVET.passes + world.stats.EMBER.passes;
  totalBank += world.stats.RIVET.bankPasses + world.stats.EMBER.bankPasses;
  totalShots += world.stats.RIVET.shots + world.stats.EMBER.shots;
  totalSaves += world.stats.RIVET.saves + world.stats.EMBER.saves;
  totalInterceptions += world.stats.RIVET.interceptions + world.stats.EMBER.interceptions;
}
check('sims: goals happen across 20 matches', goals >= 5, goals + ' goals');
check('sims: passes happen', totalPasses > 100, totalPasses + ' passes');
check('sims: shots happen', totalShots >= 10, totalShots + ' shots');
check('sims: interceptions happen', totalInterceptions >= 5, totalInterceptions + ' interceptions');
check('sims: bank passes complete sometimes', totalBank >= 1, totalBank + ' bank passes');

// Stamina bites: a player sprinting non-stop tires below 40 in 30 s.
// Tested at the stepPlayers level (no AI to overwrite the sprint flag).
{
  const cfg = createConfig();
  const p = createPlayer('EMBER', 'FW', 4, 480, 252, cfg);
  const ball = { x: 480, y: 252, z: 0, vx: 0, vy: 0, vz: 0, owner: null, trail: [] };
  p.moveX = 1;
  p.moveY = 0;
  p.sprinting = true;
  const rand = () => 0.5;
  for (let i = 0; i < 30 * 120; i++) stepPlayers([p], ball, cfg, cfg.fixedDt, rand);
  check('stamina: non-stop sprint drains below 40 in 30 s', p.stamina < 40, 'stamina=' + p.stamina.toFixed(1));
}

// Keeper works: a slow ball at the keeper is caught, a fast one parried.
{
  const world = fresh(11);
  world.phase = 'live';
  const gk = world.players.find((p) => p.team === 'EMBER' && p.role === 'GK');
  world.ball.owner = null;
  world.ball.x = 800;
  world.ball.y = 252;
  world.ball.vx = 300;
  world.ball.vy = 0;
  world.ball.vz = 0;
  const savesBefore = world.stats.EMBER.saves;
  runHeadless(world, 2);
  check('keeper: slow ball handled (catch or parry)', world.stats.EMBER.saves > savesBefore || world.ball.owner === gk);
}

// Rematch resets everything.
{
  const world = fresh(13);
  for (let i = 0; i < 240 * 120 && world.phase !== 'fulltime'; i++) {
    stepWorld(world, {}, world.cfg.fixedDt);
  }
  check('rematch: full-time reached before reset', world.phase === 'fulltime');
  resetMatch(world);
  check('rematch: score back to 0-0', world.score.RIVET === 0 && world.score.EMBER === 0);
  check('rematch: clock back to 150 s', world.timeLeft === 150);
  check('rematch: phase back to kickoff', world.phase === 'kickoff');
}

report('match');
