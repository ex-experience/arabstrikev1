import { ArabiaStrikeGame } from './game.js';
import { GAME } from './config.js';

const $=s=>document.querySelector(s);
const canvas=$('#game'), boot=$('#boot'), result=$('#result'), pause=$('#pause-screen');
const startBtn=$('#start-btn'), restartBtn=$('#restart-btn'), resumeBtn=$('#resume-btn');
const modeBtn=$('#mode-btn'), crtBtn=$('#crt-btn'), soundBtn=$('#sound-btn');
const resultTitle=$('#result-title'), resultMeta=$('#result-meta');
let mode='1P',crt=true,muted=false;

const game=new ArabiaStrikeGame(canvas,({win,score,rescued})=>{
  resultTitle.textContent=win?'MISSION COMPLETE':'MISSION FAILED';
  resultMeta.textContent=`SCORE ${String(score).padStart(7,'0')} · RESCUED ${rescued}`;
  result.classList.add('show');document.documentElement.dataset.gameState=win?'complete':'failed';
},reason=>{
  $('#pause-reason').textContent=reason;pause.classList.add('show');document.documentElement.dataset.gameState='paused';
});
game.launch();

async function start(){
  startBtn.disabled=true;await game.start(mode);boot.classList.remove('show');result.classList.remove('show');pause.classList.remove('show');document.documentElement.dataset.gameState='running';document.documentElement.dataset.gameVersion=GAME.version;startBtn.disabled=false;
}
startBtn.addEventListener('click',start);
restartBtn.addEventListener('click',async()=>{await game.start(mode);result.classList.remove('show');document.documentElement.dataset.gameState='running';});
resumeBtn.addEventListener('click',()=>{game.resume();pause.classList.remove('show');document.documentElement.dataset.gameState='running';});
modeBtn.addEventListener('click',()=>{mode=mode==='1P'?'2P':'1P';modeBtn.textContent=`MODE ${mode}`;});
crtBtn.addEventListener('click',()=>{crt=!crt;document.body.classList.toggle('crt-off',!crt);crtBtn.textContent=crt?'CRT ON':'CRT OFF';});
soundBtn.addEventListener('click',()=>{muted=!muted;game.audio.setMuted(muted);soundBtn.textContent=muted?'SOUND OFF':'SOUND ON';});
addEventListener('contextmenu',e=>e.preventDefault());

document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&game.running)game.pause('APP INTERRUPTED');
});
addEventListener('pagehide',()=>{if(game.running)game.pause('SESSION PAUSED');});
addEventListener('blur',()=>game.input.clear());

if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js?v=13').catch(()=>{}));

window.__arabiaStrike={game,GAME,start};
if(new URLSearchParams(location.search).get('autostart')==='1')setTimeout(()=>start(),150);
