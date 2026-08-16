export class Effects {
  constructor(){this.p=[];this.flashes=[];this.shake=0;this.trauma=0;}
  reset(){this.p.length=0;this.flashes.length=0;this.shake=0;this.trauma=0;}
  emit(x,y,count,opts={}){
    const {speed=180,life=.5,size=4,gravity=0,color='#ffb34f',drag=.97,glow=false}=opts;
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,s=speed*(.35+Math.random()*.9);
      this.p.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:life*(.6+Math.random()*.8),max:life,size:size*(.5+Math.random()),gravity,color,drag,glow,rot:Math.random()*6.2,vr:(Math.random()-.5)*8});
    }
  }
  muzzle(x,y,dir=1){
    this.emit(x,y,8,{speed:190,life:.12,size:4,color:'#ffd36a',glow:true});
    this.emit(x-dir*5,y+6,4,{speed:85,life:.28,size:4,color:'#8b6c51'});
    this.flashes.push({x,y,r:64,life:.085,max:.085,color:'255,170,70'});
  }
  dust(x,y,dir=0){
    for(let i=0;i<5;i++)this.p.push({x:x+(Math.random()-.5)*22,y:y-Math.random()*4,vx:(Math.random()-.5)*65-dir*20,vy:-25-Math.random()*45,life:.42,max:.42,size:8+Math.random()*12,gravity:-5,color:'rgba(190,143,91,.55)',drag:.94,glow:false,rot:0,vr:0});
  }
  sparks(x,y,n=10){this.emit(x,y,n,{speed:260,life:.34,size:3,color:'#ffd56b',gravity:480,glow:true});}
  bloodlessHit(x,y){this.emit(x,y,7,{speed:175,life:.26,size:4,color:'#f1c36b',gravity:310});}
  explosion(x,y,scale=1){
    this.trauma=Math.min(1,this.trauma+.34*scale);
    this.emit(x,y,34*scale,{speed:360*scale,life:.6,size:7*scale,color:'#ff8f3d',gravity:260,glow:true});
    this.emit(x,y,22*scale,{speed:220*scale,life:.95,size:12*scale,color:'rgba(75,65,59,.72)',gravity:-55,drag:.985});
    this.emit(x,y,13*scale,{speed:300*scale,life:.75,size:4*scale,color:'#f5d276',gravity:520,glow:true});
    this.flashes.push({x,y,r:180*scale,life:.16,max:.16,color:'255,120,45'});
  }
  update(dt){
    for(const q of this.p){q.life-=dt;q.vy+=q.gravity*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.pow(q.drag,dt*60);q.vy*=Math.pow(q.drag,dt*60);q.rot+=q.vr*dt;}
    this.p=this.p.filter(q=>q.life>0); for(const f of this.flashes)f.life-=dt;this.flashes=this.flashes.filter(f=>f.life>0);
    this.trauma=Math.max(0,this.trauma-dt*1.6);this.shake=this.trauma*this.trauma*16;
  }
  cameraOffset(){return {x:(Math.random()*2-1)*this.shake,y:(Math.random()*2-1)*this.shake};}
  draw(ctx,camera){
    for(const q of this.p){const a=Math.max(0,q.life/q.max),x=q.x-camera.x,y=q.y;ctx.save();ctx.globalAlpha=Math.min(1,a*1.35);if(q.glow){ctx.shadowColor=q.color;ctx.shadowBlur=12;}ctx.translate(x,y);ctx.rotate(q.rot);ctx.fillStyle=q.color;ctx.fillRect(-q.size/2,-q.size/2,q.size,q.size);ctx.restore();}
  }
  drawLights(ctx,camera){
    ctx.save();ctx.globalCompositeOperation='screen';
    for(const f of this.flashes){const x=f.x-camera.x,y=f.y,a=f.life/f.max,g=ctx.createRadialGradient(x,y,0,x,y,f.r);g.addColorStop(0,`rgba(${f.color},${.45*a})`);g.addColorStop(.35,`rgba(${f.color},${.17*a})`);g.addColorStop(1,`rgba(${f.color},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,f.r,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }
}
