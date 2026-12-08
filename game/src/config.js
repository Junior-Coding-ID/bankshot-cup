// BANKSHOT CUP v3.3.1 — every tuned constant of the game in one place.
// Pitch-local world units: pitch 960 x 504, origin top-left of the pitch.
// Canvas 1280 x 720 maps pitch (0,0) to screen (160,124).
export function createConfig() {
  return {
    canvasWidth: 1280,
    canvasHeight: 720,
    pitchX: 160,
    pitchY: 124,
    pitchWidth: 960,
    pitchHeight: 504,
    // Wall planes (ball-centre clamps), pitch-local units.
    wallTop: 8,
    wallBottom: 496,
    wallLeft: 8,
    wallRight: 952,
    goalLineLeft: 0,
    goalLineRight: 960,
    goalMouthTop: 176,
    goalMouthBottom: 328,
    goalMouthCentre: 252,
    netDepth: 28,
    crossbarZ: 50,
    goalValidZ: 42,
    crossbarBandTop: 58,
    // Physics (120 Hz fixed step).
    fixedDt: 1 / 120,
    ballDrag: 0.30,
    wallRestitution: 0.88,
    crossbarRestitution: 0.75,
    gravityZ: 420,
    elevationRestitution: 0.55,
    ballStopSpeed: 15,
    ballRadius: 8,
    playerRadius: 18,
    // Speeds, units per second.
    walkSpeed: 155,
    sprintSpeed: 210,
    directPassSpeed: 620,
    bankPassSpeed: 720,
    shotSpeedMin: 520,
    shotSpeedMax: 920,
    chargeTimeMax: 0.65,
    // Stamina.
    staminaMax: 100,
    sprintDrain: 22,
    pressDrain: 12,
    tackleCost: 8,
    staminaRecovery: 14,
    recoveryDelay: 0.6,
    tiredThreshold: 25,
    tackleCooldown: 0.8,
    // Match. v3.3.1: 90 s (was 150) — the clock reaches endgame tension
    // inside a judging window; grep audit 8 Des: 150 only lived here + 1
    // test assertion, so the change is safe.
    matchDuration: 90,
    goalResetDelay: 1.5,
    aiThinkInterval: 0.175,
    keeperReaction: 0.18,
    defenderReaction: 0.18,
    antiStuckRadius: 45,
    antiStuckCrowd: 2,
    antiStuckTime: 0.6,
    // Teams. v3.3.1: the old away name is retired — COPPER CITY is clean
    // across the 187-entry feed audit. The internal team key stays 'EMBER'
    // (world.score/stats keys); only displayed strings change.
    homeName: 'RIVET FC',
    awayName: 'COPPER CITY',
    homeShort: 'RIVET',
    awayShort: 'COPPER',
  };
}
