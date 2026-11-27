// Farmer Bramwell: chase / search / corner AI.
// He stalks in from the left. CHASE closes the gap; SEARCH sweeps the last place
// he saw Bramble when the turkey hides; CORNER is the short, faster lunge when
// he is almost on top of the bird — the moment the alert flashes "RUN!".
import { GROUND_Y, CANVAS_WIDTH } from './config.js';

export const FARMER_STATES = {
  CHASE: 'CHASE',
  SEARCH: 'SEARCH',
  CORNER: 'CORNER',
};

export function createFarmer() {
  return {
    x: 60,
    y: GROUND_Y - 96,
    width: 58,
    height: 96,
    state: FARMER_STATES.CHASE,
    searchTimer: 0,
    searchTargetX: 300,
    cornerTimer: 0,
    walkPhase: 0,
    spotted: false,
    lungeCooldown: 0,
  };
}

export function resetFarmer(farmer) {
  Object.assign(farmer, createFarmer());
}

export function updateFarmer(farmer, turkey, stage, delta, audio, onSpotted) {
  const gap = turkey.x - farmer.x;
  const wasSpotted = farmer.spotted;
  farmer.lungeCooldown = Math.max(0, farmer.lungeCooldown - delta);

  // State transitions.
  if (turkey.hidden) {
    if (farmer.state !== FARMER_STATES.SEARCH) {
      farmer.state = FARMER_STATES.SEARCH;
      farmer.searchTimer = 2.4;
      farmer.searchTargetX = Math.max(80, turkey.x - 40);
    }
  } else if (gap < 130 && farmer.lungeCooldown <= 0) {
    if (farmer.state !== FARMER_STATES.CORNER) {
      farmer.state = FARMER_STATES.CORNER;
      farmer.cornerTimer = 0.7;
      farmer.lungeCooldown = 2.2;
    }
  } else if (farmer.state === FARMER_STATES.CORNER && farmer.cornerTimer <= 0) {
    farmer.state = FARMER_STATES.CHASE;
  } else if (farmer.state === FARMER_STATES.SEARCH && farmer.searchTimer <= 0) {
    farmer.state = FARMER_STATES.CHASE;
  } else if (!turkey.hidden && farmer.state === FARMER_STATES.SEARCH) {
    farmer.state = FARMER_STATES.CHASE;
  }

  // Movement per state.
  let speed = stage.farmerSpeed;
  if (farmer.state === FARMER_STATES.SEARCH) {
    farmer.searchTimer -= delta;
    const dir = farmer.searchTargetX > farmer.x ? 1 : -1;
    farmer.x += dir * speed * 0.55 * delta;
    // Sweep: pace back and forth around the hay bale while searching.
    if (Math.abs(farmer.searchTargetX - farmer.x) < 12) {
      farmer.searchTargetX = farmer.searchTargetX > 300 ? 220 : 420;
    }
  } else if (farmer.state === FARMER_STATES.CORNER) {
    farmer.cornerTimer -= delta;
    // The corner lunge: a short, fast burst that can end the run.
    farmer.x += 210 * delta;
  } else {
    // CHASE: the farmer runs against the scroll, so his screen speed is his
    // pace minus the world's scroll — he gains slowly when Bramble dawdles,
    // and falls behind when the turkey sprints and dashes forward.
    farmer.x += (speed - 235) * delta;
    // If the turkey sprints far ahead, the farmer jogs to keep the chase alive.
    if (gap > 520) farmer.x += 50 * delta;
    if (gap > 700) farmer.x += 60 * delta;
  }

  farmer.x = Math.max(20, Math.min(CANVAS_WIDTH - 60, farmer.x));
  farmer.y = GROUND_Y - farmer.height;
  farmer.walkPhase += delta * (farmer.state === FARMER_STATES.CORNER ? 16 : 10);
  farmer.spotted = !turkey.hidden && gap < 340;

  if (farmer.spotted && !wasSpotted) {
    audio.spotted();
    if (onSpotted) onSpotted();
  }
}

export function farmerCatches(farmer, turkey) {
  if (turkey.hidden) return false;
  return Math.abs(farmer.x - turkey.x) < 52 && Math.abs(farmer.y - turkey.y) < 80;
}

export function farmerAlertText(farmer, turkey) {
  if (turkey.hidden) return 'HIDDEN';
  if (farmer.state === FARMER_STATES.CORNER) return 'RUN!';
  if (farmer.spotted) return 'SPOTTED!';
  return 'CHASING';
}
