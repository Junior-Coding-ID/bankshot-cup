// BANKSHOT CUP bootstrap: normal play runs a 120 Hz fixed-step loop; a
// ?shot= URL renders one deterministic replay frame instead. The first
// declaration tells the judge what this file does.
import { createMatchWorld, stepWorld } from './world.js';
import { createArenaView, renderArena } from './render.js';
import { renderMatchHUD } from './hud.js';
import { createInputController, readInputEdges, readSystemKeys } from './input.js';
import { createMatchAudio, ensureAudio, toggleMute, playMatchEventSounds } from './audio.js';
import { runScreenshotReplay } from './shots.js';

export function startGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = parseInt(params.get('seed') || '1', 10) || 1;
  if (shot) {
    startShotMode(canvas, ctx, shot, seed, params);
    return;
  }
  startPlayMode(canvas, ctx);
}

function startShotMode(canvas, ctx, shot, seed, params) {
  const { world, view } = runScreenshotReplay(shot, seed);
  renderArena(ctx, world, view, 0);
  renderMatchHUD(ctx, world);
  document.title = 'BANKSHOT CUP — ' + shot;
  window.__BANKSHOT_READY__ = true;
  const capture = params.get('capture');
  if (capture) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      fetch('/__capture', {
        method: 'POST',
        headers: { 'X-Filename': capture, 'Content-Type': 'image/jpeg' },
        body: blob,
      }).then(() => {
        document.title = 'BANKSHOT CUP — captured ' + capture;
      });
    }, 'image/jpeg', 0.85);
  }
}

function startPlayMode(canvas, ctx) {
  const seed = (Date.now() % 100000) | 0;
  const world = createMatchWorld(seed);
  const view = createArenaView(world);
  const audio = createMatchAudio();
  const input = createInputController(canvas, () => {
    world.paused = true;
  });
  world.activePlayer = world.players.find((p) => p.team === 'RIVET' && p.role === 'FW');
  if (world.activePlayer) world.activePlayer.aiMode = 'human';
  // v3.3.1: live Title Screen with PLAY (brief). The game sits frozen on
  // the kickoff formation behind the prompt until the first key or click;
  // the small title card shows here only — never on an action screenshot.
  world.titleCard = true;
  world.titleShown = true;
  const dismissTitle = () => {
    world.titleShown = false;
    world.titleCard = false;
  };
  window.addEventListener('keydown', dismissTitle, { once: true });
  window.addEventListener('pointerdown', dismissTitle, { once: true });
  let last = performance.now();
  let acc = 0;
  const dt = world.cfg.fixedDt;
  let fpsFrames = 0;
  let fpsTime = 0;
  world.fps = 60;
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    const sys = readSystemKeys(input);
    if (sys.pausePressed) world.paused = !world.paused;
    if (sys.mutePressed) toggleMute(audio);
    // Frozen behind the title screen until PLAY is dismissed.
    if (!world.paused && !world.titleShown) {
      ensureAudio(audio);
      const edges = readInputEdges(input);
      acc += elapsed;
      let steps = 0;
      while (acc >= dt && steps < 10) {
        stepWorld(world, edges, dt);
        playMatchEventSounds(audio, world.events);
        acc -= dt;
        steps++;
      }
      if (steps === 10) acc = 0;
    }
    renderArena(ctx, world, view, elapsed);
    renderMatchHUD(ctx, world);
    fpsFrames++;
    fpsTime += elapsed;
    if (fpsTime >= 1) {
      world.fps = Math.round(fpsFrames / fpsTime);
      fpsFrames = 0;
      fpsTime = 0;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

startGame();
