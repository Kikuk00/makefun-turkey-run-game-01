// Bramble the turkey: run, jump, dash and hide.
// The turkey lives in screen space (x on the 1280 canvas); the world scrolls past
// him and distance grows as he runs. Hiding only works tucked behind a hay bale.
import { GROUND_Y, TURKEY_RUN_SPEED, TURKEY_JUMP_SPEED, DASH_SPEED, DASH_TIME, DASH_COOLDOWN, GRAVITY, CANVAS_WIDTH } from './config.js';
import { nearestHayBale } from './world.js';

export function createTurkey() {
  return {
    x: 300,
    y: GROUND_Y - 64,
    width: 62,
    height: 64,
    vx: 0,
    vy: 0,
    onGround: true,
    facing: 1,
    dashTime: 0,
    dashCooldown: 0,
    hidden: false,
    hiddenTimer: 0,
    invulnerableTimer: 0,
    runPhase: 0,
    squash: 0,
  };
}

export function resetTurkey(turkey) {
  const fresh = createTurkey();
  Object.assign(turkey, fresh);
}

export function updateTurkey(turkey, input, audio, delta, distance, world) {
  const left = input.isHeld('ArrowLeft', 'a');
  const right = input.isHeld('ArrowRight', 'd');
  const wantJump = input.wasPressed('Space', 'ArrowUp', 'w');
  const wantDash = input.wasPressed('Shift', 'x') || input.peekClick() !== null;
  const wantHide = input.wasPressed('h');

  // Hiding: only beside a hay bale, and it roots the turkey in place.
  if (wantHide && !turkey.hidden) {
    const bale = nearestHayBale(world, turkey.x);
    if (bale && Math.abs(bale.x - turkey.x) < 90) {
      turkey.hidden = true;
      turkey.hiddenTimer = 2.6;
      turkey.x = bale.x;
      audio.hide();
    }
  }
  if (turkey.hidden) {
    turkey.hiddenTimer -= delta;
    turkey.vx = 0;
    if (turkey.hiddenTimer <= 0 || left || right || wantJump) {
      turkey.hidden = false;
    }
    turkey.invulnerableTimer = Math.max(0, turkey.invulnerableTimer - delta);
    return;
  }

  // Horizontal run. The turkey can drift left/right on screen but the escape
  // always pushes forward: standing still lets Farmer Bramwell catch up.
  let targetSpeed = 0;
  if (left) { targetSpeed = -TURKEY_RUN_SPEED * 0.75; turkey.facing = -1; }
  if (right) { targetSpeed = TURKEY_RUN_SPEED; turkey.facing = 1; }
  if (!left && !right) targetSpeed = TURKEY_RUN_SPEED * 0.45;

  if (turkey.dashTime > 0) {
    turkey.dashTime -= delta;
    targetSpeed = DASH_SPEED * turkey.facing;
  }
  turkey.dashCooldown = Math.max(0, turkey.dashCooldown - delta);
  if (wantDash && turkey.dashCooldown <= 0 && turkey.dashTime <= 0) {
    turkey.dashTime = DASH_TIME;
    turkey.dashCooldown = DASH_COOLDOWN;
    audio.dash();
    input.takeClick();
  }

  turkey.vx += (targetSpeed - turkey.vx) * Math.min(1, delta * 10);

  if (wantJump && turkey.onGround) {
    turkey.vy = -TURKEY_JUMP_SPEED;
    turkey.onGround = false;
    turkey.squash = -0.18;
    audio.jump();
  }

  turkey.vy += GRAVITY * delta;
  turkey.x += turkey.vx * delta;
  turkey.y += turkey.vy * delta;
  // The turkey runs in a band, not camped at the screen edge: past x=540 the
  // world scrolls under him and he drifts back, so the chase gap is earned
  // by sprinting and dashing, not by hugging the right edge. Dashing may
  // burst past the band for a moment.
  if (turkey.dashTime <= 0 && turkey.x > 540) {
    turkey.x -= (turkey.x - 540) * Math.min(1, delta * 2.5);
  }
  turkey.x = Math.max(50, Math.min(CANVAS_WIDTH - 80, turkey.x));

  const floor = GROUND_Y - turkey.height;
  if (turkey.y >= floor) {
    if (!turkey.onGround && turkey.vy > 500) turkey.squash = 0.16;
    turkey.y = floor;
    turkey.vy = 0;
    turkey.onGround = true;
  } else {
    turkey.onGround = false;
  }

  turkey.runPhase += delta * (Math.abs(turkey.vx) / 40 + 4);
  turkey.squash *= Math.max(0, 1 - delta * 8);
  turkey.invulnerableTimer = Math.max(0, turkey.invulnerableTimer - delta);
}

export function turkeyBounds(turkey) {
  return {
    x: turkey.x - turkey.width / 2 + 6,
    y: turkey.y + 4,
    width: turkey.width - 12,
    height: turkey.height - 6,
  };
}

export function hurtTurkey(turkey) {
  turkey.invulnerableTimer = 1.4;
  turkey.vy = -420;
  turkey.onGround = false;
}
