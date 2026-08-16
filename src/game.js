import {CFG,WEAPONS} from './config.js';
import {Input} from './input.js';
import {Audio} from './audio.js';
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

export class Game{
 constructor(canvas,imgs,onEnd,onPause){
  this.cv=canvas;this.c=canvas.getContext('2d',{alpha:false});this.c.imageSmoothingEnabled=false;this.img=imgs;this.input=new Input();this.audio=new Audio();this.onEnd=onEnd;this.onPause=onPause;this.last=performance.now();this.acc=0;this.running=false;this.reset()
 }
 reset(){
  this.p={x:105,y:CFG.ground-66,w:36,h:66,vx:0,vy:0,dir:1,onGround:true,hp:6,maxHp:6,score:0,weapon:'RIFLE',ammo:Infinity,bombs:8,fireCd:0,bombCd:0,inv:0,inVehicle:false,anim:'idle',frame:0};
  this.cam=0;this.time=0;this.remaining=CFG.missionTime;this.bullets=[];this.enemies=[];this.pickups=[];this.hostages=[];this.fx=[];this.vehicle={x:1270,y:CFG.ground-69,w:132,h:69,hp:28,maxHp:28,occupied:false,frame:0,dead:false,fireCd:0};
  this.boss=null;this.ended=false;this.spawn()
 }
 spawn(){
  [[520,'soldier'],[720,'soldier'],[900,'heavy'],[1110,'soldier'],[1510,'soldier'],[1710,'heavy'],[1940,'soldier'],[2180,'heavy'],[2460,'soldier'],[2730,'heavy'],[3020,'soldier'],[3270,'heavy']].forEach(([x,k])=>this.enemies.push(this.enemy(x,k)));
  [['HMG',810],['SHOTGUN',1810],['ROCKET',2800]].forEach(([type,x])=>this.pickups.push({x,y:CFG.ground-36,w:34,h:28,type}));
  [1080,2060,3090].forEach(x=>this.hostages.push({x,y:CFG.ground-52,w:28,h:52,frame:0,rescued:false}))
 }
 enemy(x,kind){return{x,y:CFG.ground-62,w:38,h:62,kind,hp:kind==='heavy'?8:4,maxHp:kind==='heavy'?8:4,dead:false,dir:-1,vx:0,fireCd:.5+Math.random(),state:'idle',frame:0,score:kind==='heavy'?700:220,hurt:0}}
 async start(){this.reset();await this.audio.start();this.running=true;this.last=performance.now()}
 pause(){if(this.running){this.running=false;this.input.clear();this.onPause?.()}}
 resume(){if(!this.ended){this.running=true;this.last=performance.now();this.input.clear()}}
 loop=(t)=>{let d=Math.min(.1,(t-this.last)/1000||0);this.last=t;if(this.running){this.acc+=d;while(this.acc>=CFG.fixed){this.update(CFG.fixed);this.acc-=CFG.fixed}}this.draw(t/1000);requestAnimationFrame(this.loop)}
 update(dt){
  this.input.update();this.time+=dt;this.remaining=Math.max(0,CFG.missionTime-this.time);if(this.remaining<=0)return this.end(false);
  this.updatePlayer(dt);this.updateVehicle(dt);this.updateEnemies(dt);this.updateBullets(dt);this.updatePickups();this.updateHostages();this.updateFx(dt);
  if(!this.boss&&this.p.x>CFG.bossX){this.boss={x:3880,y:CFG.ground-145,w:190,h:145,hp:100,maxHp:100,phase:1,frame:0,fireCd:.35,dead:false};this.audio.boss=true;this.fx.push({kind:'warning',t:2.2})}
  if(this.boss)this.updateBoss(dt);
  this.enemies=this.enemies.filter(e=>!e.dead);this.bullets=this.bullets.filter(b=>!b.dead);this.pickups=this.pickups.filter(p=>!p.dead);
  const target=Math.max(0,Math.min(CFG.worldW-CFG.W,this.p.x-CFG.W*.32));this.cam+=(target-this.cam)*Math.min(1,dt*5.4)
 }
 updatePlayer(dt){
  const p=this.p,a=this.input.current;if(p.hp<=0)return this.end(false);p.fireCd-=dt;p.bombCd-=dt;p.inv-=dt;const acc=1800,max=320,fr=2100;
  if(!p.inVehicle){if(a.left){p.vx=Math.max(-max,p.vx-acc*dt);p.dir=-1}else if(a.right){p.vx=Math.min(max,p.vx+acc*dt);p.dir=1}else p.vx-=Math.sign(p.vx)*Math.min(Math.abs(p.vx),fr*dt);
   if(this.input.pressed('jump')&&p.onGround){p.vy=-720;p.onGround=false;this.dust(p.x+18,CFG.ground)}
   p.vy+=CFG.gravity*dt;p.x=Math.max(0,Math.min(CFG.worldW-p.w,p.x+p.vx*dt));p.y+=p.vy*dt;if(p.y>=CFG.ground-p.h){p.y=CFG.ground-p.h;p.vy=0;p.onGround=true}
   p.anim=!p.onGround?'jump':a.fire?'fire':Math.abs(p.vx)>40?'run':'idle';
   if(a.fire&&p.fireCd<=0)this.firePlayer();
   if(this.input.pressed('bomb')&&p.bombCd<=0&&p.bombs>0){p.bombs--;p.bombCd=.5;this.explosion(p.x+p.dir*90,p.y+45,1.1,55,8)}
   if(this.input.pressed('use')&&!this.vehicle.dead&&Math.abs((p.x+p.w/2)-(this.vehicle.x+this.vehicle.w/2))<100){p.inVehicle=true;this.vehicle.occupied=true;p.inv=1}
  }
  p.frame=(p.frame+dt*(p.anim==='run'?15:p.anim==='fire'?13:8))%({run:16,fire:8,jump:8,idle:8}[p.anim]||8)
 }
 firePlayer(){
  const p=this.p,w=WEAPONS[p.weapon],mx=p.x+(p.dir>0?p.w+10:-10),my=p.y+31, pellets=w.pellets||1;for(let i=0;i<pellets;i++){const off=i-(pellets-1)/2;this.bullets.push({x:mx,y:my,w:10,h:4,vx:p.dir*(w.speed-Math.abs(off)*16),vy:off*55,owner:'player',damage:w.damage,weapon:p.weapon,dead:false,life:2.2,explosive:w.explosive})}p.fireCd=w.rate;this.audio.shot(p.weapon);this.shell(p.x+20,p.y+25,-p.dir);if(Number.isFinite(p.ammo)&&--p.ammo<=0){p.weapon='RIFLE';p.ammo=Infinity}
 }
 updateVehicle(dt){
  const v=this.vehicle;if(v.dead||!v.occupied)return;const a=this.input.current,p=this.p;v.fireCd-=dt;const speed=440;if(a.left){v.x-=speed*dt;p.dir=-1}else if(a.right){v.x+=speed*dt;p.dir=1}v.x=Math.max(0,Math.min(CFG.worldW-v.w,v.x));p.x=v.x+45;p.y=v.y-20;
  if(a.fire&&v.fireCd<=0){this.bullets.push({x:v.x+(p.dir>0?v.w:-8),y:v.y+10,w:11,h:4,vx:p.dir*900,vy:0,owner:'player',damage:1,weapon:'HMG',dead:false,life:2});v.fireCd=.07;this.audio.shot('HMG')}
  if(this.input.pressed('use')||this.input.pressed('jump')){v.occupied=false;p.inVehicle=false;p.x=v.x+(p.dir>0?v.w+6:-p.w-6);p.y=CFG.ground-p.h;p.inv=1}
  v.frame=(v.frame+dt*11)%8
 }
 updateEnemies(dt){
  for(const e of this.enemies){if(e.dead)continue;e.fireCd-=dt;e.hurt-=dt;const dx=this.p.x-e.x,ad=Math.abs(dx);e.dir=Math.sign(dx)||-1;
   if(ad<100){e.state='fire';e.vx=0}else if(ad<420){e.state='run';e.vx=e.dir*(e.kind==='heavy'?72:105)}else{e.state='idle';e.vx=0}
   e.x+=e.vx*dt;if(ad<520&&e.fireCd<=0){this.bullets.push({x:e.x+(e.dir>0?e.w:-8),y:e.y+27,w:9,h:4,vx:e.dir*(e.kind==='heavy'?470:420),vy:0,owner:'enemy',damage:1,dead:false,life:2});e.fireCd=e.kind==='heavy'?.75:1.05+Math.random()*.3;this.audio.enemy()}
   e.frame=(e.frame+dt*(e.state==='run'?10:8))%8
  }
 }
 updateBullets(dt){
  for(const b of this.bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0){b.dead=true;continue}
   if(b.owner==='player'){for(const e of this.enemies){if(!e.dead&&hit(b,e)){b.dead=true;e.hp-=b.damage;e.hurt=.1;this.spark(b.x,b.y,5);if(b.explosive)this.explosion(b.x,b.y,1,90,7);if(e.hp<=0){e.dead=true;this.explosion(e.x+e.w/2,e.y+e.h/2,e.kind==='heavy'?1.15:.8);this.p.score+=e.score}break}}
    if(this.boss&&!this.boss.dead&&hit(b,this.boss)){b.dead=true;this.boss.hp-=b.damage;this.spark(b.x,b.y,6);if(b.explosive)this.explosion(b.x,b.y,1,90,7)}
   }else{
    if(this.p.inVehicle&&!this.vehicle.dead&&hit(b,this.vehicle)){b.dead=true;this.vehicle.hp-=b.damage;this.spark(b.x,b.y,4);if(this.vehicle.hp<=0){this.vehicle.dead=true;this.vehicle.occupied=false;this.p.inVehicle=false;this.p.damage=0;this.explosion(this.vehicle.x+66,this.vehicle.y+34,1.6);this.hurtPlayer(2)}}
    else if(!this.p.inVehicle&&hit(b,this.p)){b.dead=true;this.hurtPlayer(1)}
   }
  }
 }
 hurtPlayer(n){if(this.p.inv>0)return;this.p.hp-=n;this.p.inv=1;this.spark(this.p.x+18,this.p.y+30,7);if(this.p.hp<=0)this.explosion(this.p.x+18,this.p.y+30,1)}
 updatePickups(){for(const q of this.pickups){if(!q.dead&&hit(q,this.p)){q.dead=true;this.p.weapon=q.type;this.p.ammo=WEAPONS[q.type].ammo;this.p.score+=350;this.audio.pickup()}}}
 updateHostages(){for(const h of this.hostages){if(!h.rescued&&hit(h,this.p)){h.rescued=true;this.p.score+=900;this.audio.pickup();this.fx.push({kind:'text',x:h.x,y:h.y,t:1.1,text:'RESCUED +900'})}h.frame=(h.frame+CFG.fixed*7)%8}}
 updateBoss(dt){const b=this.boss;if(b.dead)return;b.phase=b.hp>62?1:b.hp>30?2:3;b.fireCd-=dt;b.frame=(b.frame+dt*8)%8;b.x+=((3910+Math.sin(this.time*.7)*55)-b.x)*dt*.5;if(b.fireCd<=0){const n=b.phase===1?3:b.phase===2?5:7;for(let i=0;i<n;i++){let o=i-(n-1)/2;this.bullets.push({x:b.x+135,y:b.y+58+o*11,w:10,h:4,vx:-520-Math.abs(o)*20,vy:o*(b.phase===3?70:40),owner:'enemy',damage:1,dead:false,life:3})}b.fireCd=b.phase===1?.8:b.phase===2?.55:.38;this.audio.enemy()}if(b.hp<=0){b.dead=true;this.audio.boss=false;for(let i=0;i<5;i++)setTimeout(()=>this.explosion(b.x+30+i*30,b.y+35+(i%2)*45,1.3),i*120);setTimeout(()=>this.end(true),850)}}
 explosion(x,y,scale=1,r=0,dmg=0){this.fx.push({kind:'explosion',x,y,t:.65,frame:0,scale});this.audio.explode(scale);if(r){for(const e of this.enemies){if(Math.hypot(e.x+e.w/2-x,e.y+e.h/2-y)<r){e.hp-=dmg;if(e.hp<=0){e.dead=true;this.p.score+=e.score}}}if(this.boss&&Math.hypot(this.boss.x+95-x,this.boss.y+70-y)<r)this.boss.hp-=dmg}}
 spark(x,y,n){for(let i=0;i<n;i++)this.fx.push({kind:'spark',x,y,vx:(Math.random()-.5)*190,vy:-50-Math.random()*180,t:.35})}
 shell(x,y,dir){this.fx.push({kind:'shell',x,y,vx:dir*70+(Math.random()-.5)*20,vy:-100,t:.55})}
 dust(x,y){for(let i=0;i<6;i++)this.fx.push({kind:'dust',x:x+(Math.random()-.5)*18,y,vx:(Math.random()-.5)*50,vy:-20-Math.random()*50,t:.5})}
 updateFx(dt){for(const f of this.fx){f.t-=dt;if(f.kind==='spark'||f.kind==='shell'||f.kind==='dust'){f.vy+=500*dt;f.x+=f.vx*dt;f.y+=f.vy*dt}if(f.kind==='explosion')f.frame+=dt*18}this.fx=this.fx.filter(f=>f.t>0)}
 end(win){if(this.ended)return;this.ended=true;this.running=false;this.onEnd?.({win,score:this.p.score})}
 draw(ts){
  const c=this.c;c.clearRect(0,0,CFG.W,CFG.H);this.drawWorld(c,ts);this.drawObjects(c,ts);this.drawFx(c);this.drawHud(c)
 }
 drawWorld(c,ts){
  const bg=this.img.bg;const scale=CFG.H/bg.height;const bw=bg.width*scale;let x=-(this.cam*.10)%bw;c.drawImage(bg,x,0,bw,CFG.H);c.drawImage(bg,x+bw,0,bw,CFG.H);
  // atmospheric depth
  c.fillStyle='rgba(29,23,27,.22)';c.fillRect(0,0,CFG.W,CFG.H);
  // mid city silhouettes
  let off=-(this.cam*.35%210);for(let i=-1;i<5;i++){let xx=off+i*210;c.fillStyle='rgba(33,33,39,.55)';c.fillRect(xx,185,58,103);c.fillRect(xx+70,214,90,74);c.fillStyle='rgba(225,168,90,.18)';for(let k=0;k<4;k++)c.fillRect(xx+78+k*15,230,5,8)}
  // palms
  c.strokeStyle='rgba(25,28,29,.8)';c.lineWidth=7;for(let wx=360;wx<CFG.worldW;wx+=510){let sx=wx-this.cam*.68;if(sx<-60||sx>660)continue;c.beginPath();c.moveTo(sx,CFG.ground);c.quadraticCurveTo(sx-8,230,sx+4,185);c.stroke();c.fillStyle='rgba(20,26,26,.83)';for(let k=0;k<7;k++){c.save();c.translate(sx+4,185);c.rotate(k*Math.PI*2/7);c.fillRect(0,-3,50,6);c.restore()}}
  // ground
  let g=c.createLinearGradient(0,CFG.ground,0,CFG.H);g.addColorStop(0,'#8b6244');g.addColorStop(1,'#3e3029');c.fillStyle=g;c.fillRect(0,CFG.ground,CFG.W,CFG.H-CFG.ground);
  c.globalAlpha=.24;for(let i=0;i<8;i++){c.strokeStyle=i%2?'#c09059':'#4d3930';c.beginPath();let yy=CFG.ground+7+i*7;for(let xx=-(this.cam*.8%110)-110;xx<CFG.W+110;xx+=110){c.moveTo(xx,yy);c.quadraticCurveTo(xx+28,yy-5,xx+55,yy);c.quadraticCurveTo(xx+82,yy+4,xx+110,yy)}c.stroke()}c.globalAlpha=1
 }
 sprite(img,fw,fh,frame,x,y,flip=false,scale=1){const c=this.c,f=Math.floor(frame)%(img.width/fw);c.save();if(flip){c.translate(Math.round(x+fw*scale),0);c.scale(-1,1);x=0}else x=Math.round(x);c.drawImage(img,f*fw,0,fw,fh,x,Math.round(y),fw*scale,fh*scale);c.restore()}
 drawObjects(c,ts){
  // pickups
  for(const q of this.pickups){if(q.dead)continue;let x=q.x-this.cam,y=q.y+Math.sin(ts*5+q.x)*4;c.fillStyle='#161b1f';c.fillRect(x,y,34,28);c.fillStyle='#d6ad52';c.fillRect(x+3,y+3,28,22);c.fillStyle='#161b1f';c.font='bold 9px monospace';c.fillText(q.type.slice(0,3),x+6,y+17)}
  for(const h of this.hostages){if(!h.rescued)this.sprite(this.img.hostage,28,40,h.frame,h.x-this.cam,h.y+12,false,1.25)}
  for(const e of this.enemies){let key=e.kind==='heavy'?'heavy':'soldier';let anim=e.state==='run'?'Run':e.state==='fire'?'Fire':'Idle';let img=this.img[key+anim];this.sprite(img,34,42,e.frame,e.x-this.cam,e.y-2,e.dir>0,1.5)}
  if(!this.vehicle.dead)this.sprite(this.vehicle.hp<10?this.img.hummerDamaged:this.img.hummer,88,50,this.vehicle.frame,this.vehicle.x-this.cam,this.vehicle.y-7,this.p.dir<0,1.5)
  if(this.boss&&!this.boss.dead)this.sprite(this.img.boss,150,100,this.boss.frame,this.boss.x-this.cam,this.boss.y,false,1.25)
  if(!this.p.inVehicle)this.sprite(this.img['player'+this.p.anim[0].toUpperCase()+this.p.anim.slice(1)],42,48,this.p.frame,this.p.x-this.cam,this.p.y-7,this.p.dir<0,1.5)
  for(const b of this.bullets){c.fillStyle=b.owner==='player'?'#ffd16b':'#ff6b43';c.fillRect(b.x-this.cam,b.y,b.w,b.h)}
 }
 drawFx(c){
  for(const f of this.fx){let x=f.x-this.cam,y=f.y;if(f.kind==='explosion')this.sprite(this.img.explosion,64,64,f.frame,x-32*f.scale,y-32*f.scale,false,f.scale);else if(f.kind==='spark'){c.fillStyle='#ffd168';c.fillRect(x,y,3,3)}else if(f.kind==='shell'){c.fillStyle='#d2ad57';c.fillRect(x,y,3,2)}else if(f.kind==='dust'){c.globalAlpha=Math.max(0,f.t*2);c.fillStyle='#b18a68';c.fillRect(x,y,8,5);c.globalAlpha=1}else if(f.kind==='text'){c.fillStyle='#f1c55b';c.font='bold 13px monospace';c.fillText(f.text,x,y)}}
 }
 drawHud(c){
  c.fillStyle='rgba(5,7,10,.82)';c.fillRect(12,10,192,43);c.fillRect(CFG.W-190,10,178,43);c.fillStyle='#eadfc9';c.font='bold 13px monospace';c.fillText(`SCORE ${String(this.p.score).padStart(7,'0')}`,22,29);for(let i=0;i<this.p.maxHp;i++){c.fillStyle=i<this.p.hp?'#d94a36':'#33363a';c.fillRect(22+i*22,37,16,7)}c.fillStyle='#e9dec9';c.fillText(`${this.p.weapon} ${Number.isFinite(this.p.ammo)?this.p.ammo:'∞'}`,CFG.W-178,29);c.fillStyle='#e9b84f';c.fillText(`BOMB ${this.p.bombs}`,CFG.W-178,45);
  c.textAlign='center';c.fillStyle='rgba(5,7,10,.83)';c.fillRect(CFG.W/2-41,10,82,43);c.fillStyle='#f0bd55';c.fillText('TIME',CFG.W/2,24);c.fillStyle='#f5ead5';c.font='bold 21px monospace';c.fillText(String(Math.ceil(this.remaining)).padStart(3,'0'),CFG.W/2,46);c.textAlign='left';
  if(this.boss&&!this.boss.dead){c.fillStyle='rgba(4,5,7,.84)';c.fillRect(126,62,356,24);c.fillStyle='#44252a';c.fillRect(135,70,338,8);c.fillStyle='#d34b38';c.fillRect(135,70,338*(this.boss.hp/this.boss.maxHp),8);c.fillStyle='#f0e3ca';c.font='bold 10px monospace';c.textAlign='center';c.fillText(`COMMAND MECH // PHASE ${this.boss.phase}`,CFG.W/2,68);c.textAlign='left'}
  if(this.fx.some(f=>f.kind==='warning')){c.fillStyle='rgba(22,4,5,.73)';c.fillRect(0,125,CFG.W,74);c.fillStyle='#ef6046';c.font='bold 18px monospace';c.textAlign='center';c.fillText('⚠ WARNING ⚠',CFG.W/2,151);c.fillStyle='#f6ead2';c.font='900 33px system-ui';c.fillText('HEAVY ARMOR INBOUND',CFG.W/2,181);c.textAlign='left'}
 }
}
