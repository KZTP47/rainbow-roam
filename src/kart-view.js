import * as T from 'three';
import {kartCups,kartTracks,kartItems} from './kart-data.js';
import {createKartRace} from './kart-race.js';
import {kartArtCache,kartModel,kartTrackArt,kartTrophy,kartPaddock} from './kart-art.js';
import {kartMusic} from './kart-music.js';
import {padButton} from './gamepad.js';
import {createSpeechBubbles} from './online-chat-ui.js';

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderDevice=()=>new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const tau=Math.PI*2;
function light(scene){
  scene.add(new T.HemisphereLight('#fff1dc','#b23b9f',2.24));
  const key=new T.DirectionalLight('#fff2cd',2.78);key.position.set(-18,37,11);scene.add(key);
  const fill=new T.DirectionalLight('#b2edff',.85);fill.position.set(17,10,-16);scene.add(fill);
}
function configure(renderer){
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio||1));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=.79;
}
function sizeRenderer(renderer,camera,holder){
  const width=Math.max(1,holder.clientWidth),height=Math.max(1,holder.clientHeight);
  camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height);
}
function release(renderer,scene){
  const geometries=new Set(),materials=new Set();
  scene.traverse(object=>{
    if(object.isInstancedMesh)object.dispose();
    if(object.geometry&&!kartArtCache.geometries.has(object.geometry))geometries.add(object.geometry);
    for(const material of [object.material].flat().filter(Boolean))
      if(!kartArtCache.materials.has(material))materials.add(material);
  });
  for(const geo of geometries)geo.dispose();
  for(const material of materials){material.map?.dispose();material.dispose();}
  renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
}
function sparkStream(scene,color,amount=80){
  const sparkle=new T.Shape();
  for(let i=0;i<8;i++){
    const r=i%2?.24:1,a=tau*i/8;
    sparkle[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
  }
  sparkle.closePath();
  const geometry=new T.ShapeGeometry(sparkle);
  const material=new T.MeshBasicMaterial({color,transparent:true,opacity:.94,depthWrite:false,
    side:T.DoubleSide,blending:T.AdditiveBlending});
  const mesh=new T.InstancedMesh(geometry,material,amount);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);
  const pose=new T.Object3D(),particles=Array.from({length:amount},()=>({life:0}));
  let next=0;
  return {
    emit(x,y,z,count=1){
      for(let i=0;i<count;i++){
        const a=Math.random()*tau,pace=.65+Math.random()*1.7;
        particles[next]={x,y,z,dx:Math.sin(a)*pace,dz:Math.cos(a)*pace,dy:Math.random()*1.6+.18,
          life:.45+Math.random()*.55,angle:a};
        next=(next+1)%particles.length;
      }
    },
    update(dt,camera){
      particles.forEach((p,i)=>{
        p.life=Math.max(0,p.life-dt);
        if(p.life){
          p.x+=p.dx*dt;p.y+=p.dy*dt;p.z+=p.dz*dt;
          pose.position.set(p.x,p.y,p.z);pose.quaternion.copy(camera.quaternion);pose.rotateZ(p.angle+p.life*2);
        }
        pose.scale.setScalar(Math.min(.27,p.life*.50));pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
      });
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
}

export function mountKartShowcase(holder,type,spec){
  const renderer=renderDevice();configure(renderer);holder.append(renderer.domElement);
  const scene=new T.Scene();scene.background=new T.Color('#291d49');light(scene);
  const camera=new T.PerspectiveCamera(33,1,.05,30);
  const model=type==='trophy'?kartTrophy(spec):type==='island'?kartPaddock(spec):kartModel(spec);
  scene.add(model);
  const ring=new T.Mesh(new T.RingGeometry(type==='trophy'?.64:1.04,type==='trophy'?.68:1.08,96),
    new T.MeshBasicMaterial({color:'#e699f4',side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.018;
  if(type!=='island')scene.add(ring);else{ring.geometry.dispose();ring.material.dispose();}
  const base=new T.Mesh(new T.CylinderGeometry(1.54,1.59,.20,48),
    new T.MeshStandardMaterial({color:'#51437d',roughness:.65}));
  base.position.y=-.12;
  if(type!=='island')scene.add(base);else{base.geometry.dispose();base.material.dispose();}
  const sparkles=sparkStream(scene,'#ffe294',54);
  const observer=new ResizeObserver(()=>sizeRenderer(renderer,camera,holder));observer.observe(holder);
  sizeRenderer(renderer,camera,holder);
  const still=reduced();let frame,previous=performance.now(),next=0;
  const render=now=>{
    const dt=Math.min(.06,(now-previous)/1000);previous=now;
    model.rotation.y=still?.62:now*(type==='island'?.00016:.00050)+.3;
    if(type==='island'){
      const zoom=Math.max(1,1.05/camera.aspect);
      camera.position.set(5.15*zoom,5.75*zoom,6.6*zoom);camera.lookAt(0,.32,0);
    }else{
      const zoom=Math.max(1,.95/camera.aspect);
      camera.position.set(3.2*zoom,2.1*zoom,4.4*zoom);camera.lookAt(0,type==='trophy'?.84:.68,0);
    }
    if(!still&&type==='trophy'&&now>next){
      const a=now*.0047;next=now+120;
      sparkles.emit(Math.sin(a)*.59,.84+Math.sin(a*.65)*.63,Math.cos(a)*.50,2);
    }
    sparkles.update(dt,camera);renderer.render(scene,camera);frame=requestAnimationFrame(render);
  };
  frame=requestAnimationFrame(render);
  return {destroy(){observer.disconnect();cancelAnimationFrame(frame);release(renderer,scene);}};
}

function createTrackMap(canvas,course,accent){
  const ctx=canvas.getContext('2d'),size=canvas.width;
  const pts=Array.from({length:97},(_,i)=>course.sample(i/96*course.length));
  const minX=Math.min(...pts.map(p=>p.x)),minZ=Math.min(...pts.map(p=>p.z));
  const maxX=Math.max(...pts.map(p=>p.x)),maxZ=Math.max(...pts.map(p=>p.z));
  const scale=(size-34)/Math.max(1,maxX-minX,maxZ-minZ);
  const mapped=p=>[size*.5+(p.x-(minX+maxX)/2)*scale,size*.5+(p.z-(minZ+maxZ)/2)*scale];
  return karts=>{
    ctx.clearRect(0,0,size,size);
    ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
    for(const [i,p] of pts.entries())ctx[i?'lineTo':'moveTo'](...mapped(p));
    ctx.closePath();ctx.strokeStyle='#261b3b';ctx.lineWidth=11;ctx.stroke();
    ctx.strokeStyle=accent;ctx.lineWidth=6;ctx.stroke();
    for(const [i,driver] of [...karts].reverse().entries()){
      const [x,y]=mapped(driver),last=i===karts.length-1;
      ctx.beginPath();ctx.arc(x,y,last?5.7:3.5,0,tau);
      ctx.fillStyle=last?'#fff5b3':'#f082b4';ctx.fill();
      ctx.strokeStyle='#342140';ctx.lineWidth=2;ctx.stroke();
    }
  };
}

function featureModel(feature){
  const group=new T.Group();
  const type=feature.type;
  if(type==='pickup'){
    const orb=new T.Mesh(new T.DodecahedronGeometry(.66,0),new T.MeshStandardMaterial({color:'#47f4ed',
      emissive:'#52ddea',emissiveIntensity:.39,roughness:.26,metalness:.28,flatShading:true}));
    group.add(orb);
    const cage=new T.Mesh(new T.TorusGeometry(.78,.055,7,30),new T.MeshBasicMaterial({color:'#fff3ae'}));
    cage.rotation.x=Math.PI/2.3;group.add(cage);
    const jewel=new T.Mesh(new T.OctahedronGeometry(.27),new T.MeshBasicMaterial({color:'#ffe88c',wireframe:true}));
    jewel.position.z=.61;group.add(jewel);
  }else if(type==='pad'){
    const card=new T.Mesh(new T.BoxGeometry(2.85,.093,2.12),new T.MeshStandardMaterial({color:'#2adab8',
      emissive:'#0dddba',emissiveIntensity:.26}));
    group.add(card);
    for(let i=0;i<3;i++)for(const side of [-1,1]){
      const arrow=new T.Mesh(new T.BoxGeometry(.83,.045,.125),new T.MeshBasicMaterial({color:'#f9fff0'}));
      arrow.position.set(side*.27,.062,-.66+i*.67);arrow.rotation.y=side*.57;group.add(arrow);
    }
  }else if(type==='slick'||type==='tack'){
    const gum=new T.Mesh(new T.CircleGeometry(1.47,20),new T.MeshStandardMaterial({color:'#cc448d',
      emissive:'#a41e7e',emissiveIntensity:.33,roughness:.23,side:T.DoubleSide}));
    gum.rotation.x=-Math.PI/2;gum.scale.set(1.12,.75,1);group.add(gum);
    const edge=new T.Mesh(new T.RingGeometry(1.35,1.46,22),new T.MeshBasicMaterial({color:'#fa8ba7',side:T.DoubleSide}));
    edge.rotation.x=-Math.PI/2;edge.scale.copy(gum.scale);edge.position.y=.008;group.add(edge);
  }else{
    const shade=type==='bump'?'#ff7c68':'#ffc355';
    const drum=new T.Mesh(new T.CylinderGeometry(.56,.71,type==='bump'?.56:1.45,14),
      new T.MeshStandardMaterial({color:shade,flatShading:true}));
    drum.position.y=type==='bump'?.21:.73;group.add(drum);
    const rim=new T.Mesh(new T.TorusGeometry(.62,.085,7,16),new T.MeshBasicMaterial({color:'#fff0b0'}));
    rim.position.y=type==='bump'?.44:.97;rim.rotation.x=Math.PI/2;group.add(rim);
  }
  return group;
}

const keys={
  ArrowUp:'throttle',KeyW:'throttle',ArrowDown:'brake',KeyS:'brake',
  ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ShiftLeft:'drift',ShiftRight:'drift',
  Space:'item',KeyX:'item',KeyR:'recover'
};
export function mountKartRace(holder,track,design,{onResult,onExit,raceOutput,raceClient=null,inputBlocked=()=>false,speechPreview=null}){
  const race=raceClient??createKartRace(track,design),{course,state}=race;
  const networked=Boolean(raceClient);
  const renderer=renderDevice();configure(renderer);
  const scene=new T.Scene();scene.background=new T.Color(track.colors.sky);
  scene.fog=new T.FogExp2(track.colors.fog||track.colors.sky,.009);light(scene);
  const camera=new T.PerspectiveCamera(64,1,.12,450);
  const view=document.createElement('section');view.className='kart-race';
  view.setAttribute('aria-label',track.name);
  view.innerHTML='<div class="kart-race-canvas"></div><header class="kart-race-hud">'+
    '<div class="kart-race-track"><strong></strong><span></span></div>'+
    '<div class="kart-race-status"><span data-rank></span><span data-lap></span><span data-speed></span></div>'+
    '<button type="button" class="kart-pause" data-pause aria-label="Pause race">Ⅱ</button></header>'+
    '<div class="kart-race-item"><span>ITEM</span><strong>—</strong><small class="kart-item-key">Space to use</small>'+
    '<small class="kart-item-touch">Tap Item to use</small></div>'+
    '<div class="kart-race-charge"><span>DRIFT CHARGE</span><meter min="0" max="1" value="0"></meter></div>'+
    '<canvas class="kart-minimap" width="154" height="154" aria-label="Race map"></canvas>'+
    '<div class="kart-count" aria-live="polite"></div>'+
    '<div class="kart-race-note">WASD / arrows · Down to brake or reverse · Shift to drift · Space for items · R to reset</div>'+
    '<div class="kart-touch" aria-label="Touch controls">'+
    '<div class="kart-touch-bank"><button type="button" data-input="recover" aria-label="Reset kart">Reset</button>'+
    '<button type="button" data-input="drift">Drift</button><button type="button" data-input="left" aria-label="Steer left">◀</button>'+
    '<button type="button" data-input="right" aria-label="Steer right">▶</button></div>'+
    '<div class="kart-touch-bank"><button type="button" data-input="item">Item</button><button type="button" data-input="brake" aria-label="Brake or reverse">Brake</button>'+
    '<button type="button" data-input="throttle" class="kart-touch-gas">Gas</button></div></div>'+
    '<section class="kart-race-modal" hidden><div class="kart-race-dialog"><h2></h2><p></p>'+
    '<button type="button" data-resume>Resume</button><button type="button" data-exit>Back to paddock</button></div></section>';
  holder.replaceChildren(view);
  const speech=speechPreview?createSpeechBubbles(view,speechPreview):null;
  const canvasArea=view.querySelector('.kart-race-canvas');canvasArea.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-label',track.name+' track view');
  renderer.domElement.setAttribute('role','img');
  const cup=kartCups.find(entry=>entry.id===track.cup);
  view.querySelector('.kart-race-track strong').textContent=track.name;
  view.querySelector('.kart-race-track span').textContent=networked?'Online race · '+cup.name:cup.name;
  const pauseButton=view.querySelector('[data-pause]');
  const exitButton=view.querySelector('[data-exit]');
  let liveStatus=null;
  const badges=new Map();
  if(networked){
    pauseButton.setAttribute('aria-label','Race options');
    exitButton.textContent='Leave race';
    const labels=document.createElement('div');labels.className='kart-racer-labels';labels.setAttribute('aria-hidden','true');
    view.append(labels);
    for(const kart of state.karts)if(kart!==state.player){
      const badge=document.createElement('span');badge.className='kart-racer-label';
      badge.textContent=kart.driver.name;badge.hidden=true;labels.append(badge);badges.set(kart.id,badge);
    }
    liveStatus=document.createElement('p');liveStatus.className='kart-online-status';
    liveStatus.setAttribute('role','status');view.append(liveStatus);
  }
  const visuals=state.karts.map(kart=>{const model=kartModel(kart.design??design,kart.driver);scene.add(model);return model;});
  const shadowGeo=new T.CircleGeometry(1,24).rotateX(-Math.PI/2);
  const shadowInk=new T.MeshBasicMaterial({color:'#261636',transparent:true,opacity:.27,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const shadows=visuals.map(()=>{
    const silhouette=new T.Mesh(shadowGeo,shadowInk);scene.add(silhouette);return silhouette;
  });
  const field=kartTrackArt(scene,track,course,Object.keys(kartTracks).indexOf(track.id));
  const scenery=new Map();
  const sparks=sparkStream(scene,'#ffe58f',reduced()?36:90);
  const minimap=createTrackMap(view.querySelector('.kart-minimap'),course,track.colors.accent);
  const resizeRace=()=>{
    camera.fov=canvasArea.clientWidth<canvasArea.clientHeight?71:64;
    sizeRenderer(renderer,camera,canvasArea);
  };
  const observer=new ResizeObserver(resizeRace);observer.observe(canvasArea);
  resizeRace();
  const heldKeys=new Set(),pointers=new Map(),press=new Set(),abort=new AbortController();
  const options={signal:abort.signal},capture={...options,capture:true};
  const {signal}=abort;
  const soundtrack=kartMusic(cup.id,raceOutput?.());
  const sheet=view.querySelector('.kart-race-modal'),count=view.querySelector('.kart-count');
  const resume=sheet.querySelector('[data-resume]');
  let frame,previous=performance.now(),paused=false,finalized=false,snap=true,hudTick=0,stopped=false,padPause=false;
  const startTime=previous;
  const nextCamera=new T.Vector3(),target=new T.Vector3(),cameraTarget=new T.Vector3(),labelPoint=new T.Vector3();
  function clearInput(){
    heldKeys.clear();pointers.clear();press.clear();
    for(const button of view.querySelectorAll('[data-pressed]'))delete button.dataset.pressed;
  }
  function showPause(){
    if(finalized)return;
    paused=!paused;sheet.hidden=!paused;
    soundtrack.pause(paused);
    clearInput();
    if(paused){
      sheet.querySelector('h2').textContent=networked?'Race options':'Race paused';
      sheet.querySelector('p').textContent=networked?'The race continues while this menu is open.':'Your position is saved until you resume.';
      resume.focus();
    }else view.querySelector('[data-pause]').focus();
  }
  const held=action=>[...heldKeys].some(code=>keys[code]===action)||[...pointers.values()].some(button=>button.dataset.input===action);
  const queue=action=>{if(action==='item'||action==='recover')press.add(action);};
  window.addEventListener('keydown',event=>{
    if(inputBlocked()||event.target.closest?.('.roam-chat')||(!keys[event.code]&&event.code!=='Escape'))return;
    if((paused||finalized)&&event.code==='Space'&&event.target.closest('button'))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(event.code==='Escape'){if(!event.repeat)showPause();return;}
    if(!paused&&!finalized&&!event.repeat){heldKeys.add(event.code);queue(keys[event.code]);}
  },capture);
  window.addEventListener('keyup',event=>{
    if(!heldKeys.delete(event.code)||inputBlocked())return;
    event.preventDefault();event.stopImmediatePropagation();
  },capture);
  window.addEventListener('blur',()=>{
    clearInput();
    if(!networked&&state.phase==='racing'&&!paused&&!finalized)showPause();
  },options);
  view.querySelector('[data-pause]').addEventListener('click',showPause,options);
  resume.addEventListener('click',showPause,options);
  sheet.querySelector('[data-exit]').addEventListener('click',onExit,options);
  for(const button of view.querySelectorAll('[data-input]')){
    button.addEventListener('pointerdown',event=>{
      if(paused||finalized||inputBlocked()||event.button!==0)return;
      event.preventDefault();button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId,button);queue(button.dataset.input);button.dataset.pressed='true';
    },options);
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      button.addEventListener(event,event=>{
        pointers.delete(event.pointerId);
        if(![...pointers.values()].includes(button))delete button.dataset.pressed;
      },options);
  }
  function run(now){
    if(signal.aborted)return;
    frame=requestAnimationFrame(run);
    const dt=Math.min(.12,(now-previous)/1000);previous=now;
    const focused=!document.hidden&&document.hasFocus();
    const pad=focused?Array.from(navigator.getGamepads?.()??[]).find(value=>value?.connected&&value.mapping==='standard'):null;
    const axis=T.MathUtils.clamp(pad?.axes[0]??0,-1,1);
    const axisSteer=Math.sign(axis)*Math.max(0,(Math.abs(axis)-.12)/.88)**1.25;
    const button=index=>pad?.buttons[index]?.pressed===true;
    const trigger=index=>pad?.buttons[index]?.value??0;
    const editing=inputBlocked();
    if(!editing&&button(padButton.options)&&!padPause)showPause();
    padPause=button(padButton.options);
    if(paused&&!networked)return;
    if(editing)clearInput();
    const left=held('left')||button(padButton.left),right=held('right')||button(padButton.right);
    // Roam's camera looks down +Z, so negative track lane is screen-right.
    const steer=left||right?Number(left)-Number(right):-axisSteer;
    const acceptingInput=!editing&&!paused&&state.player.finishAt==null;
    if(!finalized)race.update(dt,acceptingInput?{
      throttle:held('throttle')||button(padButton.cross)?1:trigger(padButton.r2),
      brake:held('brake')||button(padButton.circle)?1:trigger(padButton.l2),
      steer,drift:held('drift')||button(padButton.l1)||button(padButton.r1),
      item:press.has('item')||button(padButton.square),recover:press.has('recover')||button(padButton.triangle)
    }:{});
    press.clear();
    for(const [i,kart] of state.karts.entries()){
      const model=visuals[i],yaw=kart.yaw;
      model.visible=!kart.withdrawn;
      model.position.set(kart.x,kart.y+.07,kart.z);
      model.rotation.set(0,yaw,kart.lean??0,'YXZ');
      const shade=shadows[i],ground=course.sample(kart.progress);
      shade.visible=!kart.withdrawn;
      shade.position.set(kart.x,ground.y+.039,kart.z);
      shade.rotation.y=yaw;shade.scale.set(1.13,1,1.31);
      for(const wheel of model.userData.hubs)wheel.rotation.x+=dt*kart.speed*2.7;
      if(kart.boost>0&&Math.random()<.54&&!finalized)
        sparks.emit(kart.x-Math.sin(yaw)*1.12,kart.y+.42,kart.z-Math.cos(yaw)*1.12);
    }
    const currentFeatures=new Set();
    for(const [i,feature] of state.features.entries()){
      currentFeatures.add(feature.id);
      if(!scenery.has(feature.id)){
        const model=featureModel(feature);scene.add(model);scenery.set(feature.id,model);
      }
      const model=scenery.get(feature.id),type=feature.type,pickup=type==='pickup';
      model.visible=feature.available!==false&&(feature.active!==false||type==='sweeper');
      model.position.set(feature.x,feature.y+(pickup?1.05+Math.sin(now*.004+i)*.15:.036),feature.z);
      model.rotation.y=pickup?now*.0015+i:feature.yaw;
    }
    for(const [id,model] of scenery){
      if(currentFeatures.has(id))continue;
      model.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});
      model.removeFromParent();scenery.delete(id);
    }
    for(const event of state.events??[]){
      if(['pickup','use','hit','boost','recover','finish'].includes(event.type)){
        const rider=state.karts.find(kart=>kart.id===event.kart)??state.player;
        sparks.emit(event.x??rider.x,(event.y??rider.y)+.54,event.z??rider.z,event.type==='finish'?22:8);
        if(rider===state.player)soundtrack.effect(event.type);
      }
      if(event.type==='recover')snap=true;
      if(event.type==='lap'&&event.kart===state.player.id)soundtrack.cheer();
    }
    const p=state.player,portrait=camera.aspect<1;
    const range=(portrait?9.6:reduced()?7.8:8.5)+Math.min(1.7,Math.max(0,p.speed*.03));
    const seconds=(now-startTime)*.001;
    field.userData.animateCourse(seconds*(reduced()?.56:1),state.phase==='countdown'?.28:Math.min(1,p.speed/28));
    const road=course.sample(p.progress),behind=course.sample(p.progress-2),ahead=course.sample(p.progress+6+Math.max(0,p.speed)*.14);
    const lane=(p.x-road.x)*Math.cos(road.yaw)-(p.z-road.z)*Math.sin(road.yaw);
    const dx=Math.sin(behind.yaw),dz=Math.cos(behind.yaw);
    nextCamera.set(p.x-dx*range,p.y+4.85,p.z-dz*range);
    camera.position.lerp(nextCamera,snap?1:1-Math.exp(-dt*9));
    const lookLane=lane*.78;
    target.set(T.MathUtils.lerp(p.x,ahead.x+Math.cos(ahead.yaw)*lookLane,.58),
      ahead.y+(portrait?.55:1.04),T.MathUtils.lerp(p.z,ahead.z-Math.sin(ahead.yaw)*lookLane,.58));
    cameraTarget.lerp(target,snap?1:1-Math.exp(-dt*9));camera.lookAt(cameraTarget);snap=false;
    camera.updateMatrixWorld();
    speech?.begin();
    for(const [index,kart] of state.karts.entries()){
      if(speech&&visuals[index].visible&&Math.abs(kart.progress-p.progress)<27)
        speech.pin(kart.id,camera,visuals[index].position,2.14);
      const badge=badges.get(kart.id);
      if(!badge)continue;
      labelPoint.set(kart.x,kart.y+1.94,kart.z).project(camera);
      badge.hidden=kart.withdrawn||Math.abs(kart.progress-p.progress)>21||labelPoint.z<0||labelPoint.z>1||
        Math.abs(labelPoint.x)>.90||Math.abs(labelPoint.y)>.78;
      badge.style.left=((labelPoint.x+1)*50)+'%';
      badge.style.top=((1-labelPoint.y)*50)+'%';
    }
    speech?.end();
    sparks.update(dt,camera);renderer.render(scene,camera);
    if(now>hudTick){
      hudTick=now+75;
      view.querySelector('[data-rank]').textContent=(state.rank??1)+' / '+state.karts.length+' PLACE';
      view.querySelector('[data-lap]').textContent='LAP '+state.lap+' / '+state.laps;
      view.querySelector('[data-speed]').textContent=Math.round(Math.abs(p.speed)*3.6)+' KM/H'+(p.speed<-.25?' · R':'');
      view.querySelector('.kart-race-item strong').textContent=kartItems[state.item]?.name??'—';
      view.querySelector('meter').value=state.drift??0;
      count.textContent=state.phase==='countdown'?Math.max(1,Math.ceil(state.countdown)):state.phase==='racing'&&state.time<.9?'GO!':'';
      minimap(state.karts.filter(kart=>!kart.withdrawn));
      if(liveStatus){
        const status=state.phase==='loading'?'Waiting for racers to load…':
          networked&&p.finishAt!=null&&state.phase!=='finished'?'Finished. Waiting for the other racers…':'';
        if(liveStatus.textContent!==status)liveStatus.textContent=status;
      }
    }
    if(state.phase==='finished'&&!finalized){
      finalized=true;soundtrack.pause(true);sheet.hidden=false;resume.hidden=true;clearInput();
      const {place,time,standings}=state.result;
      sheet.querySelector('h2').textContent=networked?'Race results':place===1?'First place!':'Race complete';
      const summary=sheet.querySelector('p');
      summary.textContent=time==null?(place===1?'You won. The other racers left.':'You did not finish.'):
        'Place '+place+' · '+time.toFixed(2)+' seconds';
      if(standings){
        const rows=document.createElement('ul');rows.className='kart-online-results';
        for(const row of standings){
          const entry=document.createElement('li'),rank=document.createElement('strong'),name=document.createElement('span'),clock=document.createElement('small');
          rank.textContent=row.place??'—';name.textContent=row.name+(row.id===p.id?' (you)':'');
          clock.textContent=row.withdrawn?'Left':row.time!=null?row.time.toFixed(2)+' s':row.place?'Won by forfeit':'DNF';
          entry.append(rank,name,clock);rows.append(entry);
        }
        summary.after(rows);exitButton.textContent='Back to world';
      }
      exitButton.focus();
      onResult(state.result);
    }
  }
  frame=requestAnimationFrame(run);
  return {race,destroy(){
    if(stopped)return;
    stopped=true;abort.abort();cancelAnimationFrame(frame);observer.disconnect();soundtrack.destroy();
    release(renderer,scene);view.remove();
  }};
}
