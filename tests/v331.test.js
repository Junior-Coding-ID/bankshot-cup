// Delta gate (v3.3.1): the 2.5D silhouette scale, the firm rebound boards,
// the visual-only BANK BOOST, the 90-second match and the COPPER CITY
// rename — all as exported constants and replay state, so a regression
// fails here before it ever reaches a screenshot.
import { createConfig } from '../game/src/config.js';
import { PLAYER_VISUAL_SCALE, PLAYER_VISUAL_RADIUS, WALL_GLASS_ALPHA, WALL_FRAME_COLOR, BANK_BOOST_GLOW_SECONDS } from '../game/src/render.js';
import { runScreenshotReplay } from '../game/src/shots.js';
import { check, report } from './harness.js';

const cfg = createConfig();
check('duration: 90-second match', cfg.matchDuration === 90, 'matchDuration=' + cfg.matchDuration);
check('teams: away is COPPER CITY', cfg.awayName === 'COPPER CITY', cfg.awayName);
check('teams: away short is COPPER', cfg.awayShort === 'COPPER', cfg.awayShort);
check('teams: home unchanged', cfg.homeName === 'RIVET FC' && cfg.homeShort === 'RIVET');
check('physics: collision radius untouched', cfg.playerRadius === 18, 'playerRadius=' + cfg.playerRadius);
check('physics: bank pass speed untouched', cfg.bankPassSpeed === 720, 'bankPassSpeed=' + cfg.bankPassSpeed);

check('silhouette: visual scale 1.22x', PLAYER_VISUAL_SCALE === 1.22, 'scale=' + PLAYER_VISUAL_SCALE);
check('silhouette: visual radius ~22 px', PLAYER_VISUAL_RADIUS === 22, 'radius=' + PLAYER_VISUAL_RADIUS);
check('walls: glass alpha 0.38', WALL_GLASS_ALPHA === 0.38, 'alpha=' + WALL_GLASS_ALPHA);
check('walls: frame accent sky blue', WALL_FRAME_COLOR === '#38BDF8', WALL_FRAME_COLOR);
check('bank boost: glow lasts 1.2 s', BANK_BOOST_GLOW_SECONDS === 1.2, 'seconds=' + BANK_BOOST_GLOW_SECONDS);

const play1 = runScreenshotReplay('play', 1);
const play2 = runScreenshotReplay('play', 1);
check('bank boost: ripple live at the cover frame', !!play1.world.bankBoost && play1.world.bankBoost.timer > 0 && play1.world.bankBoost.timer <= 1.2, 'timer=' + (play1.world.bankBoost && play1.world.bankBoost.timer));
check('bank boost: impact point on the top wall', !!play1.world.bankBoost && play1.world.bankBoost.y <= 12, 'y=' + (play1.world.bankBoost && play1.world.bankBoost.y));
check('bank boost: deterministic across replays', JSON.stringify(play1.world.bankBoost) === JSON.stringify(play2.world.bankBoost) && play1.world.ball.x === play2.world.ball.x && play1.world.ball.y === play2.world.ball.y, 'b1=' + JSON.stringify(play1.world.bankBoost) + ' b2=' + JSON.stringify(play2.world.bankBoost));
check('cover: ball past the bounce toward the receiver', play1.world.ball.x > play1.world.bankAim.bounce.x, 'ball.x=' + play1.world.ball.x + ' bounce.x=' + play1.world.bankAim.bounce.x);

const goal = runScreenshotReplay('goal', 1);
check('goal: net ripple armed', !!goal.world.netRipple && goal.world.netRipple.strength === 1, 'netRipple=' + JSON.stringify(goal.world.netRipple));

report('v331');
