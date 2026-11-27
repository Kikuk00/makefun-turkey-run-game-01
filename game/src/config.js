// Gobble Dash tuning: canvas size, stages, physics, difficulty and scoring.
// Every number the game balances on lives here so tuning never hides in the loop.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 600;
export const GRAVITY = 2400;
export const TURKEY_RUN_SPEED = 330;
export const TURKEY_JUMP_SPEED = 880;
export const DASH_SPEED = 720;
export const DASH_TIME = 0.22;
export const DASH_COOLDOWN = 1.1;
export const MAX_HEARTS = 3;
export const GATE_DISTANCE = 4200;
export const CORN_SCORE = 25;
export const DISTANCE_SCORE_PER_M = 1;

export const STAGES = [
  {
    id: 0, name: 'STAGE 1 — FARMYARD', start: 0, end: 1200,
    skyTop: '#f7b733', skyBottom: '#fbe3a1', ground: '#8a5a2b', groundTop: '#a9743a',
    farmerSpeed: 255, knifeEvery: 3.4, knifeSpeed: 300, obstacleEvery: 520,
    blurb: 'Dawn on the farm. Run, Bramble, run!',
  },
  {
    id: 1, name: 'STAGE 2 — BARN', start: 1200, end: 2600,
    skyTop: '#c96f2a', skyBottom: '#e8a34c', ground: '#6e4423', groundTop: '#8a5a2b',
    farmerSpeed: 295, knifeEvery: 2.6, knifeSpeed: 380, obstacleEvery: 440,
    blurb: 'Through the dark barn — hay to hide in!',
  },
  {
    id: 2, name: 'STAGE 3 — KITCHEN', start: 2600, end: GATE_DISTANCE,
    skyTop: '#7a3b1e', skyBottom: '#c96f2a', ground: '#5a3a22', groundTop: '#7a5230',
    farmerSpeed: 330, knifeEvery: 1.9, knifeSpeed: 470, obstacleEvery: 380,
    blurb: 'The kitchen! Dodge the oven and the knives!',
  },
];

export function stageForDistance(distance) {
  for (const stage of STAGES) {
    if (distance < stage.end) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexForDistance(distance) {
  return stageForDistance(distance).id;
}
