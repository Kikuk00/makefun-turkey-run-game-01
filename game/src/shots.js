// Deterministic screenshot staging (?shot=start|play|kitchen|end&seed=N).
// Each shot is a real render of the game's own code in that state — the title
// screen, a mid-run farmyard scene, a mid-run kitchen scene, or the ESCAPED
// end screen — frozen so the screenshot is stable frame after frame.
import { GROUND_Y } from './config.js';

export function shotFromQuery(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  return ['start', 'play', 'kitchen', 'end'].includes(shot) ? shot : null;
}

export function applyShot(game, shot, seed) {
  game.staged = true;
  game.state = 'title';
  if (shot === 'start') {
    game.state = 'title';
    game.bestDistance = 1840;
    return;
  }
  if (shot === 'end') {
    game.state = 'end';
    game.endKind = 'escaped';
    game.score = 4860;
    game.distance = 4200;
    game.cornCollected = 24;
    game.hearts = 2;
    game.bestDistance = 4200;
    game.turkey.x = 980;
    game.turkey.y = GROUND_Y - game.turkey.height;
    game.farmer.x = 620;
    return;
  }

  // play / kitchen: a live mid-run scene, frozen in place.
  game.state = 'playing';
  game.score = shot === 'kitchen' ? 3420 : 1250;
  game.cornCollected = shot === 'kitchen' ? 18 : 7;
  game.hearts = shot === 'kitchen' ? 2 : 3;
  game.bestDistance = 1840;
  game.distance = shot === 'kitchen' ? 3150 : 660;
  game.turkey.x = 430;
  game.turkey.y = GROUND_Y - game.turkey.height - 150;
  game.turkey.vy = -260;
  game.turkey.onGround = false;
  game.turkey.facing = 1;
  game.farmer.x = 210;
  game.farmer.y = GROUND_Y - game.farmer.height;
  game.farmer.spotted = true;
  game.farmer.state = 'CHASE';

  // Hand-place the set dressing so every element reads at a glance.
  game.world.corns = [
    { x: 560, y: GROUND_Y - 130, width: 30, height: 38, bob: 0.4, taken: false },
    { x: 604, y: GROUND_Y - 130, width: 30, height: 38, bob: 1.1, taken: false },
    { x: 648, y: GROUND_Y - 130, width: 30, height: 38, bob: 1.9, taken: false },
    { x: 900, y: GROUND_Y - 220, width: 30, height: 38, bob: 0.8, taken: false },
  ];
  game.world.obstacles = [
    { kind: 'fence', x: 760, y: GROUND_Y - 46, width: 46, height: 46, passed: false },
  ];
  game.world.bales = [
    { x: shot === 'kitchen' ? 1020 : 1180, y: GROUND_Y - 78, width: 96, height: 78 },
  ];
  game.world.knives = [
    { x: 700, y: 120, width: 26, height: 78, vy: 380, stuck: false, stuckTimer: 0, telegraph: 0 },
    { x: shot === 'kitchen' ? 1080 : 950, y: GROUND_Y - 72, width: 26, height: 78, vy: 380, stuck: true, stuckTimer: 0.9, telegraph: 0 },
  ];
  if (shot === 'kitchen') {
    game.world.ovens = [
      { x: 880, y: GROUND_Y - 110, width: 110, height: 110, heat: 1.2 },
    ];
    game.world.obstacles.push({ kind: 'crate', x: 1150, y: GROUND_Y - 64, width: 58, height: 64, passed: false });
  } else {
    game.world.ovens = [];
  }
  // Deterministic seed is recorded on the game for the record.
  game.shotSeed = seed;
}
