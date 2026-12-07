// Input: keyboard + mouse for one human-controlled outfield player. The
// controller only reports state; the world decides what each key means
// (Space is bank-aim with the ball, press/tackle without it). Edge flags
// are consumed once per frame by the game loop.
export function createInputController(canvas, onBlurPause) {
  const state = {
    moveX: 0,
    moveY: 0,
    sprint: false,
    aimX: 480,
    aimY: 252,
    shootHeld: false,
    shootReleased: false,
    passPressed: false,
    bankAimHeld: false,
    tacklePressed: false,
    switchPressed: false,
    pausePressed: false,
    mutePressed: false,
    rematchPressed: false,
  };
  const keys = {};
  const pitch = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX - 160,
      y: (clientY - rect.top) * scaleY - 124,
    };
  };
  const updateMove = () => {
    state.moveX = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
    state.moveY = (keys['KeyS'] ? 1 : 0) - (keys['KeyW'] ? 1 : 0);
    state.sprint = !!(keys['ShiftLeft'] || keys['ShiftRight']);
  };
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    keys[e.code] = true;
    updateMove();
    if (e.code === 'Space') {
      state.bankAimHeld = true;
      state.tacklePressed = true;
    }
    if (e.code === 'KeyQ') state.switchPressed = true;
    if (e.code === 'Escape') state.pausePressed = true;
    if (e.code === 'KeyM') state.mutePressed = true;
    if (e.code === 'KeyR') state.rematchPressed = true;
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    updateMove();
    if (e.code === 'Space') state.bankAimHeld = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const p = pitch(e.clientX, e.clientY);
    state.aimX = p.x;
    state.aimY = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0) state.shootHeld = true;
    if (e.button === 2) state.passPressed = true;
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0 && state.shootHeld) {
      state.shootHeld = false;
      state.shootReleased = true;
    }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('blur', () => {
    for (const k of Object.keys(keys)) keys[k] = false;
    state.shootHeld = false;
    state.bankAimHeld = false;
    updateMove();
    if (onBlurPause) onBlurPause();
  });
  return state;
}

// Snapshot the edge flags for one simulation step, then clear them.
export function readInputEdges(state) {
  const edges = {
    moveX: state.moveX,
    moveY: state.moveY,
    sprint: state.sprint,
    aimX: state.aimX,
    aimY: state.aimY,
    shootHeld: state.shootHeld,
    shootReleased: state.shootReleased,
    passPressed: state.passPressed,
    bankAimHeld: state.bankAimHeld,
    tacklePressed: state.tacklePressed,
    switchPressed: state.switchPressed,
    rematchPressed: state.rematchPressed,
  };
  state.shootReleased = false;
  state.passPressed = false;
  state.tacklePressed = false;
  state.switchPressed = false;
  state.rematchPressed = false;
  return edges;
}

export function readSystemKeys(state) {
  const keys = { pausePressed: state.pausePressed, mutePressed: state.mutePressed };
  state.pausePressed = false;
  state.mutePressed = false;
  return keys;
}
