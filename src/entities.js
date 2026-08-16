import { GAME, WEAPONS, COLORS } from './config.js';
import { drawPlayer,drawEnemy,drawTurret,drawBoss,drawHummer,drawHostage,drawPickup,drawBullet,drawGrenade,drawDestructible } from './art.js';

export const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export const dist=(a,b)=>Math.hypot((a.x+a.w/2)-(b.x+b.w/2),(a.y+a.h/2)-(b.y+b.h/2));

export class Bullet{
  constructor(x,y,vx,owner,weapon='RIFLE',vy=0){
    const w=WEAPONS[weapon]||WEAPONS.RIFLE;Object.assign(this,{x,y,vx,vy,w:4,h:2,owner,weapon,damage:w.damage,dead:false,life:2.8,color:w.color,explosive:w.explosive,flame:w.flame,laser:w.laser});
  }
  update(dt){this.x+=this.vx*dt;this.y+=this.vy*dt;if(this.flame){this.vx*=.992;this.vy+=((Math.random()-.5)*14)*dt;}this.life-=dt;if(this.life<=0||this.x<-100||this.x>GAME.worldWidth+100||this.y<-50||this.y>GAME.logicalHeight+70)this.dead=true;}
  draw(c,cam){drawBullet(c,this,cam);}
}
export class Grenade{
  constructor(x,y,dir,owner){Object.assign(this,{x,y,vx:dir*130,vy:-175,w:4,h:4,t:.94,owner,dead:false,explodeNow:false,bounces:0});}
  update(dt,vfx){this.t-=dt;this.vy+=GAME.gravity*.78*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;if(this.y>GAME.groundY-4){this.y=GAME.groundY-4;this.vy*=-.34;this.vx*=.7;this.bounces++;vfx?.dust(this.x,this.y,Math.sign(this.vx));}if(this.t<=0){this.dead=true;this.explodeNow=true;}}
  draw(c,cam){drawGrenade(c,this,cam);}
}
export class Pickup{
  constructor(x,y,type){this.x=x;this.y=y;this.w=18;this.h=11;this.type=type;this.label=type;this.dead=false;}
  update(){}
  draw(c,cam,time){drawPickup(c,this,cam,time);}
}
export class Food{
  constructor(x,y){Object.assign(this,{x,y,w:10,h:8,dead:false});}
  draw(c,cam,time){const sx=this.x-cam.x,sy=this.y+Math.sin(time*5)*1;c.fillStyle='#d47a3d';c.fillRect(sx,sy,10,6);c.fillStyle='#f1c765';c.fillRect(sx+2,sy-2,6,3);}
}
export class Hostage{
  constructor(x){Object.assign(this,{x,y:GAME.groundY-23,w:15,h:23,rescued:false,dead:false});}
  update(){}
  draw(c,cam,time){if(!this.rescued)drawHostage(c,this,cam,time);}
}
export class Destructible{
  constructor(x,kind='crate'){const barrel=kind==='barrel';Object.assign(this,{x,y:GAME.groundY-(barrel?16:18),w:barrel?12:20,h:barrel?16:18,kind,hp:barrel?5:8,maxHp:barrel?5:8,dead:false,score:barrel?120:180});}
  hit(n,vfx,audio){this.hp-=n;vfx?.sparks(this.x+this.w/2,this.y+this.h/2,3);if(this.hp<=0){this.dead=true;vfx?.explosion(this.x+this.w/2,this.y+this.h/2,.6);audio?.explode(.5);return true;}return false;}
  draw(c,cam){drawDestructible(c,this,cam);}
}
export class Enemy{
  constructor(x,tier=1){Object.assign(this,{x,y:GAME.groundY-27,w:16,h:27,tier,hp:tier>1?6:3,maxHp:tier>1?6:3,dir:-1,state:'idle',stateT:.4+Math.random(),shootT:.8+Math.random(),hurt:0,dead:false,score:tier>1?520:180,vx:0,meleeCd:0});}
  update(dt,players,bullets,grenades,vfx,audio){
    const alive=players.filter(p=>!p.dead);if(!alive.length)return;const p=alive.reduce((a,b)=>dist(this,a)<dist(this,b)?a:b);
    const dx=p.x-this.x,ad=Math.abs(dx);this.dir=Math.sign(dx)||this.dir;this.hurt=Math.max(0,this.hurt-dt);this.shootT-=dt;this.meleeCd-=dt;
    const danger=grenades.find(g=>!g.dead&&Math.abs(g.x-this.x)<55&&Math.abs(g.y-this.y)<45);
    if(danger){this.state='evade';this.stateT=.5;}
    else if(ad<17){this.state='melee';}
    else if(ad<155){this.state='shoot';}
    else if(ad<235){this.state='alert';}
    else this.state='idle';
    if(this.state==='idle'){this.vx=0;}
    if(this.state==='alert'){this.vx=this.dir*(this.tier>1?18:24);}
    if(this.state==='evade'){this.vx=-Math.sign((danger?.x||this.x)-this.x)*42;this.stateT-=dt;}
    if(this.state==='melee'){this.vx=0;if(this.meleeCd<=0&&hit({x:this.x+(this.dir>0?10:-7),y:this.y+7,w:13,h:14},p)){p.damage(1,vfx,audio);this.meleeCd=.75;}}
    if(this.state==='shoot'){this.vx=0;if(this.shootT<=0){bullets.push(new Bullet(this.x+(this.dir>0?15:-4),this.y+11,this.dir*(this.tier>1?145:132),'enemy','RIFLE'));vfx?.sparks(this.x+(this.dir>0?16:-2),this.y+11,1);audio?.enemyShot();this.shootT=this.tier>1?.72:1.05+Math.random()*.35;}}
    this.x+=this.vx*dt;
  }
  hit(n,vfx,audio){this.hp-=n;this.hurt=.08;vfx?.sparks(this.x+8,this.y+12,this.tier>1?6:4);if(this.hp<=0){this.dead=true;vfx?.explosion(this.x+8,this.y+14,this.tier>1?.55:.35);audio?.explode(this.tier>1?.5:.32);return true;}return false;}
  draw(c,cam,time){drawEnemy(c,this,cam,time);}
}
export class MummyEnemy extends Enemy{
  constructor(x){super(x,2);this.hp=7;this.maxHp=7;this.score=750;}
  update(dt,players,bullets,grenades,vfx,audio){super.update(dt,players,bullets,grenades,vfx,audio);if(this.state==='shoot'&&this.shootT>.66&&this.shootT<.69){const p=players.find(x=>!x.dead);if(p&&Math.abs(p.x-this.x)<120&&Math.random()<.25)p.applyMummy();}}
}
export class Turret{
  constructor(x){Object.assign(this,{x,y:GAME.groundY-20,w:22,h:20,hp:12,maxHp:12,dir:-1,shoot:.4,dead:false,score:900});}
  update(dt,players,bullets,vfx,audio){const alive=players.filter(p=>!p.dead);if(!alive.length)return;const p=alive[0],dx=p.x-this.x;this.dir=Math.sign(dx)||-1;this.shoot-=dt;if(Math.abs(dx)<210&&this.shoot<=0){bullets.push(new Bullet(this.x+(this.dir>0?22:-4),this.y+6,this.dir*170,'enemy','RIFLE'));audio?.enemyShot();this.shoot=.62+Math.random()*.18;}}
  hit(n,vfx,audio){this.hp-=n;if(this.hp<=0){this.dead=true;vfx?.explosion(this.x+11,this.y+10,.72);audio?.explode(.65);return true;}return false;}
  draw(c,cam){drawTurret(c,this,cam);}
}
export class Hummer{
  constructor(x){Object.assign(this,{x,y:GAME.groundY-28,w:54,h:28,hp:28,maxHp:28,vx:0,dir:1,occupiedBy:null,dead:false,fireCd:0,score:0});}
  enter(p){if(this.occupiedBy||p.inVehicle)return false;this.occupiedBy=p;p.inVehicle=this;return true;}
  exit(){const p=this.occupiedBy;if(!p)return;this.occupiedBy=null;p.inVehicle=null;p.x=this.x+(this.dir>0?this.w+3:-p.w-3);p.y=GAME.groundY-p.h;p.inv=.8;}
  update(dt,input,idx,bullets,vfx,audio){
    this.fireCd-=dt;const p=this.occupiedBy;if(!p)return;
    const a=input.current[idx];const acc=235,max=105,fric=220;if(a.left){this.vx=Math.max(-max,this.vx-acc*dt);this.dir=-1;}else if(a.right){this.vx=Math.min(max,this.vx+acc*dt);this.dir=1;}else{this.vx-=Math.sign(this.vx)*Math.min(Math.abs(this.vx),fric*dt);}
    this.x=Math.max(0,Math.min(GAME.worldWidth-this.w,this.x+this.vx*dt));p.x=this.x+18;p.y=this.y-8;p.dir=this.dir;
    if(a.fire&&this.fireCd<=0){bullets.push(new Bullet(this.x+(this.dir>0?this.w+2:-4),this.y+4,this.dir*250,p,'HMG'));this.fireCd=.075;vfx?.casing(this.x+28,this.y+1,this.dir);audio?.shot('HMG');}
    if(input.pressed(idx,'jump')||input.pressed(idx,'action'))this.exit();
  }
  damage(n,vfx,audio){this.hp-=n;if(this.hp<=0){this.dead=true;vfx?.explosion(this.x+27,this.y+12,1.2);audio?.explode(1);if(this.occupiedBy){this.occupiedBy.damage(2,vfx,audio);this.exit();}}}
  draw(c,cam,time){if(!this.dead)drawHummer(c,this,cam,time);}
}
export class Boss{
  constructor(x){Object.assign(this,{x,y:GAME.groundY-58,w:70,h:58,hp:110,maxHp:110,dead:false,score:18000,dir:-1,phase:1,t:0,shoot:.4,hurt:0});}
  update(dt,players,bullets,vfx,audio){
    const p=players.find(x=>!x.dead);if(!p)return;const ratio=this.hp/this.maxHp;this.phase=ratio>.62?1:ratio>.3?2:3;this.dir=Math.sign(p.x-this.x)||-1;this.t+=dt;this.shoot-=dt;this.x+=(4930+Math.sin(this.t*.55)*30-this.x)*dt*.45;
    if(this.shoot<=0){const n=this.phase===1?3:this.phase===2?5:7;for(let i=0;i<n;i++){const offset=i-(n-1)/2;bullets.push(new Bullet(this.x+(this.dir>0?68:-4),this.y+21+offset*3,this.dir*(145+Math.abs(offset)*8),'enemy','RIFLE',offset*(this.phase===3?18:11)));}audio?.enemyShot();this.shoot=this.phase===1?.8:this.phase===2?.58:.43;}
  }
  hit(n,vfx,audio){this.hp-=n;this.hurt=.08;vfx?.sparks(this.x+15+Math.random()*40,this.y+15+Math.random()*30,7);if(this.hp<=0){this.dead=true;[0,90,180,280].forEach((ms,i)=>setTimeout(()=>vfx?.explosion(this.x+15+i*10,this.y+18+(i%2)*18,1+i*.12),ms));audio?.explode(1.2);return true;}return false;}
  draw(c,cam,time){drawBoss(c,this,cam,time);}
}
export class Player{
  constructor(index=0){this.index=index;this.reset();}
  reset(){Object.assign(this,{x:42+this.index*18,y:GAME.groundY-29,w:16,h:29,vx:0,vy:0,dir:1,onGround:true,hp:5,maxHp:5,inv:0,dead:false,weapon:'RIFLE',ammo:Infinity,bombs:8,fireCd:0,bombCd:0,score:0,status:'normal',statusT:0,food:0,inVehicle:null});}
  applyMummy(){if(this.status!=='mummy'){this.status='mummy';this.statusT=12;}}
  feed(){this.food++;if(this.food>=3){this.status='overfed';this.statusT=18;this.food=0;}}
  equip(type,audio){this.weapon=type;this.ammo=WEAPONS[type].ammo;audio?.pickup();audio?.announce(`${WEAPONS[type].label} acquired`);}
  damage(n,vfx,audio){if(this.inv>0||this.dead)return;this.hp-=n;this.inv=1.0;vfx?.sparks(this.x+8,this.y+12,5);audio?.hurt();if(this.hp<=0){this.dead=true;vfx?.explosion(this.x+8,this.y+14,.7);}}
  update(dt,input,idx,bullets,grenades,vfx,audio){
    if(this.dead||this.inVehicle)return;const a=input.current[idx],slow=this.status==='mummy'?.72:this.status==='overfed'?.9:1;const acc=430,max=86*slow,fr=500;
    this.statusT-=dt;if(this.status!=='normal'&&this.statusT<=0)this.status='normal';this.inv-=dt;this.fireCd-=dt;this.bombCd-=dt;
    if(a.left){this.vx=Math.max(-max,this.vx-acc*dt);this.dir=-1;}else if(a.right){this.vx=Math.min(max,this.vx+acc*dt);this.dir=1;}else this.vx-=Math.sign(this.vx)*Math.min(Math.abs(this.vx),fr*dt);
    if(input.pressed(idx,'jump')&&this.onGround){this.vy=this.status==='mummy'?-150:-195;this.onGround=false;vfx?.dust(this.x+8,GAME.groundY,this.dir);audio?.jump();}
    this.vy+=GAME.gravity*dt;this.x=Math.max(0,Math.min(GAME.worldWidth-this.w,this.x+this.vx*dt));this.y+=this.vy*dt;
    if(this.y>=GAME.groundY-this.h){this.y=GAME.groundY-this.h;this.vy=0;this.onGround=true;}
    if(a.fire&&this.fireCd<=0){this.fire(bullets,vfx,audio);if(Number.isFinite(this.ammo)&&--this.ammo<=0){this.weapon='RIFLE';this.ammo=Infinity;audio?.announce('Rifle ready');}}
    if(input.pressed(idx,'bomb')&&this.bombCd<=0&&this.bombs>0){grenades.push(new Grenade(this.x+8,this.y+3,this.dir,this));this.bombs--;this.bombCd=.4;}
  }
  fire(bullets,vfx,audio){
    const w=WEAPONS[this.weapon],mx=this.x+(this.dir>0?17:-4),my=this.y+12;for(let i=0;i<w.pellets;i++){const off=i-(w.pellets-1)/2;bullets.push(new Bullet(mx,my,this.dir*(w.speed-Math.abs(off)*4),this,this.weapon,off*w.spread));}
    this.fireCd=w.rate;vfx?.sparks(mx,my,1);vfx?.casing(this.x+8,this.y+8,this.dir);audio?.shot(this.weapon);
  }
  draw(c,cam,time){drawPlayer(c,this,cam,time);}
}
