import { COLORS, PLAYER_PALETTES } from './config.js';
const R=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};

export function drawPlayer(c,p,cam,time){
  if(p.inVehicle)return;const x=Math.round(p.x-cam.x),y=Math.round(p.y),pal=PLAYER_PALETTES[p.index?'p2':'p1'];const run=p.onGround&&Math.abs(p.vx)>20;const bob=run?(Math.sin(time*18+p.index)*1.2):Math.sin(time*4+p.index)*.35;
  c.save();if(p.inv>0&&Math.floor(time*22)%2===0)c.globalAlpha=.35;
  if(p.status==='mummy'){R(c,x+5,y+4,8,17,'#d8cfb1');R(c,x+3,y+7,12,2,'#8e826a');R(c,x+2,y+12,12,2,'#8e826a');R(c,x+6,y,6,5,'#c9c1a6');R(c,x+8,y+2,1,1,'#f4583f');}
  else{
    R(c,x+5,y+4+bob,8,7,pal[4]);R(c,x+6,y+2+bob,7,3,'#1b2023');R(c,x+4,y+6+bob,11,2,'#11151a');R(c,x+2,y+11+bob,14,10,p.status==='overfed'?pal[3]:'#e8ddc7');
    R(c,x+4,y+11+bob,10,2,pal[3]);R(c,x+2,y+20+bob,5,8,pal[9]);R(c,x+11,y+20+bob,5,8,pal[9]);
    R(c,x+(p.dir>0?12:-7),y+13+bob,10,4,pal[1]);R(c,x+(p.dir>0?20:-9),y+14+bob,6,2,pal[11]);
    if(run){R(c,x+1,y+27,6,2,pal[0]);R(c,x+11,y+26,6,3,pal[0]);}else{R(c,x+2,y+27,5,2,pal[0]);R(c,x+11,y+27,5,2,pal[0]);}
  }
  c.restore();
}
export function drawEnemy(c,e,cam,time){
  const x=Math.round(e.x-cam.x),y=Math.round(e.y),red=e.tier>1?'#a83f36':'#54634b',hi=e.tier>1?'#d25a45':'#788467';
  if(e.state==='dead')return;c.save();if(e.hurt>0)c.globalCompositeOperation='screen';
  R(c,x+4,y+3,8,6,'#b77e59');R(c,x+3,y+1,10,3,red);R(c,x+2,y+9,12,11,red);R(c,x+3,y+10,10,3,hi);R(c,x+3,y+20,4,7,'#353c39');R(c,x+10,y+20,4,7,'#353c39');
  if(e.state==='idle'){R(c,x+(e.dir>0?11:-5),y+12,8,3,'#2b3134');}
  else if(e.state==='melee'){R(c,x+(e.dir>0?13:-7),y+10,10,2,'#d6d0bb');}
  else{R(c,x+(e.dir>0?12:-7),y+11,9,3,'#282e31');R(c,x+(e.dir>0?19:-9),y+12,4,1,'#69767d');}
  c.restore();
}
export function drawTurret(c,t,cam){const x=t.x-cam.x,y=t.y;R(c,x,y+7,22,10,'#454f51');R(c,x+4,y+2,14,8,'#67756c');R(c,x+(t.dir>0?16:-8),y+4,14,3,'#2b3337');R(c,x+6,y+15,3,5,'#24292c');R(c,x+14,y+15,3,5,'#24292c');}
export function drawBoss(c,b,cam,time){const x=b.x-cam.x,y=b.y,shake=Math.sin(time*4)*.7;R(c,x,y+16+shake,70,38,'#39454a');R(c,x+7,y+8+shake,56,20,'#59665f');R(c,x+24,y+2+shake,22,12,'#2a3034');R(c,x+30,y+7+shake,8,8,'#d74b38');R(c,x+(b.dir>0?56:-22),y+20+shake,36,10,'#2b3338');R(c,x+7,y+49+shake,17,8,'#22292c');R(c,x+47,y+49+shake,17,8,'#22292c');if(b.phase>=2){R(c,x+4,y+13,4,4,'#f2b947');R(c,x+62,y+13,4,4,'#f2b947');}}
export function drawHummer(c,v,cam,time){const x=v.x-cam.x,y=v.y,s=Math.sin(time*10)*.5*(Math.abs(v.vx)>20?1:0);R(c,x+5,y+7+s,45,16,'#645b3e');R(c,x+10,y+2+s,28,10,'#756c4b');R(c,x+13,y+4+s,10,6,'#253039');R(c,x+25,y+4+s,10,6,'#253039');R(c,x+42,y+10+s,10,7,'#4a442f');R(c,x+8,y+20+s,10,8,'#1c2022');R(c,x+38,y+20+s,10,8,'#1c2022');R(c,x+15,y+22+s,28,3,'#82734c');if(v.occupiedBy){R(c,x+24,y-2+s,10,4,'#343c40');R(c,x+31,y-1+s,13,2,'#202629');}}
export function drawHostage(c,h,cam,time){const x=h.x-cam.x,y=h.y,b=Math.sin(time*3+h.x)*1;R(c,x+4,y+2+b,6,6,'#b9825d');R(c,x+3,y+7+b,8,10,'#b6a47c');R(c,x+4,y+16+b,3,7,'#53493d');R(c,x+9,y+16+b,3,7,'#53493d');R(c,x+3,y+6+b,1,10,'#ddd0aa');R(c,x+12,y+6+b,1,10,'#ddd0aa');}
export function drawPickup(c,p,cam,time){const x=p.x-cam.x,y=p.y+Math.sin(time*5+p.x)*1.5;R(c,x,y,18,11,'#222a2e');R(c,x+2,y+2,14,7,'#d3ad53');c.fillStyle='#101317';c.font='bold 5px monospace';c.fillText(p.label.slice(0,3),x+3,y+7);}
export function drawBullet(c,b,cam){const x=b.x-cam.x,y=b.y;c.fillStyle=b.color||'#ffd36c';if(b.flame){c.fillRect(x-2,y-2,5,4);c.fillStyle='#ff4f2e';c.fillRect(x,y-1,4,2);}else if(b.laser){c.fillRect(x-7,y,12,1);}else{c.fillRect(x,y,4,2);}}
export function drawGrenade(c,g,cam){const x=g.x-cam.x,y=g.y;R(c,x,y,4,4,'#505a4d');R(c,x+1,y-1,2,1,'#b89e60');}
export function drawDestructible(c,d,cam){const x=d.x-cam.x,y=d.y;const hp=d.hp/d.maxHp;R(c,x,y,d.w,d.h,d.kind==='crate'?'#72543b':'#786a5f');R(c,x+2,y+2,d.w-4,2,'#aa8155');if(hp<.7){R(c,x+d.w*.4,y+2,1,d.h-4,'#342b27');R(c,x+3,y+d.h*.45,d.w-6,1,'#342b27');}}
