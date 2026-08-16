import {loadImages} from './assets.js';import {Game} from './game.js';import {CFG} from './config.js';
const $=s=>document.querySelector(s);const canvas=$('#game'),boot=$('#boot'),result=$('#result'),pause=$('#pause');
const start=$('#start'),resume=$('#resume'),retry=$('#retry'),status=$('#load-status'),rtitle=$('#result-title'),rmeta=$('#result-meta');
let game;
try{status.textContent='LOADING PRODUCTION SPRITES…';const imgs=await loadImages();game=new Game(canvas,imgs,({win,score})=>{rtitle.textContent=win?'MISSION COMPLETE':'MISSION FAILED';rmeta.textContent=`SCORE ${String(score).padStart(7,'0')}`;result.classList.add('show');document.documentElement.dataset.v14State=win?'complete':'failed'},()=>{pause.classList.add('show');document.documentElement.dataset.v14State='paused'});game.loop(performance.now());status.textContent='V14 SPRITE BUILD READY';start.disabled=false;window.__v14=game}catch(e){status.textContent='ASSET LOAD FAILED';console.error(e)}
start.addEventListener('click',async()=>{start.disabled=true;await game.start();boot.classList.remove('show');pause.classList.remove('show');result.classList.remove('show');document.documentElement.dataset.v14State='running';document.documentElement.dataset.v14Version=CFG.version;start.disabled=false});
resume.addEventListener('click',()=>{game.resume();pause.classList.remove('show');document.documentElement.dataset.v14State='running'});
retry.addEventListener('click',async()=>{await game.start();result.classList.remove('show');document.documentElement.dataset.v14State='running'});
document.addEventListener('visibilitychange',()=>{if(document.hidden)game?.pause()});addEventListener('pagehide',()=>game?.pause());addEventListener('contextmenu',e=>e.preventDefault());
const params=new URLSearchParams(location.search);
if(params.get('autostart')==='1')setTimeout(()=>start.click(),500);
if(params.get('demo')==='1')setTimeout(()=>{
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight'}));
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ'}));
  setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'})),1100);
  setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space'})),1250);
  setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyK'})),2400);
  setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyK'})),2550);
},900);
