export const UPGRADES = [
  {
    id: 'multishot',
    name: 'Twin Volley',
    badge: 'OFFENSE',
    color: '#38bdf8',
    desc: 'Fire +1 extra arrow forward (arrows deal 92% damage).',
    apply(stats) {
      stats.frontArrows += 1;
      stats.damage = Math.max(10, Math.round(stats.damage * 0.92));
    }
  },
  {
    id: 'diagonal',
    name: 'Spread Shot',
    badge: 'OFFENSE',
    color: '#a78bfa',
    desc: 'Add 2 diagonal side bolts to every volley.',
    apply(stats) {
      stats.diagonalArrows += 1;
    }
  },
  {
    id: 'ricochet',
    name: 'Wall Ricochet',
    badge: 'TRICK',
    color: '#facc15',
    desc: 'Arrows bounce off dungeon walls (+1 bounce).',
    apply(stats) {
      stats.bounces += 1;
    }
  },
  {
    id: 'pierce',
    name: 'Piercing Bolts',
    badge: 'TRICK',
    color: '#fb7185',
    desc: 'Arrows pierce through +1 extra enemy.',
    apply(stats) {
      stats.pierce += 1;
    }
  },
  {
    id: 'haste',
    name: 'Rapid Draw',
    badge: 'SPEED',
    color: '#34d399',
    desc: 'Increase auto-fire attack speed by 18%.',
    apply(stats) {
      stats.attackRate *= 1.18;
    }
  },
  {
    id: 'power',
    name: 'Sunfire Tips',
    badge: 'POWER',
    color: '#f97316',
    desc: '+22% arrow damage and +8% critical hit chance.',
    apply(stats) {
      stats.damage = Math.round(stats.damage * 1.22);
      stats.critChance = Math.min(0.6, stats.critChance + 0.08);
    }
  },
  {
    id: 'swift',
    name: 'Wind Boots',
    badge: 'MOBILITY',
    color: '#2dd4bf',
    desc: '+14% movement speed and restore 25 HP.',
    apply(stats, player) {
      stats.moveSpeed *= 1.14;
      player.hp = Math.min(player.maxHp, player.hp + 25);
    }
  },
  {
    id: 'vitality',
    name: 'Blood Ruby',
    badge: 'SURVIVAL',
    color: '#f43f5e',
    desc: '+20 Max HP, heal +30 HP, and +2 HP on kills.',
    apply(stats, player) {
      player.maxHp += 20;
      player.hp = Math.min(player.maxHp, player.hp + 30);
      stats.lifeOnKill += 2;
    }
  }
];

export function pickUpgradeChoices(count = 3) {
  const pool = UPGRADES.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
