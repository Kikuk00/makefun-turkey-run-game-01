// All canvas drawing for Gobble Dash: Bramble the turkey, Farmer Bramwell,
// the farmyard, the barn, the kitchen, the oven, knives, corn and hay.
// Everything is drawn in code — no images, no copied art.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, stageForDistance } from './config.js';
import { FARMER_STATES } from './farmer.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

export function drawBackground(ctx, stage, distance, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

  // Low autumn sun and drifting leaves.
  ctx.fillStyle = '#fff3c4';
  circle(ctx, 1080, 110, 46);
  ctx.fillStyle = '#ffe9a8';
  circle(ctx, 1080, 110, 58);
  ctx.fillStyle = 'rgba(214, 116, 32, 0.8)';
  for (let i = 0; i < 7; i += 1) {
    const lx = ((i * 197 + distance * 12 + time * 22) % 1400) - 60;
    const ly = 60 + ((i * 67) % 260) + Math.sin(time * 2 + i) * 12;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time + i);
    ellipse(ctx, 0, 0, 9, 5);
    ctx.restore();
  }

  // Rolling hills and the farmhouse / barn / kitchen backdrop per stage.
  const offset = (distance * 50) % 1280;
  ctx.fillStyle = stage.id === 2 ? '#4a2c17' : '#7a9a3f';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_WIDTH; x += 80) {
    ctx.lineTo(x, GROUND_Y - 46 - Math.sin((x + offset) * 0.006) * 26);
  }
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  if (stage.id === 0) drawFarmhouse(ctx, 980 - offset * 0.3, GROUND_Y - 150);
  if (stage.id === 1) drawBarnBackdrop(ctx, 200, GROUND_Y - 210);
  if (stage.id === 2) drawKitchenBackdrop(ctx);

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < CANVAS_WIDTH; x += 46) {
    ellipse(ctx, x + ((distance * 50) % 46), GROUND_Y + 52, 14, 4);
  }
}

function drawFarmhouse(ctx, x, y) {
  ctx.fillStyle = '#a33b2e';
  ctx.fillRect(x, y, 190, 150);
  ctx.fillStyle = '#5d2a1a';
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x + 95, y - 62);
  ctx.lineTo(x + 204, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7e3b0';
  ctx.fillRect(x + 28, y + 34, 34, 34);
  ctx.fillRect(x + 128, y + 34, 34, 34);
  ctx.fillStyle = '#5d2a1a';
  ctx.fillRect(x + 82, y + 78, 30, 72);
}

function drawBarnBackdrop(ctx, x, y) {
  ctx.fillStyle = '#8a3324';
  ctx.fillRect(x, y, 260, 210);
  ctx.fillStyle = '#5d2a1a';
  ctx.beginPath();
  ctx.moveTo(x - 16, y);
  ctx.lineTo(x + 130, y - 70);
  ctx.lineTo(x + 276, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f7e3b0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 130, y);
  ctx.lineTo(x + 130, y + 210);
  ctx.moveTo(x, y + 105);
  ctx.lineTo(x + 260, y + 105);
  ctx.stroke();
}

function drawKitchenBackdrop(ctx) {
  // Warm kitchen wall, a window and hanging pots behind the run.
  ctx.fillStyle = '#e8c98a';
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);
  ctx.fillStyle = '#f7e3b0';
  ctx.fillRect(80, 90, 170, 150);
  ctx.fillStyle = '#7a9a3f';
  ctx.fillRect(92, 102, 146, 126);
  ctx.fillStyle = '#3f6b2a';
  circle(ctx, 150, 200, 26);
  circle(ctx, 190, 180, 20);
  ctx.strokeStyle = '#5d2a1a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(430, 60);
  ctx.lineTo(430, 130);
  ctx.moveTo(560, 60);
  ctx.lineTo(560, 130);
  ctx.stroke();
  ctx.fillStyle = '#3a3a3a';
  ellipse(ctx, 430, 150, 34, 22);
  ellipse(ctx, 560, 150, 34, 22);
}

export function drawTurkey(ctx, turkey, time) {
  const cx = turkey.x;
  const cy = turkey.y + turkey.height / 2;
  const squashY = 1 + turkey.squash;
  const squashX = 1 - turkey.squash * 0.7;
  const hidden = turkey.hidden;
  const blink = turkey.invulnerableTimer > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.45;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(turkey.facing * squashX, squashY);

  // Fanned tail feathers.
  const featherColors = ['#b3541e', '#d97b2b', '#e8a34c', '#8a5a2b', '#c96f2a'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ellipse(ctx, 0, -34, 11, 30);
    ctx.fillStyle = '#f7e3b0';
    ellipse(ctx, 0, -52, 5, 9);
    ctx.restore();
  }

  // Body, wing and legs.
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, 0, 4, 26, 24);
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, -2, 6, 20, 18);
  const legSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 7 : 4;
  ctx.strokeStyle = '#e8a34c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 24);
  ctx.lineTo(-8 + legSwing, 34);
  ctx.moveTo(8, 24);
  ctx.lineTo(8 - legSwing, 34);
  ctx.stroke();

  // Head, beak, wattle and snood.
  ctx.fillStyle = '#a9743a';
  circle(ctx, 24, -18, 13);
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(34, -20);
  ctx.lineTo(48, -15);
  ctx.lineTo(34, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 30, -6, 5, 8);
  ctx.fillStyle = '#fff';
  circle(ctx, 27, -22, 3.4);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, 28, -22, 1.7);
  // Panicked eye when the farmer is close.
  ctx.fillStyle = '#fff';
  circle(ctx, 22, -26, 2.5);

  ctx.restore();
  ctx.globalAlpha = 1;

  if (hidden) {
    // Hay strands over the hiding turkey.
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx - 26 + i * 12, cy - 26);
      ctx.lineTo(cx - 20 + i * 12, cy + 18);
      ctx.stroke();
    }
  }
}

export function drawFarmer(ctx, farmer, time) {
  const cx = farmer.x;
  const cy = farmer.y + farmer.height / 2;
  const legSwing = Math.sin(farmer.walkPhase) * 9;
  ctx.save();
  ctx.translate(cx, cy);

  // Legs in muddy boots, running.
  ctx.strokeStyle = '#2f2a26';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 18);
  ctx.lineTo(-6 + legSwing, 46);
  ctx.moveTo(6, 18);
  ctx.lineTo(6 - legSwing, 46);
  ctx.stroke();

  // Overalls and shirt.
  ctx.fillStyle = '#2e5d8a';
  roundRect(ctx, -22, -18, 44, 42, 8);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-22, -26, 44, 14);
  ctx.fillStyle = '#f7e3b0';
  ctx.fillRect(-22, -26, 10, 42);
  ctx.fillRect(12, -26, 10, 42);

  // Arms pumping, one hand gripping a carving knife.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-20, -20);
  ctx.lineTo(-32, 2 + legSwing * 0.5);
  ctx.moveTo(20, -20);
  ctx.lineTo(34, -2 - legSwing * 0.5);
  ctx.stroke();
  ctx.save();
  ctx.translate(36, -4);
  ctx.rotate(0.7);
  ctx.fillStyle = '#5d2a1a';
  ctx.fillRect(-4, 0, 8, 16);
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.lineTo(6, 14);
  ctx.lineTo(0, 44);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Head, straw hat, moustache and furious brows.
  ctx.fillStyle = '#e8b98a';
  circle(ctx, 0, -38, 15);
  ctx.fillStyle = '#e8c25a';
  ellipse(ctx, 0, -48, 26, 7);
  ctx.fillStyle = '#d9a83f';
  ellipse(ctx, 0, -50, 14, 9);
  ctx.fillStyle = '#5d2a1a';
  ctx.beginPath();
  ctx.moveTo(-10, -32);
  ctx.quadraticCurveTo(0, -26, 10, -32);
  ctx.quadraticCurveTo(0, -30, -10, -32);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-9, -44, 7, 2.5);
  ctx.fillRect(3, -44, 7, 2.5);
  ctx.fillStyle = '#fff';
  circle(ctx, -5, -40, 2.4);
  circle(ctx, 7, -40, 2.4);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, -4, -40, 1.2);
  circle(ctx, 8, -40, 1.2);

  ctx.restore();

  // State bubble.
  const label = farmer.state === FARMER_STATES.CORNER ? '!' : farmer.state === FARMER_STATES.SEARCH ? '?' : '';
  if (label) {
    ctx.fillStyle = '#fff';
    circle(ctx, cx + 34, cy - 86, 15);
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx + 34, cy - 78);
  }
}

export function drawWorldEntities(ctx, world, stage, time) {
  // Hay bales (hide spots).
  for (const bale of world.bales) {
    ctx.fillStyle = '#d9a83f';
    roundRect(ctx, bale.x - bale.width / 2, bale.y, bale.width, bale.height, 10);
    ctx.strokeStyle = '#a9743a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(bale.x - bale.width / 2 + 8, bale.y + 12 + i * 16);
      ctx.lineTo(bale.x + bale.width / 2 - 8, bale.y + 12 + i * 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d2a1a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HAY — press H to hide', bale.x, bale.y - 10);
  }

  // Fences and crates.
  for (const obstacle of world.obstacles) {
    if (obstacle.kind === 'crate') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(obstacle.x - obstacle.width / 2, obstacle.y, obstacle.width, obstacle.height);
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 3;
      ctx.strokeRect(obstacle.x - obstacle.width / 2, obstacle.y, obstacle.width, obstacle.height);
      ctx.beginPath();
      ctx.moveTo(obstacle.x - obstacle.width / 2, obstacle.y);
      ctx.lineTo(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height);
      ctx.moveTo(obstacle.x + obstacle.width / 2, obstacle.y);
      ctx.lineTo(obstacle.x - obstacle.width / 2, obstacle.y + obstacle.height);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#6e4423';
      ctx.fillRect(obstacle.x - obstacle.width / 2, obstacle.y, 8, obstacle.height);
      ctx.fillRect(obstacle.x + obstacle.width / 2 - 8, obstacle.y, 8, obstacle.height);
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(obstacle.x - obstacle.width / 2 - 6, obstacle.y + 8, obstacle.width + 12, 10);
      ctx.fillRect(obstacle.x - obstacle.width / 2 - 6, obstacle.y + 26, obstacle.width + 12, 10);
    }
  }

  // Ovens: glowing kitchen danger.
  for (const oven of world.ovens) {
    const glow = 0.5 + Math.sin(oven.heat * 5) * 0.25;
    ctx.fillStyle = '#3a3a3a';
    roundRect(ctx, oven.x - oven.width / 2, oven.y, oven.width, oven.height, 8);
    ctx.fillStyle = `rgba(255, 120, 20, ${glow})`;
    roundRect(ctx, oven.x - oven.width / 2 + 12, oven.y + 40, oven.width - 24, 44, 6);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(oven.x - oven.width / 2 + 20, oven.y + 52, oven.width - 40, 6);
    ctx.fillStyle = '#d9d9d9';
    ctx.fillRect(oven.x - oven.width / 2 + 10, oven.y + 12, oven.width - 20, 10);
    ctx.fillStyle = '#c0392b';
    circle(ctx, oven.x - 28, oven.y + 17, 5);
    circle(ctx, oven.x + 28, oven.y + 17, 5);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT OVEN!', oven.x, oven.y - 10);
    // Heat shimmer.
    ctx.strokeStyle = `rgba(255, 160, 60, ${0.5 * glow})`;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(oven.x - 30 + i * 30, oven.y - 2);
      ctx.quadraticCurveTo(oven.x - 24 + i * 30, oven.y - 18, oven.x - 30 + i * 30, oven.y - 30);
      ctx.stroke();
    }
  }

  // Corn pickups.
  for (const corn of world.corns) {
    const bobY = Math.sin(corn.bob) * 4;
    ctx.save();
    ctx.translate(corn.x, corn.y + bobY);
    ctx.fillStyle = '#f2c230';
    ellipse(ctx, 0, 0, 13, 18);
    ctx.fillStyle = '#e8a020';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 6 - 3, -14);
      ctx.lineTo(i * 6 + 3, -14);
      ctx.lineTo(i * 6, 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#3f7a2a';
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.quadraticCurveTo(-22, -6, -14, -16);
    ctx.quadraticCurveTo(-6, -8, -4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Falling carving knives with a telegraphed shadow.
  for (const knife of world.knives) {
    if (knife.telegraph > 0) {
      ctx.fillStyle = 'rgba(192, 57, 43, 0.55)';
      ellipse(ctx, knife.x, GROUND_Y + 8, 26, 7);
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', knife.x, GROUND_Y - 24);
    }
    ctx.save();
    ctx.translate(knife.x, knife.y + knife.height / 2);
    ctx.fillStyle = '#5d2a1a';
    ctx.fillRect(-5, -knife.height / 2, 10, 20);
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(-7, -knife.height / 2 + 18);
    ctx.lineTo(7, -knife.height / 2 + 18);
    ctx.lineTo(0, knife.height / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // The woods gate: freedom.
  if (world.gate) {
    const gate = world.gate;
    ctx.fillStyle = '#3f6b2a';
    ctx.fillRect(gate.x - gate.width / 2 - 8, gate.y, 14, gate.height);
    ctx.fillRect(gate.x + gate.width / 2 - 6, gate.y, 14, gate.height);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.moveTo(gate.x - gate.width / 2 - 8, gate.y);
    ctx.quadraticCurveTo(gate.x, gate.y - 44, gate.x + gate.width / 2 + 6, gate.y);
    ctx.lineTo(gate.x + gate.width / 2 + 6, gate.y + 16);
    ctx.quadraticCurveTo(gate.x, gate.y - 22, gate.x - gate.width / 2 - 8, gate.y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e3b0';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('WOODS', gate.x, gate.y - 18);
    ctx.fillText('FREEDOM!', gate.x, gate.y + 60);
    ctx.fillStyle = '#2e5d2a';
    ellipse(ctx, gate.x - 70, gate.y + gate.height - 20, 40, 60);
    ellipse(ctx, gate.x + 70, gate.y + gate.height - 20, 40, 60);
  }
}
