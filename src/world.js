import { GAME, PALETTE } from './config.js';
const P=PALETTE;

function rng(seed){let s=seed>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296);}
const rr=rng(81292);
const rect=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};

export class World {
  constructor(){
    this.stars=Array.from({length:120},()=>({x:rr()*GAME.width,y:rr()*330,a:.25+rr()*.7,s:rr()<.08?2:1}));
    this.buildings=[];let x=320;
    while(x<GAME.worldWidth-300){
      const w=160+rr()*180,h=100+rr()*145;
      this.buildings.push({x,w,h,seed:Math.floor(rr()*9999),tone:rr(),tower:rr()<.18,awning:rr()<.55});
      x+=w+85+rr()*170;
    }
    this.palms=[];for(let px=520;px<GAME.worldWidth;px+=430+rr()*600)this.palms.push({x:px,h:120+rr()*100,lean:(rr()-.5)*.14});
    this.scrap=[];for(let sx=500;sx<GAME.worldWidth;sx+=360+rr()*520)this.scrap.push({x:sx,type:rr()<.45?'crate':rr()<.75?'barrel':'rock',scale:.7+rr()*.7});
  }
  draw(c,camera,time){
    this.sky(c,time); this.far(c,camera,time); this.mid(c,camera,time); this.village(c,camera,time); this.ground(c,camera,time);
  }
  sky(c,time){
    const g=c.createLinearGradient(0,0,0,GAME.groundY);g.addColorStop(0,'#0b1024');g.addColorStop(.42,'#24234b');g.addColorStop(.75,'#57415a');g.addColorStop(1,'#a56e54');c.fillStyle=g;c.fillRect(0,0,GAME.width,GAME.groundY);
    for(const s of this.stars){c.globalAlpha=s.a*(.78+.22*Math.sin(time*.7+s.x));rect(c,s.x,s.y,s.s,s.s,'#e7e1c8');}c.globalAlpha=1;
    // moon + halo
    c.save();c.globalCompositeOperation='screen';let mg=c.createRadialGradient(1035,114,0,1035,114,118);mg.addColorStop(0,'rgba(241,220,178,.26)');mg.addColorStop(.35,'rgba(209,190,169,.10)');mg.addColorStop(1,'rgba(160,160,190,0)');c.fillStyle=mg;c.beginPath();c.arc(1035,114,118,0,Math.PI*2);c.fill();c.restore();
    c.fillStyle='#dfd3b8';c.beginPath();c.arc(1035,114,43,0,Math.PI*2);c.fill();c.fillStyle='rgba(85,75,88,.18)';c.beginPath();c.arc(1019,104,8,0,Math.PI*2);c.arc(1049,126,6,0,Math.PI*2);c.fill();
    // drifting cloud bands
    c.save();c.globalAlpha=.14;c.fillStyle='#9a8fa7';for(let i=0;i<6;i++){const x=((i*270-time*8)%1700)-180,y=100+i*55;c.beginPath();c.ellipse(x,y,150,22,0,0,Math.PI*2);c.fill();}c.restore();
  }
  far(c,camera,time){
    // distant mountains
    this.mountainLayer(c,camera,.06,330,92,'#1b2037',.0021);
    this.mountainLayer(c,camera,.13,390,80,'#252844',.0035);
    // dunes
    c.fillStyle='#4b3e48';c.beginPath();c.moveTo(0,GAME.groundY);for(let x=0;x<=GAME.width+60;x+=60){const wx=x+camera.x*.22;c.lineTo(x,470+Math.sin(wx*.0021)*42+Math.sin(wx*.0052)*18);}c.lineTo(GAME.width,GAME.groundY);c.closePath();c.fill();
    // far city silhouettes
    c.save();c.globalAlpha=.42;const off=-(camera.x*.18%320);for(let i=-1;i<6;i++){const x=off+i*320;rect(c,x,410,70,160,'#292a3a');rect(c,x+83,455,120,115,'#2d2d3b');rect(c,x+220,430,52,140,'#262736');for(let w=0;w<3;w++)rect(c,x+95+w*29,477,9,12,'rgba(222,175,101,.22)');}c.restore();
  }
  mountainLayer(c,camera,factor,base,amp,color,freq){c.fillStyle=color;c.beginPath();c.moveTo(0,GAME.height);for(let x=0;x<=GAME.width+80;x+=80){const wx=x+camera.x*factor,y=base+Math.sin(wx*freq)*amp+Math.sin(wx*freq*2.1)*amp*.28;c.lineTo(x,y);}c.lineTo(GAME.width,GAME.height);c.closePath();c.fill();}
  mid(c,camera,time){
    // palms behind architecture
    for(const p of this.palms){const sx=p.x-camera.x*.62;if(sx<-170||sx>GAME.width+170)continue;this.palm(c,sx,GAME.groundY-3,p.h,p.lean,'rgba(21,27,34,.72)');}
    // atmospheric dust strip
    const g=c.createLinearGradient(0,390,0,GAME.groundY);g.addColorStop(0,'rgba(192,131,89,0)');g.addColorStop(1,'rgba(208,146,89,.15)');c.fillStyle=g;c.fillRect(0,390,GAME.width,GAME.groundY-390);
  }
  palm(c,x,ground,h,lean,color){
    c.save();c.translate(x,ground);c.rotate(lean);c.strokeStyle=color;c.lineWidth=9;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,-h*.55,3,-h);c.stroke();c.translate(3,-h);c.fillStyle=color;for(let i=0;i<8;i++){c.save();c.rotate((i/8)*Math.PI*2);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(32,-10,68,5);c.quadraticCurveTo(35,5,0,0);c.fill();c.restore();}c.restore();
  }
  village(c,camera,time){
    for(const b of this.buildings){const sx=b.x-camera.x;if(sx<-b.w-80||sx>GAME.width+80)continue;this.building(c,sx,GAME.groundY,b,time);}
  }
  building(c,x,ground,b,time){
    const y=ground-b.h,w=b.w,h=b.h,base=b.tone>.5?'#756965':'#6c6261',hi=b.tone>.5?'#98877b':'#8d7e75';
    // cast shadow block
    rect(c,x+8,y+8,w,h,'rgba(12,13,19,.32)');rect(c,x,y,w,h,base);
    // rough plaster bands
    rect(c,x,y,w,9,hi);rect(c,x+4,y+Math.round(h*.58),w-8,6,'rgba(49,42,43,.28)');
    for(let i=0;i<5;i++){const px=x+12+(i*47+b.seed)%Math.max(50,w-28),py=y+22+((i*31+b.seed)%Math.max(30,h-45));rect(c,px,py,18+(i%3)*8,3,'rgba(45,39,40,.18)');}
    // door arch
    const dx=x+w*.52-22,dy=ground-58;rect(c,dx,dy+18,44,40,'#2a2629');c.fillStyle='#2a2629';c.beginPath();c.arc(dx+22,dy+18,22,Math.PI,0);c.fill();rect(c,dx+6,dy+25,4,28,'#5e5049');rect(c,dx+28,dy+25,4,28,'#5e5049');
    // windows
    const wy=y+33;for(const wx of [x+25,x+w-55]){if(wx<dx-35||wx>dx+60){rect(c,wx,wy,30,29,'#272832');rect(c,wx+4,wy+4,22,19,'#354153');rect(c,wx+14,wy+3,3,23,'#17191f');}}
    // warm interior pixel
    if(Math.sin((b.seed%10)+time*.3)>-.2){c.save();c.globalAlpha=.34;rect(c,x+29,wy+8,20,13,'#e8a95c');c.restore();}
    // roof details
    rect(c,x-6,y-10,w+12,12,'#49434a');for(let i=0;i<w;i+=34)rect(c,x+i,y-15,18,6,'#574b49');
    if(b.tower){rect(c,x+w*.68,y-62,52,62,base);rect(c,x+w*.68-5,y-68,62,9,hi);rect(c,x+w*.68+13,y-44,24,28,'#272832');}
    if(b.awning){const ax=x-14,ay=y+h*.55;rect(c,ax,ay,w*.46,8,'#493735');for(let i=0;i<5;i++)rect(c,ax+i*(w*.46/5),ay+8,w*.46/10,20,i%2?'#a45a45':'#d1a15c');}
    // rooftop aerial wire
    c.strokeStyle='rgba(20,21,27,.65)';c.lineWidth=2;c.beginPath();c.moveTo(x+w*.2,y-12);c.quadraticCurveTo(x+w*.5,y+4,x+w*.82,y-10);c.stroke();
  }
  ground(c,camera,time){
    const gy=GAME.groundY;const g=c.createLinearGradient(0,gy,0,GAME.height);g.addColorStop(0,'#76583f');g.addColorStop(1,'#3d322e');c.fillStyle=g;c.fillRect(0,gy,GAME.width,GAME.height-gy);
    // sand ridges that scroll in world space
    c.save();c.globalAlpha=.3;for(let i=0;i<15;i++){const y=gy+9+(i*13)%100,x=-((camera.x*.75+i*133)%280);c.strokeStyle=i%2?'#c49058':'#4d3c33';c.lineWidth=2;c.beginPath();for(let k=x-280;k<GAME.width+280;k+=280){c.moveTo(k,y);c.quadraticCurveTo(k+75,y-8,k+150,y);c.quadraticCurveTo(k+225,y+7,k+280,y);}c.stroke();}c.restore();
    // world debris
    for(const d of this.scrap){const sx=d.x-camera.x;if(sx<-80||sx>GAME.width+80)continue; if(d.type==='crate'){rect(c,sx,gy-25*d.scale,34*d.scale,25*d.scale,'#66513a');rect(c,sx+4,gy-21*d.scale,26*d.scale,4*d.scale,'#98734a');rect(c,sx+14*d.scale,gy-25*d.scale,4*d.scale,25*d.scale,'#3c3028');}else if(d.type==='barrel'){rect(c,sx,gy-32*d.scale,22*d.scale,32*d.scale,'#454e4b');rect(c,sx,gy-27*d.scale,22*d.scale,3*d.scale,'#747f79');rect(c,sx,gy-8*d.scale,22*d.scale,3*d.scale,'#747f79');}else{c.fillStyle='#55463c';c.beginPath();c.ellipse(sx,gy-5,18*d.scale,8*d.scale,0,0,Math.PI*2);c.fill();}}
    // vignette
    const vg=c.createRadialGradient(GAME.width/2,GAME.height*.48,220,GAME.width/2,GAME.height*.5,760);vg.addColorStop(.45,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.42)');c.fillStyle=vg;c.fillRect(0,0,GAME.width,GAME.height);
  }
}
