const blank=()=>({left:false,right:false,jump:false,fire:false,bomb:false,use:false});
export class Input{
 constructor(){this.keys=new Set();this.touch=blank();this.current=blank();this.prev=blank();
 addEventListener('keydown',e=>{this.keys.add(e.code);if(['ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();},{passive:false});
 addEventListener('keyup',e=>this.keys.delete(e.code));
 document.querySelectorAll('[data-action]').forEach(b=>{const a=b.dataset.action;const on=e=>{e.preventDefault();this.touch[a]=true;b.classList.add('pressed')};const off=e=>{e.preventDefault();this.touch[a]=false;b.classList.remove('pressed')};b.addEventListener('pointerdown',on,{passive:false});['pointerup','pointercancel','lostpointercapture'].forEach(t=>b.addEventListener(t,off,{passive:false}));});
 const clear=()=>this.clear();addEventListener('blur',clear);addEventListener('pagehide',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 }
 clear(){this.keys.clear();Object.assign(this.touch,blank());document.querySelectorAll('.pressed').forEach(x=>x.classList.remove('pressed'))}
 update(){this.prev={...this.current};this.current={left:this.touch.left||this.keys.has('KeyA')||this.keys.has('ArrowLeft'),right:this.touch.right||this.keys.has('KeyD')||this.keys.has('ArrowRight'),jump:this.touch.jump||this.keys.has('KeyW')||this.keys.has('Space')||this.keys.has('ArrowUp'),fire:this.touch.fire||this.keys.has('KeyJ')||this.keys.has('KeyF'),bomb:this.touch.bomb||this.keys.has('KeyK')||this.keys.has('KeyG'),use:this.touch.use||this.keys.has('KeyE')};}
 pressed(k){return this.current[k]&&!this.prev[k]}
}
