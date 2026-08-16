export class AudioEngine {
  constructor(){
    this.ctx=null; this.master=null; this.musicGain=null; this.sfxGain=null;
    this.started=false; this.musicTimer=null; this.step=0; this.boss=false;
  }
  async start(){
    if(!this.ctx){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC) return;
      this.ctx=new AC();
      this.master=this.ctx.createGain(); this.master.gain.value=.78; this.master.connect(this.ctx.destination);
      this.musicGain=this.ctx.createGain(); this.musicGain.gain.value=.23; this.musicGain.connect(this.master);
      this.sfxGain=this.ctx.createGain(); this.sfxGain.gain.value=.9; this.sfxGain.connect(this.master);
    }
    if(this.ctx.state==='suspended') await this.ctx.resume();
    if(!this.started){ this.started=true; this.scheduleMusic(); }
  }
  setBoss(v){ this.boss=v; }
  stopMusic(){ if(this.musicTimer){ clearInterval(this.musicTimer); this.musicTimer=null; } }
  osc(type,freq,dur,vol=.1,dest=this.sfxGain,slide=0){
    if(!this.ctx) return;
    const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(freq,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(35,freq+slide),t+dur);
    g.gain.setValueAtTime(Math.max(.0001,vol),t); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t+dur+.02);
  }
  noise(dur=.12,vol=.18,filter=1200){
    if(!this.ctx) return;
    const sr=this.ctx.sampleRate,buf=this.ctx.createBuffer(1,Math.ceil(sr*dur),sr),data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*(1-i/data.length);
    const src=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();
    src.buffer=buf; f.type='lowpass'; f.frequency.value=filter; g.gain.value=vol;
    src.connect(f); f.connect(g); g.connect(this.sfxGain); src.start();
  }
  shot(kind='RIFLE'){
    if(kind==='HMG'){ this.noise(.055,.16,2600); this.osc('square',115,.055,.06,this.sfxGain,-45); }
    else if(kind==='SHOTGUN'){ this.noise(.19,.34,1700); this.osc('sawtooth',92,.11,.11,this.sfxGain,-45); }
    else { this.noise(.085,.22,2300); this.osc('square',145,.07,.075,this.sfxGain,-70); }
  }
  enemyShot(){ this.noise(.06,.11,1850); this.osc('square',105,.06,.04,this.sfxGain,-35); }
  jump(){ this.osc('triangle',180,.09,.055,this.sfxGain,95); }
  pickup(){ this.osc('square',660,.08,.06); setTimeout(()=>this.osc('square',880,.11,.05),65); }
  hurt(){ this.noise(.09,.12,900); this.osc('sawtooth',130,.12,.07,this.sfxGain,-80); }
  grenade(){ this.noise(.45,.42,850); this.osc('sine',75,.42,.22,this.sfxGain,-35); }
  explode(scale=1){ this.noise(.55*scale,.48*Math.min(1,scale),720); this.osc('sine',62,.5*scale,.24,this.sfxGain,-28); }
  warning(){ [0,180,360].forEach(ms=>setTimeout(()=>this.osc('square',220,.14,.075),ms)); }
  victory(){ [392,523,659,784].forEach((f,i)=>setTimeout(()=>this.osc('triangle',f,.35,.07),i*120)); }
  defeat(){ [220,185,147].forEach((f,i)=>setTimeout(()=>this.osc('sawtooth',f,.38,.055),i*170)); }
  scheduleMusic(){
    if(!this.ctx||this.musicTimer) return;
    const beat=125;
    this.musicTimer=setInterval(()=>{
      if(!this.ctx||this.ctx.state!=='running') return;
      const s=this.step++%16;
      const root=this.boss?55:61.74; // A1-ish / B1-ish
      if(s%4===0){ this.musicKick(); }
      if(s===4||s===12){ this.musicSnare(); }
      if(s%2===0){ this.musicHat(s%4===0?.025:.018); }
      const pattern=this.boss?[0,0,3,0,5,3,6,5]:[0,0,3,0,5,3,0,-2];
      if(s%2===0){ const semi=pattern[(s/2)%pattern.length]; this.musicBass(root*Math.pow(2,semi/12),.16); }
      if(s===0||s===8) this.musicDrone(this.boss?110:123.47,.75);
    },beat);
  }
  musicKick(){
    if(!this.ctx)return; const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type='sine'; o.frequency.setValueAtTime(125,t); o.frequency.exponentialRampToValueAtTime(48,t+.12);
    g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);g.connect(this.musicGain);o.start(t);o.stop(t+.16);
  }
  musicSnare(){
    if(!this.ctx)return; const sr=this.ctx.sampleRate,b=this.ctx.createBuffer(1,sr*.08,sr),d=b.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
    const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();s.buffer=b;f.type='highpass';f.frequency.value=1000;g.gain.value=.06;s.connect(f);f.connect(g);g.connect(this.musicGain);s.start();
  }
  musicHat(v){
    if(!this.ctx)return; const sr=this.ctx.sampleRate,b=this.ctx.createBuffer(1,sr*.025,sr),d=b.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
    const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();s.buffer=b;f.type='highpass';f.frequency.value=6000;g.gain.value=v;s.connect(f);f.connect(g);g.connect(this.musicGain);s.start();
  }
  musicBass(freq,dur){ this.osc('sawtooth',freq,dur,.028,this.musicGain,-5); }
  musicDrone(freq,dur){ this.osc('triangle',freq,dur,.018,this.musicGain,2); this.osc('sine',freq*1.5,dur,.009,this.musicGain,1); }
}
