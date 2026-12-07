// Title / cover gate (v3.2): the displayed title must carry the spec-sheet
// pattern — at least three hard numeric claims, the named central system
// (BANK PASS) and the mission — and the composed shots must keep the
// contracts the cover promises (ball separated from its shadow, ball in
// the net, near-opaque full-time panel).
import { SPEC_TITLE, SPEC_MISSION, FULL_TIME_PANEL_ALPHA } from '../game/src/hud.js';
import { runScreenshotReplay } from '../game/src/shots.js';
import { check, report } from './harness.js';

const numbers = SPEC_TITLE.match(/\d+/g) || [];
check('title: at least 3 numeric claims', numbers.length >= 3, 'found ' + numbers.length + ' in ' + SPEC_TITLE);
check('title: names the central system BANK PASS', SPEC_TITLE.includes('BANK PASS'));
check('title: carries 4v4', SPEC_TITLE.includes('4V4'));
check('title: carries 150 SEC', SPEC_TITLE.includes('150 SEC'));
check('title: carries bank pass speed 720 U/S', SPEC_TITLE.includes('720 U/S'));
check('title: mission names the hook', SPEC_MISSION.includes('BEND THE PLAY') && SPEC_MISSION.includes('BREAK THE PRESS'));
check('title: mission names both teams', SPEC_MISSION.includes('RIVET FC') && SPEC_MISSION.includes('EMBER FC'));
check('panel: full-time panel near-opaque', FULL_TIME_PANEL_ALPHA >= 0.9, 'alpha=' + FULL_TIME_PANEL_ALPHA);

const play = runScreenshotReplay('play', 1);
check('cover: title card flag set on the play shot', play.world.titleCard === true);
check('cover: score 1-1 at 01:14', play.world.score.RIVET === 1 && play.world.score.EMBER === 1 && play.world.timeLeft === 74);

const shot = runScreenshotReplay('shot', 1);
check('shot: ball airborne z 32-42', shot.world.ball.z >= 32 && shot.world.ball.z <= 42, 'z=' + shot.world.ball.z);
check('shot: ball separated from its shadow by 25+ px', shot.world.ball.z * 0.85 >= 25, 'gap=' + (shot.world.ball.z * 0.85));
const keeper = shot.world.players.find((p) => p.team === 'EMBER' && p.role === 'GK');
check('shot: keeper diving', keeper.diving === true);

const goal = runScreenshotReplay('goal', 1);
check('goal: ball inside the net, clear of the post', goal.world.ball.x > 962 && goal.world.ball.x < 988, 'x=' + goal.world.ball.x);
check('goal: banner up', goal.world.goalBanner && goal.world.goalBanner.team === 'RIVET');

const end = runScreenshotReplay('end', 1);
check('end: full-time at 00:00', end.world.phase === 'fulltime' && end.world.timeLeft === 0);

report('title');
