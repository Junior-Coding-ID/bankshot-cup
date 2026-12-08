// Title / cover gate (v3.3.1): the displayed title is an archetype + twist
// hook — no spec-sheet numbers, no 4V4, no 720 U/S in the title. The ONE
// small spec line lives in the in-frame bank-pass label (see v33.test.js).
// The cover frame is pure gameplay: no title card over the action. The
// full-time panel is open (0.80) and ~58% wide, with labelled stat cards.
import { SPEC_TITLE, SPEC_MISSION, FULL_TIME_PANEL_ALPHA, FULL_TIME_PANEL_WIDTH, TITLE_CARD } from '../game/src/hud.js';
import { runScreenshotReplay } from '../game/src/shots.js';
import { check, report } from './harness.js';

check('title: is the Ricochet Arena hook', SPEC_TITLE === 'BANKSHOT CUP — Ricochet Arena Soccer', SPEC_TITLE);
check('title: no 4V4 in the title', !SPEC_TITLE.includes('4V4'));
check('title: no 720 U/S in the title', !SPEC_TITLE.includes('720'));
check('title: no 150 SEC in the title', !SPEC_TITLE.includes('150'));
check('title: mission names the hook', SPEC_MISSION.includes('BOUNCE THE BOARDS') && SPEC_MISSION.includes('BREAK THE PRESS'));
check('title: mission names both teams', SPEC_MISSION.includes('RIVET FC') && SPEC_MISSION.includes('COPPER CITY'));
check('title: no EMBER FC anywhere', !SPEC_TITLE.includes('EMBER') && !SPEC_MISSION.includes('EMBER'));
check('title card: max 760x58, title 24px, spec 15px', TITLE_CARD.maxWidth <= 760 && TITLE_CARD.maxHeight <= 58 && TITLE_CARD.titleFontPx === 24 && TITLE_CARD.specFontPx === 15, JSON.stringify(TITLE_CARD));
check('panel: full-time panel open at 0.80', FULL_TIME_PANEL_ALPHA === 0.80, 'alpha=' + FULL_TIME_PANEL_ALPHA);
check('panel: width ~58% of canvas', FULL_TIME_PANEL_WIDTH >= 720 && FULL_TIME_PANEL_WIDTH <= 760, 'width=' + FULL_TIME_PANEL_WIDTH);

const play = runScreenshotReplay('play', 1);
check('cover: NO title card on the action frame', play.world.titleCard === false);
check('cover: score 1-1 at 00:44 (90 s match)', play.world.score.RIVET === 1 && play.world.score.EMBER === 1 && play.world.timeLeft === 44, 'timeLeft=' + play.world.timeLeft);
check('cover: bank boost glow live after the bounce', !!play.world.bankBoost && play.world.bankBoost.timer > 0, 'bankBoost=' + JSON.stringify(play.world.bankBoost));

const shot = runScreenshotReplay('shot', 1);
check('shot: ball airborne z 32-42', shot.world.ball.z >= 32 && shot.world.ball.z <= 42, 'z=' + shot.world.ball.z);
check('shot: ball separated from its shadow by 25+ px', shot.world.ball.z * 0.85 >= 25, 'gap=' + (shot.world.ball.z * 0.85));
const keeper = shot.world.players.find((p) => p.team === 'EMBER' && p.role === 'GK');
check('shot: keeper diving', keeper.diving === true);

const goal = runScreenshotReplay('goal', 1);
check('goal: ball inside the net, clear of the post', goal.world.ball.x > 962 && goal.world.ball.x < 988, 'x=' + goal.world.ball.x);
check('goal: banner up', goal.world.goalBanner && goal.world.goalBanner.team === 'RIVET');
check('goal: BANK ASSIST badge on', goal.world.goalBanner && goal.world.goalBanner.bankAssist === true);
check('goal: confetti cut to 20', goal.world.particles.length <= 20, 'particles=' + goal.world.particles.length);

const end = runScreenshotReplay('end', 1);
check('end: full-time at 00:00', end.world.phase === 'fulltime' && end.world.timeLeft === 0);
check('end: all five stats are real numbers', ['passes', 'bankPasses', 'shotsOnTarget', 'saves', 'interceptions'].every((k) => typeof end.world.stats.RIVET[k] === 'number' && typeof end.world.stats.EMBER[k] === 'number'));

report('title');
