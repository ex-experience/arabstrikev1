import { PALETTE } from './config.js';

const P=PALETTE;
const r=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
const poly=(c,pts,fill)=>{c.fillStyle=fill;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fill();};
const line=(c,x1,y1,x2,y2,w,stroke)=>{c.strokeStyle=stroke;c.lineWidth=w;c.lineCap='square';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};

function shadow(c,x,y,w=.9){
  c.save();c.globalAlpha=.28;c.fillStyle='#000';c.beginPath();c.ellipse(x,y,34*w,7*w,0,0,Math.PI*2);c.fill();c.restore();
}

function drawRifle(c,x,y,dir=1,kind='RIFLE',recoil=0){
  c.save();c.translate(x,y);c.scale(dir,1);
  const long=kind==='SHOTGUN'?50:kind==='HMG'?55:46;
  r(c,2+recoil,0,long,7,'#161b1f');r(c,8+recoil,-3,long*.62,3,'#707a7d');r(c,17+recoil,7,7,10,'#372c25');
  r(c,long-3+recoil,1,13,3,'#111');
  if(kind==='HMG'){r(c,13+recoil,7,26,4,'#a47b3d');r(c,28+recoil,10,4,9,'#b78c49');}
  if(kind==='SHOTGUN'){r(c,12+recoil,5,28,4,'#6b442c');}
  c.restore();
}

export function drawPlayer(c,p,camera,time){
  const sx=Math.round(p.x-camera.x), sy=Math.round(p.y); if(p.inv>0&&Math.floor(p.inv*14)%2===0)return;
  const moving=Math.abs(p.vx)>18&&p.onGround, phase=time*12, leg=moving?Math.sin(phase)*8:0, bob=moving?Math.abs(Math.sin(phase))*2:Math.sin(time*2.5)*.8;
  shadow(c,sx+p.w/2,sy+p.h+4,1);
  c.save(); c.translate(Math.round(sx+p.w/2),Math.round(sy+bob)); c.scale(p.dir,1); c.translate(-p.w/2,0);
  // back scarf / fabric
  poly(c,[[-4,22],[-18,30],[-8,36],[4,30]],'#b33b2e');r(c,-11,29,15,5,'#7d291f');
  // legs with running separation
  r(c,8,53+Math.max(0,-leg*.2),11,21+leg*.55,'#202a2e');r(c,26,53+Math.max(0,leg*.2),11,21-leg*.55,'#202a2e');
  r(c,5,71+Math.max(0,leg*.55),17,7,'#11161a');r(c,24,71+Math.max(0,-leg*.55),18,7,'#11161a');
  // torso fatigues
  r(c,4,25,36,34,'#475743');r(c,7,29,30,28,'#5c6a4e');
  r(c,9,31,9,16,'#26322c');r(c,25,31,9,16,'#26322c');r(c,20,27,3,30,'#9d7a48');
  r(c,3,37,5,16,'#2a342f');r(c,39,37,5,16,'#2a342f');
  // shoulder patch + belt
  r(c,5,28,8,5,'#d7b759');r(c,5,55,36,5,'#22282a');r(c,22,56,8,7,'#b49153');
  // neck + head
  r(c,16,18,13,10,P.skin);r(c,10,2,27,23,P.skin);r(c,13,0,22,7,'#17181a');r(c,8,6,7,13,'#17181a');
  r(c,28,8,10,4,P.skinHi);r(c,34,10,5,5,'#6f4936'); // nose
  r(c,27,9,4,3,'#151515'); r(c,17,19,18,4,'#654332'); // beard line
  r(c,10,20,27,5,'#31251f');r(c,30,15,8,3,'#31251f');
  // goggles on forehead
  r(c,15,2,18,4,'#262a2e');r(c,17,3,6,3,'#6d92a4');r(c,25,3,6,3,'#6d92a4');
  // arm + weapon
  r(c,30,30,18,9,P.skin);r(c,40,34,14,8,P.skinHi);r(c,28,27,10,8,'#4c5d48');
  const recoil=p.fireFlash>0?4:0; drawRifle(c,43,34,p.dir>0?1:1,p.weapon,recoil);
  c.restore();
}

export function drawEnemy(c,e,camera,time){
  const sx=Math.round(e.x-camera.x),sy=Math.round(e.y),heavy=e.kind==='heavy';
  const moving=Math.abs(e.vx)>5,phase=time*(heavy?7:9)+e.x*.03,leg=moving?Math.sin(phase)*(heavy?5:7):0,bob=moving?Math.abs(Math.sin(phase))*1.5:0;
  shadow(c,sx+e.w/2,sy+e.h+4,heavy?1.12:.9);
  c.save();c.translate(Math.round(sx+e.w/2),Math.round(sy+bob));c.scale(e.dir,1);c.translate(-e.w/2,0);
  const base=heavy?'#65523d':'#736442',hi=heavy?'#847158':'#97865b';
  r(c,8,heavy?52:45,heavy?14:10,heavy?26:19,'#252b2c');r(c,heavy?32:24,heavy?52:45,heavy?14:10,heavy?26:19,'#252b2c');
  r(c,5,heavy?73:59,20,7,'#141719');r(c,heavy?30:22,heavy?73:59,21,7,'#141719');
  r(c,3,heavy?22:20,e.w-6,heavy?39:32,base);r(c,7,heavy?25:23,e.w-14,heavy?31:26,hi);
  // vest/pouches
  r(c,9,heavy?29:28,10,15,'#33382f');r(c,e.w-20,heavy?29:28,10,15,'#33382f');r(c,10,heavy?48:44,e.w-20,6,'#272c29');
  // head wrap/helmet
  r(c,heavy?12:9,1,e.w-(heavy?24:18),heavy?24:21,P.skin);r(c,heavy?8:7,0,e.w-(heavy?16:14),8,heavy?'#423f35':'#b58b46');
  r(c,e.w-17,9,8,4,'#1a1a18');r(c,e.w-12,13,5,4,'#6b4936');
  // scarf
  r(c,8,18,e.w-16,7,heavy?'#713629':'#854030');
  // arms & rifle
  r(c,e.w-16,27,18,8,P.skin);r(c,e.w-4,31,14,7,P.skinHi);drawRifle(c,e.w+3,30,1,heavy?'HMG':'RIFLE',e.fireFlash>0?3:0);
  if(heavy){r(c,0,20,8,32,'#343b38');r(c,e.w-8,20,8,32,'#343b38');}
  c.restore();
  if(heavy){r(c,sx,sy-12,e.w,5,'rgba(0,0,0,.7)');r(c,sx,sy-12,e.w*(e.hp/e.maxHp),5,'#d45a45');}
}

export function drawTurret(c,t,camera,time){
  const sx=Math.round(t.x-camera.x),sy=Math.round(t.y);shadow(c,sx+t.w/2,sy+t.h+4,1.1);
  c.save();
  // sandbag nest
  for(let i=0;i<5;i++){const x=sx+i*14,y=sy+32+(i%2)*4;r(c,x,y,17,16,i%2?'#786449':'#8c7757');r(c,x+3,y+3,11,2,'rgba(255,255,255,.12)');}
  r(c,sx+14,sy+8,46,31,'#3e4945');r(c,sx+20,sy+2,34,15,'#59645e');r(c,sx+28,sy-5,18,10,'#242b2a');
  const aim=t.aim||-1;r(c,t.aim>0?sx+47:sx-39,sy+8,48,8,'#1d2426');r(c,t.aim>0?sx+73:sx-43,sy+9,18,5,'#717d78');
  r(c,sx+29,sy+4,6,6,'#d54c37');c.restore();
}

export function drawBoss(c,b,camera,time){
  const sx=Math.round(b.x-camera.x),sy=Math.round(b.y),dir=b.dir||-1;shadow(c,sx+b.w/2,sy+b.h+6,2.5);
  c.save();
  // tracks
  r(c,sx+16,sy+128,b.w-32,57,'#171d20');r(c,sx+24,sy+136,b.w-48,42,'#3a4347');
  for(let i=0;i<7;i++){c.fillStyle='#14191c';c.beginPath();c.arc(sx+40+i*29,sy+157,13,0,Math.PI*2);c.fill();r(c,sx+34+i*29,sy+151,12,12,'#697278');}
  // hull
  poly(c,[[sx+18,sy+118],[sx+39,sy+57],[sx+199,sy+48],[sx+236,sy+111],[sx+218,sy+136],[sx+31,sy+136]],'#4d5857');
  r(c,sx+42,sy+65,155,54,'#65706b');r(c,sx+50,sy+72,66,29,'#30383a');r(c,sx+55,sy+77,23,16,'#96aa9c');r(c,sx+84,sy+77,23,16,'#96aa9c');
  // armor plates / markings
  r(c,sx+121,sy+75,60,10,'#3b4646');r(c,sx+124,sy+91,52,17,'#53615d');r(c,sx+132,sy+94,8,10,'#d4ad4f');
  // turret and cannon
  r(c,sx+84,sy+18,105,49,'#596662');poly(c,[[sx+95,sy+13],[sx+169,sy+9],[sx+192,sy+28],[sx+82,sy+31]],'#738079');
  const cannonX=dir>0?sx+175:sx-96;r(c,cannonX,sy+31,112,18,'#222a2d');r(c,dir>0?sx+250:sx-103,sy+34,31,12,'#68747a');
  // missile pod
  r(c,sx+26,sy+43,49,38,'#353d3e');for(let yy=0;yy<2;yy++)for(let xx=0;xx<3;xx++){c.fillStyle='#11181b';c.beginPath();c.arc(sx+36+xx*13,sy+54+yy*14,5,0,Math.PI*2);c.fill();}
  // antenna / lights
  line(c,sx+143,sy+13,sx+148,sy-26,3,'#343b3e');r(c,sx+145,sy-31,7,7,'#df4936');
  if(Math.sin(time*8)>0)r(c,sx+214,sy+104,10,6,'#f3c654');
  // damage smoke
  if(b.hp/b.maxHp<.55){c.save();c.globalAlpha=.35;for(let i=0;i<3;i++){c.fillStyle='#5f5d5d';c.beginPath();c.arc(sx+155+i*13,sy+5-Math.sin(time*1.8+i)*12,13+i*5,0,Math.PI*2);c.fill();}c.restore();}
  c.restore();
}

export function drawPickup(c,p,camera,time){
  const sx=p.x-camera.x,sy=p.y+Math.sin(p.bob)*6;shadow(c,sx+p.w/2,sy+p.h+10,.55);
  c.save();c.translate(Math.round(sx),Math.round(sy));
  r(c,0,5,p.w,p.h-5,'#30363a');r(c,3,1,p.w-6,8,p.type==='HMG'?'#e1b74f':'#c66545');r(c,6,11,p.w-12,14,'#171b1e');
  c.fillStyle='#efe8d0';c.font='900 11px monospace';c.textAlign='center';c.fillText(p.type==='HMG'?'H':'S',p.w/2,22);c.restore();
}

export function drawBullet(c,b,camera){
  const x=b.x-camera.x,y=b.y;c.save();c.globalCompositeOperation='screen';const g=c.createLinearGradient(x-18,y,x+18,y);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,b.owner==='player'?'#ffd76a':'#ff6a58');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-16,y-2,34,5);c.restore();
}

export function drawGrenade(c,g,camera,time){
  const x=g.x-camera.x+10,y=g.y+10;c.save();c.translate(x,y);c.rotate(time*8);r(c,-8,-8,16,16,'#3f4e43');r(c,-5,-10,10,4,'#bda253');r(c,6,-9,5,3,'#232b28');c.restore();
}
