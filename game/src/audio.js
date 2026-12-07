// Procedural match audio: every sound is synthesized with Web Audio, no
// assets, no network. The context starts only after a user gesture, so
// headless renders stay silent and deterministic.
export function createMatchAudio() {
  const audio = {
    ctx: null,
    muted: false,
    master: null,
  };
  return audio;
}

export function ensureAudio(audio) {
  if (audio.ctx || typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio.ctx = new Ctx();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.5;
    audio.master.connect(audio.ctx.destination);
  } catch (err) {
    audio.ctx = null;
  }
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master) audio.master.gain.value = audio.muted ? 0 : 0.5;
  return audio.muted;
}

function blip(audio, freq, dur, type, vol, slideTo) {
  if (!audio.ctx || audio.muted) return;
  try {
    const t = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(audio.master);
    osc.start(t);
    osc.stop(t + dur);
  } catch (err) {
    // Audio is decoration; never break the game.
  }
}

function noiseBurst(audio, dur, vol, filterFreq) {
  if (!audio.ctx || audio.muted) return;
  try {
    const t = audio.ctx.currentTime;
    const len = Math.floor(audio.ctx.sampleRate * dur);
    const buffer = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audio.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = audio.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    const gain = audio.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audio.master);
    src.start(t);
  } catch (err) {
    // Audio is decoration; never break the game.
  }
}

// One entry point for the game loop: map world events to sounds.
export function playMatchEventSounds(audio, events) {
  if (!audio.ctx || audio.muted) return;
  for (const e of events) {
    if (e.type === 'pass') blip(audio, 520, 0.07, 'triangle', 0.12, 700);
    else if (e.type === 'wall') blip(audio, 300, 0.06, 'square', 0.08, 220);
    else if (e.type === 'shot') noiseBurst(audio, 0.12, 0.2, 900);
    else if (e.type === 'save') blip(audio, 180, 0.15, 'sine', 0.2, 90);
    else if (e.type === 'goal') {
      blip(audio, 523, 0.3, 'sine', 0.25, 784);
      noiseBurst(audio, 1.2, 0.35, 1000);
    } else if (e.type === 'crossbar' || e.type === 'post') blip(audio, 1200, 0.18, 'square', 0.12, 900);
    else if (e.type === 'tackle') noiseBurst(audio, 0.08, 0.15, 500);
    else if (e.type === 'fulltime') {
      blip(audio, 880, 0.4, 'sine', 0.2);
      setTimeout(() => blip(audio, 880, 0.4, 'sine', 0.2), 450);
    }
  }
}
