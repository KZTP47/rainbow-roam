const arrangements={
  thimble:{tempo:149,lead:[72,76,79,81,79,76,74,67,72,76,81,84,83,79,74,72],bass:[48,45,41,43]},
  fizzbreak:{tempo:157,lead:[74,77,81,77,69,74,76,81,79,86,84,81,77,79,72,76],bass:[50,46,48,45]},
  prismwake:{tempo:164,lead:[78,81,85,90,88,85,81,73,78,83,86,95,93,85,83,81],bass:[54,50,45,52]}
};
const effects={pickup:[80,88],use:[76,81,85],boost:[74,84],hit:[54,43],recover:[60,69],finish:[72,79,84,88]};
const hz=pitch=>440*2**((pitch-69)/12);

export function kartMusic(id,enabled){
  const Audio=globalThis.AudioContext;
  if(!enabled||!Audio)return {pause(){},effect(){},cheer(){},destroy(){}};
  const context=new Audio(),output=context.createGain();
  output.gain.value=.29;output.connect(context.destination);
  const chart=arrangements[id],sub=60/chart.tempo/4;
  let muted=false,slot=0,next=context.currentTime+.06;
  function tone(pitch,when,span,volume,type='triangle'){
    const oscillator=context.createOscillator(),gain=context.createGain();
    oscillator.type=type;oscillator.frequency.value=hz(pitch);
    gain.gain.setValueAtTime(.0001,when);
    gain.gain.exponentialRampToValueAtTime(volume,when+.014);
    gain.gain.exponentialRampToValueAtTime(.0001,when+span);
    oscillator.connect(gain);gain.connect(output);
    oscillator.start(when);oscillator.stop(when+span+.03);
  }
  const add=()=>{
    if(muted||context.state!=='running')return;
    next=Math.max(next,context.currentTime+.02);
    while(next<context.currentTime+.16){
      const bar=Math.floor(slot/16),step=slot%16,root=chart.bass[bar%chart.bass.length];
      if(step%2===0&&step!==14)tone(chart.lead[(step+bar*4)%16],next,sub*1.72,.092,'triangle');
      if([0,3,6,8,11,14].includes(step))tone(root+(step===6||step===14?7:0),next,sub*2.7,.105,'sine');
      if(step%4===0)tone(32,next,.105,.14,'sine');
      if(step%4===2)tone(97-step,next,.042,.038,'square');
      if(step===4||step===12)tone(root+19,next,sub*1.40,.061,'triangle');
      if(bar%4===3&&step>10)tone(chart.lead[step]+12,next,sub*.68,.03);
      next+=sub;slot++;
    }
  };
  void context.resume().catch(()=>{});
  const timer=setInterval(add,45);
  return {
    pause(value){
      muted=value;
      output.gain.setTargetAtTime(value?.0001:.29,context.currentTime,.033);
    },
    effect(type){
      if(!muted)effects[type]?.forEach((note,i)=>tone(note,context.currentTime+.012+i*.055,.18,.13));
    },
    cheer(){
      if(muted)return;
      const duration=.62,time=context.currentTime+.012;
      const sample=context.createBuffer(1,Math.floor(context.sampleRate*duration),context.sampleRate);
      const wave=sample.getChannelData(0);
      for(let i=0;i<wave.length;i++)wave[i]=(Math.random()*2-1)*(.45+.42*Math.sin(i/context.sampleRate*76)**2);
      const voice=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
      voice.buffer=sample;filter.type='bandpass';filter.frequency.value=1050;filter.Q.value=.63;
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(.19,time+.22);
      gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
      voice.connect(filter);filter.connect(gain);gain.connect(output);voice.start(time);
    },
    destroy(){clearInterval(timer);void context.close().catch(()=>{});}
  };
}
