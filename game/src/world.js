// The world Bramble runs through: fences, hay bales, corn, falling carving
// knives, the kitchen oven and the woods gate. Entities live in screen space
// and scroll left; distance grows with the scroll, and stages swap the scenery
// and the spawn mix as the escape gets harder.
import { GROUND_Y, GATE_DISTANCE, CORN_SCORE, CANVAS_WIDTH } from './config.js';
import { createSeededRandom, randomRange } from './random.js';

export function createWorld(seed) {
  return {
    rng: createSeededRandom(seed),
    distance: 0,
    scrollSpeed: 250,
    obstacles: [],
    corns: [],
    knives: [],
    bales: [],
    ovens: [],
    gate: null,
    spawnTimer: 0.6,
    cornTimer: 0.4,
    knifeTimer: 2.2,
    baleTimer: 3.0,
    ovenTimer: 5.0,
    gateSpawned: false,
    flashTimer: 0,
  };
}

export function resetWorld(world, seed) {
  Object.assign(world, createWorld(seed));
}

function spawnObstacle(world, stage) {
  const kind = world.rng() < 0.35 && stage.id > 0 ? 'crate' : 'fence';
  world.obstacles.push({
    kind,
    x: CANVAS_WIDTH + 60,
    y: GROUND_Y - (kind === 'crate' ? 64 : 46),
    width: kind === 'crate' ? 58 : 46,
    height: kind === 'crate' ? 64 : 46,
    passed: false,
  });
}

function spawnCorn(world, height) {
  const baseY = GROUND_Y - 90 - height;
  for (let i = 0; i < 3; i += 1) {
    world.corns.push({
      x: CANVAS_WIDTH + 60 + i * 44,
      y: baseY,
      width: 30,
      height: 38,
      bob: world.rng() * Math.PI * 2,
      taken: false,
    });
  }
}

function spawnHayBale(world) {
  world.bales.push({
    x: CANVAS_WIDTH + 80,
    y: GROUND_Y - 78,
    width: 96,
    height: 78,
  });
}

function spawnOven(world) {
  world.ovens.push({
    x: CANVAS_WIDTH + 80,
    y: GROUND_Y - 110,
    width: 110,
    height: 110,
    heat: 0,
  });
}

function spawnKnife(world, stage) {
  const x = 400 + world.rng() * 600;
  world.knives.push({
    x,
    y: -70,
    width: 26,
    height: 78,
    vy: stage.knifeSpeed * (0.9 + world.rng() * 0.35),
    stuck: false,
    stuckTimer: 0,
    telegraph: 0.45,
  });
}

export function updateWorld(world, turkey, stage, delta, events) {
  const moving = !turkey.hidden;
  const scroll = moving ? world.scrollSpeed + stage.id * 22 : 0;
  world.distance += (scroll * delta) / 48;
  world.flashTimer = Math.max(0, world.flashTimer - delta);

  // Spawn pacing, tightened by stage.
  world.spawnTimer -= delta;
  if (world.spawnTimer <= 0) {
    spawnObstacle(world, stage);
    world.spawnTimer = (stage.obstacleEvery / scroll) * (0.85 + world.rng() * 0.4);
  }
  world.cornTimer -= delta;
  if (world.cornTimer <= 0) {
    spawnCorn(world, world.rng() < 0.4 ? 90 : 0);
    world.cornTimer = 1.1 + world.rng() * 1.4;
  }
  world.baleTimer -= delta;
  if (world.baleTimer <= 0) {
    spawnHayBale(world);
    world.baleTimer = 4.5 + world.rng() * 3;
  }
  world.knifeTimer -= delta;
  if (world.knifeTimer <= 0) {
    spawnKnife(world, stage);
    world.knifeTimer = stage.knifeEvery * (0.8 + world.rng() * 0.5);
  }
  if (stage.id === 2) {
    world.ovenTimer -= delta;
    if (world.ovenTimer <= 0) {
      spawnOven(world);
      world.ovenTimer = 5.5 + world.rng() * 2.5;
    }
  }

  // The woods gate rolls in near the end of stage 3.
  if (!world.gateSpawned && world.distance >= GATE_DISTANCE - 260) {
    world.gateSpawned = true;
    world.gate = { x: CANVAS_WIDTH + 120, y: GROUND_Y - 190, width: 90, height: 190 };
  }

  const moveLeft = (entity) => { entity.x -= scroll * delta; };
  world.obstacles.forEach(moveLeft);
  world.corns.forEach(moveLeft);
  world.bales.forEach(moveLeft);
  world.ovens.forEach(moveLeft);
  if (world.gate) world.gate.x -= scroll * delta;

  world.obstacles = world.obstacles.filter((o) => o.x > -140);
  world.corns = world.corns.filter((c) => c.x > -80 && !c.taken);
  world.bales = world.bales.filter((b) => b.x > -160);
  world.ovens = world.ovens.filter((o) => o.x > -180);

  // Falling knives: telegraph shadow, then drop, then stick in the ground.
  for (const knife of world.knives) {
    if (knife.telegraph > 0) {
      knife.telegraph -= delta;
    } else if (!knife.stuck) {
      knife.y += knife.vy * delta;
      if (knife.y >= GROUND_Y - knife.height + 6) {
        knife.y = GROUND_Y - knife.height + 6;
        knife.stuck = true;
        knife.stuckTimer = 1.1;
      }
    } else {
      knife.stuckTimer -= delta;
    }
  }
  world.knives = world.knives.filter((k) => k.stuckTimer > -0.6 && k.y < GROUND_Y + 40);

  // Corn bobbing.
  for (const corn of world.corns) corn.bob += delta * 4;

  // Collisions with the turkey.
  const tb = {
    x: turkey.x - turkey.width / 2 + 6,
    y: turkey.y + 4,
    width: turkey.width - 12,
    height: turkey.height - 6,
  };
  const overlaps = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

  for (const corn of world.corns) {
    if (!corn.taken && overlaps(tb, corn)) {
      corn.taken = true;
      events.corn += 1;
    }
  }

  // Fences and crates: jumping clean over them is free; running into the side
  // hurts once and shoves the turkey back so one fence cannot drain all hearts.
  for (const obstacle of world.obstacles) {
    if (obstacle.hitDone) continue; // Already paid for this one: run through it.
    if (!overlaps(tb, obstacle)) continue;
    const turkeyFeet = tb.y + tb.height;
    const obstacleTop = obstacle.y + 10;
    if (turkeyFeet - turkey.vy * delta <= obstacleTop + 14 && turkey.vy >= 0) {
      continue; // Clearing the top: no collision, keep flying.
    }
    obstacle.hitDone = true;
    turkey.x = obstacle.x - obstacle.width / 2 - turkey.width / 2 - 2;
    turkey.vx = -140;
    if (turkey.invulnerableTimer <= 0) {
      events.hit = true;
      events.hitSource = obstacle.kind;
    }
  }

  // Ovens burn on touch; jumping clean over them is the safe line.
  for (const oven of world.ovens) {
    oven.heat += delta;
    if (oven.hitDone) continue; // Already burned once on this oven: run past it.
    if (overlaps(tb, oven) && turkey.invulnerableTimer <= 0) {
      oven.hitDone = true;
      turkey.x = oven.x - oven.width / 2 - turkey.width / 2 - 2;
      turkey.vx = -140;
      events.hit = true;
      events.hitSource = 'oven';
      world.flashTimer = 0.35;
    }
  }

  // Knives hurt only once they have dropped.
  for (const knife of world.knives) {
    if (knife.telegraph > 0 || knife.stuck) continue;
    if (overlaps(tb, knife) && turkey.invulnerableTimer <= 0) {
      events.hit = true;
      events.hitSource = 'knife';
      knife.stuck = true;
      knife.stuckTimer = 0.4;
    }
  }

  // Gate: touching the woods gate ends the escape in triumph.
  if (world.gate && overlaps(tb, world.gate)) events.escaped = true;
  if (world.distance >= GATE_DISTANCE + 40) events.escaped = true;

  return events;
}

export function nearestHayBale(world, x) {
  let best = null;
  let bestDistance = Infinity;
  for (const bale of world.bales) {
    const d = Math.abs(bale.x - x);
    if (d < bestDistance) { bestDistance = d; best = bale; }
  }
  return best;
}

export function worldScore(world) {
  return Math.floor(world.distance) * 1;
}

export { CORN_SCORE };
