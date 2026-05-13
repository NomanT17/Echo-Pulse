export const zones = [
  {
    name:       'The Cave',
    background: '#0a0a0f',
    pingConfig: { color: '120, 200, 255', maxRadius: 320, revealTime: 1.4 },
    playerStart: { x: 0.1, y: 0.5 },  
    exitZone:    { x: 0.9, y: 0.5, radius: 24 },
    walls: [
      { x: 0.2, y: 0.1, w: 0.05, h: 0.4 },
      { x: 0.4, y: 0.4, w: 0.05, h: 0.5 },
      { x: 0.6, y: 0.1, w: 0.05, h: 0.4 },
      { x: 0.75, y: 0.3, w: 0.05, h: 0.45 },
    ],
    collectibles: [
      { x: 0.3, y: 0.3, type: 'gem',   value: 200 },
      { x: 0.5, y: 0.7, type: 'gem',   value: 200 },
      { x: 0.7, y: 0.2, type: 'bonus', value: 500 },
    ],
    enemies: [
      { x: 0.5, y: 0.3, type: 'patrol', speed: 60, path: [
        { x: 0.5, y: 0.2 }, { x: 0.5, y: 0.7 }
      ]},
    ],
  },

  {
    name: 'Ocean Trench',
    background: '#050a14',
    pingConfig: { color: '60, 160, 255', maxRadius: 280, revealTime: 1.2 },
    playerStart: { x: 0.1, y: 0.5 },
    exitZone: { x: 0.9, y: 0.5, radius: 24 },
    walls: [
      { x: 0.15, y: 0.0, w: 0.04, h: 0.5 },
      { x: 0.15, y: 0.6, w: 0.04, h: 0.4 },
      { x: 0.35, y: 0.2, w: 0.04, h: 0.6 },
      { x: 0.55, y: 0.0, w: 0.04, h: 0.3 },
      { x: 0.55, y: 0.5, w: 0.04, h: 0.5 },
      { x: 0.72, y: 0.1, w: 0.04, h: 0.7 },
    ],
    collectibles: [
      { x: 0.25, y: 0.8, type: 'gem', value: 200 },
      { x: 0.45, y: 0.1, type: 'gem', value: 200 },
      { x: 0.65, y: 0.5, type: 'gem', value: 200 },
      { x: 0.85, y: 0.2, type: 'bonus', value: 600 },
    ],
    enemies: [
      { x: 0.3, y: 0.5, type: 'patrol', speed: 70, path: [
        { x: 0.2, y: 0.8 }, { x: 0.3, y: 0.15 }
      ]},
      { x: 0.6, y: 0.3, type: 'patrol', speed: 70, path: [
        { x: 0.58, y: 0.1 }, { x: 0.62, y: 0.45 }
      ]},
    ],
  },

  {
    name: 'Mine Shaft',
    background: '#0e0a06',
    pingConfig: { color: '255, 180, 60', maxRadius: 260, revealTime: 1.1, speed: 220 },
    playerStart: { x: 0.1, y: 0.9 },
    exitZone: { x: 0.9, y: 0.1, radius: 24 },
    walls: [
      { x: 0.0,  y: 0.75, w: 0.4,  h: 0.03 },
      { x: 0.5,  y: 0.75, w: 0.5,  h: 0.03 },
      { x: 0.1,  y: 0.55, w: 0.5,  h: 0.03 },
      { x: 0.7,  y: 0.55, w: 0.3,  h: 0.03 },
      { x: 0.0,  y: 0.35, w: 0.3,  h: 0.03 },
      { x: 0.4,  y: 0.35, w: 0.6,  h: 0.03 },
      { x: 0.0,  y: 0.15, w: 0.7,  h: 0.03 },
    ],
    collectibles: [
      { x: 0.45, y: 0.72, type: 'gem',   value: 250 },
      { x: 0.65, y: 0.52, type: 'gem',   value: 250 },
      { x: 0.35, y: 0.32, type: 'gem',   value: 250 },
      { x: 0.8,  y: 0.12, type: 'bonus', value: 700 },
    ],
    enemies: [
      { x: 0.3,  y: 0.73, type: 'patrol', speed: 80, path: [
        { x: 0.05, y: 0.73 }, { x: 0.38, y: 0.73 }
      ]},
      { x: 0.75, y: 0.53, type: 'patrol', speed: 80, path: [
        { x: 0.52, y: 0.53 }, { x: 0.95, y: 0.53 }
      ]},
    ],
  },

  {
    name: 'Haunted Library',
    background: '#0c0810',
    pingConfig: { color: '180, 100, 255', maxRadius: 300, revealTime: 1.0, speed: 200 },
    playerStart: { x: 0.05, y: 0.5 },
    exitZone: { x: 0.95, y: 0.5, radius: 24 },
    walls: [
      { x: 0.2,  y: 0.0,  w: 0.03, h: 0.35 },
      { x: 0.2,  y: 0.5,  w: 0.03, h: 0.5  },
      { x: 0.38, y: 0.15, w: 0.03, h: 0.7  },
      { x: 0.55, y: 0.0,  w: 0.03, h: 0.45 },
      { x: 0.55, y: 0.55, w: 0.03, h: 0.45 },
      { x: 0.72, y: 0.2,  w: 0.03, h: 0.3  },
      { x: 0.72, y: 0.6,  w: 0.03, h: 0.4  },
    ],
    collectibles: [
      { x: 0.29, y: 0.42, type: 'gem',   value: 300 },
      { x: 0.47, y: 0.1,  type: 'gem',   value: 300 },
      { x: 0.64, y: 0.75, type: 'gem',   value: 300 },
      { x: 0.85, y: 0.35, type: 'bonus', value: 800 },
    ],
    enemies: [
      { x: 0.29, y: 0.5, type: 'chase', speed: 55 },
      { x: 0.65, y: 0.3, type: 'patrol', speed: 85, path: [
        { x: 0.58, y: 0.0 }, { x: 0.58, y: 0.5 }
      ]},
    ],
  },

  {
    name: 'Space Station',
    background: '#05080f',
    pingConfig: { color: '100, 255, 200', maxRadius: 350, revealTime: 0.9, speed: 280 },
    playerStart: { x: 0.5, y: 0.9 },
    exitZone: { x: 0.5, y: 0.05, radius: 28 },
    walls: [
      { x: 0.1,  y: 0.4, w: 0.2,  h: 0.04 },
      { x: 0.7,  y: 0.4, w: 0.2,  h: 0.04 },
      { x: 0.4,  y: 0.1, w: 0.04, h: 0.2  },
      { x: 0.56, y: 0.1, w: 0.04, h: 0.2  },
      { x: 0.1,  y: 0.6, w: 0.15, h: 0.04 },
      { x: 0.75, y: 0.6, w: 0.15, h: 0.04 },
      { x: 0.3,  y: 0.3, w: 0.04, h: 0.35 },
      { x: 0.66, y: 0.3, w: 0.04, h: 0.35 },
    ],
    collectibles: [
      { x: 0.18, y: 0.5,  type: 'gem',   value: 300 },
      { x: 0.82, y: 0.5,  type: 'gem',   value: 300 },
      { x: 0.5,  y: 0.5,  type: 'gem',   value: 300 },
      { x: 0.5,  y: 0.22, type: 'bonus', value: 900 },
    ],
    enemies: [
      { x: 0.5,  y: 0.4, type: 'chase', speed: 65 },
      { x: 0.18, y: 0.3, type: 'patrol', speed: 90, path: [
        { x: 0.12, y: 0.2 }, { x: 0.27, y: 0.38 }
      ]},
      { x: 0.82, y: 0.3, type: 'patrol', speed: 90, path: [
        { x: 0.73, y: 0.2 }, { x: 0.88, y: 0.38 }
      ]},
    ],
  },

  {
    name: 'Lava Tunnels',
    background: '#100502',
    pingConfig: { color: '255, 100, 30', maxRadius: 240, revealTime: 0.8, speed: 260 },
    playerStart: { x: 0.05, y: 0.5 },
    exitZone: { x: 0.95, y: 0.5, radius: 24 },
    walls: [
      { x: 0.1,  y: 0.0,  w: 0.03, h: 0.38 },
      { x: 0.1,  y: 0.52, w: 0.03, h: 0.48 },
      { x: 0.25, y: 0.15, w: 0.03, h: 0.35 },
      { x: 0.25, y: 0.6,  w: 0.03, h: 0.4  },
      { x: 0.4,  y: 0.0,  w: 0.03, h: 0.42 },
      { x: 0.4,  y: 0.56, w: 0.03, h: 0.44 },
      { x: 0.55, y: 0.1,  w: 0.03, h: 0.38 },
      { x: 0.55, y: 0.58, w: 0.03, h: 0.42 },
      { x: 0.7,  y: 0.0,  w: 0.03, h: 0.4  },
      { x: 0.7,  y: 0.55, w: 0.03, h: 0.45 },
      { x: 0.82, y: 0.1,  w: 0.03, h: 0.3  },
      { x: 0.82, y: 0.6,  w: 0.03, h: 0.4  },
    ],
    collectibles: [
      { x: 0.18, y: 0.5,  type: 'gem', value: 350 },
      { x: 0.33, y: 0.5,  type: 'gem', value: 350 },
      { x: 0.48, y: 0.5,  type: 'gem', value: 350 },
      { x: 0.63, y: 0.5,  type: 'gem', value: 350 },
      { x: 0.78, y: 0.5,  type: 'bonus', value: 1000 },
    ],
    enemies: [
      { x: 0.18, y: 0.3, type: 'patrol', speed: 95, path: [
        { x: 0.13, y: 0.45 }, { x: 0.23, y: 0.12 }
      ]},
      { x: 0.48, y: 0.3, type: 'chase', speed: 70 },
      { x: 0.76, y: 0.3, type: 'patrol', speed: 95, path: [
        { x: 0.72, y: 0.08 }, { x: 0.80, y: 0.52 }
      ]},
    ],
  },

  {
    name: 'The Final Void',
    background: '#000005',
    pingConfig: { color: '200, 200, 255', maxRadius: 220, revealTime: 0.7, speed: 250 },
    playerStart: { x: 0.08, y: 0.5 },
    exitZone: { x: 0.92, y: 0.5, radius: 28 },
    walls: [
      { x: 0.18, y: 0.0,  w: 0.03, h: 0.6  },
      { x: 0.18, y: 0.72, w: 0.03, h: 0.28 },
      { x: 0.32, y: 0.28, w: 0.03, h: 0.72 },
      { x: 0.46, y: 0.0,  w: 0.03, h: 0.5  },
      { x: 0.46, y: 0.62, w: 0.03, h: 0.38 },
      { x: 0.6,  y: 0.1,  w: 0.03, h: 0.55 },
      { x: 0.6,  y: 0.75, w: 0.03, h: 0.25 },
      { x: 0.74, y: 0.0,  w: 0.03, h: 0.42 },
      { x: 0.74, y: 0.58, w: 0.03, h: 0.42 },
    ],
    collectibles: [
      { x: 0.25, y: 0.8,  type: 'gem', value: 400 },
      { x: 0.39, y: 0.15, type: 'gem', value: 400 },
      { x: 0.53, y: 0.8,  type: 'gem', value: 400 },
      { x: 0.67, y: 0.15, type: 'gem', value: 400 },
      { x: 0.85, y: 0.5,  type: 'bonus', value: 1200 },
    ],
    enemies: [
      { x: 0.25, y: 0.3, type: 'chase',   speed: 80 },
      { x: 0.53, y: 0.6, type: 'chase',   speed: 80 },
      { x: 0.67, y: 0.4, type: 'patrol',  speed: 105, path: [
        { x: 0.63, y: 0.08 }, { x: 0.71, y: 0.54 }
      ]},
    ],
  },
];