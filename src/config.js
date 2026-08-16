export const GAME = Object.freeze({
  title: 'ARABIA STRIKE',
  arabicTitle: 'إريبيا سترايك',
  subtitle: 'OPERATION RED DUNE',
  version: '13.0.0',
  logicalWidth: 304,
  logicalHeight: 224,
  targetHz: 59.185,
  fixedStep: 1 / 59.185,
  worldWidth: 5600,
  groundY: 188,
  gravity: 560,
  missionSeconds: 230,
  bossTriggerX: 4820,
  maxFrameDelta: 0.12,
  pressureSlowdown: {
    enabled: true,
    threshold: 115,
    hardThreshold: 165,
    factor: 0.84,
    hardFactor: 0.70
  }
});

export const COLORS = Object.freeze({
  ink:'#08090b', night:'#10162a', violet:'#2f315c', dusk:'#694b62',
  sand:'#9c7047', sand2:'#c7945c', paper:'#efe3c7', ember:'#f05b39',
  gold:'#efbe58', olive:'#59634a', olive2:'#838b67', steel:'#46515b',
  steel2:'#89949b', red:'#c73e31', cyan:'#66c8d7', skin:'#c58a62',
  skin2:'#e4b183', white:'#f7f0df', black:'#15171b'
});

export const WEAPONS = Object.freeze({
  RIFLE:   {label:'RIFLE', rate:.205, speed:255, damage:2, ammo:Infinity, pellets:1, spread:0, color:'#f0d38c'},
  HMG:     {label:'HMG', rate:.083, speed:268, damage:1, ammo:220, pellets:1, spread:0, color:'#f3c45a'},
  SHOTGUN: {label:'SHOTGUN', rate:.46, speed:235, damage:1, ammo:55, pellets:5, spread:34, color:'#f09b60'},
  ROCKET:  {label:'ROCKET', rate:.62, speed:190, damage:8, ammo:24, pellets:1, spread:0, explosive:true, color:'#ff7350'},
  FLAME:   {label:'FLAME', rate:.07, speed:128, damage:1, ammo:150, pellets:2, spread:24, flame:true, color:'#ff8a3d'},
  LASER:   {label:'LASER', rate:.055, speed:320, damage:1, ammo:180, pellets:1, spread:0, laser:true, color:'#7de8ff'}
});

export const PLAYER_PALETTES = Object.freeze({
  p1: ['#15171b','#323842','#6b6f6d','#f0eadc','#b77952','#e0a47b','#ece0cb','#aeb7b5','#d6b75e','#7b5c3e','#1f252a','#3e4c53','#ca4936','#f2c75e','#ffffff'],
  p2: ['#15171b','#2e3542','#476b70','#e7eadf','#b77952','#e0a47b','#d7e9e7','#8faeb1','#d6b75e','#6a5242','#1f252a','#3e4c53','#b63f3a','#72c7d5','#ffffff']
});
