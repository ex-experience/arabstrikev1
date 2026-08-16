import { ArabStrikeGame } from './game.js';

const canvas=document.querySelector('#game');
const start=document.querySelector('#start-screen');
const over=document.querySelector('#gameover-screen');
const title=document.querySelector('#gameover-title');
const score=document.querySelector('#gameover-score');

const game=new ArabStrikeGame(canvas,({win,score:pts})=>{
  title.textContent=win?'MISSION COMPLETE':'MISSION FAILED';
  score.textContent=`SCORE ${String(pts).padStart(6,'0')}`;
  over.classList.add('show');
});

document.querySelector('#start-btn').addEventListener('click',()=>{start.classList.remove('show');over.classList.remove('show');game.start();});
document.querySelector('#restart-btn').addEventListener('click',()=>{over.classList.remove('show');game.start();});

addEventListener('contextmenu',e=>e.preventDefault());
