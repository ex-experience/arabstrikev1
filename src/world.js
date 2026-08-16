import { GAME, COLORS } from './config.js';
const rect=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};

export class World{
  constructor(){
    this.stars=Array.from({length:95},(_,i)=>({x:(i*97)%304,y:(i*47)%92,a:.25+(i%7)/10}));
    this.palms=Array.from({length:18},(_,i)=>({x:230+i*295+(i%3)*62,h:34+(i%5)*4}));
    this.buildings=Array.from({length:28},(_,i)=>({x:160+i*185+(i%4)*33,w:42+(i%3)*8,h:32+(i%5)*5,t:i%3}));
  }
  draw(c,cam,time,crt=true){
    this.sky(c,time);this.layerMountains(c,cam,.06,112,'#1a2035',19);this.layerMountains(c,cam,.13,132,'#272947',15);this.cityFar(c,cam);this.palmLayer(c,cam);this.buildingLayer(c,cam);this.ground(c,cam);
  }
  sky(c,time){
    const g=c.createLinearGradient(0,0,0,GAME.groundY);g.addColorStop(0,'#0c1730');g.addColorStop(.52,'#2d315c');g.addColorStop(1,'#9b664c');c.fillStyle=g;c.fillRect(0,0,304,188);
    for(const s of this.stars){c.globalAlpha=s.a*(.75+.25*Math.sin(time+s.x));rect(c,s.x,s.y,1,1,'#e8e0c9');}c.globalAlpha=1;
    c.fillStyle='#ded1b2';c.beginPath();c.arc(250,30,9,0,Math.PI*2);c.fill();
    c.globalAlpha=.12;c.fillStyle='#a7a4bb';for(let i=0;i<4;i++){c.beginPath();c.ellipse(((i*93-time*4)%430)-50,34+i*18,43,6,0,0,Math.PI*2);c.fill();}c.globalAlpha=1;
  }
  layerMountains(c,cam,factor,base,color,amp){c.fillStyle=color;c.beginPath();c.moveTo(0,224);for(let x=0;x<=320;x+=16){const wx=x+cam.x*factor;c.lineTo(x,base+Math.sin(wx*.025)*amp+Math.sin(wx*.011)*amp*.5);}c.lineTo(304,224);c.closePath();c.fill();}
  cityFar(c,cam){const off=-(cam.x*.22%82);c.globalAlpha=.45;for(let i=-1;i<6;i++){const x=off+i*82;rect(c,x,118,18,54,'#282b3b');rect(c,x+23,133,30,39,'#303142');rect(c,x+58,126,14,46,'#25293a');for(let w=0;w<3;w++)rect(c,x+26+w*7,142,2,3,'#d89d56');}c.globalAlpha=1;}
  palmLayer(c,cam){for(const p of this.palms){const x=p.x-cam.x*.64;if(x<-25||x>330)continue;c.strokeStyle='rgba(27,31,34,.72)';c.lineWidth=2;c.beginPath();c.moveTo(x,188);c.quadraticCurveTo(x-2,188-p.h*.5,x+1,188-p.h);c.stroke();c.save();c.translate(x+1,188-p.h);c.fillStyle='rgba(22,29,31,.76)';for(let k=0;k<7;k++){c.rotate(Math.PI*2/7);c.fillRect(0,-1,15,2);}c.restore();}}
  buildingLayer(c,cam){for(const b of this.buildings){const x=b.x-cam.x;if(x<-b.w||x>310)continue;const y=188-b.h,base=b.t===0?'#6d615d':b.t===1?'#786961':'#837064';rect(c,x,y,b.w,b.h,base);rect(c,x,y,b.w,2,'#a88b70');rect(c,x+b.w*.5-5,188-13,10,13,'#26262b');rect(c,x+6,y+10,6,7,'#29313a');rect(c,x+b.w-12,y+10,6,7,'#29313a');if(b.t===2){rect(c,x+b.w*.66,y-15,10,15,base);rect(c,x+b.w*.66+2,y-9,6,6,'#283039');}}}
  ground(c,cam){const g=c.createLinearGradient(0,188,0,224);g.addColorStop(0,'#7a593e');g.addColorStop(1,'#3d322d');c.fillStyle=g;c.fillRect(0,188,304,36);c.globalAlpha=.28;for(let i=0;i<7;i++){const y=192+i*5,x=-((cam.x*.8+i*41)%65);c.strokeStyle=i%2?'#b78550':'#4d3a30';c.beginPath();for(let k=x-65;k<370;k+=65){c.moveTo(k,y);c.quadraticCurveTo(k+18,y-2,k+33,y);c.quadraticCurveTo(k+49,y+2,k+65,y);}c.stroke();}c.globalAlpha=1;}
}
