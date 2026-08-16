const blank=()=>({left:false,right:false,up:false,down:false,jump:false,fire:false,bomb:false,action:false});

export class Input {
  constructor(){
    this.keys=new Set();
    this.touch=blank();
    this.current=[blank(),blank()];
    this.prev=[blank(),blank()];
    this.gamepads=[];
    this.bindKeyboard();
    this.bindTouch();
    this.bindInterruptions();
  }
  bindKeyboard(){
    addEventListener('keydown',e=>{
      this.keys.add(e.code);
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)) e.preventDefault();
    },{passive:false});
    addEventListener('keyup',e=>this.keys.delete(e.code));
  }
  bindTouch(){
    document.querySelectorAll('[data-action]').forEach(btn=>{
      const a=btn.dataset.action;
      const on=e=>{e.preventDefault(); this.touch[a]=true; btn.classList.add('pressed');};
      const off=e=>{e.preventDefault(); this.touch[a]=false; btn.classList.remove('pressed');};
      btn.addEventListener('pointerdown',on,{passive:false});
      btn.addEventListener('pointerup',off,{passive:false});
      btn.addEventListener('pointercancel',off,{passive:false});
      btn.addEventListener('lostpointercapture',off,{passive:false});
      btn.addEventListener('pointerleave',e=>{ if(e.buttons===0) off(e); },{passive:false});
    });
  }
  bindInterruptions(){
    const clear=()=>this.clear();
    addEventListener('blur',clear);
    addEventListener('pagehide',clear);
    document.addEventListener('visibilitychange',()=>{ if(document.hidden) clear(); });
  }
  clear(){
    this.keys.clear();
    Object.assign(this.touch,blank());
    document.querySelectorAll('[data-action].pressed').forEach(b=>b.classList.remove('pressed'));
    this.current=[blank(),blank()];
    this.prev=[blank(),blank()];
  }
  gp(index){
    const p=navigator.getGamepads?.()[index];
    if(!p) return blank();
    const ax=p.axes?.[0]||0, ay=p.axes?.[1]||0;
    const b=i=>Boolean(p.buttons?.[i]?.pressed);
    return {
      left:ax<-.35||b(14),right:ax>.35||b(15),up:ay<-.45||b(12),down:ay>.45||b(13),
      jump:b(0),fire:b(2)||b(5),bomb:b(1)||b(4),action:b(3)
    };
  }
  update(){
    this.prev=this.current.map(x=>({...x}));
    const p1={
      left:this.touch.left||this.keys.has('KeyA'),
      right:this.touch.right||this.keys.has('KeyD'),
      up:this.touch.up||this.keys.has('KeyW'),
      down:this.touch.down||this.keys.has('KeyS'),
      jump:this.touch.jump||this.keys.has('KeyW')||this.keys.has('Space'),
      fire:this.touch.fire||this.keys.has('KeyJ')||this.keys.has('KeyF'),
      bomb:this.touch.bomb||this.keys.has('KeyK')||this.keys.has('KeyG'),
      action:this.touch.action||this.keys.has('KeyE')
    };
    const p2={
      left:this.keys.has('ArrowLeft'), right:this.keys.has('ArrowRight'),
      up:this.keys.has('ArrowUp'), down:this.keys.has('ArrowDown'),
      jump:this.keys.has('ArrowUp'), fire:this.keys.has('KeyN'),
      bomb:this.keys.has('KeyM'), action:this.keys.has('Slash')
    };
    const g0=this.gp(0),g1=this.gp(1);
    this.current=[merge(p1,g0),merge(p2,g1)];
  }
  pressed(i,name){return this.current[i]?.[name]&&!this.prev[i]?.[name];}
}
function merge(a,b){const o={};for(const k of Object.keys(a))o[k]=Boolean(a[k]||b[k]);return o;}
