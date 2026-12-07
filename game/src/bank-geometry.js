// Wall-assisted passing geometry: reflect the target across a wall, draw the
// straight line to the mirrored target, and the wall crossing is the bounce.
// Drag is linear in distance for dv/dt = -k*v, so v(x) = v0 - k*x and the
// travel time over distance d is -ln(1 - k*d/v0)/k. A bounce multiplies the
// speed by the wall restitution before the second leg.
export function solveBankPass(from, target, wall, cfg, speed) {
  const wallY = wall === 'top' ? cfg.wallTop : cfg.wallBottom;
  const mirrored = { x: target.x, y: 2 * wallY - target.y };
  const dx = mirrored.x - from.x;
  const dy = mirrored.y - from.y;
  const total = Math.hypot(dx, dy);
  if (total < 1) return null;
  if (wall === 'top' && dy >= 0) return null;
  if (wall === 'bottom' && dy <= 0) return null;
  const t = (wallY - from.y) / dy;
  if (t <= 0 || t >= 1) return null;
  const bounce = { x: from.x + dx * t, y: wallY };
  if (bounce.x < cfg.wallLeft || bounce.x > cfg.wallRight) return null;
  const leg1 = Math.hypot(bounce.x - from.x, bounce.y - from.y);
  const leg2 = Math.hypot(target.x - bounce.x, target.y - bounce.y);
  const leg1Time = bankLegTime(leg1, speed, cfg.ballDrag);
  if (leg1Time === null) return null;
  const speedAfterBounce = (speed - cfg.ballDrag * leg1) * cfg.wallRestitution;
  if (speedAfterBounce <= 0) return null;
  const leg2Time = bankLegTime(leg2, speedAfterBounce, cfg.ballDrag);
  if (leg2Time === null) return null;
  const arrivalSpeed = speedAfterBounce - cfg.ballDrag * leg2;
  return {
    wall,
    from: { x: from.x, y: from.y },
    target: { x: target.x, y: target.y },
    bounce,
    leg1,
    leg2,
    distance: leg1 + leg2,
    time: leg1Time + leg2Time,
    arrivalSpeed,
    dirX: dx / total,
    dirY: dy / total,
  };
}

// Travel time over one straight leg, or null when drag stops the ball short.
export function bankLegTime(distance, speed, drag) {
  const remaining = speed - drag * distance;
  if (remaining <= 0) return null;
  return -Math.log(remaining / speed) / drag;
}

// Straight-line pass: same drag model, no bounce.
export function solveDirectPass(from, target, speed, cfg) {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 1) return null;
  const time = bankLegTime(distance, speed, cfg.ballDrag);
  if (time === null) return null;
  return {
    distance,
    time,
    arrivalSpeed: speed - cfg.ballDrag * distance,
    dirX: dx / distance,
    dirY: dy / distance,
  };
}

// Sampled polyline of a bank pass for the aim preview: the two legs, with
// points denser near the bounce so the gold path reads at a glance.
export function predictBankPath(solution, stepsPerLeg) {
  const points = [];
  const n = Math.max(2, stepsPerLeg || 10);
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    points.push({ x: solution.from.x + (solution.bounce.x - solution.from.x) * f, y: solution.from.y + (solution.bounce.y - solution.from.y) * f });
  }
  for (let i = 1; i <= n; i++) {
    const f = i / n;
    points.push({ x: solution.bounce.x + (solution.target.x - solution.bounce.x) * f, y: solution.bounce.y + (solution.target.y - solution.bounce.y) * f });
  }
  return points;
}
