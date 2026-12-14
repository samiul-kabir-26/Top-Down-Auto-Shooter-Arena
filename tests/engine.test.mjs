import assert from 'node:assert/strict';
import { ARENA, ROOMS } from '../js/rooms.js';
import { ArenaEngine, ENEMY_SPECS, spikePhaseState, isBossEnemy } from '../js/engine.js';

let checks = 0;
const ok = (cond, msg) => {
  assert.ok(cond, msg);
  checks += 1;
};

// 1. Validate 20 rooms & bosses at 5, 10, 15, 20
ok(ROOMS.length === 20, '20 creative rooms defined');
[5, 10, 15, 20].forEach(lvl => {
  const room = ROOMS[lvl - 1];
  ok(room.enemies.some(e => ENEMY_SPECS[e.type]?.isBoss), `Level ${lvl} includes a Boss`);
});

// Boss HP escalates across levels 5, 10, 15, 20
ok(ENEMY_SPECS.boss_clockwork.hp < ENEMY_SPECS.boss_hydra.hp, 'Boss 10 HP > Boss 5 HP');
ok(ENEMY_SPECS.boss_hydra.hp < ENEMY_SPECS.boss_archon.hp, 'Boss 15 HP > Boss 10 HP');
ok(ENEMY_SPECS.boss_archon.hp < ENEMY_SPECS.boss.hp, 'Boss 20 HP > Boss 15 HP');

// 2. Nerfed player base stats
const engine = new ArenaEngine();
ok(engine.stats.damage === 19 && engine.stats.attackRate === 2.25 && engine.stats.moveSpeed === 198, 'Player base stats tuned/nerfed');

// 3. Auto-fire fires when standing still, does NOT fire while moving
const moveEv = engine.step(0.35, 1, 0);
ok(moveEv.fired === false, 'Does not fire while moving');

engine.player.fireCooldown = 0;
const standEv = engine.step(0.05, 0, 0);
ok(standEv.fired === true && engine.playerBolts.length > 0, 'Auto-fires when standing still');

// 4. Clearing Room 1 opens portal and triggers 3 upgrade choices
engine.enemies = [];
const clearEv = engine.step(0.016, 0, 0);
ok(clearEv.roomCleared === true && engine.roomCleared === true, 'Clearing enemies unlocks portal');

engine.player.x = ARENA.portalX;
engine.player.y = ARENA.portalY;
const portalEv = engine.step(0.016, 0, 0);
ok(portalEv.enteredPortal === true, 'Entering portal triggers transition');
ok(engine.status === 'choosing_upgrade' && engine.upgradeChoices.length === 3, 'Offers 3 upgrade choices');

const chosen = engine.chooseUpgrade(0);
ok(chosen !== null && engine.status === 'playing' && engine.roomIndex === 1, 'Choosing upgrade advances to Room 2');

// 5. Bosses execute distinct patterns (Clockwork at 5, Hydra bombs at 10, Archon meteors at 15, Overlord at 20)
engine.loadRoom(14); // Level 15: Inferno Archon
const archon = engine.enemies.find(e => isBossEnemy(e));
ok(archon && archon.name === 'Inferno Archon', 'Level 15 spawns Inferno Archon');
archon.bossPhase = 1;
engine.executeBossPattern(archon);
ok(engine.bombs.length === 3, 'Inferno Archon drops 3 meteor bombs');

// 6. Spike phase cycles cleanly
ok(spikePhaseState(0.5, 0) === 'safe', 'Spike starts safe');
ok(spikePhaseState(2.5, 0) === 'warn', 'Spike warns before activating');
ok(spikePhaseState(3.2, 0) === 'active', 'Spike activates on schedule');

console.log(`Auto-Shooter Arena engine tests passed (${checks} checks).`);
