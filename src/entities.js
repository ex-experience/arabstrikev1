import { GAME } from './config.js';
import { drawPlayer, drawEnemy, drawTurret, drawBoss, drawPickup, drawBullet, drawGrenade } from './art.js';

export const rectHit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

export class Bullet{
  constructor(x,y,vx,owner='player',damage=1,vy=0){Object.assign(this,{x,y,vx,vy,w:18,h:7,owner,damage,dead:false,life:2.2});}
  update(dt){this.x+=this.vx*dt;this.y+=this.vy*dt;this.life-=dt;if(this.x<-200||this.x>GAME.worldWidth+200||this.y<-100||this.y>GAME.height+160||this.life<=0)this.dead=true;}
  draw(c,camera){drawBullet(c,this,camera);}
}

export class Grenade{
  constructor(x,y,dir){Object.assign(this,{x,y,vx:dir*500,vy:-650,w:20,h:20,t:1.05,dead:false,exploded:false,bounces:0});}
  update(dt,fx){this.t-=dt;this.vy+=GAME.gravity*.82*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;if(this.y>GAME.groundY-18){this.y=GAME.groundY-18;if(Math.abs(this.vy)>120)fx?.dust(this.x+10,GAME.groundY,Math.sign(this.vx));this.vy*=-.34;this.vx*=.68;this.bounces++;}if(this.t<=0){this.dead=true;this.exploded=true;}}
  draw(c,camera,time){drawGrenade(c,this,camera,time);}
}

export class Pickup{
  constructor(x,y,type){Object.assign(this,{x,y,w:42,h:34,type,dead:false,bob:Math.random()*6});}
  update(dt){this.bob+=dt*4.5;}
  draw(c,camera,time){drawPickup(c,this,camera,time);}
}

export class Enemy{
  constructor(x,kind='soldier'){
    const heavy=kind==='heavy';Object.assign(this,{x,y:GAME.groundY-(heavy?80:66),w:heavy?56:44,h:heavy?80:66,kind,hp:heavy?7:3,maxHp:heavy?7:3,vx:0,dir:-1,shoot:.4+Math.random()*1.1,dead:false,score:heavy?650:180,fireFlash:0,hurtFlash:0});
  }
  update(dt,player,bullets,fx,audio){
    const dx=player.x-this.x;this.dir=Math.sign(dx)||-1;this.fireFlash=Math.max(0,this.fireFlash-dt);this.hurtFlash=Math.max(0,this.hurtFlash-dt);
    if(Math.abs(dx)>310&&Math.abs(dx)<1050)this.vx=this.dir*(this.kind==='heavy'?62:90);else this.vx=0;this.x+=this.vx*dt;this.shoot-=dt;
    if(Math.abs(dx)<760&&this.shoot<=0){const y=this.y+(this.kind==='heavy'?31:27);bullets.push(new Bullet(this.x+(this.dir>0?this.w+14:-18),y,this.dir*(this.kind==='heavy'?565:500),'enemy',1));this.fireFlash=.08;fx?.muzzle(this.x+(this.dir>0?this.w+20:-20),y,this.dir);audio?.enemyShot();this.shoot=this.kind==='heavy'?1.0:1.35+Math.random()*.45;}
  }
  hit(d,fx,audio){this.hp-=d;this.hurtFlash=.09;fx?.sparks(this.x+this.w*.5,this.y+this.h*.45,this.kind==='heavy'?9:5);if(this.hp<=0){this.dead=true;fx?.explosion(this.x+this.w*.5,this.y+this.h*.45,this.kind==='heavy'?.68:.42);audio?.explode(this.kind==='heavy'?.58:.38);return true;}return false;}
  draw(c,camera,time){drawEnemy(c,this,camera,time);}
}

export class Turret{
  constructor(x){Object.assign(this,{x,y:GAME.groundY-56,w:74,h:56,hp:10,maxHp:10,shoot:.3,dead:false,score:1000,aim:-1,hurtFlash:0});}
  update(dt,player,bullets,fx,audio){const dx=player.x-this.x;this.aim=Math.sign(dx)||-1;this.shoot-=dt;this.hurtFlash=Math.max(0,this.hurtFlash-dt);if(Math.abs(dx)<950&&this.shoot<=0){const bx=this.x+(dx>0?86:-18),by=this.y+13;bullets.push(new Bullet(bx,by,Math.sign(dx)*660,'enemy',1));fx?.muzzle(bx,by,this.aim);audio?.enemyShot();this.shoot=.72+Math.random()*.22;}}
  hit(d,fx,audio){this.hp-=d;fx?.sparks(this.x+this.w*.5,this.y+22,8);if(this.hp<=0){this.dead=true;fx?.explosion(this.x+this.w*.5,this.y+26,.85);audio?.explode(.72);return true;}return false;}
  draw(c,camera,time){drawTurret(c,this,camera,time);}
}

export class Boss{
  constructor(x){Object.assign(this,{x,y:GAME.groundY-190,w:252,h:190,hp:80,maxHp:80,shoot:.35,dead:false,score:15000,dir:-1,phase:1,burst:0,moveT:0,hurtFlash:0});}
  update(dt,player,bullets,fx,audio){
    const dx=player.x-this.x;this.dir=Math.sign(dx)||-1;this.shoot-=dt;this.moveT+=dt;this.hurtFlash=Math.max(0,this.hurtFlash-dt);const ratio=this.hp/this.maxHp;this.phase=ratio>.58?1:ratio>.28?2:3;
    const home=8860+Math.sin(this.moveT*.6)*110;this.x+=(home-this.x)*dt*.55;
    if(Math.abs(dx)<1350&&this.shoot<=0){
      if(this.phase===1){for(let i=-1;i<=1;i++)bullets.push(new Bullet(this.x+(this.dir>0?238:-10),this.y+62+i*18,this.dir*(540+Math.abs(i)*45),'enemy',1,i*25));this.shoot=.95;}
      else if(this.phase===2){for(let i=-2;i<=2;i++)bullets.push(new Bullet(this.x+(this.dir>0?238:-10),this.y+54+i*15,this.dir*(580+Math.abs(i)*35),'enemy',1,i*55));this.shoot=.72;}
      else {for(let i=-3;i<=3;i++)bullets.push(new Bullet(this.x+(this.dir>0?238:-10),this.y+52+i*13,this.dir*(610+Math.abs(i)*24),'enemy',1,i*72));this.shoot=.55;}
      const mx=this.x+(this.dir>0?245:-14),my=this.y+62;fx?.muzzle(mx,my,this.dir);audio?.enemyShot();
    }
  }
  hit(d,fx,audio){this.hp-=d;this.hurtFlash=.08;fx?.sparks(this.x+this.w*(.25+Math.random()*.5),this.y+45+Math.random()*90,12);if(this.hp<=0){this.dead=true;fx?.explosion(this.x+55,this.y+95,1.15);setTimeout(()=>fx?.explosion(this.x+170,this.y+70,1.35),90);setTimeout(()=>fx?.explosion(this.x+120,this.y+125,1.7),180);audio?.explode(1);return true;}return false;}
  draw(c,camera,time){drawBoss(c,this,camera,time);}
}

export class Player{
  constructor(){this.reset();}
  reset(){Object.assign(this,{x:130,y:GAME.groundY-80,w:46,h:80,vx:0,vy:0,dir:1,onGround:true,hp:6,maxHp:6,inv:0,fireCd:0,grenadeCd:0,grenades:8,weapon:'RIFLE',ammo:Infinity,score:0,dead:false,fireFlash:0,stepT:0});}
  update(dt,input,bullets,grenades,fx,audio){
    const accel=1800,max=370,fric=2050;this.stepT+=dt;this.fireFlash=Math.max(0,this.fireFlash-dt);
    if(input.current.left){this.vx=Math.max(this.vx-accel*dt,-max);this.dir=-1;}else if(input.current.right){this.vx=Math.min(this.vx+accel*dt,max);this.dir=1;}else{if(Math.abs(this.vx)<fric*dt)this.vx=0;else this.vx-=Math.sign(this.vx)*fric*dt;}
    if(input.pressed('jump')&&this.onGround){this.vy=-815;this.onGround=false;fx?.dust(this.x+this.w/2,GAME.groundY,this.dir);audio?.jump();}
    this.vy+=GAME.gravity*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.x=Math.max(0,Math.min(GAME.worldWidth-this.w,this.x));
    if(this.y>=GAME.groundY-this.h){if(!this.onGround&&this.vy>300)fx?.dust(this.x+this.w/2,GAME.groundY,-this.dir);this.y=GAME.groundY-this.h;this.vy=0;this.onGround=true;}
    if(this.onGround&&Math.abs(this.vx)>100&&Math.floor(this.stepT*9)!==Math.floor((this.stepT-dt)*9)&&Math.floor(this.stepT*9)%2===0)fx?.dust(this.x+this.w/2,GAME.groundY,-Math.sign(this.vx));
    this.fireCd-=dt;this.grenadeCd-=dt;this.inv-=dt;
    if(input.current.fire&&this.fireCd<=0){
      const rate=this.weapon==='HMG'?.085:this.weapon==='SHOTGUN'?.48:.205,speed=940,mx=this.x+(this.dir>0?this.w+18:-18),my=this.y+35;
      if(this.weapon==='SHOTGUN'){for(let i=-2;i<=2;i++)bullets.push(new Bullet(mx,my,this.dir*(speed-Math.abs(i)*42),'player',1,i*78));}
      else bullets.push(new Bullet(mx,my,this.dir*speed,'player',this.weapon==='HMG'?1:2));
      this.fireCd=rate;this.fireFlash=.09;fx?.muzzle(mx,my,this.dir);audio?.shot(this.weapon);
      if(Number.isFinite(this.ammo)){this.ammo--;if(this.ammo<=0){this.weapon='RIFLE';this.ammo=Infinity;}}
    }
    if(input.pressed('grenade')&&this.grenadeCd<=0&&this.grenades>0){grenades.push(new Grenade(this.x+this.w/2,this.y+5,this.dir));this.grenades--;this.grenadeCd=.42;audio?.osc?.('triangle',240,.06,.045);}
  }
  damage(n,fx,audio){if(this.inv>0)return;this.hp-=n;this.inv=1.0;fx?.sparks(this.x+this.w*.5,this.y+34,6);fx.trauma=Math.min(1,fx.trauma+.24);audio?.hurt();if(this.hp<=0){this.dead=true;fx?.explosion(this.x+this.w/2,this.y+this.h/2,.72);}}
  draw(c,camera,time){drawPlayer(c,this,camera,time);}
}
