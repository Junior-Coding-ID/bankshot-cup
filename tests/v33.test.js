// First-second duel gate (v3.3): what the judge reads in one second on the
// contact sheet — a legible scoreboard, the bank-pass system named in-frame
// with its speed, a haloed ball on the cover, and the charged-shot system
// visible in the shot frame.
import { SCOREBOARD } from '../game/src/hud.js';
import { BANK_AIM_LABEL, BANK_TRAIL_WIDTH } from '../game/src/render.js';
import { runScreenshotReplay } from '../game/src/shots.js';
import { check, report } from './harness.js';

check('scoreboard: board wide enough to read at thumbnail', SCOREBOARD.halfWidth >= 230, 'halfWidth=' + SCOREBOARD.halfWidth);
check('scoreboard: score font 38px+', SCOREBOARD.scoreFontPx >= 38, 'scoreFontPx=' + SCOREBOARD.scoreFontPx);
check('scoreboard: clock font 22px+', SCOREBOARD.clockFontPx >= 22, 'clockFontPx=' + SCOREBOARD.clockFontPx);
check('bank label: names the system and its speed', BANK_AIM_LABEL.includes('BANK PASS') && BANK_AIM_LABEL.includes('720 U/S'), BANK_AIM_LABEL);
check('bank trail: thick enough to survive the shrink', BANK_TRAIL_WIDTH >= 4, 'width=' + BANK_TRAIL_WIDTH);

const play = runScreenshotReplay('play', 1);
check('cover: aim overlay re-armed so the label draws', !!play.world.bankAim && !!play.world.bankAim.bounce, 'bankAim=' + JSON.stringify(play.world.bankAim));
check('cover: gold trail at full brightness', !!play.world.bankTrail && play.world.bankTrail.timer >= 0.8, 'timer=' + (play.world.bankTrail && play.world.bankTrail.timer));
check('cover: ball halo on', play.world.ballHalo === true);
check('cover: ball past the bounce toward the receiver', play.world.ball.x > play.world.bankAim.bounce.x, 'ball.x=' + play.world.ball.x + ' bounce.x=' + play.world.bankAim.bounce.x);
check('cover: score 1-1 at 00:44 kept', play.world.score.RIVET === 1 && play.world.score.EMBER === 1 && play.world.timeLeft === 44);

const shot = runScreenshotReplay('shot', 1);
check('shot: SHOT POWER bar at 95% charge', shot.world.humanCharge / shot.world.cfg.chargeTimeMax >= 0.9, 'charge=' + shot.world.humanCharge);
check('shot: ball airborne z 32-42 kept', shot.world.ball.z >= 32 && shot.world.ball.z <= 42, 'z=' + shot.world.ball.z);
const keeper = shot.world.players.find((p) => p.team === 'EMBER' && p.role === 'GK');
check('shot: keeper diving kept', keeper.diving === true);

const goal = runScreenshotReplay('goal', 1);
check('goal: ball inside the net kept', goal.world.ball.x > 962 && goal.world.ball.x < 988, 'x=' + goal.world.ball.x);

report('v33');
