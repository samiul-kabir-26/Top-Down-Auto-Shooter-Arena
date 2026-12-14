export const ARENA = {
  width: 560,
  height: 680,
  wall: 28,
  portalX: 280,
  portalY: 54,
  spawnX: 280,
  spawnY: 590
};

export const ROOMS = [
  {
    id: 1,
    name: 'Stone Courtyard',
    subtitle: 'Move to dodge · Stop to auto-fire',
    theme: { floorA: '#1c2432', floorB: '#212b3b', trim: '#3b4b66', glow: '#38bdf8' },
    obstacles: [
      { x: 140, y: 295, w: 68, h: 68, kind: 'pillar' },
      { x: 352, y: 295, w: 68, h: 68, kind: 'pillar' }
    ],
    hazards: [],
    enemies: [
      { type: 'slime', x: 150, y: 170 },
      { type: 'slime', x: 410, y: 170 },
      { type: 'imp', x: 280, y: 145 },
      { type: 'slime', x: 280, y: 265 }
    ]
  },
  {
    id: 2,
    name: 'Twin Chokepoints',
    subtitle: 'Watch the crimson aim lasers',
    theme: { floorA: '#1d2536', floorB: '#242e42', trim: '#4b5a78', glow: '#34d399' },
    obstacles: [
      { x: 96, y: 340, w: 112, h: 48, kind: 'wall' },
      { x: 352, y: 340, w: 112, h: 48, kind: 'wall' },
      { x: 250, y: 220, w: 60, h: 60, kind: 'crate' }
    ],
    hazards: [],
    enemies: [
      { type: 'imp', x: 120, y: 145 },
      { type: 'imp', x: 440, y: 145 },
      { type: 'charger', x: 280, y: 140 },
      { type: 'slime', x: 170, y: 260 },
      { type: 'slime', x: 390, y: 260 }
    ]
  },
  {
    id: 3,
    name: 'Molten Bridges',
    subtitle: 'Shoot across lava pools · Stay on stone!',
    theme: { floorA: '#241e22', floorB: '#2c2429', trim: '#7c4338', glow: '#fb923c' },
    obstacles: [
      { x: 250, y: 265, w: 60, h: 60, kind: 'pillar' }
    ],
    hazards: [
      { x: 90, y: 245, w: 115, h: 155, kind: 'lava' },
      { x: 355, y: 245, w: 115, h: 155, kind: 'lava' }
    ],
    enemies: [
      { type: 'imp', x: 145, y: 145 },
      { type: 'imp', x: 415, y: 145 },
      { type: 'slime', x: 280, y: 170 },
      { type: 'bomber', x: 145, y: 455 },
      { type: 'bomber', x: 415, y: 455 }
    ]
  },
  {
    id: 4,
    name: 'Spike Clockwork',
    subtitle: 'Time your dash across cycling floor spikes',
    theme: { floorA: '#1e2630', floorB: '#252f3b', trim: '#53687e', glow: '#2dd4bf' },
    obstacles: [
      { x: 145, y: 205, w: 56, h: 56, kind: 'crate' },
      { x: 359, y: 205, w: 56, h: 56, kind: 'crate' },
      { x: 145, y: 420, w: 56, h: 56, kind: 'crate' },
      { x: 359, y: 420, w: 56, h: 56, kind: 'crate' }
    ],
    hazards: [
      { x: 235, y: 285, w: 90, h: 90, kind: 'spikes', phase: 0 },
      { x: 80, y: 300, w: 72, h: 72, kind: 'spikes', phase: 1.8 },
      { x: 408, y: 300, w: 72, h: 72, kind: 'spikes', phase: 1.8 },
      { x: 248, y: 475, w: 64, h: 48, kind: 'boost' }
    ],
    enemies: [
      { type: 'charger', x: 130, y: 130 },
      { type: 'charger', x: 430, y: 130 },
      { type: 'bomber', x: 280, y: 165 },
      { type: 'slime', x: 130, y: 340 },
      { type: 'slime', x: 430, y: 340 }
    ]
  },
  {
    id: 5,
    name: 'Clockwork Sanctum',
    subtitle: 'BOSS 1: The Clockwork Titan',
    theme: { floorA: '#1d2433', floorB: '#232c3f', trim: '#7c6f3e', glow: '#facc15' },
    obstacles: [
      { x: 120, y: 255, w: 56, h: 56, kind: 'pillar' },
      { x: 384, y: 255, w: 56, h: 56, kind: 'pillar' },
      { x: 120, y: 440, w: 56, h: 56, kind: 'pillar' },
      { x: 384, y: 440, w: 56, h: 56, kind: 'pillar' }
    ],
    hazards: [
      { x: 56, y: 345, w: 48, h: 48, kind: 'boost' },
      { x: 456, y: 345, w: 48, h: 48, kind: 'boost' }
    ],
    enemies: [
      { type: 'boss_clockwork', x: 280, y: 175 },
      { type: 'slime', x: 110, y: 125 },
      { type: 'slime', x: 450, y: 125 }
    ]
  },
  {
    id: 6,
    name: 'Arcane Clocktower',
    subtitle: 'Destroy the rotating crystal turrets!',
    theme: { floorA: '#1f2238', floorB: '#272b47', trim: '#56619e', glow: '#38bdf8' },
    obstacles: [
      { x: 248, y: 310, w: 64, h: 64, kind: 'pillar' },
      { x: 105, y: 430, w: 54, h: 54, kind: 'pillar' },
      { x: 401, y: 430, w: 54, h: 54, kind: 'pillar' }
    ],
    hazards: [
      { x: 80, y: 295, w: 56, h: 56, kind: 'boost' },
      { x: 424, y: 295, w: 56, h: 56, kind: 'boost' }
    ],
    enemies: [
      { type: 'turret', x: 145, y: 185 },
      { type: 'turret', x: 415, y: 185 },
      { type: 'mage', x: 280, y: 140 },
      { type: 'slime', x: 180, y: 290 },
      { type: 'slime', x: 380, y: 290 }
    ]
  },
  {
    id: 7,
    name: 'Acid Catacombs',
    subtitle: 'Toxic vats & exploding bomber beetles',
    theme: { floorA: '#1a2722', floorB: '#20302a', trim: '#3b735a', glow: '#4ade80' },
    obstacles: [
      { x: 245, y: 205, w: 70, h: 54, kind: 'wall' },
      { x: 245, y: 410, w: 70, h: 54, kind: 'wall' }
    ],
    hazards: [
      { x: 215, y: 295, w: 130, h: 80, kind: 'acid' },
      { x: 64, y: 195, w: 65, h: 110, kind: 'acid' },
      { x: 431, y: 195, w: 65, h: 110, kind: 'acid' }
    ],
    enemies: [
      { type: 'mage', x: 130, y: 135 },
      { type: 'mage', x: 430, y: 135 },
      { type: 'bomber', x: 145, y: 340 },
      { type: 'bomber', x: 415, y: 340 },
      { type: 'imp', x: 280, y: 130 }
    ]
  },
  {
    id: 8,
    name: 'Crossfire Vault',
    subtitle: 'Weave between pillars & spread volleys',
    theme: { floorA: '#231e33', floorB: '#2b243f', trim: '#5b4c7a', glow: '#a78bfa' },
    obstacles: [
      { x: 155, y: 215, w: 58, h: 58, kind: 'pillar' },
      { x: 347, y: 215, w: 58, h: 58, kind: 'pillar' },
      { x: 155, y: 425, w: 58, h: 58, kind: 'pillar' },
      { x: 347, y: 425, w: 58, h: 58, kind: 'pillar' }
    ],
    hazards: [
      { x: 252, y: 320, w: 56, h: 56, kind: 'boost' }
    ],
    enemies: [
      { type: 'mage', x: 120, y: 135 },
      { type: 'mage', x: 440, y: 135 },
      { type: 'charger', x: 280, y: 165 },
      { type: 'turret', x: 280, y: 260 },
      { type: 'imp', x: 105, y: 325 },
      { type: 'imp', x: 455, y: 325 }
    ]
  },
  {
    id: 9,
    name: 'Ember Labyrinth',
    subtitle: 'Ride speed runes past lava & spike traps',
    theme: { floorA: '#291f1d', floorB: '#332623', trim: '#874939', glow: '#f97316' },
    obstacles: [
      { x: 125, y: 250, w: 56, h: 56, kind: 'crate' },
      { x: 379, y: 250, w: 56, h: 56, kind: 'crate' },
      { x: 248, y: 365, w: 64, h: 56, kind: 'wall' }
    ],
    hazards: [
      { x: 195, y: 235, w: 170, h: 68, kind: 'lava' },
      { x: 86, y: 390, w: 72, h: 72, kind: 'spikes', phase: 0.5 },
      { x: 402, y: 390, w: 72, h: 72, kind: 'spikes', phase: 2.1 },
      { x: 248, y: 475, w: 64, h: 46, kind: 'boost' }
    ],
    enemies: [
      { type: 'turret', x: 280, y: 145 },
      { type: 'charger', x: 120, y: 145 },
      { type: 'charger', x: 440, y: 145 },
      { type: 'bomber', x: 145, y: 345 },
      { type: 'bomber', x: 415, y: 345 }
    ]
  },
  {
    id: 10,
    name: 'Venom Marsh',
    subtitle: 'BOSS 2: The Venom Hydra',
    theme: { floorA: '#172620', floorB: '#1d3028', trim: '#2f855a', glow: '#4ade80' },
    obstacles: [
      { x: 125, y: 235, w: 54, h: 54, kind: 'pillar' },
      { x: 381, y: 235, w: 54, h: 54, kind: 'pillar' },
      { x: 253, y: 445, w: 54, h: 54, kind: 'crate' }
    ],
    hazards: [
      { x: 64, y: 315, w: 92, h: 86, kind: 'acid' },
      { x: 404, y: 315, w: 92, h: 86, kind: 'acid' },
      { x: 252, y: 325, w: 56, h: 48, kind: 'boost' }
    ],
    enemies: [
      { type: 'boss_hydra', x: 280, y: 170 },
      { type: 'imp', x: 110, y: 125 },
      { type: 'imp', x: 450, y: 125 }
    ]
  },
  {
    id: 11,
    name: 'Twin Crucible',
    subtitle: 'Diagonal magma channels & charging skeletons',
    theme: { floorA: '#281e1c', floorB: '#312523', trim: '#8c3d2d', glow: '#fb923c' },
    obstacles: [
      { x: 248, y: 300, w: 64, h: 64, kind: 'pillar' },
      { x: 105, y: 195, w: 52, h: 52, kind: 'crate' },
      { x: 403, y: 430, w: 52, h: 52, kind: 'crate' }
    ],
    hazards: [
      { x: 105, y: 365, w: 96, h: 96, kind: 'lava' },
      { x: 359, y: 190, w: 96, h: 96, kind: 'lava' },
      { x: 410, y: 320, w: 54, h: 54, kind: 'boost' },
      { x: 96, y: 280, w: 54, h: 54, kind: 'boost' }
    ],
    enemies: [
      { type: 'charger', x: 170, y: 135 },
      { type: 'charger', x: 390, y: 135 },
      { type: 'bomber', x: 280, y: 185 },
      { type: 'mage', x: 120, y: 495 },
      { type: 'imp', x: 440, y: 380 }
    ]
  },
  {
    id: 12,
    name: 'Laser Gallery',
    subtitle: 'Long stone bunkers vs firing squad',
    theme: { floorA: '#1b2333', floorB: '#212b3e', trim: '#4b5e85', glow: '#fb7185' },
    obstacles: [
      { x: 100, y: 230, w: 135, h: 40, kind: 'wall' },
      { x: 325, y: 230, w: 135, h: 40, kind: 'wall' },
      { x: 165, y: 405, w: 230, h: 42, kind: 'wall' }
    ],
    hazards: [
      { x: 60, y: 400, w: 56, h: 56, kind: 'boost' },
      { x: 444, y: 400, w: 56, h: 56, kind: 'boost' }
    ],
    enemies: [
      { type: 'imp', x: 95, y: 130 },
      { type: 'imp', x: 220, y: 130 },
      { type: 'imp', x: 340, y: 130 },
      { type: 'imp', x: 465, y: 130 },
      { type: 'turret', x: 280, y: 325 },
      { type: 'charger', x: 140, y: 325 }
    ]
  },
  {
    id: 13,
    name: 'Minefield Pit',
    subtitle: 'Floor spikes & explosive bomber beetles',
    theme: { floorA: '#22212b', floorB: '#2a2936', trim: '#6b537a', glow: '#f59e0b' },
    obstacles: [
      { x: 248, y: 295, w: 64, h: 64, kind: 'crate' }
    ],
    hazards: [
      { x: 120, y: 215, w: 80, h: 80, kind: 'spikes', phase: 0 },
      { x: 360, y: 215, w: 80, h: 80, kind: 'spikes', phase: 1.9 },
      { x: 120, y: 380, w: 80, h: 80, kind: 'spikes', phase: 1.9 },
      { x: 360, y: 380, w: 80, h: 80, kind: 'spikes', phase: 0 }
    ],
    enemies: [
      { type: 'bomber', x: 110, y: 135 },
      { type: 'bomber', x: 450, y: 135 },
      { type: 'bomber', x: 110, y: 495 },
      { type: 'bomber', x: 450, y: 495 },
      { type: 'mage', x: 280, y: 135 },
      { type: 'mage', x: 280, y: 230 }
    ]
  },
  {
    id: 14,
    name: 'Frost & Fire',
    subtitle: 'Dual elemental pools & twin arcane turrets',
    theme: { floorA: '#1d2230', floorB: '#252b3d', trim: '#52658f', glow: '#38bdf8' },
    obstacles: [
      { x: 250, y: 195, w: 60, h: 56, kind: 'pillar' },
      { x: 250, y: 420, w: 60, h: 56, kind: 'pillar' }
    ],
    hazards: [
      { x: 80, y: 270, w: 120, h: 125, kind: 'lava' },
      { x: 360, y: 270, w: 120, h: 125, kind: 'acid' },
      { x: 252, y: 305, w: 56, h: 56, kind: 'boost' }
    ],
    enemies: [
      { type: 'turret', x: 140, y: 160 },
      { type: 'turret', x: 420, y: 160 },
      { type: 'charger', x: 120, y: 455 },
      { type: 'charger', x: 440, y: 455 },
      { type: 'mage', x: 280, y: 120 }
    ]
  },
  {
    id: 15,
    name: 'Inferno Forge',
    subtitle: 'BOSS 3: The Inferno Archon',
    theme: { floorA: '#2b1919', floorB: '#361f1f', trim: '#99382b', glow: '#f97316' },
    obstacles: [
      { x: 130, y: 245, w: 54, h: 54, kind: 'pillar' },
      { x: 376, y: 245, w: 54, h: 54, kind: 'pillar' },
      { x: 130, y: 435, w: 54, h: 54, kind: 'pillar' },
      { x: 376, y: 435, w: 54, h: 54, kind: 'pillar' }
    ],
    hazards: [
      { x: 48, y: 230, w: 46, h: 190, kind: 'lava' },
      { x: 466, y: 230, w: 46, h: 190, kind: 'lava' },
      { x: 250, y: 485, w: 60, h: 44, kind: 'boost' }
    ],
    enemies: [
      { type: 'boss_archon', x: 280, y: 170 },
      { type: 'bomber', x: 130, y: 125 },
      { type: 'bomber', x: 430, y: 125 }
    ]
  },
  {
    id: 16,
    name: 'Shattered Pillars',
    subtitle: 'Dense stone maze with ambush chargers',
    theme: { floorA: '#1d222c', floorB: '#242a36', trim: '#4f5d75', glow: '#a78bfa' },
    obstacles: [
      { x: 125, y: 195, w: 56, h: 56, kind: 'pillar' },
      { x: 379, y: 195, w: 56, h: 56, kind: 'pillar' },
      { x: 252, y: 310, w: 56, h: 56, kind: 'pillar' },
      { x: 125, y: 430, w: 56, h: 56, kind: 'pillar' },
      { x: 379, y: 430, w: 56, h: 56, kind: 'pillar' }
    ],
    hazards: [
      { x: 244, y: 215, w: 72, h: 64, kind: 'spikes', phase: 1.0 }
    ],
    enemies: [
      { type: 'charger', x: 95, y: 125 },
      { type: 'charger', x: 465, y: 125 },
      { type: 'mage', x: 280, y: 125 },
      { type: 'bomber', x: 120, y: 325 },
      { type: 'bomber', x: 440, y: 325 },
      { type: 'imp', x: 210, y: 410 },
      { type: 'imp', x: 350, y: 410 }
    ]
  },
  {
    id: 17,
    name: 'Turret Citadel',
    subtitle: 'Four crystal obelisks lock down the hall',
    theme: { floorA: '#1a2335', floorB: '#202b42', trim: '#3b6491', glow: '#38bdf8' },
    obstacles: [
      { x: 175, y: 300, w: 54, h: 54, kind: 'crate' },
      { x: 331, y: 300, w: 54, h: 54, kind: 'crate' }
    ],
    hazards: [
      { x: 244, y: 295, w: 72, h: 72, kind: 'spikes', phase: 0 },
      { x: 64, y: 305, w: 52, h: 52, kind: 'boost' },
      { x: 444, y: 305, w: 52, h: 52, kind: 'boost' }
    ],
    enemies: [
      { type: 'turret', x: 135, y: 165 },
      { type: 'turret', x: 425, y: 165 },
      { type: 'turret', x: 135, y: 445 },
      { type: 'turret', x: 425, y: 445 },
      { type: 'mage', x: 280, y: 135 },
      { type: 'charger', x: 280, y: 215 }
    ]
  },
  {
    id: 18,
    name: 'Toxic Gauntlet',
    subtitle: 'Acid trenches & relentless crossfire',
    theme: { floorA: '#182421', floorB: '#1f2e2a', trim: '#38705e', glow: '#34d399' },
    obstacles: [
      { x: 245, y: 265, w: 70, h: 64, kind: 'wall' },
      { x: 100, y: 455, w: 68, h: 44, kind: 'wall' },
      { x: 392, y: 455, w: 68, h: 44, kind: 'wall' }
    ],
    hazards: [
      { x: 84, y: 225, w: 96, h: 170, kind: 'acid' },
      { x: 380, y: 225, w: 96, h: 170, kind: 'acid' },
      { x: 252, y: 375, w: 56, h: 56, kind: 'boost' }
    ],
    enemies: [
      { type: 'mage', x: 130, y: 135 },
      { type: 'mage', x: 430, y: 135 },
      { type: 'imp', x: 280, y: 130 },
      { type: 'charger', x: 215, y: 205 },
      { type: 'charger', x: 345, y: 205 },
      { type: 'bomber', x: 140, y: 415 },
      { type: 'bomber', x: 420, y: 415 }
    ]
  },
  {
    id: 19,
    name: 'Chaos Hall',
    subtitle: 'One final gauntlet before the Overlord!',
    theme: { floorA: '#261e26', floorB: '#2f242f', trim: '#784664', glow: '#f43f5e' },
    obstacles: [
      { x: 140, y: 220, w: 56, h: 56, kind: 'pillar' },
      { x: 364, y: 220, w: 56, h: 56, kind: 'pillar' },
      { x: 252, y: 335, w: 56, h: 56, kind: 'crate' },
      { x: 140, y: 445, w: 56, h: 56, kind: 'pillar' },
      { x: 364, y: 445, w: 56, h: 56, kind: 'pillar' }
    ],
    hazards: [
      { x: 236, y: 210, w: 88, h: 72, kind: 'lava' },
      { x: 64, y: 325, w: 68, h: 68, kind: 'spikes', phase: 0 },
      { x: 428, y: 325, w: 68, h: 68, kind: 'spikes', phase: 1.9 },
      { x: 252, y: 465, w: 56, h: 48, kind: 'boost' }
    ],
    enemies: [
      { type: 'turret', x: 120, y: 130 },
      { type: 'turret', x: 440, y: 130 },
      { type: 'mage', x: 280, y: 130 },
      { type: 'charger', x: 95, y: 285 },
      { type: 'charger', x: 465, y: 285 },
      { type: 'bomber', x: 215, y: 405 },
      { type: 'bomber', x: 345, y: 405 }
    ]
  },
  {
    id: 20,
    name: 'Obsidian Throne',
    subtitle: 'FINAL BOSS: The Obsidian Overlord',
    theme: { floorA: '#211419', floorB: '#2b1920', trim: '#8f3045', glow: '#f43f5e' },
    obstacles: [
      { x: 110, y: 245, w: 54, h: 54, kind: 'pillar' },
      { x: 396, y: 245, w: 54, h: 54, kind: 'pillar' },
      { x: 110, y: 445, w: 54, h: 54, kind: 'pillar' },
      { x: 396, y: 445, w: 54, h: 54, kind: 'pillar' }
    ],
    hazards: [
      { x: 56, y: 345, w: 48, h: 48, kind: 'boost' },
      { x: 456, y: 345, w: 48, h: 48, kind: 'boost' },
      { x: 245, y: 315, w: 70, h: 70, kind: 'spikes', phase: 0.4 }
    ],
    enemies: [
      { type: 'boss', x: 280, y: 180 },
      { type: 'turret', x: 95, y: 120 },
      { type: 'turret', x: 465, y: 120 }
    ]
  }
];
