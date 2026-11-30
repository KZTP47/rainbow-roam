// DualSense buttons in the Gamepad API's standard layout.
export const padButton = {
  cross:0,circle:1,square:2,triangle:3,l1:4,r1:5,l2:6,r2:7,options:9,l3:10,r3:11,
  up:12,down:13,left:14,right:15
};

const deadZone=.2;

function stick(axes,index) {
  const x=axes[index]??0, y=axes[index+1]??0;
  const magnitude=Math.hypot(x,y);
  if(magnitude<=deadZone) return [0,0];
  const scale=(Math.min(1,magnitude)-deadZone)/((1-deadZone)*magnitude);
  return [x*scale,y*scale];
}

export function watchGamepad(onInput) {
  if(typeof navigator.getGamepads!=='function') return;
  let index=null,lastFrame=0,previous=[],needsRelease=false;

  function suspend() {
    needsRelease=true;
    onInput(null);
  }

  function sample(now) {
    if(document.hidden||!document.hasFocus()) return;
    let pads;
    try {pads=navigator.getGamepads();}
    catch(error) {
      if(error.name==='SecurityError') return;
      throw error;
    }
    frame=requestAnimationFrame(sample);
    const dt=Math.min((now-lastFrame)/1000,.05);
    lastFrame=now;
    const connected=Array.from(pads).filter(pad=>pad?.connected&&pad.mapping==='standard');
    const pad=connected.find(pad=>pad.index===index)??connected[0];
    const nextIndex=pad?.index??null;
    if(nextIndex!==index) {
      if(index!==null) suspend();
      index=nextIndex;
      previous=[];
    }
    if(!pad) return;

    const held=pad.buttons.map(button=>button.pressed||button.value>.5);
    const move=stick(pad.axes,0), look=stick(pad.axes,2);
    const used=held.some(Boolean)||move.some(Boolean)||look.some(Boolean);
    if(needsRelease) {
      if(!used) needsRelease=false;
      previous=held;
      return;
    }
    const pressed=button=>held[button]&&!previous[button];
    onInput({pressed,held,move,look,used,dt,now});
    previous=held;
  }

  function resume() {
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(sample);
  }
  let frame=requestAnimationFrame(sample);
  window.addEventListener('focus',resume);
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) suspend();else resume();
  });
}
