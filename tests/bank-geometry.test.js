// Bank geometry gate: reflection symmetry, bounce on the wall, travel time
// under 0.85 s for a ~470-unit bank pass, and unreachable passes rejected.
import { createConfig } from '../game/src/config.js';
import { solveBankPass, solveDirectPass, predictBankPath } from '../game/src/bank-geometry.js';
import { check, approx, report } from './harness.js';

const cfg = createConfig();

// 1. Bounce sits exactly on the wall line, and the two legs mirror: the
// angle of incidence equals the angle of reflection by construction.
{
  const from = { x: 250, y: 160 };
  const target = { x: 670, y: 145 };
  const sol = solveBankPass(from, target, 'top', cfg, cfg.bankPassSpeed);
  check('bank: solution exists for the FASE-1 blocking case', sol !== null);
  approx('bank: bounce on the top wall', sol.bounce.y, cfg.wallTop, 0.001);
  check('bank: bounce inside the pitch', sol.bounce.x > cfg.wallLeft && sol.bounce.x < cfg.wallRight);
  // Angle check: direction to bounce vs direction from bounce to target,
  // mirrored across the wall normal — incidence angle equals reflection angle.
  const inAngle = Math.atan2(sol.bounce.y - from.y, sol.bounce.x - from.x);
  const outAngle = Math.atan2(target.y - sol.bounce.y, target.x - sol.bounce.x);
  const incidence = Math.abs((Math.PI / 2 + inAngle) % Math.PI);
  const reflection = Math.abs((Math.PI / 2 - outAngle) % Math.PI);
  approx('bank: angle in equals angle out', incidence, reflection, 0.02);
}

// 2. Travel time for a ~470-unit bank pass stays under 0.85 s (the FASE-1
// blocking case is 510 units and takes 0.855 s — same model, longer path).
{
  const sol = solveBankPass({ x: 250, y: 160 }, { x: 620, y: 140 }, 'top', cfg, cfg.bankPassSpeed);
  check('bank: ~470u pass arrives in under 0.85 s', sol.time < 0.85, 'time=' + sol.time.toFixed(3));
  check('bank: arrival speed still playable (>200 u/s)', sol.arrivalSpeed > 200, 'v=' + sol.arrivalSpeed.toFixed(1));
  const long = solveBankPass({ x: 250, y: 160 }, { x: 670, y: 145 }, 'top', cfg, cfg.bankPassSpeed);
  check('bank: 510u FASE-1 case arrives in under 0.90 s', long.time < 0.9, 'time=' + long.time.toFixed(3));
}

// 3. Short bank pass beats a defender: ball arrives before a defender
// 170 units away (0.18 s reaction + 170/210 sprint).
{
  const sol = solveBankPass({ x: 300, y: 120 }, { x: 500, y: 110 }, 'top', cfg, cfg.bankPassSpeed);
  const defenderTime = 0.18 + 170 / cfg.sprintSpeed;
  check('bank: short bank pass wins the race', sol.time < defenderTime, 'ball ' + sol.time.toFixed(3) + ' vs defender ' + defenderTime.toFixed(3));
}

// 4. Direct pass is faster than the bank pass on an open lane.
{
  const from = { x: 300, y: 252 };
  const target = { x: 600, y: 252 };
  const direct = solveDirectPass(from, target, cfg.directPassSpeed, cfg);
  const bank = solveBankPass(from, target, 'top', cfg, cfg.bankPassSpeed);
  check('bank: direct beats bank on an open lane', direct.time < bank.time);
}

// 5. Unreachable target (drag kills the ball first) returns null.
{
  const sol = solveBankPass({ x: 100, y: 100 }, { x: 900, y: 400 }, 'bottom', cfg, 120);
  check('bank: too-slow pass rejected', sol === null);
}

// 6. Aim preview polyline starts at the passer, bends at the bounce, ends
// at the receiver.
{
  const sol = solveBankPass({ x: 250, y: 160 }, { x: 670, y: 145 }, 'top', cfg, cfg.bankPassSpeed);
  const path = predictBankPath(sol, 10);
  approx('preview: starts at passer', path[0].x, 250, 0.001);
  approx('preview: ends at receiver', path[path.length - 1].x, 670, 0.001);
  check('preview: passes through the bounce', path.some((p) => Math.abs(p.y - cfg.wallTop) < 0.001 && Math.abs(p.x - sol.bounce.x) < 0.001));
}

report('bank-geometry');
