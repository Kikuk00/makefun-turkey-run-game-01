// HUD, title screen, pause screen and end screens for Gobble Dash.
// All menus are drawn on the canvas and clicked by canvas coordinates, so the
// game needs no DOM buttons and works the same in every screenshot.
import { CANVAS_WIDTH, CANVAS_HEIGHT, MAX_HEARTS } from './config.js';

export function drawButton(ctx, button, hover) {
  ctx.fillStyle = hover ? '#e8a34c' : '#b96a1e';
  ctx.strokeStyle = '#5d2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.width, button.height, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(button.label, button.x + button.width / 2, button.y + button.height / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export function pointInButton(point, button) {
  return point && point.x >= button.x && point.x <= button.x + button.width
    && point.y >= button.y && point.y <= button.y + button.height;
}

export function drawHud(ctx, game) {
  const { score, distance, hearts, stage, alert } = game;
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 14, 0.78)';
  ctx.beginPath();
  ctx.roundRect(14, 12, CANVAS_WIDTH - 28, 64, 12);
  ctx.fill();

  ctx.fillStyle = '#f7e3b0';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${score}`, 32, 52);
  ctx.fillText(`${Math.floor(distance)} m`, 300, 52);

  // Hearts.
  for (let i = 0; i < MAX_HEARTS; i += 1) {
    const hx = 520 + i * 44;
    const hy = 44;
    ctx.fillStyle = i < hearts ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 16, hy - 6, hx - 8, hy - 16, hx, hy - 6);
    ctx.bezierCurveTo(hx + 8, hy - 16, hx + 16, hy - 6, hx, hy + 10);
    ctx.fill();
  }

  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#e8c98a';
  ctx.fillText(stage.name, 700, 52);

  // Farmer alert pill.
  const alertColor = alert === 'HIDDEN' ? '#3f7a2a' : alert === 'RUN!' ? '#e63946' : '#e8a34c';
  ctx.fillStyle = alertColor;
  ctx.beginPath();
  ctx.roundRect(1010, 24, 200, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(alert, 1110, 51);
  ctx.textAlign = 'left';

  // Dash cooldown pip and mute hint.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(game.muted ? 'M — sound OFF' : 'M — sound ON', 32, 100);
  const dashReady = game.turkey.dashCooldown <= 0;
  ctx.fillStyle = dashReady ? '#3f7a2a' : 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.roundRect(1050, 84, 160, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(dashReady ? 'DASH READY (Shift)' : 'DASH…', 1130, 97);
  ctx.textAlign = 'left';

  // Stage progress bar: Farmyard → Barn → Kitchen → Woods.
  const progress = Math.min(1, distance / 4200);
  ctx.fillStyle = 'rgba(43, 26, 14, 0.6)';
  ctx.beginPath();
  ctx.roundRect(14, CANVAS_HEIGHT - 30, CANVAS_WIDTH - 28, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.roundRect(14, CANVAS_HEIGHT - 30, (CANVAS_WIDTH - 28) * progress, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARMYARD  •  BARN  •  KITCHEN  •  WOODS GATE', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 36);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, game, time) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const bob = Math.sin(time * 2) * 8;

  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#5d2a1a';
  ctx.shadowBlur = 18;
  ctx.fillText('GOBBLE DASH', CANVAS_WIDTH / 2, 170 + bob * 0.3);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('The Great Thanksgiving Escape', CANVAS_WIDTH / 2, 222);

  ctx.fillStyle = '#fff';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Bramble the turkey is on the menu tonight. Outrun Farmer Bramwell,', CANVAS_WIDTH / 2, 300);
  ctx.fillText('dodge the carving knives, leap the fences, hide in the hay —', CANVAS_WIDTH / 2, 328);
  ctx.fillText('and slip through the woods gate before he catches you!', CANVAS_WIDTH / 2, 356);

  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Arrows / WASD — run    •    Space / Up — jump    •    Shift / click — dash', CANVAS_WIDTH / 2, 420);
  ctx.fillText('H near hay — hide    •    P — pause    •    M — mute', CANVAS_WIDTH / 2, 448);
  ctx.fillStyle = '#fff';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('3 stages: Farmyard → Barn → Kitchen. 3 hearts. Corn is +25. The oven burns!', CANVAS_WIDTH / 2, 486);

  if (game.bestDistance > 0) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`Best escape so far: ${Math.floor(game.bestDistance)} m`, CANVAS_WIDTH / 2, 528);
  }

  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Press ENTER or click START to run!', CANVAS_WIDTH / 2, 580);
  ctx.globalAlpha = 1;
  drawButton(ctx, game.buttons.start, game.hoverButton === 'start');
  ctx.textAlign = 'left';
}

export function drawPause(ctx, game) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', CANVAS_WIDTH / 2, 260);
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Bramble is catching his breath. The farmer is not far behind…', CANVAS_WIDTH / 2, 320);
  ctx.fillText('P / Esc — resume      R — restart      M — mute', CANVAS_WIDTH / 2, 360);
  drawButton(ctx, game.buttons.resume, game.hoverButton === 'resume');
  drawButton(ctx, game.buttons.restart, game.hoverButton === 'restart');
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, game) {
  const escaped = game.endKind === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(46, 93, 42, 0.82)' : 'rgba(90, 20, 16, 0.82)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7e0';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS_WIDTH / 2, 220);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(
    escaped
      ? 'Bramble slips into the woods — no Thanksgiving dinner tonight!'
      : 'Farmer Bramwell has Bramble… this time. Gobble again!',
    CANVAS_WIDTH / 2, 282,
  );
  ctx.fillStyle = '#fff';
  ctx.font = '26px Georgia, serif';
  ctx.fillText(`Score: ${game.score}      Distance: ${Math.floor(game.distance)} m      Corn: ${game.cornCollected}`, CANVAS_WIDTH / 2, 350);
  ctx.fillText(`Stage reached: ${game.stage.name}`, CANVAS_WIDTH / 2, 388);
  if (game.bestDistance > 0) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`Best distance: ${Math.floor(game.bestDistance)} m`, CANVAS_WIDTH / 2, 428);
  }
  ctx.fillStyle = '#fff';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press R or click RESTART to run again!', CANVAS_WIDTH / 2, 480);
  drawButton(ctx, game.buttons.restart, game.hoverButton === 'restart');
  ctx.textAlign = 'left';
}
