import { GAME } from './config.js';

const rectHit = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;

export class Bullet {
  constructor(x,y,vx,owner='player',damage=1) { Object.assign(this,{x,y,vx,vy:0,w:18,h:6,owner,damage,dead:false}); }
  update(dt){ this.x += this.vx*dt; if(this.x < -200 || this.x > GAME.worldWidth+200) this.dead=true; }
  draw(ctx,camera){ ctx.fillStyle=this.owner==='player'?'#ffd65c':'#ff625b'; ctx.fillRect(this.x-camera.x,this.y,this.w,this.h); }
}

export class Grenade {
  constructor(x,y,dir){ Object.assign(this,{x,y,vx:dir*520,vy:-620,w:20,h:20,t:1.15,dead:false,exploded:false}); }
  update(dt){ this.t-=dt; this.vy+=GAME.gravity*.82*dt; this.x+=this.vx*dt; this.y+=this.vy*dt; if(this.y>GAME.groundY-18){this.y=GAME.groundY-18;this.vy*=-.38;this.vx*=.72} if(this.t<=0){this.dead=true;this.exploded=true;} }
  draw(ctx,camera){ ctx.fillStyle='#d9b04b'; ctx.beginPath(); ctx.arc(this.x-camera.x+10,this.y+10,10,0,Math.PI*2);ctx.fill(); }
}

export class Pickup {
  constructor(x,y,type){ Object.assign(this,{x,y,w:38,h:30,type,dead:false,bob:Math.random()*6}); }
  update(dt){this.bob+=dt*4}
  draw(ctx,camera){ const sy=this.y+Math.sin(this.bob)*5; ctx.fillStyle=this.type==='HMG'?'#d5c55f':'#cf714e';ctx.fillRect(this.x-camera.x,sy,this.w,this.h);ctx.fillStyle='#111';ctx.font='bold 13px monospace';ctx.fillText(this.type,this.x-camera.x+4,sy+20);}
}

export class Enemy {
  constructor(x,kind='soldier'){
    const heavy=kind==='heavy';
    Object.assign(this,{x,y:GAME.groundY-(heavy?78:64),w:heavy?54:42,h:heavy?78:64,kind,hp:heavy?5:2,maxHp:heavy?5:2,vx:0,dir:-1,shoot:Math.random()*1.1+.6,dead:false,score:heavy?500:150});
  }
  update(dt,player,bullets){
    const dx=player.x-this.x; this.dir=Math.sign(dx)||-1;
    if(Math.abs(dx)>260){this.vx=this.dir*(this.kind==='heavy'?62:92);} else this.vx=0;
    this.x+=this.vx*dt; this.shoot-=dt;
    if(Math.abs(dx)<720 && this.shoot<=0){ bullets.push(new Bullet(this.x+(this.dir>0?this.w:-12),this.y+24,this.dir*(this.kind==='heavy'?560:470),'enemy',1)); this.shoot=this.kind==='heavy'?1.2:1.55; }
  }
  hit(d){this.hp-=d;if(this.hp<=0){this.dead=true;return true}return false}
  draw(ctx,camera){
    const sx=this.x-camera.x; ctx.save();ctx.translate(sx+this.w/2,this.y);ctx.scale(this.dir,1);ctx.translate(-this.w/2,0);
    ctx.fillStyle=this.kind==='heavy'?'#6b4e33':'#74633d';ctx.fillRect(0,14,this.w,this.h-14);ctx.fillStyle='#c59069';ctx.fillRect(8,0,this.w-16,22);ctx.fillStyle='#202428';ctx.fillRect(this.w-5,28,26,10);ctx.restore();
    if(this.kind==='heavy'){ctx.fillStyle='#111';ctx.fillRect(sx,this.y-10,this.w,5);ctx.fillStyle='#d85b4d';ctx.fillRect(sx,this.y-10,this.w*(this.hp/this.maxHp),5)}
  }
}

export class Turret {
  constructor(x){Object.assign(this,{x,y:GAME.groundY-54,w:70,h:54,hp:7,maxHp:7,shoot:.5,dead:false,score:850});}
  update(dt,player,bullets){const dx=player.x-this.x;this.shoot-=dt;if(Math.abs(dx)<900&&this.shoot<=0){bullets.push(new Bullet(this.x+(dx>0?65:-10),this.y+14,Math.sign(dx)*620,'enemy',1));this.shoot=.82;}}
  hit(d){this.hp-=d;if(this.hp<=0){this.dead=true;return true}return false}
  draw(ctx,camera){const sx=this.x-camera.x;ctx.fillStyle='#444a42';ctx.fillRect(sx,this.y,this.w,this.h);ctx.fillStyle='#232825';ctx.fillRect(sx+12,this.y-15,46,26);ctx.fillRect(sx+45,this.y-7,55,9);}
}

export class Boss {
  constructor(x){Object.assign(this,{x,y:GAME.groundY-190,w:250,h:190,hp:55,maxHp:55,shoot:.2,dead:false,score:10000,dir:-1});}
  update(dt,player,bullets){const dx=player.x-this.x;this.dir=Math.sign(dx)||-1;this.shoot-=dt;if(Math.abs(dx)<1200&&this.shoot<=0){for(let i=-1;i<=1;i++)bullets.push(new Bullet(this.x+(dx>0?220:-8),this.y+70+i*22,Math.sign(dx)*(520+Math.abs(i)*45),'enemy',1));this.shoot=.95;}}
  hit(d){this.hp-=d;if(this.hp<=0){this.dead=true;return true}return false}
  draw(ctx,camera){const sx=this.x-camera.x;ctx.fillStyle='#31373b';ctx.fillRect(sx,this.y,this.w,this.h);ctx.fillStyle='#666b64';ctx.fillRect(sx+20,this.y-35,150,55);ctx.fillStyle='#15191c';ctx.fillRect(sx+(this.dir>0?150:-90),this.y+42,140,18);ctx.fillStyle='#111';ctx.fillRect(sx,this.y-58,this.w,14);ctx.fillStyle='#d64b3c';ctx.fillRect(sx,this.y-58,this.w*(this.hp/this.maxHp),14);ctx.fillStyle='#fff';ctx.font='bold 18px monospace';ctx.fillText('BOSS',sx+94,this.y-65);}
}

export class Player {
  constructor(){this.reset();}
  reset(){Object.assign(this,{x:130,y:GAME.groundY-78,w:44,h:78,vx:0,vy:0,dir:1,onGround:true,hp:5,maxHp:5,inv:0,fireCd:0,grenadeCd:0,grenades:8,weapon:'RIFLE',ammo:Infinity,score:0,dead:false});}
  update(dt,input,bullets,grenades){
    const accel=1700,max=360,fric=1900;
    if(input.current.left){this.vx=Math.max(this.vx-accel*dt,-max);this.dir=-1}else if(input.current.right){this.vx=Math.min(this.vx+accel*dt,max);this.dir=1}else{if(Math.abs(this.vx)<fric*dt)this.vx=0;else this.vx-=Math.sign(this.vx)*fric*dt}
    if(input.pressed('jump')&&this.onGround){this.vy=-790;this.onGround=false}
    this.vy+=GAME.gravity*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.x=Math.max(0,Math.min(GAME.worldWidth-this.w,this.x));
    if(this.y>=GAME.groundY-this.h){this.y=GAME.groundY-this.h;this.vy=0;this.onGround=true}
    this.fireCd-=dt;this.grenadeCd-=dt;this.inv-=dt;
    if(input.current.fire&&this.fireCd<=0){
      const rate=this.weapon==='HMG'?.095:this.weapon==='SHOTGUN'?.45:.22;
      const speed=900; const muzzleX=this.x+(this.dir>0?this.w:0); const muzzleY=this.y+28;
      if(this.weapon==='SHOTGUN') for(let i=-2;i<=2;i++){const b=new Bullet(muzzleX,muzzleY,this.dir*(speed-Math.abs(i)*40),'player',1);b.vy=i*80;bullets.push(b)} else bullets.push(new Bullet(muzzleX,muzzleY,this.dir*speed,'player',this.weapon==='HMG'?1:1));
      this.fireCd=rate;
      if(Number.isFinite(this.ammo)){this.ammo--;if(this.ammo<=0){this.weapon='RIFLE';this.ammo=Infinity}}
    }
    if(input.pressed('grenade')&&this.grenadeCd<=0&&this.grenades>0){grenades.push(new Grenade(this.x+this.w/2,this.y+8,this.dir));this.grenades--;this.grenadeCd=.45}
  }
  damage(n){if(this.inv>0)return;this.hp-=n;this.inv=1.1;if(this.hp<=0)this.dead=true}
  draw(ctx,camera){
    if(this.inv>0&&Math.floor(this.inv*12)%2===0)return;const sx=this.x-camera.x;
    ctx.save();ctx.translate(sx+this.w/2,this.y);ctx.scale(this.dir,1);ctx.translate(-this.w/2,0);
    ctx.fillStyle='#c89a6c';ctx.fillRect(8,0,28,23);ctx.fillStyle='#121518';ctx.fillRect(7,18,30,19);ctx.fillStyle='#465347';ctx.fillRect(3,35,38,27);ctx.fillStyle='#262b2d';ctx.fillRect(7,61,13,17);ctx.fillRect(26,61,13,17);ctx.fillStyle='#101214';ctx.fillRect(34,30,34,10);ctx.restore();
  }
}

export { rectHit };
