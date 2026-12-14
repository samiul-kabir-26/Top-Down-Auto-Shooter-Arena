import { ARENA, ROOMS } from './rooms.js';
import { ArenaEngine, isBossEnemy } from './engine.js';
import { renderArena } from './renderer.js';

const BEST_KEY = 'auto-shooter-arena.best.v1';

const SOUND = {
  ctx: null,
  enabled: true,
  ensure() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },
  tone(freq, dur, type = 'triangle', vol = 0.06, endFreq = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  },
  shoot() {
    this.tone(620, 0.065, 'triangle', 0.045, 340);
  },
  hit() {
    this.tone(240, 0.05, 'square', 0.028, 160);
  },
  kill() {
    this.tone(440, 0.1, 'triangle', 0.065, 680);
  },
  hurt() {
    this.tone(180, 0.14, 'sawtooth', 0.065, 95);
  },
  pickup() {
    this.tone(740, 0.09, 'sine', 0.05, 980);
  },
  portal() {
    [440, 554.37, 659.25].forEach((f, i) => {
      window.setTimeout(() => this.tone(f, 0.14, 'triangle', 0.06), i * 65);
    });
  },
  victory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      window.setTimeout(() => this.tone(f, 0.18, 'triangle', 0.075), i * 80);
    });
  }
};

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    /* ignore */
  }
}

class AutoShooterApp {
  constructor() {
    this.engine = new ArenaEngine();
    this.bestScore = loadBest();
    this.keys = new Set();
    this.pointer = { active: false, ox: 0, oy: 0, x: 0, y: 0 };
    this.lastTime = 0;
    this.upgradeRendered = false;
    this.outcomeShown = false;
    this.sdk = null;
    this.sdkStarted = false;
    this.sdkEnded = false;

    this.dom = {
      canvas: document.getElementById('gameCanvas'),
      hpText: document.getElementById('hpText'),
      hpFill: document.getElementById('hpFill'),
      roomText: document.getElementById('roomText'),
      scoreText: document.getElementById('scoreText'),
      bestText: document.getElementById('bestText'),
      roomName: document.getElementById('roomName'),
      roomSub: document.getElementById('roomSub'),
      upgradesChips: document.getElementById('upgradesChips'),
      bossBar: document.getElementById('bossBar'),
      bossName: document.getElementById('bossName'),
      bossFill: document.getElementById('bossFill'),
      restartBtn: document.getElementById('restartBtn'),
      soundBtn: document.getElementById('soundBtn'),
      upgradeOverlay: document.getElementById('upgradeOverlay'),
      upgradeCards: document.getElementById('upgradeCards'),
      resultOverlay: document.getElementById('resultOverlay'),
      resultBadge: document.getElementById('resultBadge'),
      resultTitle: document.getElementById('resultTitle'),
      resScore: document.getElementById('resScore'),
      resRooms: document.getElementById('resRooms'),
      resKills: document.getElementById('resKills'),
      playAgainBtn: document.getElementById('playAgainBtn')
    };

    this.ctx = this.dom.canvas.getContext('2d');
    this.initSDK();
    this.setupCanvas();
    this.bindEvents();
    this.syncHUD();

    this.lastTime = performance.now();
    requestAnimationFrame(t => this.loop(t));
  }

  initSDK() {
    if (typeof window.PlatformGameSDK !== 'function' && !window.platformGame) return;
    try {
      this.sdk = window.platformGame || new window.PlatformGameSDK();
      window.platformGame = this.sdk;
      this.sdk.onReady(() => {
        if (!this.sdkStarted) {
          this.sdkStarted = true;
          this.sdk.start({ game: 'auto-shooter-arena' });
        }
      });
    } catch {
      this.sdk = null;
    }
  }

  setupCanvas() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dom.canvas.width = ARENA.width * this.dpr;
    this.dom.canvas.height = ARENA.height * this.dpr;
  }

  bindEvents() {
    window.addEventListener('keydown', e => {
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (this.engine.status === 'choosing_upgrade') {
        if (k === '1' || k === '2' || k === '3') {
          this.selectUpgrade(Number(k) - 1);
        }
      }
    });
    window.addEventListener('keyup', e => {
      this.keys.delete(e.key.toLowerCase());
    });

    this.dom.canvas.addEventListener('pointerdown', e => {
      this.pointer = { active: true, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
      if (this.sdk && !this.sdkStarted) {
        this.sdkStarted = true;
        this.sdk.start({ game: 'auto-shooter-arena' });
      }
    });
    window.addEventListener('pointermove', e => {
      if (!this.pointer.active) return;
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
    });
    const stopPtr = () => { this.pointer.active = false; };
    window.addEventListener('pointerup', stopPtr);
    window.addEventListener('pointercancel', stopPtr);

    this.dom.restartBtn.addEventListener('click', () => this.restart());
    this.dom.playAgainBtn.addEventListener('click', () => this.restart());
    this.dom.soundBtn.addEventListener('click', () => {
      SOUND.enabled = !SOUND.enabled;
      this.dom.soundBtn.textContent = SOUND.enabled ? '🔊' : '🔇';
    });

    window.addEventListener('resize', () => this.setupCanvas());
  }

  getInputVector() {
    let ix = 0;
    let iy = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) iy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) iy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;

    if (ix !== 0 || iy !== 0) return { x: ix, y: iy };

    if (this.pointer.active) {
      const dx = this.pointer.x - this.pointer.ox;
      const dy = this.pointer.y - this.pointer.oy;
      const d = Math.hypot(dx, dy);
      if (d > 8) {
        const s = Math.min(1, (d - 8) / 36);
        return { x: (dx / d) * s, y: (dy / d) * s };
      }
    }
    return { x: 0, y: 0 };
  }

  restart() {
    this.engine.reset();
    this.upgradeRendered = false;
    this.outcomeShown = false;
    this.sdkEnded = false;
    this.dom.upgradeOverlay.hidden = true;
    this.dom.resultOverlay.hidden = true;
    this.syncHUD();
  }

  selectUpgrade(idx) {
    const upg = this.engine.chooseUpgrade(idx);
    if (!upg) return;
    SOUND.portal();
    this.upgradeRendered = false;
    this.dom.upgradeOverlay.hidden = true;
    this.syncHUD();
  }

  loop(now) {
    const dt = Math.min((now - this.lastTime) / 1000, 0.04);
    this.lastTime = now;

    const input = this.getInputVector();
    const ev = this.engine.step(dt, input.x, input.y);

    if (ev.fired) SOUND.shoot();
    if (ev.enemyHit) SOUND.hit();
    if (ev.enemyKilled) SOUND.kill();
    if (ev.playerHurt) SOUND.hurt();
    if (ev.pickup) SOUND.pickup();
    if (ev.roomCleared) {
      SOUND.portal();
      if (this.sdk && !this.sdkEnded) {
        this.sdk.levelCompleted({ level: this.engine.room.id, score: this.engine.score });
        this.sdk.submitScore({ score: this.engine.score, level: this.engine.room.id });
      }
    }

    if (this.engine.status === 'choosing_upgrade' && !this.upgradeRendered) {
      this.upgradeRendered = true;
      this.renderUpgradeModal();
    }

    if ((this.engine.status === 'victory' || this.engine.status === 'gameover') && !this.outcomeShown) {
      this.outcomeShown = true;
      this.showResultModal();
    }

    this.syncHUD();
    renderArena(this.ctx, this.engine, this.dpr);
    requestAnimationFrame(t => this.loop(t));
  }

  renderUpgradeModal() {
    this.dom.upgradeCards.innerHTML = '';
    this.engine.upgradeChoices.forEach((u, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upg-btn';
      btn.innerHTML = `
        <span class="u-badge" style="background:${u.color}">${u.badge}</span>
        <strong>${u.name}</strong>
        <span class="u-desc">${u.desc}</span>
      `;
      btn.addEventListener('click', () => this.selectUpgrade(idx));
      this.dom.upgradeCards.appendChild(btn);
    });
    this.dom.upgradeOverlay.hidden = false;
  }

  showResultModal() {
    const won = this.engine.status === 'victory';
    if (won) SOUND.victory();
    else SOUND.hurt();

    this.dom.resultBadge.textContent = won ? 'VICTORY' : 'DEFEATED';
    this.dom.resultBadge.className = won ? 'badge badge-cyan' : 'badge badge-red';
    this.dom.resultTitle.textContent = won ? 'Sanctum Conquered!' : 'Fallen in Battle';
    this.dom.resScore.textContent = this.engine.score.toLocaleString('en-US');
    const clearedRooms = won ? ROOMS.length : this.engine.roomIndex + (this.engine.roomCleared ? 1 : 0);
    this.dom.resRooms.textContent = `${clearedRooms} / ${ROOMS.length}`;
    this.dom.resKills.textContent = String(this.engine.kills);
    this.dom.resultOverlay.hidden = false;

    if (this.sdk && !this.sdkEnded) {
      this.sdkEnded = true;
      if (won) {
        this.sdk.complete({ result: 'completed', score: this.engine.score, level: ROOMS.length });
      } else {
        this.sdk.submitScore({ score: this.engine.score, level: this.engine.room.id });
        this.sdk.complete({ result: 'failed', score: this.engine.score, level: this.engine.room.id });
      }
    }
  }

  syncHUD() {
    const p = this.engine.player;
    if (this.engine.score > this.bestScore) {
      this.bestScore = this.engine.score;
      saveBest(this.bestScore);
    }
    this.dom.hpText.textContent = `${p.hp} / ${p.maxHp}`;
    this.dom.hpFill.style.width = `${Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100))}%`;
    this.dom.roomText.textContent = `${this.engine.room.id} / ${ROOMS.length}`;
    this.dom.scoreText.textContent = this.engine.score.toLocaleString('en-US');
    this.dom.bestText.textContent = this.bestScore.toLocaleString('en-US');
    this.dom.roomName.textContent = `${this.engine.room.id}. ${this.engine.room.name}`;
    this.dom.roomSub.textContent = this.engine.room.subtitle;

    // Upgrade chips
    this.dom.upgradesChips.innerHTML = this.engine.chosenUpgrades
      .map(u => `<span class="upg-chip">${u.name}</span>`)
      .join('');

    // Boss HP bar
    const boss = this.engine.enemies.find(e => isBossEnemy(e));
    if (boss) {
      this.dom.bossBar.hidden = false;
      this.dom.bossName.textContent = boss.name.toUpperCase();
      this.dom.bossFill.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      this.dom.bossBar.hidden = true;
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__autoShooter = new AutoShooterApp();
});
