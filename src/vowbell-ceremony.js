import * as T from 'three';
import {traveler} from './traveler.js';
import {disposeHuman} from './human.js';
import {batchStatic} from './landscape.js';
import {part,branch} from './models.js';
import {seeded} from './map-data.js';
import {defaultLook,normalizeLook} from './wardrobe.js';
import {vowStage} from './vowbell-art.js';
import {vowbellCeremonyBackdrop} from './vowbell-venues.js';

const duration=12000;

export function playVowbellCeremony(root,{record,ownName,ownLook,spouseLook,theme,play,onDone}){
  const dialog=document.createElement('dialog');
  dialog.className='vow-ceremony';
  dialog.innerHTML=`<div class="vow-film" aria-hidden="true"></div>
    <div class="vow-film-title"><p>Vowbell Island</p><h2 id="vow-film-title"></h2><p data-film-verse aria-live="polite"></p></div>
    <button class="vow-film-skip" type="button" autofocus>Skip cutscene</button>`;
  dialog.setAttribute('aria-labelledby','vow-film-title');
  const names=[ownName||'You',record.name];
  dialog.querySelector('h2').textContent=names.join(' & ');
  const caption=dialog.querySelector('[data-film-verse]');
  const savedFocus=document.activeElement;
  root.append(dialog);
  dialog.showModal();
  const frame=dialog.querySelector('.vow-film');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const beats=['Under one sky, two hearts meet.','With these rings, we choose each other.','Married on Vowbell Island'];
  let renderer,scene,stage,camera,animationFrame,timer,ready=false,finished=false;
  const actors=[];
  function finish(){
    if(finished)return;
    finished=true;
    cancelAnimationFrame(animationFrame);clearTimeout(timer);
    for(const avatar of actors){avatar.group.removeFromParent();disposeHuman(avatar.group);}
    scene?.traverse(object=>{
      if(object.userData.filmGeometry)object.geometry?.dispose();
      if(object.userData.filmMaterial)object.material?.dispose();
    });
    renderer?.dispose();renderer?.forceContextLoss();
    dialog.close();dialog.remove();
    if(savedFocus?.isConnected)savedFocus.focus();
    onDone();
  }
  const skip=dialog.querySelector('button');
  skip.addEventListener('click',finish);
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish();});
  caption.textContent=beats[0];
  try{
    renderer=new T.WebGLRenderer({antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
    renderer.setClearColor('#77d4e5');
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.NeutralToneMapping;
    renderer.toneMappingExposure=.82;
    frame.append(renderer.domElement);
    scene=new T.Scene();scene.fog=new T.FogExp2('#aad9d6',.026);
    scene.add(new T.HemisphereLight('#fff1dd','#d1a5b8',2.52));
    const sun=new T.DirectionalLight('#fff0cb',2.55);sun.position.set(-5,8,2);scene.add(sun);
    camera=new T.PerspectiveCamera(42,1,.1,65);
    stage=new T.Group();
    vowStage(stage,0,0,0,theme);
    vowbellCeremonyBackdrop(stage,theme);
    const meadow=part(stage,'cube','#69ac47',0,-.17,0,44,.30,36);meadow.castShadow=false;
    for(const side of [-1,1]){
      for(let i=0;i<7;i++){
        const x=side*(4.6+i%3*1.6),z=-5.0-i*.9,height=2.3+i%3*1.17;
        branch(stage,'#806079',[x,0,z],[x+.28,height,z],.17);
        for(let j=0;j<5;j++)part(stage,'fine',['#f34fa9','#fa91be','#9e5ad5'][i%3],
          x+Math.sin(j*2.4)*.84,height+Math.cos(j*2.4)*.60,z+Math.cos(j*2.4)*.85,1.3,.89,1.13);
      }
    }
    batchStatic(scene,stage);
    for(const [index,look] of [ownLook,spouseLook??defaultLook].entries()){
      const avatar=traveler(normalizeLook(look));
      avatar.group.position.set(index===0?-1.35:1.35,.04,-1.30);
      scene.add(avatar.group);actors.push(avatar);
    }
    const ringGeometry=new T.TorusGeometry(.24,.027,10,38);
    const ringMetal=new T.MeshStandardMaterial({color:'#ffd88b',emissive:'#ffb95a',emissiveIntensity:.75,metalness:.63,roughness:.22});
    const rings=[new T.Mesh(ringGeometry,ringMetal),new T.Mesh(ringGeometry,ringMetal)];
    for(const ring of rings){ring.userData.filmGeometry=true;ring.userData.filmMaterial=true;scene.add(ring);}
    const random=seeded(2817),count=180;
    const geometry=new T.CircleGeometry(.058,5);
    const confetti=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}),count);
    confetti.userData.filmGeometry=true;confetti.userData.filmMaterial=true;
    const flecks=Array.from({length:count},(_,index)=>{
      confetti.setColorAt(index,new T.Color(['#fff1c8','#f4b4d2','#dca4d1','#fff5eb'][index%4]));
      return [(random()-.5)*12,random()*7,(random()-.5)*11,random()*6.28,random()];
    });
    const particle=new T.Object3D();
    confetti.frustumCulled=false;scene.add(confetti);
    let activeBeat=0,lastWidth=0,lastHeight=0,firstTime;
    function render(now){
      firstTime??=now;
      const seconds=(now-firstTime)/1000;
      const beat=seconds<3.8?0:seconds<7.7?1:2;
      if(activeBeat!==beat){
        activeBeat=beat;caption.textContent=beats[beat];
        dialog.dataset.beat=String(beat);play(beat===1?'bellHigh':'vows');
      }
      const closeness=T.MathUtils.smoothstep(seconds,.4,4);
      const angle=reduced?0:T.MathUtils.lerp(-.51,.34,T.MathUtils.smoothstep(seconds,0,11));
      const width=frame.clientWidth,height=frame.clientHeight;
      if(width!==lastWidth||height!==lastHeight){
        renderer.setSize(width,height,false);
        camera.aspect=width/Math.max(1,height);
        camera.fov=width<height?55:42;
        camera.updateProjectionMatrix();lastWidth=width;lastHeight=height;
      }
      const reach=(width<height?8.3:8.6)-1.9*(reduced?.65:closeness);
      camera.position.set(Math.sin(angle)*reach,2.77-.61*closeness,Math.cos(angle)*reach);
      camera.lookAt(0,1.55,-1.68);
      for(const [i,avatar] of actors.entries()){
        const side=i===0?-1:1;
        const forward=seconds<4?0:Math.sin(Math.PI*T.MathUtils.clamp((seconds-4)/3.2,0,1));
        avatar.group.position.x=side*(1.30-.36*closeness);
        avatar.group.rotation.y=side*-1.11*(1-T.MathUtils.smoothstep(seconds,8,10)*.75);
        avatar.arms[side<0?1:0].rotation.x=-.87*forward;
        avatar.head.rotation.z=reduced?0:side*.13*Math.sin(seconds*.89);
        avatar.pose?.(reduced?0:seconds,false);
        avatar.garmentEffect?.(seconds);
      }
      for(const [i,ring] of rings.entries()){
        const side=i===0?-1:1;
        ring.visible=seconds>3.7&&seconds<9.0;
        ring.position.set(side*(.29-.13*T.MathUtils.smoothstep(seconds,3.8,7)),1.28+ .84*T.MathUtils.smoothstep(seconds,5,8.9),-.88);
        ring.rotation.set(.22,reduced?side*.31:seconds*1.52+side*.66,side*.44);
      }
      for(const [index,[x,y,z,phase,scale]] of flecks.entries()){
        const age=reduced?0:seconds;
        const v=(y+17-age*(.47+scale*.49))%7;
        particle.position.set(x+Math.sin(phase+age*.64)*.57,v+.10,z);
        particle.rotation.set(phase+age,age*.93+phase*.14,phase);
        particle.scale.setScalar((.75+scale*.54)*(beat===2?1.27:.66));
        particle.updateMatrix();confetti.setMatrixAt(index,particle.matrix);
      }
      confetti.instanceMatrix.needsUpdate=true;
      renderer.render(scene,camera);
      if(!ready){ready=true;dialog.dataset.ready='true';}
      animationFrame=requestAnimationFrame(render);
    }
    animationFrame=requestAnimationFrame(render);
  }catch{
    dialog.classList.add('vow-film-fallback');
    caption.textContent=beats[2];
  }
  play('vows');
  timer=setTimeout(finish,duration);
  return {element:dialog,finish};
}
