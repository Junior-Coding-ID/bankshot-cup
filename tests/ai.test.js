// AI gate: the carrier must pick DIRECT on an open lane, BANK when the
// direct lane is blocked, and reject a bank pass to a marked receiver —
// 8 of 10 fixtures each, with geometry fixed up front (never chosen after
// seeing the AI's answer).
import { createMatchWorld } from '../game/src/world.js';
import { decideCarrierAction } from '../game/src/team-ai.js';
import { check, report } from './harness.js';

function setup(seed, carrierAt, mateAt, defenders) {
  const world = createMatchWorld(seed, { aiControlsHome: true });
  world.phase = 'live';
  const carrier = world.players.find((p) => p.team === 'RIVET' && p.role === 'FW');
  carrier.x = carrierAt.x;
  carrier.y = carrierAt.y;
  carrier.gotBallTick = -1000;
  world.ball.owner = carrier;
  world.ball.x = carrier.x;
  world.ball.y = carrier.y;
  const mate = world.players.find((p) => p.team === 'RIVET' && p.role === 'MF');
  mate.x = mateAt.x;
  mate.y = mateAt.y;
  const df = world.players.find((p) => p.team === 'RIVET' && p.role === 'DF');
  df.x = 200;
  df.y = 400;
  defenders.forEach((d, i) => {
    const opp = world.players.filter((p) => p.team === 'EMBER' && p.role !== 'GK')[i];
    opp.x = d.x;
    opp.y = d.y;
  });
  const gk = world.players.find((p) => p.team === 'EMBER' && p.role === 'GK');
  gk.x = 900;
  gk.y = 252;
  const mine = world.players.filter((p) => p.team === 'RIVET');
  const theirs = world.players.filter((p) => p.team === 'EMBER');
  return { world, carrier, mine, theirs };
}

let directWins = 0;
for (let i = 0; i < 10; i++) {
  const { world, carrier, mine, theirs } = setup(i + 1, { x: 300, y: 252 }, { x: 620, y: 252 }, [
    { x: 700 + i * 5, y: 100 },
    { x: 700, y: 400 },
    { x: 850, y: 252 },
  ]);
  const plan = decideCarrierAction(world, carrier, mine, theirs);
  if (plan.action === 'DIRECT') directWins++;
}
check('AI: DIRECT on an open lane (8/10)', directWins >= 8, directWins + '/10');

let bankWins = 0;
for (let i = 0; i < 10; i++) {
  const { world, carrier, mine, theirs } = setup(i + 11, { x: 300, y: 252 }, { x: 620, y: 252 }, [
    { x: 460, y: 252 },
    { x: 700, y: 400 },
    { x: 850, y: 252 },
  ]);
  const plan = decideCarrierAction(world, carrier, mine, theirs);
  if (plan.action.startsWith('BANK')) bankWins++;
}
check('AI: BANK when the direct lane is blocked (8/10)', bankWins >= 8, bankWins + '/10');

let rejections = 0;
for (let i = 0; i < 10; i++) {
  const { world, carrier, mine, theirs } = setup(i + 21, { x: 300, y: 252 }, { x: 620, y: 252 }, [
    { x: 610, y: 252 },
    { x: 630, y: 230 },
    { x: 850, y: 252 },
  ]);
  const plan = decideCarrierAction(world, carrier, mine, theirs);
  const toMarkedMate = plan.target && plan.target.role === 'MF';
  if (!toMarkedMate || plan.action === 'DRIBBLE') rejections++;
}
check('AI: rejects a bank pass to a marked receiver (8/10)', rejections >= 8, rejections + '/10');

report('ai');
