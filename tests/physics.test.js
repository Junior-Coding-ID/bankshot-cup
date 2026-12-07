// Physics gate: reflection angle, restitution, drag model, crossbar bands,
// goal detection, and no tunnelling at maximum shot speed.
import { createConfig } from '../game/src/config.js';
import { createBall, stepBallPhysics, ballSpeed, kickBall } from '../game/src/ball-physics.js';
import { check, approx, report } from './harness.js';

const cfg = createConfig();
const dt = cfg.fixedDt;
const noop = () => {};

function fire(x, y, angleDeg, speed, vz) {
  const ball = createBall(x, y);
  const a = (angleDeg * Math.PI) / 180;
  kickBall(ball, { x, y }, Math.cos(a), Math.sin(a), speed, vz || 0, 'RIVET');
  return ball;
}

function stepUntil(ball, cond, maxSteps) {
  const events = [];
  const emit = (e) => events.push(e);
  for (let i = 0; i < (maxSteps || 2000); i++) {
    stepBallPhysics(ball, [], cfg, dt, emit);
    if (cond(ball, events)) return { steps: i, events };
  }
  return { steps: maxSteps || 2000, events };
}

// 1. Reflection: 40 degrees in, 40 degrees out (top wall). Restitution is
// measured across the impact step itself, not the whole flight (drag eats
// speed on the way to the wall).
{
  const ball = fire(480, 300, -40, 500);
  const events = [];
  let speedBefore = 0;
  let speedAfter = 0;
  let bounced = false;
  for (let i = 0; i < 2000 && !bounced; i++) {
    const s0 = ballSpeed(ball);
    let hit = false;
    stepBallPhysics(ball, [], cfg, dt, (e) => {
      events.push(e);
      if (e.type === 'wall') hit = true;
    });
    if (hit) {
      speedBefore = s0;
      speedAfter = ballSpeed(ball);
      bounced = true;
    }
  }
  check('reflection: wall event fired', events.some((e) => e.type === 'wall'));
  const outAngle = (Math.atan2(ball.vy, ball.vx) * 180) / Math.PI;
  approx('reflection: angle out mirrors angle in', Math.abs(outAngle), 40, 1.5);
  approx('reflection: restitution 0.88 at impact', speedAfter / speedBefore, 0.88, 0.03);
}

// 2. Drag model: v(x) = v0 - 0.30*x while rolling on the ground.
{
  const ball = fire(200, 252, 0, 620);
  stepUntil(ball, (b) => b.x >= 400, 2000);
  const travelled = ball.x - 200;
  approx('drag: speed falls linearly with distance', ballSpeed(ball), 620 - 0.30 * travelled, 12);
}

// 3. Crossbar band: z in (42, 58] bounces back off the bar.
{
  const ball = fire(120, 252, 180, 500, 0);
  ball.z = 50;
  ball.vz = 0;
  const { events } = stepUntil(ball, (b, ev) => ev.some((e) => e.type === 'crossbar' || e.type === 'goal'), 2000);
  check('crossbar: z=50 bounces, no goal', events.some((e) => e.type === 'crossbar') && !events.some((e) => e.type === 'goal'));
  check('crossbar: ball returns into play (vx > 0)', ball.vx > 0);
}

// 4. Low ball through the mouth scores exactly once per crossing.
{
  const ball = fire(120, 252, 180, 500);
  const { events } = stepUntil(ball, (b, ev) => ev.some((e) => e.type === 'goal'), 2000);
  check('goal: low ball scores', events.some((e) => e.type === 'goal'));
  check('goal: fired once', events.filter((e) => e.type === 'goal').length === 1);
}

// 5. Above the bar: z > 58 hits the glass, play goes on, no goal.
{
  const ball = fire(120, 252, 180, 500, 0);
  ball.z = 70;
  ball.vz = 0;
  const { events } = stepUntil(ball, (b, ev) => ev.some((e) => e.type === 'glass' || e.type === 'goal'), 2000);
  check('glass: z=70 bounces off glass, no goal', events.some((e) => e.type === 'glass') && !events.some((e) => e.type === 'goal'));
}

// 6. Elevation: a charged shot rises, falls back, bounces with e_z 0.55.
{
  const ball = fire(480, 252, 0, 700, 260);
  let maxZ = 0;
  stepUntil(ball, (b) => {
    maxZ = Math.max(maxZ, b.z);
    return b.z === 0 && b.vz === 0 && b.x > 700;
  }, 4000);
  check('elevation: shot rises above z=30', maxZ > 30, 'maxZ=' + maxZ.toFixed(1));
  check('elevation: shot lands back on the ground', ball.z === 0);
}

// 7. No tunnelling: 100 max-speed shots in random directions stay in bounds.
{
  let escaped = 0;
  for (let i = 0; i < 100; i++) {
    const angle = (i * 137.508) % 360;
    const ball = fire(480, 252, angle, 920, (i % 3) * 120);
    stepUntil(ball, () => ballSpeed(ball) < 16 && ball.z === 0, 6000);
    if (ball.x < -21 || ball.x > 981 || ball.y < 7 || ball.y > 497) escaped++;
  }
  check('no tunnelling: 100 max-speed shots stay in the arena', escaped === 0, escaped + ' escaped');
}

// 8. Determinism: the same kicks produce byte-identical trajectories.
{
  const run = () => {
    const ball = fire(300, 200, -25, 720, 120);
    const log = [];
    for (let i = 0; i < 600; i++) {
      stepBallPhysics(ball, [], cfg, dt, noop);
      if (i % 60 === 0) log.push(ball.x.toFixed(6) + ',' + ball.y.toFixed(6) + ',' + ball.z.toFixed(6));
    }
    return log.join('|');
  };
  check('determinism: identical trajectories from identical kicks', run() === run());
}

report('physics');
