import { COLORS } from './config.js';
export class VFX{
  constructor(){this.p=[];this.flash=0;this.trauma=0;}
  reset(){this.p=[];this.flash=0;this.trauma=0;}
  get count(){return this.p.length;}
  add(x,y,n=6,opt={}){
    for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=(opt.speed||45)*(.35+Math.random());
      this.p.push({x,y,vx:Math.cos(a)*s+(opt.vx||0),vy:Math.sin(a)*s+(opt.vy||0),life:(opt.life||.45)*(.65+Math.random()*.6),max:opt.life||.45,size:opt.size||2,color:opt.color||COLORS.gold,g:opt.gravity??90,kind:opt.kind||'square'});
    }
  }
  dust(x,y,dir=0){this.add(x,y,6,{speed:26,vx:-dir*8,vy:-9,life:.42,size:2,color:'#b99368',gravity:8,kind:'dust'});}
  sparks(x,y,n=6){this.add(x,y,n,{speed:85,life:.26,size:1,color:'#ffd169',gravity:160});this.trauma=Math.min(1,this.trauma+.05);}
  casing(x,y,dir=1){this.add(x,y,1,{speed:24,vx:-dir*28,vy:-18,life:.5,size:1,color:'#d5ae57',gravity:130});}
  explosion(x,y,s=1){this.add(x,y,12*s,{speed:92*s,life:.45,size:2,color:'#ffb043',gravity:80});this.add(x,y,8*s,{speed:55*s,life:.62,size:3,color:'#cf4b32',gravity:28,kind:'smoke'});this.flash=.08;this.trauma=Math.min(1,this.trauma+.22*s);}
  update(dt){this.flash=Math.max(0,this.flash-dt);this.trauma=Math.max(0,this.trauma-dt*1.7);for(const p of this.p){p.life-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}this.p=this.p.filter(p=>p.life>0);}
  offset(){const a=this.trauma*this.trauma*2.5;return{x:(Math.random()*2-1)*a,y:(Math.random()*2-1)*a};}
  draw(c,camera){
    for(const p of this.p){const sx=Math.round(p.x-camera.x),sy=Math.round(p.y);if(sx<-8||sx>312)continue;c.globalAlpha=Math.max(0,p.life/p.max);
      c.fillStyle=p.kind==='smoke'?'#4b4140':p.kind==='dust'?'#9a785c':p.color;
      if(p.kind==='smoke'){c.fillRect(sx-2,sy-2,p.size+4,p.size+4);}else c.fillRect(sx,sy,p.size,p.size);
    }c.globalAlpha=1;
  }
}
