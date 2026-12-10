export const kartMusicTracks=Object.freeze({thimble:'kart-thimble',fizzbreak:'kart-fizzbreak',prismwake:'kart-prismwake'});

const effects={pickup:[80,88],use:[76,81,85],boost:[74,84],hit:[54,43],recover:[60,69],finish:[72,79,84,88]};
const hz=pitch=>440*2**((pitch-69)/12);
const silent={pause(){},effect(){},cheer(){},destroy(){}};

export function kartMusic(id,mixer){
  if(!mixer)return silent;
  const {context,output,loadRecording}=mixer;
  const musicGain=context.createGain();
  musicGain.gain.value=.84;musicGain.connect(output);
  let muted=false,destroyed=false,buffer=null,source=null,started=0,offset=0;
  const audible=()=>!muted&&!document.hidden&&!destroyed;

  function syncRecording(){
    if(!audible()){
      if(source){
        offset=(offset+context.currentTime-started)%buffer.duration;
        source.stop();source.disconnect();source=null;
      }
      return;
    }
    if(!buffer||source)return;
    source=context.createBufferSource();source.buffer=buffer;source.loop=true;
    source.connect(musicGain);
    started=context.currentTime;source.start(started,offset);
  }
  document.addEventListener('visibilitychange',syncRecording);
  loadRecording(kartMusicTracks[id]).then(decoded=>{
    if(destroyed)return;
    buffer=decoded;syncRecording();
  }).catch(error=>{
    if(!destroyed)console.warn('Could not play Kart Coast music',id,error);
  });

  function tone(pitch,when,span,volume){
    const oscillator=context.createOscillator(),gain=context.createGain();
    oscillator.type='triangle';oscillator.frequency.value=hz(pitch);
    gain.gain.setValueAtTime(.0001,when);
    gain.gain.exponentialRampToValueAtTime(volume,when+.014);
    gain.gain.exponentialRampToValueAtTime(.0001,when+span);
    oscillator.connect(gain);gain.connect(output);
    oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
    oscillator.start(when);oscillator.stop(when+span+.03);
  }
  return {
    pause(value){muted=value;syncRecording();},
    effect(type){
      if(audible())effects[type]?.forEach((note,i)=>tone(note,context.currentTime+.012+i*.055,.18,.13));
    },
    cheer(){
      if(!audible())return;
      const duration=.62,time=context.currentTime+.012;
      const sample=context.createBuffer(1,Math.floor(context.sampleRate*duration),context.sampleRate);
      const wave=sample.getChannelData(0);
      for(let i=0;i<wave.length;i++)wave[i]=(Math.random()*2-1)*(.45+.42*Math.sin(i/context.sampleRate*76)**2);
      const voice=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
      voice.buffer=sample;filter.type='bandpass';filter.frequency.value=1050;filter.Q.value=.63;
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(.19,time+.22);
      gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
      voice.connect(filter);filter.connect(gain);gain.connect(output);
      voice.onended=()=>{voice.disconnect();filter.disconnect();gain.disconnect();};
      voice.start(time);
    },
    destroy(){
      destroyed=true;syncRecording();
      document.removeEventListener('visibilitychange',syncRecording);
      musicGain.disconnect();output.disconnect();
    }
  };
}
