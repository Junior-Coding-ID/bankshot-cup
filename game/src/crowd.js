// Crowd: three reaction levels driven only by real match events. Ambient
// murmurs while play flows, anticipation rises on shots and saves, and a
// goal triggers a roar with a slow decay. The renderer reads level and
// excitement; nothing here is cosmetic-only.
export function updateCrowdReaction(world, dt) {
  const crowd = world.crowd;
  for (const e of world.events) {
    if (e.type === 'goal') {
      crowd.level = 3;
      crowd.excitement = 1;
      crowd.roar = 1;
    } else if (e.type === 'shot') {
      crowd.level = Math.max(crowd.level, 2);
      crowd.excitement = Math.min(1, crowd.excitement + 0.35);
    } else if (e.type === 'save' || e.type === 'crossbar' || e.type === 'post') {
      crowd.level = Math.max(crowd.level, 2);
      crowd.excitement = Math.min(1, crowd.excitement + 0.25);
    } else if (e.type === 'wall') {
      crowd.excitement = Math.min(1, crowd.excitement + 0.03);
    }
  }
  crowd.excitement = Math.max(0, crowd.excitement - dt * 0.12);
  crowd.roar = Math.max(0, crowd.roar - dt * 0.5);
  if (crowd.excitement < 0.25 && crowd.level > 1) crowd.level = 1;
  if (crowd.excitement < 0.05) crowd.level = 0;
  if (world.phase === 'goal') crowd.level = 3;
}

// Deterministic crowd dots for the stands: seeded once per world so the
// stands never shimmer between frames.
export function createCrowdDots(rand, count, area) {
  const dots = [];
  for (let i = 0; i < count; i++) {
    dots.push({
      x: area.x + rand() * area.w,
      y: area.y + rand() * area.h,
      hue: rand(),
      phase: rand() * Math.PI * 2,
    });
  }
  return dots;
}
