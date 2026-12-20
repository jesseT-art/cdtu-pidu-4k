
// Environmental sound is synthesised locally and begins only after tapping the sound button.
export function ambience(){
 let ac,main,buffer,wind,enabled=false,nextTweet=0,step=0,stepAlt=0;
 function start(){
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;
  if(!ac){
   ac=new Audio();main=ac.createGain();main.gain.value=.00001;main.connect(ac.destination);
   buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
   const wave=buffer.getChannelData(0);for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1;
   let air=ac.createBufferSource();air.buffer=buffer;air.loop=true;
   let low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=550;low.Q.value=.56;
   wind=ac.createGain();wind.gain.value=.059;air.connect(low).connect(wind).connect(main);air.start()
  }
  ac.resume().catch(()=>{});enabled=!enabled;
  main.gain.setTargetAtTime(enabled?.7:.00001,ac.currentTime,.079);return enabled
 }
 function chirp(t,f,length,amplitude,night){
  let o=ac.createOscillator(),v=ac.createGain();
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(night?1.022:1.38),t+length*.32);
  o.frequency.exponentialRampToValueAtTime(f*(night?.96:.82),t+length);v.gain.setValueAtTime(.00001,t);
  v.gain.linearRampToValueAtTime(amplitude,t+.018);v.gain.exponentialRampToValueAtTime(.00001,t+length);
  o.connect(v).connect(main);o.start(t);o.stop(t+length+.01)
 }
 function foot(t,speed){
  let o=ac.createBufferSource(),l=ac.createBiquadFilter(),v=ac.createGain();
  l.type='lowpass';l.frequency.value=stepAlt?590:810;l.Q.value=.62;stepAlt=1-stepAlt;
  o.buffer=buffer;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.23+speed*.012,t+.013);
  v.gain.exponentialRampToValueAtTime(.0001,t+.171);o.connect(l).connect(v).connect(main);o.start(t,Math.random()*2);o.stop(t+.19)
 }
 function update(time,p,night,walking){
  if(!enabled||!ac||ac.state!=='running')return;
  let t=ac.currentTime;
  wind.gain.setTargetAtTime(.061+.019*Math.sin(time*.56)+.012*Math.sin(time*.31),t,.35);
  if(t>=nextTweet){
   let f=night?3380:1890+Math.random()*940;
   for(let i=0;i<(night?4:2);i++)chirp(t+i*(night?.16:.19),f*(1-i*.037),night?.086:.205,night?.006:.016,night);
   nextTweet=t+(night?1.56:3.15)+Math.random()*3
  }
  let speed=p.groundSpeed??Math.hypot(p.vx,p.vz);
  if(walking&&speed>.42&&p.jump===0&&t>step){foot(t,speed);step=t+.5/(.785+Math.min(speed,3)*.233+Math.max(0,speed-3)*.173)}
 }
 function quiet(value){if(!ac||!enabled)return;main.gain.setTargetAtTime(value?.00001:.7,ac.currentTime,.052)}
 return {start,update,quiet,get enabled(){return enabled}}
}

