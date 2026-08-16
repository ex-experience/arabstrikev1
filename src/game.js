import { GAME } from './config.js';
import { Input } from './input.js';
import { Player, Enemy, Turret, Boss, Pickup, rectHit } from './entities.js';
import { World } from './world.js';
import { Effects } from './effects.js';
import { AudioEngine } from './audio.js';

export class ArabStrikeGame {
  constructor(canvas,onEnd){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.ctx.imageSmoothingEnabled=false;
    this.input=new Input();this.world=new World();this.fx=new Effects();this.audio=new AudioEngine();this.onEnd=onEnd;
    this.running=false;this.last=0;this.time=0;this.reset();this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
  }
  reset(){
    this.player=new Player();this.bullets=[];this.grenades=[];this.enemies=[];this.pickups=[];this.camera={x:0};
    this.elapsed=0;this.remaining=GAME.missionTime;this.bossSpawned=false;this.bossWarning=0;this.completed=false;this.ended=false;this.endDelay=0;this.fx.reset();this.spawnMap();this.audio.setBoss(false);
  }
  spawnMap(){
    const groups=[
      [760,'soldier'],[1040,'soldier'],[1320,'heavy'],[1750,'soldier'],[2070,'soldier'],[2460,'heavy'],[2810,'soldier'],[3170,'soldier'],
      [3640,'heavy'],[3980,'soldier'],[4420,'soldier'],[4760,'heavy'],[5120,'soldier'],[5520,'soldier'],[5930,'heavy'],[6290,'soldier'],
      [6680,'soldier'],[7040,'heavy'],[7420,'soldier'],[7760,'heavy']
    ];
    groups.forEach(([x,k])=>this.enemies.push(new Enemy(x,k)));
    [1540,3380,5260,6880,7860].forEach(x=>this.enemies.push(new Turret(x)));
    this.pickups.push(new Pickup(1260,GAME.groundY-95,'HMG'));
    this.pickups.push(new Pickup(3920,GAME.groundY-95,'SHOTGUN'));
    this.pickups.push(new Pickup(6170,GAME.groundY-95,'HMG'));
  }
  async start(){this.reset();await this.audio.start();this.running=true;}
  end(win){if(this.ended)return;this.ended=true;this.running=false;this.completed=win;win?this.audio.victory():this.audio.defeat();this.onEnd?.({win,score:this.player.score});}
  update(dt){
    this.elapsed+=dt;this.remaining=Math.max(0,GAME.missionTime-this.elapsed);this.input.update();this.fx.update(dt);
    if(this.remaining<=0)return this.end(false);
    this.player.update(dt,this.input,this.bullets,this.grenades,this.fx,this.audio);
    if(this.player.dead)return this.end(false);

    if(this.player.x>8080&&!this.bossSpawned){this.bossSpawned=true;this.bossWarning=2.35;this.enemies.push(new Boss(8880));this.audio.setBoss(true);this.audio.warning();this.fx.trauma=.7;}
    this.bossWarning=Math.max(0,this.bossWarning-dt);

    for(const e of this.enemies)e.update(dt,this.player,this.bullets,this.fx,this.audio);
    for(const b of this.bullets)b.update(dt);
    for(const g of this.grenades)g.update(dt,this.fx);
    for(const p of this.pickups)p.update(dt);

    // projectiles
    for(const b of this.bullets){
      if(b.dead)continue;
      if(b.owner==='player'){
        for(const e of this.enemies){
          if(!e.dead&&rectHit(b,e)){b.dead=true;this.fx.sparks(b.x,b.y,e instanceof Boss?8:4);if(e.hit(b.damage,this.fx,this.audio))this.player.score+=e.score;break;}
        }
      }else if(rectHit(b,this.player)){b.dead=true;this.player.damage(b.damage,this.fx,this.audio);}
    }

    // grenade blast
    for(const g of this.grenades){
      if(!g.exploded)continue;const cx=g.x+10,cy=g.y+10;this.fx.explosion(cx,cy,1.05);this.audio.grenade();
      for(const e of this.enemies){if(e.dead)continue;const dx=(e.x+e.w/2)-cx,dy=(e.y+e.h/2)-cy;if(Math.hypot(dx,dy)<190){if(e.hit(6,this.fx,this.audio))this.player.score+=e.score;}}
      g.exploded=false;
    }

    // pickups
    for(const p of this.pickups){
      if(!p.dead&&rectHit(p,this.player)){p.dead=true;this.player.weapon=p.type;this.player.ammo=p.type==='HMG'?220:55;this.player.score+=300;this.fx.emit(p.x+p.w/2,p.y,18,{speed:180,life:.5,size:4,color:'#f3cc67',gravity:120,glow:true});this.audio.pickup();}
    }

    this.enemies=this.enemies.filter(e=>!e.dead);this.bullets=this.bullets.filter(b=>!b.dead);this.grenades=this.grenades.filter(g=>!g.dead);this.pickups=this.pickups.filter(p=>!p.dead);
    const bossAlive=this.enemies.some(e=>e instanceof Boss&&!e.dead);
    if(this.bossSpawned&&!bossAlive){this.audio.setBoss(false);this.endDelay+=dt;if(this.endDelay>.95)return this.end(true);}else this.endDelay=0;

    const target=this.player.x-GAME.width*.34;this.camera.x+=(Math.max(0,Math.min(GAME.worldWidth-GAME.width,target))-this.camera.x)*Math.min(1,dt*5.2);
  }
  draw(){
    const c=this.ctx;c.clearRect(0,0,GAME.width,GAME.height);
    const off=this.fx.cameraOffset();
    c.save();c.translate(off.x,off.y);
    this.world.draw(c,this.camera,this.elapsed);
    for(const p of this.pickups)p.draw(c,this.camera,this.elapsed);
    for(const g of this.grenades)g.draw(c,this.camera,this.elapsed);
    for(const e of this.enemies)e.draw(c,this.camera,this.elapsed);
    for(const b of this.bullets)b.draw(c,this.camera);
    this.player.draw(c,this.camera,this.elapsed);
    this.fx.draw(c,this.camera);this.fx.drawLights(c,this.camera);
    c.restore();
    this.drawHUD(c);this.drawCinematicUI(c);
  }
  drawHUD(c){
    const pad=28;c.save();c.textBaseline='middle';
    // top-left score / health
    c.fillStyle='rgba(8,10,14,.72)';c.fillRect(pad,22,314,68);c.fillStyle='rgba(245,212,128,.5)';c.fillRect(pad,22,314,2);
    c.font='700 13px ui-monospace, monospace';c.fillStyle='#c8baa0';c.fillText('SCORE',pad+16,41);c.font='900 25px ui-monospace, monospace';c.fillStyle='#f5eedb';c.fillText(String(this.player.score).padStart(7,'0'),pad+72,42);
    for(let i=0;i<this.player.maxHp;i++){const x=pad+17+i*24,y=66;c.fillStyle=i<this.player.hp?'#e75b3f':'#302d31';c.beginPath();c.moveTo(x,y-7);c.lineTo(x+7,y);c.lineTo(x,y+7);c.lineTo(x-7,y);c.closePath();c.fill();}
    // timer
    c.textAlign='center';c.fillStyle='rgba(8,10,14,.72)';c.fillRect(GAME.width/2-58,22,116,58);c.fillStyle='#f0bf55';c.font='900 11px ui-monospace, monospace';c.fillText('TIME',GAME.width/2,36);c.font='900 29px ui-monospace, monospace';c.fillStyle='#f5eedb';c.fillText(Math.ceil(this.remaining).toString().padStart(3,'0'),GAME.width/2,59);
    // weapon
    c.textAlign='left';c.fillStyle='rgba(8,10,14,.72)';c.fillRect(GAME.width-pad-322,22,322,68);c.fillStyle='rgba(245,212,128,.5)';c.fillRect(GAME.width-pad-322,22,322,2);
    c.font='900 21px ui-monospace, monospace';c.fillStyle='#f5eedb';c.fillText(this.player.weapon,GAME.width-pad-302,46);c.font='700 12px ui-monospace, monospace';c.fillStyle='#b5aa97';
    const ammo=Number.isFinite(this.player.ammo)?String(this.player.ammo).padStart(3,'0'):'∞';c.fillText(`ARMS ${ammo}`,GAME.width-pad-302,70);c.fillStyle='#e5b94f';c.fillText(`BOMB ${String(this.player.grenades).padStart(2,'0')}`,GAME.width-pad-130,70);
    // boss bar only during battle
    const boss=this.enemies.find(e=>e instanceof Boss&&!e.dead);if(boss){const w=410,x=GAME.width/2-w/2,y=104;c.fillStyle='rgba(7,9,12,.78)';c.fillRect(x,y,w,22);c.fillStyle='#30252a';c.fillRect(x+5,y+5,w-10,12);c.fillStyle='#d44b38';c.fillRect(x+5,y+5,(w-10)*(boss.hp/boss.maxHp),12);c.fillStyle='#f1ddbd';c.font='900 10px ui-monospace, monospace';c.textAlign='center';c.fillText('ARMORED COMMAND UNIT',GAME.width/2,y-8);}
    c.restore();
  }
  drawCinematicUI(c){
    c.save();
    // mission title fades quickly
    if(this.running&&this.elapsed<4.1){const a=Math.min(1,this.elapsed*1.6)*Math.min(1,(4.1-this.elapsed)*1.1);c.globalAlpha=a;c.textAlign='left';c.fillStyle='rgba(5,7,10,.72)';c.fillRect(42,510,440,72);c.fillStyle='#e7bd5d';c.font='800 12px ui-monospace, monospace';c.fillText('MISSION 01',62,535);c.fillStyle='#f3ead7';c.font='900 27px system-ui, sans-serif';c.fillText('OPERATION RED DUNE',62,565);}
    if(this.bossWarning>0){const pulse=.55+.45*Math.abs(Math.sin(this.elapsed*10));c.globalAlpha=Math.min(1,this.bossWarning/.5)*Math.min(1,(2.35-this.bossWarning)/.25);c.fillStyle=`rgba(15,4,5,${.38+.18*pulse})`;c.fillRect(0,275,GAME.width,142);c.textAlign='center';c.fillStyle='#ef5c45';c.font='1000 18px ui-monospace, monospace';c.fillText('⚠  WARNING  ⚠',GAME.width/2,316);c.fillStyle='#f6e8cc';c.font='1000 46px system-ui, sans-serif';c.fillText('HEAVY ARMOR INBOUND',GAME.width/2,369);}
    c.restore();
  }
  loop(t){const dt=Math.min(.033,(t-this.last)/1000||0);this.last=t;this.time=t;if(this.running)this.update(dt);this.draw();requestAnimationFrame(this.loop);}
}
