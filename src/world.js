import { GAME } from './config.js';

export class World {
  constructor(){this.decor=[];for(let x=150;x<GAME.worldWidth;x+=260+Math.random()*260)this.decor.push({x,h:70+Math.random()*170,w:60+Math.random()*110});}
  draw(ctx,camera,time){
    const grad=ctx.createLinearGradient(0,0,0,GAME.height);grad.addColorStop(0,'#17162b');grad.addColorStop(.45,'#6d3c3f');grad.addColorStop(1,'#d79a55');ctx.fillStyle=grad;ctx.fillRect(0,0,GAME.width,GAME.height);
    ctx.fillStyle='rgba(226,204,168,.15)';ctx.beginPath();ctx.arc(1030,125,68,0,Math.PI*2);ctx.fill();
    this.layer(ctx,camera,.12,'#262538',340,130);
    this.layer(ctx,camera,.28,'#34323b',430,96);
    ctx.fillStyle='#5e5343';for(const d of this.decor){const sx=d.x-camera.x*.72;if(sx>-200&&sx<GAME.width+200){ctx.fillRect(sx,GAME.groundY-d.h,d.w,d.h);ctx.fillStyle='#2f2d2a';ctx.fillRect(sx+d.w*.18,GAME.groundY-d.h+20,d.w*.25,18);ctx.fillRect(sx+d.w*.6,GAME.groundY-d.h+45,d.w*.18,14);ctx.fillStyle='#5e5343';}}
    ctx.fillStyle='#69513a';ctx.fillRect(0,GAME.groundY,GAME.width,GAME.height-GAME.groundY);
    ctx.fillStyle='rgba(255,219,150,.08)';for(let i=0;i<20;i++){const y=GAME.groundY+10+(i*31)%95;ctx.fillRect(((i*137-time*18)%1500)-100,y,110,2)}
  }
  layer(ctx,camera,factor,color,base,amp){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,GAME.height);for(let x=0;x<=GAME.width+80;x+=80){const wx=x+camera.x*factor;const y=base+Math.sin(wx*.0027)*amp+Math.sin(wx*.006)*amp*.33;ctx.lineTo(x,y)}ctx.lineTo(GAME.width,GAME.height);ctx.closePath();ctx.fill();}
}
