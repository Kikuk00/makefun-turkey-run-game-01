// Gobble Dash bootstrap: game loop, state machine, scoring, best distance,
// pause / restart / mute, and the collision outcomes that end a run.
// Bramble the turkey escapes Farmer Bramwell across Farmyard, Barn, Kitchen.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, MAX_HEARTS, CORN_SCORE, stageForDistance } from './config.js';
import { createSeededRandom, seedFromQuery } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey, resetTurkey, updateTurkey, hurtTurkey } from './turkey.js';
import { createFarmer, resetFarmer, updateFarmer, farmerCatches, farmerAlertText } from './farmer.js';
import { createWorld, resetWorld, updateWorld } from './world.js';
import { drawBackground, drawTurkey, drawFarmer, drawWorldEntities } from './render.js';
import { drawHud, drawTitle, drawPause, drawEnd, drawButton, pointInButton } from './hud.js';
import { shotFromQuery, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const seed = seedFromQuery(window.location.search);
const rng = createSeededRandom(seed);
const input = createInput(canvas);
const audio = createAudio();

function loadBestDistance() {
  try {
    const raw = window.localStorage.getItem('gobble-dash-best');
    const parsed = raw === null ? 0 : Number.parseFloat(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch (error) {
    return 0;
  }
}

function saveBestDistance(distance) {
  try {
    window.localStorage.setItem('gobble-dash-best', String(Math.floor(distance)));
  } catch (error) {
    // In-memory fallback: best distance simply lives for this session.
  }
}

const game = {
  state: 'title',
  endKind: null,
  score: 0,
  distance: 0,
  cornCollected: 0,
  hearts: MAX_HEARTS,
  bestDistance: loadBestDistance(),
  muted: false,
  staged: false,
  shotSeed: seed,
  time: 0,
  hoverButton: null,
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(seed),
  buttons: {
    start: { x: 540, y: 600, width: 200, height: 56, label: 'START' },
    resume: { x: 440, y: 420, width: 180, height: 56, label: 'RESUME' },
    restart: { x: 540, y: 520, width: 200, height: 56, label: 'RESTART' },
  },
  get stage() { return stageForDistance(this.distance); },
  get alert() { return farmerAlertText(this.farmer, this.turkey); },
};

canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const point = {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
  game.hoverButton = null;
  for (const [name, button] of Object.entries(game.buttons)) {
    if (pointInButton(point, button)) game.hoverButton = name;
  }
});

function startRun() {
  resetTurkey(game.turkey);
  resetFarmer(game.farmer);
  resetWorld(game.world, (seed + Math.floor(rng() * 1000)) % 100000);
  game.score = 0;
  game.distance = 0;
  game.cornCollected = 0;
  game.hearts = MAX_HEARTS;
  game.endKind = null;
  game.state = 'playing';
  audio.unlock();
  audio.gobble();
}

function endRun(kind) {
  game.endKind = kind;
  game.state = 'end';
  if (game.distance > game.bestDistance) {
    game.bestDistance = game.distance;
    saveBestDistance(game.distance);
  }
  if (kind === 'escaped') audio.win();
  else audio.caught();
}

function updatePlaying(delta) {
  const stage = game.stage;
  updateTurkey(game.turkey, input, audio, delta, game.distance, game.world);
  updateFarmer(game.farmer, game.turkey, stage, delta, audio, null);
  audio.step(delta, game.state === 'playing' && game.turkey.onGround);

  const events = { corn: 0, hit: false, hitSource: null, escaped: false };
  updateWorld(game.world, game.turkey, stage, delta, events);
  game.distance = game.world.distance;
  if (events.corn > 0) {
    game.cornCollected += events.corn;
    game.score += events.corn * CORN_SCORE;
    audio.corn();
  }
  game.score = Math.floor(game.distance) + game.cornCollected * CORN_SCORE;

  if (events.hit && game.turkey.invulnerableTimer <= 0) {
    game.hearts -= 1;
    hurtTurkey(game.turkey);
    audio.hit();
    if (game.hearts <= 0) {
      endRun('caught');
      return;
    }
  }
  if (events.escaped) {
    endRun('escaped');
    return;
  }
  if (farmerCatches(game.farmer, game.turkey)) {
    endRun('caught');
  }
}

function handleInput() {
  const click = input.peekClick();
  if (input.wasPressed('m')) {
    game.muted = audio.toggleMute();
  }
  if (game.state === 'title') {
    if (input.wasPressed('Enter', 'Space')) startRun();
    else if (click && pointInButton(click, game.buttons.start)) { input.takeClick(); startRun(); }
    return;
  }
  if (game.state === 'playing') {
    if (input.wasPressed('p', 'Escape')) {
      game.state = 'paused';
      return;
    }
    return;
  }
  if (game.state === 'paused') {
    if (input.wasPressed('p', 'Escape')) game.state = 'playing';
    else if (input.wasPressed('r')) startRun();
    else if (click && pointInButton(click, game.buttons.resume)) { input.takeClick(); game.state = 'playing'; }
    else if (click && pointInButton(click, game.buttons.restart)) { input.takeClick(); startRun(); }
    return;
  }
  if (game.state === 'end') {
    if (input.wasPressed('r', 'Enter')) startRun();
    else if (click && pointInButton(click, game.buttons.restart)) { input.takeClick(); startRun(); }
  }
}

function render() {
  const stage = game.stage;
  const time = game.staged ? 1.2 : game.time;
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawBackground(ctx, stage, game.distance, time);
  drawWorldEntities(ctx, game.world, stage, time);
  drawFarmer(ctx, game.farmer, time);
  drawTurkey(ctx, game.turkey, time);

  if (game.state === 'playing' || game.state === 'paused') {
    drawHud(ctx, game);
  }
  if (game.state === 'title') drawTitle(ctx, game, time);
  if (game.state === 'paused') drawPause(ctx, game);
  if (game.state === 'end') drawEnd(ctx, game);

  // Hit flash over the oven burn.
  if (game.world.flashTimer > 0) {
    ctx.fillStyle = `rgba(255, 60, 20, ${game.world.flashTimer})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }
}

let lastTimestamp = 0;
function frame(timestamp) {
  const delta = Math.min(0.033, Math.max(0.001, (timestamp - lastTimestamp) / 1000 || 0.016));
  lastTimestamp = timestamp;
  if (!game.staged) game.time += delta;
  handleInput();
  if (game.state === 'playing' && !game.staged) updatePlaying(delta);
  render();
  input.endFrame();
  window.requestAnimationFrame(frame);
}

// Staged screenshots: a real render of the game in that state, frozen.
const shot = shotFromQuery(window.location.search);
if (shot) applyShot(game, shot, seed);

window.__gobble = game;
window.requestAnimationFrame(frame);
