import { ArabStrikeGame } from './game.js';

const canvas=document.querySelector('#game');
const start=document.querySelector('#start-screen');
const over=document.querySelector('#gameover-screen');
const title=document.querySelector('#gameover-title');
const score=document.querySelector('#gameover-score');
const startBtn=document.querySelector('#start-btn');
const restartBtn=document.querySelector('#restart-btn');

const game=new ArabStrikeGame(canvas,({win,score:pts})=>{
  title.textContent=win?'MISSION COMPLETE':'MISSION FAILED';
  score.textContent=`SCORE ${String(pts).padStart(7,'0')}`;
  over.classList.add('show');
});

startBtn.addEventListener('click',async()=>{startBtn.disabled=true;await game.start();start.classList.remove('show');over.classList.remove('show');document.documentElement.dataset.arabStrikeGame='running';document.documentElement.dataset.arabStrikeVersion='12.0.0';startBtn.disabled=false;});
restartBtn.addEventListener('click',async()=>{restartBtn.disabled=true;await game.start();over.classList.remove('show');restartBtn.disabled=false;});

addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('visibilitychange',()=>{if(document.hidden) game.running=false;});


// Automated deployment smoke-test hook. It only activates with ?agentSmoke=1.
if (new URLSearchParams(location.search).get('agentSmoke') === '1') {
  setTimeout(() => {
    try {
      startBtn.click();
      document.documentElement.dataset.arabStrikeSmoke = 'requested';
    } catch (error) {
      document.documentElement.dataset.arabStrikeSmoke = 'failed';
      console.error('ARAB STRIKE agent smoke test failed', error);
    }
  }, 120);
}
