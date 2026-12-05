import score from './audio/score.json';
import music from './audio/music-box.mp3';
import wind from './audio/wind.mp3';
import seal from './audio/seal.mp3';
import slide from './audio/slide.mp3';
import paper from './audio/paper.mp3';
import fold from './audio/fold.mp3';
import air from './audio/air.mp3';
import chime from './audio/chime.mp3';
import ribbon from './audio/ribbon.mp3';
import lid from './audio/lid.mp3';

const assets={music,wind,seal,slide,paper,fold,air,chime,ribbon,lid};

export function letterSound(){
 let ctx,master,musicBus,loop,ready=false,muted=false,started=false,entered=0,cues=[],cursor=0;
 let pendingCompact;
 const buffers=new Map(),voices=new Set();
 function play(key,gain,rate=1,pan=0,repeat=false){
  if(!ready||muted||ctx.state!=='running'||document.hidden)return;
  const source=ctx.createBufferSource(),level=ctx.createGain(),panner=ctx.createStereoPanner();
  source.buffer=buffers.get(key);source.playbackRate.value=rate;source.loop=repeat;
  level.gain.value=gain;panner.pan.value=pan;
  source.connect(level).connect(panner).connect(repeat?musicBus:master);voices.add(source);
  source.onended=()=>{voices.delete(source);source.disconnect();level.disconnect();panner.disconnect()};
  source.start();return source;
 }
 function stop(){
  for(const source of voices)source.stop();
  voices.clear();loop=null;
 }
 function tick(elapsed){
  if(!ready||ctx.state!=='running')return;
  while(cursor<cues.length&&cues[cursor][0]<=elapsed){
   const [at,key,gain,rate,pan]=cues[cursor++];
   if(elapsed-at<.26)play(key,gain,rate,pan);
  }
 }
 function sync(){
  if(started&&!loop)loop=play('music',score.musicLevel,1,0,true);
  if(ready&&ctx.state==='running'&&pendingCompact){
   const {time,cue}=pendingCompact;pendingCompact=null;
   if(performance.now()-time<850)play(...cue.slice(1));
  }
 }
 function arm(){
  if(muted||document.hidden)return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  if(!ctx){
   ctx=new Audio();master=ctx.createGain();master.gain.value=.9;master.connect(ctx.destination);
   musicBus=ctx.createGain();musicBus.connect(master);
   Promise.all(Object.entries(assets).map(async ([key,url])=>{
    const raw=atob(url.slice(url.indexOf(',')+1));
    const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
    buffers.set(key,await ctx.decodeAudioData(bytes.buffer));
   })).then(()=>{ready=true;sync();tick((performance.now()-entered)/1000)}).catch(e=>console.warn('声音资源无法解码',e));
  }
  if(ctx.state!=='running')ctx.resume().then(sync).catch(()=>{});
  else sync();
 }
 function phase(name,compact=false){
  entered=performance.now();cursor=0;
  cues=(compact?score.compact:score)[name]||[];
  if(name==='cover'){started=false;pendingCompact=null;stop()}
  if(name==='opening'){started=true;sync()}
  if(compact&&cues.length&&(!ready||ctx.state!=='running')){
   pendingCompact={time:entered,cue:cues[0]};cursor=1;
  }else tick(0);
 }
 function toggle(){
  muted=!muted;
  if(muted){pendingCompact=null;stop()}else arm();
  return muted;
 }
 function duck(value){
  if(musicBus)musicBus.gain.setTargetAtTime(value ? .22 : 1,ctx.currentTime,.12);
 }
 document.addEventListener('visibilitychange',()=>{
  if(!ctx)return;
  if(document.hidden){ctx.suspend().catch(()=>{})}
  else if(!muted){ctx.resume().then(sync).catch(()=>{})}
 });
 return {arm,tick,phase,toggle,duck};
}

