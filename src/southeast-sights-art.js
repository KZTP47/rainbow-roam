import * as T from 'three';
import {branch,material,part} from './models.js';
import {southeastSightsIn} from './southeast.js';

const wood='#7c3d26', brass='#d88e16', pale='#ffe1a1', clay='#913f31';
const tau=Math.PI*2;

function frame(parent,x,y,z,yaw=0){
  const group=new T.Group();
  group.position.set(x,y,z);
  group.rotation.y=yaw;
  parent.add(group);
  return group;
}

function paintCloth(root,x,y,z,w,h,color,trim){
  part(root,'cube',color,x,y,z,w,h,.062);
  part(root,'cube',trim,x,y+h*.38,z-.035,w*.94,.072,.036);
  part(root,'cube',trim,x,y-h*.38,z+.035,w*.94,.073,.036);
  part(root,'diamond',trim,x,y,z+.046,w*.16,h*.24,.03,0,0,.26);
}

function lantern(root,x,y,z,color){
  part(root,'diamond',color,x,y,z,.18,.27,.15);
  for(const a of [-1,1])part(root,'cyl',wood,x,y+a*.22,z,.14,.08,.14);
}

function pillar(root,x,z,h,color=wood,width=.18){
  part(root,'cube',color,x,h*.5,z,width,h,width);
  part(root,'cube',pale,x,.17,z,width+.18,.34,width+.18);
  part(root,'diamond',brass,x,h+.13,z,width*.72,.19,width*.72);
}

function ring(parent,radius,tube,color,x,y,z){
  const geometry=new T.TorusGeometry(radius,tube,5,32);
  const mesh=new T.Mesh(geometry,material(color));
  mesh.rotation.x=-Math.PI*.5;mesh.position.set(x,y,z);parent.add(mesh);
  return mesh;
}

function wind(root,live,sight){
  const {primary,accent}=sight;
  for(const x of [-2.32,2.32])pillar(root,x,-.92,3.8);
  branch(root,wood,[-2.35,3.60,-.92],[2.35,3.60,-.92],.10);
  const sails=[];
  for(let i=0;i<3;i++){
    const x=(i-1)*1.44;
    const sail=frame(live,x,3.53,-.90);
    paintCloth(sail,0,-.63,0,1.22,1.24,i===1?accent:primary,pale);
    branch(root,brass,[x-.64,3.51,-.89],[x+.64,3.51,-.89],.04);
    sails.push(sail);
  }
  for(const side of [-1,1])for(let n=0;n<3;n++){
    part(root,'cyl',n%2?pale:accent,side*(1.56+n*.29),.43+n%2*.15,.35+n*.17,.12,1.22,.12,
      Math.PI*.43,0,.4);
  }
  return t=>sails.forEach((sail,i)=>{sail.rotation.x=Math.sin(t*2.7+i*.82)*.24;});
}

function signal(root,live,sight){
  const {primary,accent}=sight;
  pillar(root,0,-.36,3.44,wood,.24);
  for(const x of [-1.76,1.76]){
    part(root,'cube',pale,x,.18,.56,.78,.36,1.12);
    lantern(root,x,.81,.56,accent);
    branch(root,wood,[x,.42,.56],[x,1.16,.56],.09);
  }
  const rotor=frame(live,0,3.56,-.36);
  branch(rotor,brass,[-1.53,0,0],[1.53,0,0],.06);
  for(const a of [-1,1]){
    paintCloth(rotor,1.05*a,.04,0,.72,.44,a<0?primary:accent,pale);
    part(rotor,'diamond',primary,a*1.53,0,0,.21,.21,.21);
  }
  const bell=frame(live,0,2.73,-.34);
  part(bell,'cone',brass,0,-.23,0,.39,.45,.39);
  part(bell,'cyl','#e4ab45',0,-.46,0,.40,.10,.40);
  part(bell,'soft',wood,0,-.55,0,.08,.11,.08);
  return t=>{rotor.rotation.y=t*.82;bell.rotation.z=Math.sin(t*1.4)*.21;};
}

function pool(root,live,sight){
  const {primary,accent}=sight;
  for(const [x,z,r] of [[-.73,-.36,1.29],[1.19,.53,.80]]){
    part(root,'cyl',primary,x,.16,z,r,.32,r);
    part(root,'cyl','#27a9ad',x,.32,z,r*.89,.026,r*.89);
    ring(root,r*.94,.06,pale,x,.33,z);
    for(let i=0;i<9;i++){
      const a=i/9*tau;
      part(root,'diamond',i%2?pale:accent,x+Math.cos(a)*r*.90,.39,z+Math.sin(a)*r*.90,.12,.064,.10,0,a);
    }
  }
  const float=frame(live,-.73,.40,-.36);
  const ripple=ring(float,.69,.026,'#a2f9ed',0,0,0);
  for(let i=0;i<5;i++)part(float,'soft',i%2?accent:pale,Math.cos(i)*.56,.04,Math.sin(i)*.56,.13,.09,.16);
  return t=>{float.rotation.y=t*.56;ripple.scale.setScalar(.87+Math.sin(t*2)*.13);};
}

function reef(root,live,sight){
  const {primary,accent}=sight;
  for(let i=0;i<7;i++){
    const x=(i-3)*.65,z=-.49+Math.sin(i*2.5)*.81,h=1.05+(i%3)*.45;
    const tint=i%2?primary:accent;
    part(root,'low',clay,x,.22,z,.41,.29,.45);
    branch(root,tint,[x,.32,z],[x+.06,h,z-.14],.09);
    for(let j=-2;j<=2;j++){
      const end=[x+j*.16,h+.47-Math.abs(j)*.11,z-.23];
      branch(root,tint,[x,h*.62,z],end,.061);
      part(root,'soft',j%2?pale:tint,...end,.12,.14,.07);
    }
  }
  const pennant=frame(live,-2.14,2.0,-.86);
  pillar(root,-2.14,-.86,2.14,wood,.094);
  paintCloth(pennant,.30,-.20,0,.54,.39,accent,pale);
  return t=>{pennant.rotation.y=.35+Math.sin(t*3)*.40;};
}

function garden(root,live,sight){
  const {primary,accent}=sight;
  for(const x of [-2,-.18,1.65]){
    part(root,'cube',wood,x,.26,-.64,1.28,.51,1.50);
    part(root,'cube','#633b2b',x,.52,-.64,1.12,.071,1.32);
    for(let i=0;i<5;i++){
      const angle=i*2.399,x2=x+Math.sin(angle)*.42,z2=-.64+Math.cos(angle)*.47;
      branch(root,primary,[x2,.53,z2],[x2,.92+i*.08,z2],.036);
      part(root,'soft',i%2?accent:primary,x2,.93+i*.080,z2,.25,.13,.28,angle,angle);
      for(const side of [-1,1]) part(root,'soft',primary,x2+side*.11,.74+i*.05,z2,.17,.062,.14,0,.4,side*.6);
    }
  }
  for(const x of [-2.42,2.42])pillar(root,x,-1.62,2.8);
  branch(root,wood,[-2.42,2.70,-1.62],[2.42,2.70,-1.62],.08);
  const banners=[];
  for(let i=0;i<3;i++){
    const ribbon=frame(live,(i-1)*1.24,2.66,-1.57);
    paintCloth(ribbon,0,-.41,0,.47,.81,i===1?accent:primary,pale);banners.push(ribbon);
  }
  return t=>banners.forEach((ribbon,i)=>{ribbon.rotation.x=Math.sin(t*2.3+i)*.33;});
}

function wharf(root,live,sight){
  const {primary,accent}=sight;
  for(const x of [-2.04,2.04])pillar(root,x,-1.16,2.93,primary,.21);
  branch(root,wood,[-2.10,2.81,-1.16],[2.1,2.81,-1.16],.11);
  for(const x of [-1.62,1.62])for(let i=0;i<3;i++){
    const z=(i-1)*.52+.40;
    part(root,'cube',i%2?wood:clay,x,.31,z,.61,.62,.48,0,(i-1)*.2);
    part(root,'cube',brass,x,.49,z+.24,.46,.085,.043);
  }
  const yoke=frame(live,0,2.52,-.90);
  part(yoke,'cube',accent,0,0,0,2.64,.18,.15);
  for(const side of [-1,1]){
    branch(yoke,brass,[side*1.21,-.05,0],[side*1.21,-1.16,0],.029);
    part(yoke,'cyl',primary,side*1.21,-1.17,0,.43,.14,.43);
    part(yoke,'soft',pale,side*1.21,-1.07,0,.24,.093,.23);
  }
  return t=>{yoke.rotation.z=Math.sin(t*1.5)*.16;};
}

function press(root,live,sight){
  const {primary,accent}=sight;
  for(const x of [-1.54,1.54])pillar(root,x,-.92,2.73,wood,.32);
  part(root,'cube',primary,0,2.47,-.92,3.38,.26,.40);
  part(root,'cyl',wood,0,1.72,-.92,.17,1.47,.17);
  part(root,'cyl','#ac6426',0,.57,-.92,.89,1.13,.89);
  for(const y of [.23,.93])ring(root,.87,.073,brass,0,y,-.92);
  for(let i=0;i<6;i++)part(root,'soft',i%2?accent:primary,(i%3-1)*.23,1.15,-1.04+Math.floor(i/3)*.26,.19,.16,.17);
  for(const x of [-1.66,1.66])part(root,'cyl',primary,x,.24,.78,.43,.46,.41);
  const bar=frame(live,0,2.10,-.92);
  branch(bar,brass,[-.85,0,0],[.85,0,0],.067);
  for(const x of [-.89,.89])part(bar,'soft',wood,x,0,0,.14,.09,.09);
  return t=>{bar.rotation.y=t*.43;};
}

function kitchen(root,live,sight){
  const {primary,accent}=sight;
  for(const x of [-2.30,2.30])for(const z of [-1.60,.83])pillar(root,x,z,2.78,wood,.14);
  for(let i=0;i<10;i++){
    part(root,'cube',i%2?primary:pale,(i-4.5)*.47,2.75,-.38,.47,.095,2.69,.13);
    part(root,'soft',i%2?primary:pale,(i-4.5)*.47,2.52,.98,.226,.14,.064);
  }
  part(root,'cube',wood,0,.83,-.27,4.26,.22,.85);
  for(let i=0;i<7;i++){
    const x=(i-3)*.58,color=i%3===0?accent:i%2?primary:brass;
    part(root,'soft',color,x,1.09,-.22,.23,.27,.22);
    part(root,'cyl',pale,x,1.28,-.22,.16,.065,.16);
    part(root,'diamond',accent,x,1.40,-.22,.065,.098,.065);
  }
  const puffs=[];
  for(let i=0;i<3;i++){
    const puff=part(live,'soft','#ffe3bd',-.57,1.53,-.26,.12,.13,.12);
    puff.castShadow=false;puffs.push(puff);
  }
  return t=>puffs.forEach((puff,i)=>{
    const lift=(t*.68+i/3)%1;
    puff.position.set(-.57+Math.sin(lift*5+i)*.17,1.49+lift*.71,-.26);
    puff.scale.setScalar((.06+lift*.105)*Math.sin(lift*Math.PI));
  });
}

function fungi(root,live,sight){
  const {primary,accent}=sight;
  for(let i=0;i<9;i++){
    const a=i*2.399,r=.55+(i%4)*.48,x=Math.sin(a)*r,z=Math.cos(a)*r*.76;
    const h=.49+(i%4)*.36,cap=.31+(i%4)*.16;
    part(root,'cyl',pale,x,h*.50,z,.10+i%3*.045,h,.13);
    part(root,'fine',i%2?accent:primary,x,h,z,cap,h*.23,cap,0,a,.13);
    for(let n=0;n<3;n++)part(root,'soft',pale,x+Math.sin(n*2+a)*cap*.4,h+h*.22,z+Math.cos(n*2+a)*cap*.4,.057,.032,.066);
  }
  const dust=Array.from({length:6},(_,i)=>part(live,'diamond',i%2?primary:accent,0,0,0,.055,.086,.055));
  for(const mote of dust)mote.castShadow=false;
  return t=>dust.forEach((mote,i)=>{
    const a=t*.49+i/6*tau;
    mote.position.set(Math.sin(a)*1.65,.72+(t*.28+i/6)%1,Math.cos(a)*.95);
  });
}

function lamps(root,live,sight){
  const {primary,accent}=sight;
  for(const x of [-2.26,2.26])pillar(root,x,-.64,3.71,primary,.19);
  const hanging=[];
  for(let i=0;i<7;i++){
    const x=(i-3)*.65,y=2.90+(x*x)*.14;
    if(i>0)branch(root,wood,[x-.65,2.90+(x-.65)**2*.14,-.65],[x,y,-.65],.033);
    const thread=frame(live,x,y,-.65);
    branch(thread,wood,[0,0,0],[0,-.28,0],.022);
    lantern(thread,0,-.42,0,i%2?accent:primary);hanging.push(thread);
  }
  for(const side of [-1,1])part(root,'cube',accent,side*1.76,.11,.68,1.48,.22,.79);
  return t=>hanging.forEach((thread,i)=>{thread.rotation.z=Math.sin(t*1.62+i*.36)*.17;});
}

function stone(root,live,sight){
  const {primary,accent}=sight;
  for(let i=-1;i<=1;i++){
    const x=i*1.55,h=2.40-Math.abs(i)*.62;
    for(let n=0;n<5;n++){
      const y=(n+.5)*h/5;
      part(root,'cube',n%2?primary:clay,x,y,-.56,.98-n*.12,h/5,.87-n*.103,0,n*.09);
    }
    part(root,'diamond',accent,x,h+.31,-.56,.18,.42,.24,0,i,.14);
  }
  const wheel=frame(live,0,3.42,-.57);
  part(wheel,'diamond',brass,0,0,0,.22,.31,.22);
  for(let i=0;i<4;i++){
    const a=i*tau/4;
    branch(wheel,wood,[0,0,0],[Math.cos(a)*.72,0,Math.sin(a)*.72],.042);
    part(wheel,'soft',accent,Math.cos(a)*.73,0,Math.sin(a)*.73,.17,.083,.15,0,a);
  }
  return t=>{wheel.rotation.y=t*.82;};
}

function roots(root,live,sight){
  const {primary,accent}=sight;
  for(const a of [-1,1]){
    branch(root,wood,[a*2.24,0,-.74],[a*1.81,1.63,-.82],.28);
    branch(root,wood,[a*1.81,1.63,-.82],[a*.87,3.06,-.87],.22);
    branch(root,wood,[a*.87,3.06,-.87],[0,2.89,-.88],.13);
    branch(root,primary,[a*1.91,.54,-.74],[a*2.61,.12,.58],.18);
    for(let i=0;i<3;i++)part(root,'soft',primary,a*(1.35+i*.34),.41+i*.24,-.26,.23,.13,.19);
  }
  const charm=frame(live,0,2.92,-.88);
  branch(charm,brass,[0,0,0],[0,-.59,0],.046);
  lantern(charm,0,-.70,0,accent);
  return t=>{charm.rotation.x=Math.sin(t*1.05)*.19;charm.rotation.z=Math.cos(t*1.31)*.17;};
}

const models={wind,signal,pool,reef,garden,wharf,press,kitchen,fungi,lantern:lamps,stone,root:roots};
const underlay={
  wind:['#bc874c','#9c6238','plank'],signal:['#b7864f','#e3b777','border'],
  pool:['#bd9873','#d8bc80','border'],reef:['#d49c6a','#ebbf78','border'],
  garden:['#ba8857','#a77146','plank'],wharf:['#9c643f','#be8751','plank'],
  press:['#b27648','#ce9d5e','plank'],kitchen:['#d69559','#eca665','mosaic'],
  fungi:['#7c613c','#a38149','border'],lantern:['#759478','#a7aa75','mosaic'],
  stone:['#a45a39','#b98456','border'],root:['#52695b','#705f51','border']
};

function platform(root,{kind,primary,accent}){
  const [trim,base,pattern]=underlay[kind];
  if(pattern==='plank'){
    for(let i=0;i<11;i++){
      const tint=i===0||i===10?trim:i%3===0?base:trim;
      part(root,'cube',tint,(i-5)*.48,.036,0,.456,.10,3.83);
      for(const z of [-1.62,1.62])part(root,'cyl',i%3?wood:brass,(i-5)*.48,.092,z,.037,.021,.037);
    }
    return;
  }
  for(let col=0;col<10;col++)for(let row=0;row<7;row++){
    const edge=col===0||col===9||row===0||row===6;
    const tint=edge?trim:pattern==='mosaic'?(Math.abs(col-4.5)+Math.abs(row-3)<2.5?primary:(row+col)%5===0?accent:base):
      (row+col*3)%11===0?accent:base;
    part(root,'cube',tint,(col-4.5)*.53,.036,(row-3)*.55,.517,.10,.536);
  }
}

function sign(root,sight){
  const label=document.createElement('canvas');
  label.width=512;label.height=106;
  const ctx=label.getContext('2d');
  ctx.fillStyle='#522b25';ctx.fillRect(0,0,512,106);
  ctx.strokeStyle=sight.accent;ctx.lineWidth=7;ctx.strokeRect(7,7,498,92);
  ctx.font='800 44px Nunito, sans-serif';ctx.fillStyle='#fff2ca';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(sight.name,256,55,466);
  const texture=new T.CanvasTexture(label);texture.colorSpace=T.SRGBColorSpace;
  const plate=new T.Mesh(new T.PlaneGeometry(2.42,.50),new T.MeshBasicMaterial({map:texture}));
  plate.position.set(.13,1.04,2.052);root.add(plate);
  for(const x of [-.91,1.17])part(root,'cube',wood,x,.58,2,.105,1.16,.105);
}

export function mountSoutheastSights(group,scene,realm,land){
  const movers=[];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(const sight of southeastSightsIn(realm)){
    const {x,z,yaw}=sight,y=land.height(x,z);
    const root=frame(group,x,y,z,yaw),live=frame(scene,x,y,z,yaw);
    platform(root,sight);
    sign(root,sight);
    const animate=models[sight.kind](root,live,sight);
    animate(0);
    movers.push({x,z,live,animate});
  }
  return (time,player)=>{
    for(const {x,z,live,animate} of movers){
      live.visible=Math.hypot(player.x-x,player.z-z)<48;
      if(live.visible&&!reduced)animate(time);
    }
  };
}
