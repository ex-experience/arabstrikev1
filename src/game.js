import { GAME, WEAPONS, COLORS } from './config.js';
import { Input } from './input.js';
import { AudioEngine } from './audio.js';
import { VFX } from './vfx.js';
import { Player, Enemy, MummyEnemy, Turret, Boss, Hummer, Hostage, Pickup, Food, Destructible, Bullet, hit, dist } from './entities.js';
import { World } from './world.js';

export class ArabiaStrikeGame{
  constructor(canvas,onEnd,onPause){
    this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.c.imageSmoothingEnabled=false;
    this.input=new Input();this.audio=new AudioEngine();this.vfx=new VFX();this.world=new World();
    this.onEnd=onEnd;this.onPause=onPause;this.players=[new Player(0)];this.mode='1P';this.reset();
  }
  reset(){
    this.players=[new Player(0),...(this.mode==='2P'?[new Player(1)]:[])];this.enemies=[];this.bullets=[];this.grenades=[];this.pickups=[];this.food=[];this.hostages=[];this.props=[];this.vehicle=new Hummer(1640);this.boss=null;
    this.cam={x:0};this.elapsed=0;this.remaining=GAME.missionSeconds;this.running=false;this.paused=false;this.completed=false;this.bossWarning=0;this.rescued=0;this.acc=0;this.last=performance.now();this.slowFactor=1;this.secret=false;this.spawnStage();
  }
  spawnStage(){
    const placements=[[330,1],[470,1],[620,2],[790,1],[930,2],[1110,1],[1280,1],[1460,2],[1880,1],[2040,2],[2210,1],[2370,2],[2570,1],[2780,2],[3020,1],[3270,2],[3510,1],[3750,2],[3990,1],[4300,2],[4520,2]];
    placements.forEach(([x,t])=>this.enemies.push(new Enemy(x,t)));[720,1390,2470,3420,4240].forEach(x=>this.enemies.push(new Turret(x)));
    [520,1260,2150,3140,4090].forEach(x=>this.hostages.push(new Hostage(x)));
    [['HMG',590],['SHOTGUN',1360],['ROCKET',2280],['FLAME',3180],['LASER',4120]].forEach(([t,x])=>this.pickups.push(new Pickup(x,GAME.groundY-14,t)));
    [860,880,1910,1935,2860,2890,3890].forEach((x,i)=>this.props.push(new Destructible(x,i%3===0?'barrel':'crate')));
    [1010,1025,2950,2968,2986].forEach(x=>this.food.push(new Food(x,GAME.groundY-9)));
    // secret tomb route: mummy guards become active if player crouches near the broken arch
    [3330,3375,3420].forEach(x=>this.enemies.push(new MummyEnemy(x)));
  }
  async start(mode='1P'){this.mode=mode;this.reset();await this.audio.start();this.running=true;this.paused=false;this.last=performance.now();}
  pause(reason='PAUSED'){if(!this.running)return;this.paused=true;this.running=false;this.input.clear();this.onPause?.(reason);}
  resume(){if(this.completed)return;this.paused=false;this.running=true;this.last=performance.now();this.input.clear();}
  end(win){if(this.completed)return;this.completed=true;this.running=false;this.audio.setBoss(false);win?this.audio.victory():this.audio.defeat();this.onEnd?.({win,score:this.players.reduce((s,p)=>s+p.score,0),rescued:this.rescued});}
  spritePressure(){return this.enemies.length+this.bullets.length+this.grenades.length+this.vfx.count+this.props.length+this.pickups.length+this.hostages.length+8;}
  calcSlow(){const n=this.spritePressure(),s=GAME.pressureSlowdown;if(!s.enabled)return 1;if(n>=s.hardThreshold)return s.hardFactor;if(n>=s.threshold)return s.factor;return 1;}
  frame(now){
    const realDt=Math.min(GAME.maxFrameDelta,(now-this.last)/1000||0);this.last=now;
    if(this.running){this.acc+=realDt;let guard=0;while(this.acc>=GAME.fixedStep&&guard++<7){this.slowFactor=this.calcSlow();this.update(GAME.fixedStep*this.slowFactor);this.acc-=GAME.fixedStep;}}
    this.draw(now/1000);requestAnimationFrame(t=>this.frame(t));
  }
  launch(){requestAnimationFrame(t=>{this.last=t;this.frame(t);});}
  update(dt){
    this.input.update();this.vfx.update(dt);this.elapsed+=dt;this.remaining=Math.max(0,GAME.missionSeconds-this.elapsed);if(this.remaining<=0)return this.end(false);
    for(let i=0;i<this.players.length;i++)this.players[i].update(dt,this.input,i,this.bullets,this.grenades,this.vfx,this.audio);
    if(this.players.every(p=>p.dead))return this.end(false);
    if(this.vehicle&&!this.vehicle.dead){
      if(this.vehicle.occupiedBy){const idx=this.players.indexOf(this.vehicle.occupiedBy);this.vehicle.update(dt,this.input,idx,this.bullets,this.vfx,this.audio);}
      else for(let i=0;i<this.players.length;i++){const p=this.players[i];if(!p.dead&&!p.inVehicle&&dist(p,this.vehicle)<24&&this.input.pressed(i,'action')){this.vehicle.enter(p);this.audio.announce('Hummer combat ready');break;}}
    }
    // secret route trigger: crouch/action near ruins grants route score & reveals mummy ambush
    for(let i=0;i<this.players.length;i++){const p=this.players[i];if(p.x>3250&&p.x<3330&&this.input.current[i].down&&!this.secret){this.secret=true;p.score+=1000;this.audio.announce('Secret route');}}
    if(!this.boss&&this.players.some(p=>p.x>GAME.bossTriggerX)){this.boss=new Boss(4930);this.enemies.push(this.boss);this.bossWarning=2.2;this.audio.setBoss(true);this.audio.warning();this.vfx.trauma=.8;}
    this.bossWarning=Math.max(0,this.bossWarning-dt);
    for(const e of this.enemies)e.update(dt,this.players,this.bullets,this.grenades,this.vfx,this.audio);
    for(const b of this.bullets)b.update(dt);for(const g of this.grenades)g.update(dt,this.vfx);
    this.resolveProjectiles();this.resolveGrenades();this.resolvePickups();this.resolveHostages();this.resolveProps();
    this.enemies=this.enemies.filter(e=>!e.dead);this.bullets=this.bullets.filter(b=>!b.dead);this.grenades=this.grenades.filter(g=>!g.dead);this.pickups=this.pickups.filter(p=>!p.dead);this.food=this.food.filter(p=>!p.dead);this.hostages=this.hostages.filter(h=>!h.rescued);this.props=this.props.filter(p=>!p.dead);
    if(this.boss&&this.boss.dead){this.audio.setBoss(false);return this.end(true);}
    const lead=this.players.filter(p=>!p.dead).reduce((m,p)=>Math.max(m,p.x),0);const target=Math.max(0,Math.min(GAME.worldWidth-GAME.logicalWidth,lead-GAME.logicalWidth*.36));this.cam.x+=(target-this.cam.x)*Math.min(1,dt*5.5);
  }
  resolveProjectiles(){
    for(const b of this.bullets){if(b.dead)continue;
      if(b.owner==='enemy'){
        for(const p of this.players){if(!p.dead&&!p.inVehicle&&hit(b,p)){b.dead=true;p.damage(b.damage,this.vfx,this.audio);break;}}
        if(!b.dead&&this.vehicle?.occupiedBy&&hit(b,this.vehicle)){b.dead=true;this.vehicle.damage(b.damage,this.vfx,this.audio);}
      }else{
        for(const e of this.enemies){if(!e.dead&&hit(b,e)){b.dead=true;const killed=e.hit(b.damage,this.vfx,this.audio);if(killed&&b.owner?.score!=null)b.owner.score+=e.score;if(b.explosive)this.radial(b.x,b.y,28,b.damage,b.owner);break;}}
        if(!b.dead)for(const d of this.props){if(!d.dead&&hit(b,d)){b.dead=true;d.hit(b.damage,this.vfx,this.audio);if(b.explosive)this.radial(b.x,b.y,25,b.damage,b.owner);break;}}
      }
    }
  }
  resolveGrenades(){
    for(const g of this.grenades){if(!g.explodeNow)continue;this.vfx.explosion(g.x,g.y,1);this.audio.explode(.85);this.radial(g.x,g.y,42,7,g.owner);g.explodeNow=false;}
  }
  radial(x,y,r,dmg,owner){
    for(const e of this.enemies){if(!e.dead&&Math.hypot(e.x+e.w/2-x,e.y+e.h/2-y)<r){if(e.hit(dmg,this.vfx,this.audio)&&owner?.score!=null)owner.score+=e.score;}}
    for(const p of this.props){if(!p.dead&&Math.hypot(p.x+p.w/2-x,p.y+p.h/2-y)<r)p.hit(dmg,this.vfx,this.audio);}
  }
  resolvePickups(){
    for(const p of this.pickups)for(const pl of this.players){if(!pl.dead&&!pl.inVehicle&&!p.dead&&hit(p,pl)){p.dead=true;pl.equip(p.type,this.audio);pl.score+=250;}}
    for(const f of this.food)for(const pl of this.players){if(!pl.dead&&!f.dead&&hit(f,pl)){f.dead=true;pl.feed();pl.score+=80;this.audio.pickup();}}
  }
  resolveHostages(){
    for(const h of this.hostages)for(const p of this.players){if(!p.dead&&!h.rescued&&hit(h,p)){h.rescued=true;this.rescued++;p.score+=750;this.audio.rescue();if(this.rescued%2===0&&p.weapon==='RIFLE')p.equip('HMG',this.audio);}}
  }
  resolveProps(){}
  draw(time){
    const c=this.c;c.imageSmoothingEnabled=false;c.clearRect(0,0,304,224);const o=this.vfx.offset();c.save();c.translate(o.x,o.y);
    this.world.draw(c,this.cam,time);for(const d of this.props)d.draw(c,this.cam);for(const h of this.hostages)h.draw(c,this.cam,time);for(const f of this.food)f.draw(c,this.cam,time);for(const p of this.pickups)p.draw(c,this.cam,time);this.vehicle?.draw(c,this.cam,time);for(const e of this.enemies)e.draw(c,this.cam,time);for(const g of this.grenades)g.draw(c,this.cam,time);for(const b of this.bullets)b.draw(c,this.cam);for(const p of this.players)p.draw(c,this.cam,time);this.vfx.draw(c,this.cam);c.restore();this.hud(c,time);
  }
  hud(c,time){
    c.fillStyle='rgba(5,7,10,.78)';c.fillRect(4,4,82,20);c.fillRect(219,4,81,20);c.fillStyle='#e9dfc8';c.font='bold 6px monospace';c.textBaseline='top';
    const p=this.players[0];c.fillText(`P1 ${String(p.score).padStart(7,'0')}`,8,7);c.fillStyle='#d54a37';for(let i=0;i<p.maxHp;i++)c.fillRect(8+i*7,16,5,4);c.fillStyle='#25282d';for(let i=p.hp;i<p.maxHp;i++)c.fillRect(8+i*7,16,5,4);
    c.fillStyle='#e9dfc8';c.fillText(`${p.weapon} ${Number.isFinite(p.ammo)?String(p.ammo).padStart(3,'0'):'∞'}`,222,7);c.fillStyle='#e6b952';c.fillText(`BOMB ${p.bombs}  POW ${this.spritePressure()}`,222,16);
    c.textAlign='center';c.fillStyle='rgba(5,7,10,.8)';c.fillRect(135,4,34,18);c.fillStyle='#f0bd55';c.fillText('TIME',152,6);c.fillStyle='#f4ead6';c.font='bold 10px monospace';c.fillText(String(Math.ceil(this.remaining)).padStart(3,'0'),152,12);c.textAlign='left';
    if(this.players[1]){const p2=this.players[1];c.fillStyle='rgba(5,7,10,.78)';c.fillRect(4,27,82,11);c.fillStyle='#cce7e4';c.font='bold 5px monospace';c.fillText(`P2 ${String(p2.score).padStart(7,'0')} HP ${p2.hp}`,8,30);}
    if(this.boss&&!this.boss.dead){c.fillStyle='rgba(5,7,10,.82)';c.fillRect(81,27,142,9);c.fillStyle='#48262a';c.fillRect(84,30,136,3);c.fillStyle='#d04b37';c.fillRect(84,30,136*(this.boss.hp/this.boss.maxHp),3);c.fillStyle='#efe4ca';c.font='bold 5px monospace';c.textAlign='center';c.fillText(`COMMAND MECH · PHASE ${this.boss.phase}`,152,28);c.textAlign='left';}
    if(this.bossWarning>0){c.fillStyle='rgba(26,4,5,.76)';c.fillRect(0,82,304,55);c.fillStyle='#ed5c42';c.textAlign='center';c.font='bold 8px monospace';c.fillText('⚠ WARNING ⚠',152,94);c.fillStyle='#f5ead1';c.font='bold 15px sans-serif';c.fillText('HEAVY ARMOR INBOUND',152,108);c.textAlign='left';}
    if(this.slowFactor<1){c.fillStyle='#ffc45a';c.font='bold 5px monospace';c.fillText(`ARCADE PRESSURE ${Math.round(this.slowFactor*100)}%`,111,217);}
  }
}
