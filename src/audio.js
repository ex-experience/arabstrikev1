export class AudioEngine{
  constructor(){this.ctx=null;this.master=null;this.music=null;this.sfx=null;this.timer=null;this.step=0;this.boss=false;this.muted=false;}
  async start(){
    if(!this.ctx){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      this.ctx=new AC();this.master=this.ctx.createGain();this.master.gain.value=.72;this.master.connect(this.ctx.destination);
      this.music=this.ctx.createGain();this.music.gain.value=.22;this.music.connect(this.master);
      this.sfx=this.ctx.createGain();this.sfx.gain.value=.92;this.sfx.connect(this.master);
    }
    if(this.ctx.state==='suspended')await this.ctx.resume();
    if(!this.timer)this.schedule();
  }
  setMuted(v){this.muted=v;if(this.master)this.master.gain.value=v?0:.72;}
  setBoss(v){this.boss=v;}
  stopMusic(){if(this.timer){clearInterval(this.timer);this.timer=null;}}
  osc(type,f,dur,vol=.07,dest=this.sfx,slide=0){
    if(!this.ctx||!dest)return;const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(28,f+slide),t+dur);
    g.gain.setValueAtTime(Math.max(.0001,vol),t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.02);
  }
  noise(d=.1,v=.16,cut=1900){
    if(!this.ctx||!this.sfx)return;const sr=this.ctx.sampleRate,b=this.ctx.createBuffer(1,Math.ceil(sr*d),sr),x=b.getChannelData(0);
    for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);
    const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=cut;g.gain.value=v;s.connect(f);f.connect(g);g.connect(this.sfx);s.start();
  }
  shot(kind){
    if(kind==='HMG'){this.noise(.045,.14,2800);this.osc('square',118,.045,.052,this.sfx,-38);}
    else if(kind==='SHOTGUN'){this.noise(.18,.33,1650);this.osc('sawtooth',88,.12,.1,this.sfx,-42);}
    else if(kind==='ROCKET'){this.noise(.22,.28,1150);this.osc('sine',74,.25,.14,this.sfx,-24);}
    else if(kind==='FLAME'){this.noise(.09,.12,950);}
    else if(kind==='LASER'){this.osc('sawtooth',680,.055,.06,this.sfx,230);}
    else{this.noise(.07,.19,2350);this.osc('square',145,.055,.06,this.sfx,-58);}
  }
  enemyShot(){this.noise(.055,.095,1700);this.osc('square',103,.05,.034,this.sfx,-30);}
  jump(){this.osc('triangle',180,.08,.045,this.sfx,85);}
  hurt(){this.noise(.08,.12,900);this.osc('sawtooth',126,.12,.055,this.sfx,-65);}
  pickup(){this.osc('square',620,.07,.055);setTimeout(()=>this.osc('square',880,.1,.045),60);}
  rescue(){[392,523,659].forEach((f,i)=>setTimeout(()=>this.osc('triangle',f,.15,.04),i*55));}
  explode(scale=1){this.noise(.38*Math.min(1.5,scale),.36*Math.min(1,scale),760);this.osc('sine',65,.33,.16,this.sfx,-24);}
  warning(){[0,170,340].forEach(ms=>setTimeout(()=>this.osc('square',215,.12,.06),ms));}
  victory(){[392,523,659,784].forEach((f,i)=>setTimeout(()=>this.osc('triangle',f,.28,.055),i*105));}
  defeat(){[220,185,147].forEach((f,i)=>setTimeout(()=>this.osc('sawtooth',f,.3,.045),i*150));}
  announce(text){
    try{
      if(!('speechSynthesis'in window))return;
      speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=1.18;u.pitch=.78;u.volume=.52;speechSynthesis.speak(u);
    }catch{}
  }
  schedule(){
    if(!this.ctx||this.timer)return;const ms=122;
    this.timer=setInterval(()=>{
      if(this.ctx?.state!=='running')return;const s=this.step++%16,root=this.boss?55:61.74;
      if(s%4===0)this.kick();if(s===4||s===12)this.snare();if(s%2===0)this.hat(s%4===0?.023:.016);
      const pat=this.boss?[0,0,3,0,5,6,3,-2]:[0,0,3,0,5,3,0,-2];
      if(s%2===0)this.osc('sawtooth',root*Math.pow(2,pat[(s/2)%8]/12),.15,.025,this.music,-4);
      if(s===0||s===8)this.osc('triangle',this.boss?110:123.47,.66,.016,this.music,2);
    },ms);
  }
  kick(){if(!this.ctx)return;const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(46,t+.1);g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.0001,t+.13);o.connect(g);g.connect(this.music);o.start(t);o.stop(t+.15);}
  snare(){this.noise(.065,.045,3600);}
  hat(v){if(!this.ctx)return;const sr=this.ctx.sampleRate,b=this.ctx.createBuffer(1,Math.floor(sr*.018),sr),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();s.buffer=b;f.type='highpass';f.frequency.value=6200;g.gain.value=v;s.connect(f);f.connect(g);g.connect(this.music);s.start();}
}
