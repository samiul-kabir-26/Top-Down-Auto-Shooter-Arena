import { ARENA, ROOMS } from './rooms.js';
import { pickUpgradeChoices } from './upgrades.js';

export const ENEMY_SPECS = {
  slime: { name: 'Slime Hopper', hp: 46, radius: 15, speed: 82, score: 40, color: '#4ade80', dark: '#15803d', damage: 12 },
  imp: { name: 'Laser Imp', hp: 58, radius: 15, speed: 62, score: 65, color: '#fb7185', dark: '#be123c', damage: 14 },
  charger: { name: 'Bone Dasher', hp: 82, radius: 17, speed: 95, score: 85, color: '#fbbf24', dark: '#b45309', damage: 18 },
  mage: { name: 'Void Mage', hp: 96, radius: 18, speed: 55, score: 110, color: '#c084fc', dark: '#6b21a8', damage: 16 },
  bomber: { name: 'Bomber Beetle', hp: 72, radius: 15, speed: 92, score: 90, color: '#fb923c', dark: '#9a3412', damage: 16 },
  turret: { name: 'Arcane Turret', hp: 115, radius: 20, speed: 0, score: 120, color: '#38bdf8', dark: '#0369a1', damage: 15 },
  boss_clockwork: { name: 'Clockwork Titan', hp: 680, radius: 30, speed: 62, score: 500, color: '#facc15', dark: '#854d0e', damage: 20, isBoss: true },
  boss_hydra: { name: 'Venom Hydra', hp: 1120, radius: 32, speed: 70, score: 750, color: '#4ade80', dark: '#14532d', damage: 22, isBoss: true },
  boss_archon: { name: 'Inferno Archon', hp: 1650, radius: 34, speed: 74, score: 1000, color: '#fb923c', dark: '#7c2d12', damage: 25, isBoss: true },
  boss: { name: 'Obsidian Overlord', hp: 2350, radius: 36, speed: 78, score: 1500, color: '#f43f5e', dark: '#881337', damage: 28, isBoss: true }
};

export function isBossEnemy(e) {
  return Boolean(ENEMY_SPECS[e.type]?.isBoss);
}

export function spikePhaseState(elapsed, phase = 0) {
  const t = (elapsed + (phase || 0)) % 3.8;
  if (t < 2.2) return 'safe';
  if (t < 2.8) return 'warn';
  return 'active';
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function circleIntersectsRect(cx, cy, r, rect) {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}

function resolveCircleRect(entity, rect) {
  const closestX = clamp(entity.x, rect.x, rect.x + rect.w);
  const closestY = clamp(entity.y, rect.y, rect.y + rect.h);
  const dx = entity.x - closestX;
  const dy = entity.y - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq >= entity.radius * entity.radius) return false;

  if (distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    const overlap = entity.radius - dist;
    entity.x += (dx / dist) * overlap;
    entity.y += (dy / dist) * overlap;
  } else {
    // Center inside rect: push out along shallowest axis
    const left = entity.x - rect.x;
    const right = rect.x + rect.w - entity.x;
    const top = entity.y - rect.y;
    const bottom = rect.y + rect.h - entity.y;
    const m = Math.min(left, right, top, bottom);
    if (m === left) entity.x = rect.x - entity.radius;
    else if (m === right) entity.x = rect.x + rect.w + entity.radius;
    else if (m === top) entity.y = rect.y - entity.radius;
    else entity.y = rect.y + rect.h + entity.radius;
  }
  return true;
}

export class ArenaEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.roomIndex = 0;
    this.score = 0;
    this.kills = 0;
    this.elapsed = 0;
    this.status = 'playing'; // 'playing' | 'choosing_upgrade' | 'victory' | 'gameover'
    this.roomCleared = false;
    this.upgradeChoices = [];
    this.chosenUpgrades = [];
    this.shake = 0;

    this.stats = {
      moveSpeed: 198,
      attackRate: 2.25,
      damage: 19,
      critChance: 0.08,
      frontArrows: 1,
      diagonalArrows: 0,
      bounces: 0,
      pierce: 0,
      lifeOnKill: 0
    };

    this.player = {
      x: ARENA.spawnX,
      y: ARENA.spawnY,
      radius: 16,
      hp: 100,
      maxHp: 100,
      facing: -Math.PI / 2,
      moving: false,
      fireCooldown: 0.15,
      invuln: 0,
      anim: 0
    };

    this.loadRoom(0);
  }

  loadRoom(index) {
    this.roomIndex = clamp(index, 0, ROOMS.length - 1);
    this.room = ROOMS[this.roomIndex];
    this.roomCleared = false;

    this.player.x = ARENA.spawnX;
    this.player.y = ARENA.spawnY;
    this.player.facing = -Math.PI / 2;
    this.player.fireCooldown = 0.18;

    this.obstacles = this.room.obstacles.map(o => ({ ...o }));
    this.hazards = (this.room.hazards || []).map(h => ({ ...h }));
    this.enemies = this.room.enemies.map((cfg, idx) => {
      const spec = ENEMY_SPECS[cfg.type];
      const scale = spec.isBoss ? 1 : (1 + this.roomIndex * 0.055);
      const maxHp = Math.round(spec.hp * scale);
      return {
        id: idx + 1,
        type: cfg.type,
        name: spec.name,
        x: cfg.x,
        y: cfg.y,
        radius: spec.radius,
        speed: spec.speed,
        hp: maxHp,
        maxHp,
        score: spec.score,
        color: spec.color,
        dark: spec.dark,
        damage: spec.damage,
        facing: Math.PI / 2,
        aiTimer: 0.6 + (idx % 3) * 0.35,
        telegraph: 0,
        telegraphAngle: 0,
        dashTimer: 0,
        dashVx: 0,
        dashVy: 0,
        hitFlash: 0,
        bossPhase: 0,
        turretSpin: 0,
        phase: idx * 1.4
      };
    });

    this.playerBolts = [];
    this.enemyBolts = [];
    this.bombs = [];
    this.pickups = [];
    this.particles = [];
    this.popups = [];
    this.targetEnemyId = null;
  }

  hasLineOfSight(ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(2, Math.ceil(d / 14));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = ax + (bx - ax) * t;
      const py = ay + (by - ay) * t;
      for (const o of this.obstacles) {
        if (px >= o.x && px <= o.x + o.w && py >= o.y && py <= o.y + o.h) {
          return false;
        }
      }
    }
    return true;
  }

  findAutoTarget() {
    if (this.enemies.length === 0) return null;
    let bestVisible = null;
    let bestVisibleDist = Infinity;
    let nearest = null;
    let nearestDist = Infinity;

    for (const e of this.enemies) {
      const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = e;
      }
      if (d < bestVisibleDist && this.hasLineOfSight(this.player.x, this.player.y, e.x, e.y)) {
        bestVisibleDist = d;
        bestVisible = e;
      }
    }
    return bestVisible || nearest;
  }

  step(dt, inputX = 0, inputY = 0) {
    const cdt = Math.min(dt, 0.035);
    this.elapsed += cdt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - cdt * 30);

    const events = {
      fired: false,
      enemyHit: false,
      enemyKilled: false,
      playerHurt: false,
      pickup: null,
      roomCleared: false,
      enteredPortal: false,
      victory: false,
      gameover: false
    };

    this.updateVfx(cdt);
    if (this.status !== 'playing') return events;

    if (this.player.invuln > 0) {
      this.player.invuln = Math.max(0, this.player.invuln - cdt);
    }

    // 1. Player movement + speed rune boost
    let speedMult = 1;
    for (const h of this.hazards) {
      if (h.kind === 'boost' && circleIntersectsRect(this.player.x, this.player.y, this.player.radius * 0.6, h)) {
        speedMult = 1.55;
        break;
      }
    }

    const mag = Math.hypot(inputX, inputY);
    if (mag > 0.08) {
      const nx = inputX / mag;
      const ny = inputY / mag;
      const str = Math.min(1, mag);
      this.player.x += nx * this.stats.moveSpeed * speedMult * str * cdt;
      this.player.y += ny * this.stats.moveSpeed * speedMult * str * cdt;
      this.player.facing = Math.atan2(ny, nx);
      this.player.moving = true;
      this.player.anim += cdt * 9;
      this.constrainEntity(this.player);
    } else {
      this.player.moving = false;
      this.player.anim += cdt * 2.5;
    }

    // Check floor hazard damage (lava, acid, active spikes)
    for (const h of this.hazards) {
      if (h.kind === 'lava' || h.kind === 'acid') {
        if (circleIntersectsRect(this.player.x, this.player.y, this.player.radius * 0.5, h)) {
          this.damagePlayer(10, events);
        }
      } else if (h.kind === 'spikes' && spikePhaseState(this.elapsed, h.phase) === 'active') {
        if (circleIntersectsRect(this.player.x, this.player.y, this.player.radius * 0.55, h)) {
          this.damagePlayer(14, events);
        }
      }
    }

    // 2. Auto-Fire when standing still!
    const target = this.findAutoTarget();
    this.targetEnemyId = target ? target.id : null;

    if (this.player.fireCooldown > 0) {
      this.player.fireCooldown = Math.max(0, this.player.fireCooldown - cdt);
    }

    if (!this.player.moving && target) {
      const aimAngle = Math.atan2(target.y - this.player.y, target.x - this.player.x);
      this.player.facing = aimAngle;
      if (this.player.fireCooldown <= 0) {
        this.fireVolley(aimAngle);
        this.player.fireCooldown = 1 / this.stats.attackRate;
        events.fired = true;
      }
    }

    // 3. Update player bolts
    this.updatePlayerBolts(cdt, events);

    // 4. Update enemies, bombs & enemy bolts
    this.updateEnemies(cdt, events);
    this.updateBombs(cdt, events);
    this.updateEnemyBolts(cdt, events);

    // 5. Pickups
    this.updatePickups(cdt, events);

    // 6. Check room clear & portal
    if (!this.roomCleared && this.enemies.length === 0) {
      this.roomCleared = true;
      events.roomCleared = true;
      this.score += 100 + this.roomIndex * 50;
      this.spawnPop(this.player.x, this.player.y - 28, 'ROOM CLEAR!', '#34d399');
      this.spawnSparks(ARENA.portalX, ARENA.portalY, '#38bdf8', 22);
    }

    if (this.roomCleared && this.status === 'playing') {
      const distPortal = Math.hypot(this.player.x - ARENA.portalX, this.player.y - ARENA.portalY);
      if (distPortal < 36) {
        events.enteredPortal = true;
        if (this.roomIndex >= ROOMS.length - 1) {
          this.status = 'victory';
          this.score += 500 + this.player.hp * 5;
          events.victory = true;
        } else {
          this.upgradeChoices = pickUpgradeChoices(3);
          this.status = 'choosing_upgrade';
        }
      }
    }

    return events;
  }

  constrainEntity(ent) {
    const minX = ARENA.wall + ent.radius;
    const maxX = ARENA.width - ARENA.wall - ent.radius;
    const minY = ARENA.wall + ent.radius;
    const maxY = ARENA.height - ARENA.wall - ent.radius;
    ent.x = clamp(ent.x, minX, maxX);
    ent.y = clamp(ent.y, minY, maxY);
    for (const o of this.obstacles) {
      resolveCircleRect(ent, o);
    }
    ent.x = clamp(ent.x, minX, maxX);
    ent.y = clamp(ent.y, minY, maxY);
  }

  fireVolley(angle) {
    const speed = 560;
    const count = this.stats.frontArrows;
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);

    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * 11;
      this.spawnBolt(
        this.player.x + Math.cos(angle) * 14 + perpX * offset,
        this.player.y + Math.sin(angle) * 14 + perpY * offset,
        angle,
        speed
      );
    }

    for (let d = 1; d <= this.stats.diagonalArrows; d++) {
      const spread = 0.36 * d;
      this.spawnBolt(this.player.x, this.player.y, angle - spread, speed * 0.94);
      this.spawnBolt(this.player.x, this.player.y, angle + spread, speed * 0.94);
    }
  }

  spawnBolt(x, y, angle, speed) {
    const isCrit = Math.random() < this.stats.critChance;
    const damage = isCrit ? Math.round(this.stats.damage * 1.55) : this.stats.damage;
    this.playerBolts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 5,
      damage,
      isCrit,
      bouncesLeft: this.stats.bounces,
      pierceLeft: this.stats.pierce,
      hitIds: new Set(),
      life: 2.2
    });
  }

  updatePlayerBolts(dt, events) {
    const keep = [];
    for (const b of this.playerBolts) {
      b.life -= dt;
      if (b.life <= 0) continue;

      const prevX = b.x;
      const prevY = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      let alive = true;

      // Wall bounce / destroy
      if (b.x - b.radius < ARENA.wall || b.x + b.radius > ARENA.width - ARENA.wall) {
        if (b.bouncesLeft > 0) {
          b.bouncesLeft -= 1;
          b.vx = -b.vx;
          b.x = clamp(b.x, ARENA.wall + b.radius, ARENA.width - ARENA.wall - b.radius);
          this.spawnSparks(b.x, b.y, '#bae6fd', 4);
        } else {
          this.spawnSparks(b.x, b.y, '#bae6fd', 5);
          alive = false;
        }
      } else if (b.y - b.radius < ARENA.wall || b.y + b.radius > ARENA.height - ARENA.wall) {
        if (b.bouncesLeft > 0) {
          b.bouncesLeft -= 1;
          b.vy = -b.vy;
          b.y = clamp(b.y, ARENA.wall + b.radius, ARENA.height - ARENA.wall - b.radius);
          this.spawnSparks(b.x, b.y, '#bae6fd', 4);
        } else {
          this.spawnSparks(b.x, b.y, '#bae6fd', 5);
          alive = false;
        }
      }

      if (alive) {
        for (const o of this.obstacles) {
          if (circleIntersectsRect(b.x, b.y, b.radius, o)) {
            if (b.bouncesLeft > 0) {
              b.bouncesLeft -= 1;
              if (prevX < o.x || prevX > o.x + o.w) b.vx = -b.vx;
              else b.vy = -b.vy;
              b.x = prevX;
              b.y = prevY;
              this.spawnSparks(b.x, b.y, '#fde047', 4);
            } else {
              this.spawnSparks(b.x, b.y, '#94a3b8', 5);
              alive = false;
            }
            break;
          }
        }
      }

      if (!alive) continue;

      // Enemy collision
      for (const e of this.enemies) {
        if (b.hitIds.has(e.id)) continue;
        if (Math.hypot(b.x - e.x, b.y - e.y) <= b.radius + e.radius) {
          b.hitIds.add(e.id);
          e.hp -= b.damage;
          e.hitFlash = 0.12;
          events.enemyHit = true;

          this.spawnSparks(b.x, b.y, b.isCrit ? '#facc15' : '#38bdf8', b.isCrit ? 10 : 6);
          this.spawnPop(e.x, e.y - e.radius - 6, b.isCrit ? `${b.damage}!` : `${b.damage}`, b.isCrit ? '#facc15' : '#ffffff');

          if (e.hp <= 0) {
            this.onEnemyKilled(e, events);
          }

          if (b.pierceLeft > 0) {
            b.pierceLeft -= 1;
          } else {
            alive = false;
            break;
          }
        }
      }

      if (alive) keep.push(b);
    }

    this.playerBolts = keep;
    this.enemies = this.enemies.filter(e => e.hp > 0);
  }

  onEnemyKilled(e, events) {
    events.enemyKilled = true;
    this.kills += 1;
    this.score += e.score;
    this.shake = Math.max(this.shake, isBossEnemy(e) ? 12 : 4);
    this.spawnSparks(e.x, e.y, e.color, isBossEnemy(e) ? 30 : 14);

    if (this.stats.lifeOnKill > 0) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.stats.lifeOnKill);
    }

    this.pickups.push({ type: 'coin', x: e.x, y: e.y, value: 25, phase: Math.random() * 6 });
    if (Math.random() < 0.25) {
      this.pickups.push({ type: 'heart', x: e.x + 12, y: e.y - 8, value: 16, phase: Math.random() * 6 });
    }
  }

  updateEnemies(dt, events) {
    for (const e of this.enemies) {
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      const dx = this.player.x - e.x;
      const dy = this.player.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const angToPlayer = Math.atan2(dy, dx);

      if (e.type === 'slime') {
        e.facing = angToPlayer;
        e.aiTimer -= dt;
        const hopBoost = e.aiTimer < 0.35 ? 1.85 : 0.65;
        if (e.aiTimer <= 0) e.aiTimer = 1.25;
        e.x += (dx / dist) * e.speed * hopBoost * dt;
        e.y += (dy / dist) * e.speed * hopBoost * dt;
      } else if (e.type === 'imp') {
        e.facing = angToPlayer;
        if (e.telegraph > 0) {
          e.telegraph -= dt;
          if (e.telegraph <= 0) {
            this.spawnEnemyBolt(e.x, e.y, e.telegraphAngle, 250, e.damage, '#fb7185');
            e.aiTimer = 1.65;
          }
        } else {
          if (dist > 260) {
            e.x += (dx / dist) * e.speed * dt;
            e.y += (dy / dist) * e.speed * dt;
          } else if (dist < 140) {
            e.x -= (dx / dist) * e.speed * 0.7 * dt;
            e.y -= (dy / dist) * e.speed * 0.7 * dt;
          }
          e.aiTimer -= dt;
          if (e.aiTimer <= 0 && this.hasLineOfSight(e.x, e.y, this.player.x, this.player.y)) {
            e.telegraph = 0.5;
            e.telegraphAngle = angToPlayer;
          }
        }
      } else if (e.type === 'charger') {
        if (e.dashTimer > 0) {
          e.dashTimer -= dt;
          e.x += e.dashVx * dt;
          e.y += e.dashVy * dt;
        } else if (e.telegraph > 0) {
          e.telegraph -= dt;
          if (e.telegraph <= 0) {
            e.dashTimer = 0.48;
            e.dashVx = Math.cos(e.telegraphAngle) * 390;
            e.dashVy = Math.sin(e.telegraphAngle) * 390;
            e.aiTimer = 1.4;
          }
        } else {
          e.facing = angToPlayer;
          e.x += (dx / dist) * e.speed * 0.6 * dt;
          e.y += (dy / dist) * e.speed * 0.6 * dt;
          e.aiTimer -= dt;
          if (e.aiTimer <= 0) {
            e.telegraph = 0.55;
            e.telegraphAngle = angToPlayer;
          }
        }
      } else if (e.type === 'mage') {
        e.facing = angToPlayer;
        if (e.telegraph > 0) {
          e.telegraph -= dt;
          if (e.telegraph <= 0) {
            [-0.28, 0, 0.28].forEach(off => {
              this.spawnEnemyBolt(e.x, e.y, e.telegraphAngle + off, 210, e.damage, '#c084fc');
            });
            e.aiTimer = 2.1;
          }
        } else {
          const strafe = Math.sin(this.elapsed * 1.6 + e.phase);
          e.x += (-dy / dist) * e.speed * strafe * dt;
          e.y += (dx / dist) * e.speed * strafe * dt;
          e.aiTimer -= dt;
          if (e.aiTimer <= 0) {
            e.telegraph = 0.55;
            e.telegraphAngle = angToPlayer;
          }
        }
      } else if (e.type === 'bomber') {
        e.facing = angToPlayer;
        const strafe = Math.cos(this.elapsed * 2 + e.phase) * 0.5;
        e.x += ((dx / dist) * 0.8 + (-dy / dist) * strafe) * e.speed * dt;
        e.y += ((dy / dist) * 0.8 + (dx / dist) * strafe) * e.speed * dt;
        e.aiTimer -= dt;
        if (e.aiTimer <= 0) {
          e.aiTimer = 2.1;
          this.bombs.push({
            x: e.x,
            y: e.y,
            fuse: 1.15,
            maxFuse: 1.15,
            radius: 48,
            damage: e.damage
          });
        }
      } else if (e.type === 'turret') {
        e.facing = e.turretSpin;
        e.aiTimer -= dt;
        if (e.aiTimer <= 0) {
          e.aiTimer = 1.45;
          for (let k = 0; k < 4; k++) {
            const ang = e.turretSpin + (Math.PI / 2) * k;
            this.spawnEnemyBolt(e.x, e.y, ang, 195, e.damage, '#38bdf8');
          }
          e.turretSpin += Math.PI / 4;
        }
      } else if (isBossEnemy(e)) {
        if (e.dashTimer > 0) {
          e.dashTimer -= dt;
          e.x += e.dashVx * dt;
          e.y += e.dashVy * dt;
        } else if (e.telegraph > 0) {
          e.telegraph -= dt;
          if (e.telegraph <= 0) {
            this.executeBossPattern(e);
          }
        } else {
          e.facing = angToPlayer;
          e.x += (dx / dist) * e.speed * dt;
          e.y += (dy / dist) * e.speed * dt;
          e.aiTimer -= dt;
          if (e.aiTimer <= 0) {
            e.telegraph = 0.62;
            e.telegraphAngle = angToPlayer;
          }
        }
      }

      this.constrainEntity(e);

      // Contact damage
      if (Math.hypot(e.x - this.player.x, e.y - this.player.y) < e.radius + this.player.radius - 2) {
        this.damagePlayer(e.damage, events);
      }
    }
  }

  executeBossPattern(e) {
    if (e.type === 'boss_clockwork') {
      if (e.bossPhase === 0) {
        for (let k = 0; k < 8; k++) {
          this.spawnEnemyBolt(e.x, e.y, (Math.PI * 2 * k) / 8 + this.elapsed * 0.5, 195, e.damage, '#facc15');
        }
      } else if (e.bossPhase === 1) {
        [-0.3, -0.1, 0.1, 0.3].forEach(off => {
          this.spawnEnemyBolt(e.x, e.y, e.telegraphAngle + off, 240, e.damage, '#38bdf8');
        });
      } else {
        e.dashTimer = 0.45;
        e.dashVx = Math.cos(e.telegraphAngle) * 320;
        e.dashVy = Math.sin(e.telegraphAngle) * 320;
      }
      e.bossPhase = (e.bossPhase + 1) % 3;
      e.aiTimer = 1.25;
      return;
    }

    if (e.type === 'boss_hydra') {
      if (e.bossPhase === 0) {
        [-0.4, -0.2, 0, 0.2, 0.4].forEach(off => {
          this.spawnEnemyBolt(e.x, e.y, e.telegraphAngle + off, 235, e.damage, '#4ade80');
        });
      } else if (e.bossPhase === 1) {
        [-36, 36].forEach(ox => {
          this.bombs.push({ x: e.x + ox, y: e.y + 18, fuse: 1.15, maxFuse: 1.15, radius: 48, damage: e.damage });
        });
      } else {
        e.dashTimer = 0.48;
        e.dashVx = Math.cos(e.telegraphAngle) * 350;
        e.dashVy = Math.sin(e.telegraphAngle) * 350;
      }
      e.bossPhase = (e.bossPhase + 1) % 3;
      e.aiTimer = 1.15;
      return;
    }

    if (e.type === 'boss_archon') {
      if (e.bossPhase === 0) {
        for (let k = 0; k < 12; k++) {
          this.spawnEnemyBolt(e.x, e.y, (Math.PI * 2 * k) / 12 + this.elapsed * 0.4, 215, e.damage, '#fb923c');
        }
      } else if (e.bossPhase === 1) {
        // Drop 3 meteor bombs near player's zone!
        [-44, 0, 44].forEach(ox => {
          this.bombs.push({
            x: clamp(this.player.x + ox, ARENA.wall + 30, ARENA.width - ARENA.wall - 30),
            y: clamp(this.player.y - 25, ARENA.wall + 30, ARENA.height - ARENA.wall - 30),
            fuse: 1.2,
            maxFuse: 1.2,
            radius: 46,
            damage: e.damage
          });
        });
      } else {
        e.dashTimer = 0.52;
        e.dashVx = Math.cos(e.telegraphAngle) * 365;
        e.dashVy = Math.sin(e.telegraphAngle) * 365;
      }
      e.bossPhase = (e.bossPhase + 1) % 3;
      e.aiTimer = 1.1;
      return;
    }

    // Final Boss: Obsidian Overlord (4 phases!)
    if (e.bossPhase === 0) {
      for (let k = 0; k < 14; k++) {
        this.spawnEnemyBolt(e.x, e.y, (Math.PI * 2 * k) / 14 + this.elapsed * 0.6, 220, e.damage, '#fb7185');
      }
    } else if (e.bossPhase === 1) {
      [-0.36, -0.18, 0, 0.18, 0.36].forEach(off => {
        this.spawnEnemyBolt(e.x, e.y, e.telegraphAngle + off, 275, e.damage, '#f97316');
      });
    } else if (e.bossPhase === 2) {
      [-50, 50].forEach(ox => {
        this.bombs.push({
          x: clamp(this.player.x + ox, ARENA.wall + 30, ARENA.width - ARENA.wall - 30),
          y: clamp(this.player.y, ARENA.wall + 30, ARENA.height - ARENA.wall - 30),
          fuse: 1.1,
          maxFuse: 1.1,
          radius: 50,
          damage: e.damage
        });
      });
    } else {
      e.dashTimer = 0.54;
      e.dashVx = Math.cos(e.telegraphAngle) * 380;
      e.dashVy = Math.sin(e.telegraphAngle) * 380;
    }
    e.bossPhase = (e.bossPhase + 1) % 4;
    e.aiTimer = 1.0;
  }

  updateBombs(dt, events) {
    const keep = [];
    for (const bm of this.bombs) {
      bm.fuse -= dt;
      if (bm.fuse <= 0) {
        this.shake = Math.max(this.shake, 5);
        this.spawnSparks(bm.x, bm.y, '#fb923c', 16);
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI * 2 * k) / 6;
          this.spawnEnemyBolt(bm.x, bm.y, a, 210, 14, '#fb923c');
        }
        if (Math.hypot(this.player.x - bm.x, this.player.y - bm.y) <= bm.radius + this.player.radius) {
          this.damagePlayer(bm.damage, events);
        }
        continue;
      }
      keep.push(bm);
    }
    this.bombs = keep;
  }

  spawnEnemyBolt(x, y, angle, speed, damage, color) {
    this.enemyBolts.push({
      x: x + Math.cos(angle) * 14,
      y: y + Math.sin(angle) * 14,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 6.5,
      damage,
      color,
      life: 3.5
    });
  }

  updateEnemyBolts(dt, events) {
    const keep = [];
    for (const b of this.enemyBolts) {
      b.life -= dt;
      if (b.life <= 0) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (
        b.x - b.radius < ARENA.wall || b.x + b.radius > ARENA.width - ARENA.wall ||
        b.y - b.radius < ARENA.wall || b.y + b.radius > ARENA.height - ARENA.wall
      ) {
        this.spawnSparks(b.x, b.y, b.color, 4);
        continue;
      }

      let blocked = false;
      for (const o of this.obstacles) {
        if (circleIntersectsRect(b.x, b.y, b.radius, o)) {
          blocked = true;
          this.spawnSparks(b.x, b.y, b.color, 4);
          break;
        }
      }
      if (blocked) continue;

      if (Math.hypot(b.x - this.player.x, b.y - this.player.y) <= b.radius + this.player.radius - 2) {
        this.damagePlayer(b.damage, events);
        this.spawnSparks(b.x, b.y, b.color, 7);
        continue;
      }

      keep.push(b);
    }
    this.enemyBolts = keep;
  }

  damagePlayer(amount, events) {
    if (this.player.invuln > 0 || this.status !== 'playing') return;
    this.player.hp = Math.max(0, this.player.hp - amount);
    this.player.invuln = 0.72;
    this.shake = 9;
    events.playerHurt = true;
    this.spawnSparks(this.player.x, this.player.y, '#f43f5e', 12);
    this.spawnPop(this.player.x, this.player.y - 22, `-${amount}`, '#fb7185');
    if (this.player.hp <= 0) {
      this.status = 'gameover';
      events.gameover = true;
    }
  }

  updatePickups(dt, events) {
    const keep = [];
    for (const p of this.pickups) {
      const dx = this.player.x - p.x;
      const dy = this.player.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (this.roomCleared || d < 75) {
        const pull = this.roomCleared ? 420 : 210;
        p.x += (dx / d) * pull * dt;
        p.y += (dy / d) * pull * dt;
      }
      if (d < this.player.radius + 12) {
        if (p.type === 'coin') {
          this.score += p.value;
          this.spawnPop(p.x, p.y - 12, `+${p.value}`, '#fde047');
        } else {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + p.value);
          this.spawnPop(p.x, p.y - 12, `+${p.value} HP`, '#4ade80');
        }
        events.pickup = p.type;
        continue;
      }
      keep.push(p);
    }
    this.pickups = keep;
  }

  chooseUpgrade(index) {
    if (this.status !== 'choosing_upgrade') return null;
    const upg = this.upgradeChoices[index];
    if (!upg) return null;
    upg.apply(this.stats, this.player);
    this.chosenUpgrades.push(upg);
    this.status = 'playing';
    this.loadRoom(this.roomIndex + 1);
    return upg;
  }

  spawnSparks(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 65 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.2 + Math.random() * 2.8,
        color,
        life: 0.28 + Math.random() * 0.22,
        maxLife: 0.5
      });
    }
  }

  spawnPop(x, y, text, color) {
    this.popups.push({
      x,
      y,
      text,
      color,
      life: 0.72,
      maxLife: 0.72
    });
  }

  updateVfx(dt) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }
    this.particles = this.particles.filter(p => p.life > 0);

    for (const pop of this.popups) {
      pop.life -= dt;
      pop.y -= 32 * dt;
    }
    this.popups = this.popups.filter(p => p.life > 0);
  }
}
