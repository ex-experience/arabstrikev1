import { GAME } from './config.js';
import { Input } from './input.js';
import { Player, Enemy, Turret, Boss, Pickup, rectHit } from './entities.js';
import { World } from './world.js';

export class ArabStrikeGame {
  constructor(canvas,onEnd){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.input=new Input();this.world=new World();this.onEnd=onEnd;this.running=false;this.last=0;this.time=0;this.reset();
    this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
  }
  reset(){
    this.player=new Player();this.bullets=[];this.grenades=[];this.enemies=[];this.pickups=[];this.camera={x:0};this.elapsed=0;this.remaining=GAME.missionTime;this.bossSpawned=false;this.completed=false;this.ended=false;this.spawnMap();
  }
  spawnMap(){
    for(let x=750;x<7900;x+=520+Math.random()*330)this.enemies.push(new Enemy(x,Math.random()<.23?'heavy':'soldier'));
    [1900,3500,5350,7100].forEach(x=>this.enemies.push(new Turret(x)));
    this.pickups.push(new Pickup(1500,GAME.groundY-100,'HMG'));this.pickups.push(new Pickup(4100,GAME.groundY-100,'SHOTGUN'));this.pickups.push(new Pickup(6400,GAME.groundY-100,'HMG'));
  }
  start(){this.reset();this.running=true;}
  end(win){if(this.ended)return;this.ended=true;this.running=false;this.completed=win;this.onEnd?.({win,score:this.player.score});}
  update(dt){
    this.elapsed+=dt;this.remaining=Math.max(0,GAME.missionTime-this.elapsed);if(this.remaining<=0)return this.end(false);
    this.input.update();this.player.update(dt,this.input,this.bullets,this.grenades);
    if(this.player.dead)return this.end(false);
    if(this.player.x>8050&&!this.bossSpawned){this.bossSpawned=true;this.enemies.push(new Boss(8750));}
    for(const e of this.enemies)e.update(dt,this.player,this.bullets);
    for(const b of this.bullets){b.x+=0;b.update(dt);b.y+=(b.vy||0)*dt;}
    for(const g of this.grenades)g.update(dt);
    for(const p of this.pickups)p.update(dt);

    for(const b of this.bullets){
      if(b.dead)continue;
      if(b.owner==='player'){
        for(const e of this.enemies){if(!e.dead&&rectHit(b,e)){b.dead=true;if(e.hit(b.damage))this.player.score+=e.score;break}}
      } else if(rectHit(b,this.player)){b.dead=true;this.player.damage(b.damage)}
    }
    for(const g of this.grenades){if(g.exploded){for(const e of this.enemies){const dx=(e.x+e.w/2)-(g.x+10),dy=(e.y+e.h/2)-(g.y+10);if(Math.hypot(dx,dy)<165){if(e.hit(5))this.player.score+=e.score}}g.exploded=false;}}
    for(const p of this.pickups){if(!p.dead&&rectHit(p,this.player)){p.dead=true;this.player.weapon=p.type;this.player.ammo=p.type==='HMG'?180:45;this.player.score+=250;}}
    this.enemies=this.enemies.filter(e=>!e.dead);this.bullets=this.bullets.filter(b=>!b.dead);this.grenades=this.grenades.filter(g=>!g.dead);this.pickups=this.pickups.filter(p=>!p.dead);
    const bossAlive=this.enemies.some(e=>e instanceof Boss&&!e.dead);if(this.bossSpawned&&!bossAlive&&this.player.x>8200)this.end(true);
    const target=this.player.x-GAME.width*.35;this.camera.x+=(Math.max(0,Math.min(GAME.worldWidth-GAME.width,target))-this.camera.x)*Math.min(1,dt*4.5);
  }
  draw(){
    const c=this.ctx;c.clearRect(0,0,GAME.width,GAME.height);this.world.draw(c,this.camera,this.elapsed);
    for(const p of this.pickups)p.draw(c,this.camera);for(const g of this.grenades)g.draw(c,this.camera);for(const e of this.enemies)e.draw(c,this.camera);for(const b of this.bullets)b.draw(c,this.camera);this.player.draw(c,this.camera);
    this.drawHUD(c);
  }
  drawHUD(c){
    c.save();c.textBaseline='top';c.font='bold 24px monospace';c.fillStyle='#fff';c.fillText(`SCORE ${String(this.player.score).padStart(6,'0')}`,36,28);c.fillText(`TIME ${Math.ceil(this.remaining).toString().padStart(3,'0')}`,560,28);c.fillText(`${this.player.weapon}`,1010,28);c.font='bold 18px monospace';c.fillStyle='#f0b84b';c.fillText(`BOMB ${String(this.player.grenades).padStart(2,'0')}`,1010,61);
    c.fillStyle='#111';c.fillRect(36,68,210,14);c.fillStyle='#d94e42';c.fillRect(36,68,210*(this.player.hp/this.player.maxHp),14);
    if(Number.isFinite(this.player.ammo)){c.fillStyle='#fff';c.fillText(`AMMO ${this.player.ammo}`,1010,88)}
    if(!this.bossSpawned&&this.player.x>7600){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(415,305,450,74);c.fillStyle='#f0b84b';c.font='bold 36px monospace';c.fillText('WARNING — HEAVY UNIT',450,324)}
    c.restore();
  }
  loop(t){const dt=Math.min(.033,(t-this.last)/1000||0);this.last=t;this.time=t;if(this.running)this.update(dt);this.draw();requestAnimationFrame(this.loop);}
}
