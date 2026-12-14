import { ARENA } from './rooms.js';
import { spikePhaseState, isBossEnemy } from './engine.js';

export function renderArena(ctx, engine, dpr = 1) {
  const W = ARENA.width;
  const H = ARENA.height;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const sx = engine.shake > 0 ? (Math.random() - 0.5) * engine.shake : 0;
  const sy = engine.shake > 0 ? (Math.random() - 0.5) * engine.shake : 0;
  ctx.save();
  ctx.translate(sx, sy);

  drawFloor(ctx, engine, W, H);
  drawHazards(ctx, engine);
  drawPortal(ctx, engine);
  drawObstacles(ctx, engine);
  drawTelegraphs(ctx, engine);
  drawBombs(ctx, engine);
  drawPickups(ctx, engine);
  drawTargetRing(ctx, engine);
  drawEnemies(ctx, engine);
  drawPlayer(ctx, engine);
  drawBolts(ctx, engine);
  drawParticles(ctx, engine);
  drawPopups(ctx, engine);
  drawWallBorder(ctx, engine, W, H);

  ctx.restore();
}

function drawFloor(ctx, engine, W, H) {
  const theme = engine.room.theme;
  const tile = 44;
  for (let y = 0; y < H; y += tile) {
    for (let x = 0; x < W; x += tile) {
      const even = ((x / tile) + (y / tile)) % 2 === 0;
      ctx.fillStyle = even ? theme.floorA : theme.floorB;
      ctx.fillRect(x, y, tile, tile);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, tile, tile);
    }
  }

  // Center arena rune circle
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 115, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 85, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Flickering corner brazier light
  const pulse = 0.85 + Math.sin(engine.elapsed * 7) * 0.15;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  [
    [ARENA.wall + 24, ARENA.wall + 24],
    [W - ARENA.wall - 24, ARENA.wall + 24],
    [ARENA.wall + 24, H - ARENA.wall - 24],
    [W - ARENA.wall - 24, H - ARENA.wall - 24]
  ].forEach(([bx, by]) => {
    const g = ctx.createRadialGradient(bx, by, 2, bx, by, 95 * pulse);
    g.addColorStop(0, 'rgba(251, 146, 60, 0.18)');
    g.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, 95 * pulse, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawWallBorder(ctx, engine, W, H) {
  const t = ARENA.wall;
  const trim = engine.room.theme.trim;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, t);
  ctx.fillRect(0, H - t, W, t);
  ctx.fillRect(0, 0, t, H);
  ctx.fillRect(W - t, 0, t, H);

  ctx.strokeStyle = trim;
  ctx.lineWidth = 3;
  ctx.strokeRect(t, t, W - t * 2, H - t * 2);

  // Corner braziers
  [
    [t + 16, t + 16],
    [W - t - 16, t + 16],
    [t + 16, H - t - 16],
    [W - t - 16, H - t - 16]
  ].forEach(([bx, by]) => {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(bx, by, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(bx, by, 4.8 + Math.sin(engine.elapsed * 9 + bx) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawHazards(ctx, engine) {
  for (const h of engine.hazards || []) {
    ctx.save();
    if (h.kind === 'lava' || h.kind === 'acid') {
      const isLava = h.kind === 'lava';
      ctx.fillStyle = isLava ? '#7c2d12' : '#14532d';
      ctx.strokeStyle = isLava ? '#fb923c' : '#4ade80';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(h.x, h.y, h.w, h.h, 10);
      ctx.fill();
      ctx.stroke();

      // Inner glowing magma / acid waves + animated bubbles
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(h.x + 3, h.y + 3, h.w - 6, h.h - 6, 8);
      ctx.clip();
      ctx.fillStyle = isLava ? '#ea580c' : '#22c55e';
      ctx.globalAlpha = 0.65;
      ctx.fillRect(h.x, h.y, h.w, h.h);

      for (let i = 0; i < 4; i++) {
        const bx = h.x + ((i + 0.5) / 4) * h.w;
        const by = h.y + h.h * (0.3 + 0.4 * ((Math.sin(engine.elapsed * 2.5 + i * 2) + 1) / 2));
        const br = 4 + Math.sin(engine.elapsed * 4 + i * 1.7) * 2.5;
        ctx.fillStyle = isLava ? '#fde047' : '#bbf7d0';
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(2, br), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (h.kind === 'spikes') {
      const st = spikePhaseState(engine.elapsed, h.phase);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = st === 'warn' ? '#f59e0b' : (st === 'active' ? '#f43f5e' : '#334155');
      ctx.lineWidth = st === 'safe' ? 1.5 : 2.5;
      ctx.beginPath();
      ctx.roundRect(h.x, h.y, h.w, h.h, 6);
      ctx.fill();
      ctx.stroke();

      const cols = Math.max(2, Math.floor(h.w / 24));
      const rows = Math.max(2, Math.floor(h.h / 24));
      const cw = h.w / cols;
      const ch = h.h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = h.x + (c + 0.5) * cw;
          const sy = h.y + (r + 0.5) * ch;
          if (st === 'active') {
            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = '#be123c';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(sx, sy - 8);
            ctx.lineTo(sx + 6, sy + 6);
            ctx.lineTo(sx - 6, sy + 6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = st === 'warn' ? 'rgba(245, 158, 11, 0.75)' : '#334155';
            ctx.beginPath();
            ctx.arc(sx, sy, st === 'warn' ? 4.5 : 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    } else if (h.kind === 'boost') {
      const pulse = 0.65 + 0.35 * Math.sin(engine.elapsed * 6);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.16)';
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(h.x, h.y, h.w, h.h, 8);
      ctx.fill();
      ctx.stroke();

      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      ctx.strokeStyle = `rgba(125, 211, 252, ${pulse})`;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      [-6, 4].forEach(off => {
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy + off + 4);
        ctx.lineTo(cx, cy + off - 4);
        ctx.lineTo(cx + 10, cy + off + 4);
        ctx.stroke();
      });
    }
    ctx.restore();
  }
}

function drawBombs(ctx, engine) {
  for (const bm of engine.bombs || []) {
    const progress = 1 - bm.fuse / bm.maxFuse;
    ctx.save();
    ctx.strokeStyle = `rgba(251, 146, 60, ${0.35 + progress * 0.5})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(bm.x, bm.y, bm.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = progress > 0.7 && Math.floor(engine.elapsed * 20) % 2 === 0 ? '#ffffff' : '#ea580c';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(bm.x, bm.y, 10 + progress * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawPortal(ctx, engine) {
  const px = ARENA.portalX;
  const py = ARENA.portalY;
  const open = engine.roomCleared;
  const pulse = 0.5 + 0.5 * Math.sin(engine.elapsed * 4.5);

  ctx.save();
  if (open) {
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(px, py, 4, px, py, 56);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    glow.addColorStop(0.5, 'rgba(52, 211, 153, 0.25)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.fillStyle = open ? '#082f49' : '#1e293b';
  ctx.strokeStyle = open ? '#38bdf8' : '#475569';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(px, py, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (open) {
    ctx.strokeStyle = `rgba(110, 231, 183, ${0.65 + pulse * 0.35})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px, py, 14 + pulse * 4, engine.elapsed * 3, engine.elapsed * 3 + Math.PI * 1.4);
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.font = '800 10px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEXT ▲', px, py + 36);
  }
  ctx.restore();
}

function drawObstacles(ctx, engine) {
  for (const o of engine.obstacles) {
    ctx.save();
    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.roundRect(o.x + 5, o.y + 6, o.w, o.h, 8);
    ctx.fill();

    if (o.kind === 'crate') {
      ctx.fillStyle = '#784722';
      ctx.strokeStyle = '#3d200a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#a16232';
      ctx.lineWidth = 2;
      ctx.strokeRect(o.x + 6, o.y + 6, o.w - 12, o.h - 12);
      ctx.beginPath();
      ctx.moveTo(o.x + 6, o.y + 6);
      ctx.lineTo(o.x + o.w - 6, o.y + o.h - 6);
      ctx.moveTo(o.x + o.w - 6, o.y + 6);
      ctx.lineTo(o.x + 6, o.y + o.h - 6);
      ctx.stroke();
    } else {
      const grad = ctx.createLinearGradient(o.x, o.y, o.x + o.w, o.y + o.h);
      grad.addColorStop(0, '#475569');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(o.x + 6, o.y + 6, o.w - 12, o.h - 12);
    }
    ctx.restore();
  }
}

function drawTelegraphs(ctx, engine) {
  for (const e of engine.enemies) {
    if (e.telegraph <= 0) continue;
    ctx.save();
    if (e.type === 'charger' || (isBossEnemy(e) && ((e.type === 'boss' && e.bossPhase === 3) || (e.type !== 'boss' && e.bossPhase === 2)))) {
      ctx.translate(e.x, e.y);
      ctx.rotate(e.telegraphAngle);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx.fillRect(0, -e.radius * 0.75, 220, e.radius * 1.5);
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(220, 0);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + Math.cos(e.telegraphAngle) * 280, e.y + Math.sin(e.telegraphAngle) * 280);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPickups(ctx, engine) {
  for (const p of engine.pickups) {
    const bob = Math.sin(engine.elapsed * 5 + p.phase) * 2;
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    if (p.type === 'coin') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-1.5, -3.5, 3, 7);
    } else {
      ctx.fillStyle = '#f43f5e';
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(-9, -1, -8, -8, 0, -3);
      ctx.bezierCurveTo(8, -8, 9, -1, 0, 6);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawTargetRing(ctx, engine) {
  if (!engine.targetEnemyId || engine.player.moving) return;
  const t = engine.enemies.find(e => e.id === engine.targetEnemyId);
  if (!t) return;
  const pulse = 1 + Math.sin(engine.elapsed * 8) * 0.08;
  ctx.save();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.arc(t.x, t.y, (t.radius + 7) * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawEnemies(ctx, engine) {
  for (const e of engine.enemies) {
    ctx.save();
    ctx.translate(e.x, e.y);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(2, 4, e.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.rotate(e.facing + Math.PI / 2);

    const flash = e.hitFlash > 0;
    const fill = flash ? '#ffffff' : e.color;
    const stroke = flash ? '#e2e8f0' : e.dark;

    if (e.type === 'slime') {
      const wobble = 1 + Math.sin(engine.elapsed * 6 + e.phase) * 0.08;
      ctx.scale(wobble, 2 - wobble);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (e.type === 'turret') {
      // Octagonal pedestal + rotating arcane crystal
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -e.radius * 0.8);
      ctx.lineTo(e.radius * 0.8, 0);
      ctx.lineTo(0, e.radius * 0.8);
      ctx.lineTo(-e.radius * 0.8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (isBossEnemy(e)) {
      // Heavy armored shoulders + unique boss horns/crest
      const shoulderCol = e.type === 'boss_clockwork'
        ? '#422006'
        : e.type === 'boss_hydra'
          ? '#052e16'
          : e.type === 'boss_archon'
            ? '#431407'
            : '#4c0519';
      ctx.fillStyle = flash ? '#ffffff' : shoulderCol;
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-e.radius - 4, -14, (e.radius + 4) * 2, 28, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crown horns
      ctx.fillStyle = e.type === 'boss_clockwork' ? '#38bdf8' : '#facc15';
      ctx.beginPath();
      ctx.moveTo(-14, -18);
      ctx.lineTo(-22, -36);
      ctx.lineTo(-4, -24);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, -18);
      ctx.lineTo(22, -36);
      ctx.lineTo(4, -24);
      ctx.closePath();
      ctx.fill();
    } else {
      // Shoulders + head
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, e.radius, e.radius * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, -3, e.radius * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Glowing eyes facing -Y (except turret crystal)
    if (e.type !== 'turret') {
      const boss = isBossEnemy(e);
      ctx.fillStyle = boss ? '#fef08a' : '#ffffff';
      const ey = boss ? -10 : -5;
      const ex = boss ? 9 : 4.5;
      ctx.beginPath();
      ctx.arc(-ex, ey, boss ? 4.2 : 2.6, 0, Math.PI * 2);
      ctx.arc(ex, ey, boss ? 4.2 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Mini HP bar above damaged non-boss enemy
    if (e.hp < e.maxHp && !isBossEnemy(e)) {
      const bw = e.radius * 2;
      const pct = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(-bw / 2, -e.radius - 11, bw, 5);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(-bw / 2 + 1, -e.radius - 10, (bw - 2) * pct, 3);
    }

    ctx.restore();
  }
}

function drawPlayer(ctx, engine) {
  const p = engine.player;
  const blink = p.invuln > 0 && Math.floor(engine.elapsed * 18) % 2 === 0;
  if (blink) return;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Auto-fire stance ring when standing still
  if (!p.moving && engine.enemies.length > 0) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.arc(2, 4, p.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(p.facing + Math.PI / 2);

  // Flowing cloak
  const wave = Math.sin(p.anim * 1.4) * 2.5;
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.moveTo(-10, 4);
  ctx.quadraticCurveTo(0, 17 + wave, 10, 4);
  ctx.closePath();
  ctx.fill();

  // Ranger shoulders
  ctx.fillStyle = '#14b8a6';
  ctx.strokeStyle = '#042f2e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Energy Bow held forward (-Y)
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -6, 13, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-11, -12);
  ctx.lineTo(0, -5);
  ctx.lineTo(11, -12);
  ctx.stroke();

  // Hooded head
  ctx.fillStyle = '#0d9488';
  ctx.strokeStyle = '#042f2e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -1, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gold headband
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -2, 7.2, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.restore();
}

function drawBolts(ctx, engine) {
  for (const b of engine.playerBolts) {
    const ang = Math.atan2(b.vy, b.vx);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(ang);

    ctx.strokeStyle = b.isCrit ? '#facc15' : '#38bdf8';
    ctx.lineWidth = b.isCrit ? 3.5 : 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(6, 0);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(2, -3.5);
    ctx.lineTo(2, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  for (const b of engine.enemyBolts) {
    ctx.save();
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius + 2, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35;
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius - 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawParticles(ctx, engine) {
  for (const p of engine.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPopups(ctx, engine) {
  for (const pop of engine.popups) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, pop.life / (pop.maxLife * 0.6));
    ctx.font = '800 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}
