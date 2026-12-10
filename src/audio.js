import {soundtrackUrl,trackFor} from './southeast-music.js';

const melody=[0,4,7,11,9,7,4,2,0,2,4,7,9,4,2,null,5,9,12,14,12,9,7,5,4,7,11,12,11,7,4,null];
const roots=[53,57,50,55,58,57,55,53];
const legacy={length:melody.length*.595,events:melody.flatMap((note,step)=>{
  const time=step*.595,root=roots[step/4];
  return [...(note===null?[]:[{instrument:'pure',midi:65+note,time,velocity:.079,duration:.85}]),
    ...(root===undefined?[]:[{instrument:'pure',midi:root,time,velocity:.068,duration:1.75},
      {instrument:'pure',midi:root+7,time:time+.20,velocity:.042,duration:1.42}])];
})};

export function makeAudio(enabled,place=()=>({})) {
  let context,master,worldMusic,interval,playing,pending,paused,worldHolds=0;
  const recordings=new Map();
  function tone(midi, t, length, volume, shape='sine',output=master) {
    if(!context || !master) return;
    const wave=context.createOscillator();
    const gain=context.createGain();
    wave.type=shape; wave.frequency.value=440*2**((midi-69)/12);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(volume,t+.022);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    wave.connect(gain);gain.connect(output);
    wave.onended=()=>{wave.disconnect();gain.disconnect();};
    wave.start(t);wave.stop(t+length+.025);
  }
  function retire(remember=false){
    if(!playing)return;
    const {track,source,bus,start,offset,level,busStart}=playing,now=context.currentTime;
    if(remember&&source)paused={track,offset:(offset+now-start)%source.buffer.duration};
    const gain=level+(.0001-level)*Math.exp(-(now-busStart)/.27);
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(gain,now);
    bus.gain.setTargetAtTime(.0001,now,.21);
    if(source)source.stop(now+1.4);
    setTimeout(()=>bus.disconnect(),1450);
    playing=null;
  }

  function loadRecording(track){
    if(recordings.has(track)){
      const cached=recordings.get(track);
      recordings.delete(track);
      recordings.set(track,cached);
      return cached;
    }
    const url=soundtrackUrl(track);
    // The standalone file carries the same compressed recordings inside its script.
    const compressed=fetch(url).then(response=>{
      if(!response.ok)throw new Error('Music returned HTTP '+response.status);
      return response.arrayBuffer();
    });
    const decoded=compressed.then(bytes=>context.decodeAudioData(bytes));
    recordings.set(track,decoded);
    if(recordings.size>2)recordings.delete(recordings.keys().next().value);
    decoded.catch(()=>{if(recordings.get(track)===decoded)recordings.delete(track);});
    return decoded;
  }

  function startTrack(track,buffer){
    retire();
    const start=context.currentTime;
    const bus=context.createGain();
    const level=track ? .81 : .92;
    bus.gain.setValueAtTime(.0001,start);
    bus.gain.setTargetAtTime(level,start,.27);
    bus.connect(worldMusic);
    const source=buffer?context.createBufferSource():null;
    const offset=paused?.track===track?paused.offset:0;
    paused=null;
    if(source){
      source.buffer=buffer;
      source.loop=true;
      source.connect(bus);
      source.start(start,offset);
      source.onended=()=>source.disconnect();
    }
    playing={track,source,bus,level,busStart:start,start:start+(source?0:.065),offset,next:0};
  }

  function tick(){
    if(!context||context.state!=='running'||document.hidden||!enabled()||worldHolds)return;
    const {realm,dungeon}=place();
    const track=trackFor(realm,dungeon);
    if(track){
      if(playing?.track===track){
        pending=null;
        return;
      }
      if(pending?.track===track)return;
      const request=pending={track};
      loadRecording(track).then(buffer=>{
        if(pending!==request)return;
        pending=null;
        const current=place();
        if(!worldHolds&&enabled()&&!document.hidden&&trackFor(current.realm,current.dungeon)===track)startTrack(track,buffer);
      }).catch(error=>{
        // Keep the last mix playing if an optional music file fails in a hosted build.
        if(pending===request)console.warn('Could not play regional music',track,error);
      });
      return;
    }
    pending=null;
    const now=context.currentTime;
    if(!playing||playing.track||playing.start+legacy.events[playing.next].time<now-.20)startTrack(null);
    const current=playing;
    while(current.start+legacy.events[current.next].time<=now+.22){
      const event=legacy.events[current.next],start=current.start+event.time;
      tone(event.midi,Math.max(now+.006,start),event.duration,event.velocity,'sine',current.bus);
      if(++current.next===legacy.events.length){current.next=0;current.start+=legacy.length;}
    }
  }
  function sync() {
    if(!context) return;
    const on=enabled();
    master.gain.setTargetAtTime(on?.53:.0001,context.currentTime,.055);
    if(on&&!interval)interval=setInterval(tick,85);
    if(on)tick();
    else if(interval){clearInterval(interval);interval=null;pending=null;retire(true);}
  }
  function unlock() {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio) return;
    if(!context) {
      context=new Audio();master=context.createGain();master.gain.value=.001;
      const limiter=context.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=2.3;
      master.connect(limiter);limiter.connect(context.destination);
      worldMusic=context.createGain();
      if(!worldHolds)worldMusic.connect(master);
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden){pending=null;retire(true);}
        else sync();
      });
    }
    if(context.state==='suspended') context.resume().catch(()=>{});
    sync();
  }
  function play(kind) {
    if(!context||!enabled()||worldHolds)return;
    const tunes={gather:[72,79],craft:[65,72,76],talk:[69],success:[72,76,79,84],place:[53,60],remove:[61,53],travel:[67,72,79],bellHigh:[84],bellMid:[77],bellLow:[67],doubleChime:[76,76],vows:[60,67,72,76,74,79,84]};
    const t=context.currentTime+.012;
    (tunes[kind]??[72]).forEach((note,i)=>tone(note,t+i*(kind==='vows'?.18:.078),.34+i*.034,.10,i===0&&kind==='place'?'triangle':'sine'));
  }
  function holdWorldMusic(){
    worldHolds++;
    if(worldHolds===1&&worldMusic){
      // Gate the whole bus, including fades already scheduled on a previous track.
      worldMusic.disconnect();
      worldMusic=context.createGain();
      pending=null;
      retire(true);
    }
    let released=false;
    return ()=>{
      if(released)return;
      released=true;
      if(--worldHolds===0&&worldMusic){worldMusic.connect(master);tick();}
    };
  }
  function raceOutput(){
    if(!context||!enabled())return null;
    const output=context.createGain();output.gain.value=.74;output.connect(master);
    return {context,output,loadRecording};
  }
  return {unlock,sync,play,holdWorldMusic,raceOutput};
}

