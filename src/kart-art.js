import * as T from 'three';
import {kartParts} from './kart-data.js';
import {seeded} from './map-data.js';

const box=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,10,7);
const wheel=new T.CylinderGeometry(1,1,1,16).rotateZ(Math.PI/2);
const cone=new T.ConeGeometry(1,1,9),pin=new T.CylinderGeometry(1,1,1,8);
const gem=new T.OctahedronGeometry(1),hoop=new T.TorusGeometry(1,.12,8,24);
const ornament=new T.CylinderGeometry(.8,1,1,11);
const prism=new T.CylinderGeometry(.43,.64,1,6);
const surfaces=new Map();
export const kartArtCache={geometries:new Set([box,sphere,wheel,cone,pin,gem,hoop,ornament,prism]),materials:new Set()};
const paint=(color,shine=false)=>{
  const key=color+':'+shine;
  if(!surfaces.has(key)){
    const surface=new T.MeshStandardMaterial({color,roughness:shine?.30:.67,metalness:shine?.24:.02,flatShading:true});
    surfaces.set(key,surface);kartArtCache.materials.add(surface);
  }
  return surfaces.get(key);
};
const block=(g,color,x,y,z,w,h,d)=>part(g,box,color,x,y,z,w,h,d);
function part(g,geo,color,x,y,z,w,h,d,shine=false){
  const mesh=new T.Mesh(geo,paint(color,shine));
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);g.add(mesh);
  return mesh;
}
const choose=(category,id)=>kartParts[category].find(part=>part.id===id)??kartParts[category][0];
export function kartModel(design,driver=null){
  const g=new T.Group();
  const body=choose('paint',design.paint).color??'#fe526c',trim=choose('accent',design.accent).color??'#fff4bd';
  const frame=choose('chassis',design.chassis),tires=choose('tires',design.tires);
  const {shape}=frame;
  const long=shape==='bullet'||shape==='skiff',wide=shape==='wagon'||shape==='buggy';
  const width=wide?1.26:long?1.0:1.13,reach=long?1.25:1.1;
  const tire=tires.id==='mud'||tires.id==='dune'?.46:tires.id==='slick'?.37:.40;
  const nose=shape==='pod'?sphere:shape==='bullet'||shape==='skiff'?cone:box;
  block(g,'#2f263f',0,.35,0,width, .26,reach*1.72);
  part(g,sphere,body,0,.59,-.34,width*.62,.32,.72,true);
  const front=part(g,nose,body,0,.61,.43,width*(nose===box?1.04:.56),nose===box?.43:.53,.77,true);
  if(nose===cone){front.rotation.x=Math.PI/2;front.scale.y=1.20;}
  block(g,trim,0,.42,reach*.95,width*1.03,.14,.15);
  block(g,trim,0,.39,-reach,width*1.01,.14,.16);
  block(g,'#342842',0,.59,-.49,width*.62,.60,.28).rotation.x=.20;
  part(g,box,'#82e5e9',0,.92,.44,.74,.24,.055,true).rotation.x=-.22;
  const hubs=[];
  for(const s of [-1,1]){
    block(g,trim,s*width*.55,.60,0,.14,.19,1.34);
    for(const z of [-reach*.64,reach*.62]){
      part(g,wheel,'#241c34',s*width*.63,tire,z,.278,tire,tire);
      part(g,wheel,trim,s*width*.63+s*.147,tire,z,.041,tire*.65,tire*.65,true);
      part(g,wheel,'#655777',s*width*.63+s*.173,tire,z,.045,tire*.37,tire*.37,true);
      if(['mud','dune','bubble'].includes(tires.id)){
        for(let i=0;i<8;i++){
          const a=i/8*Math.PI*2;
          const tread=part(g,tires.id==='bubble'?sphere:box,'#5d4c73',s*width*.63,
            tire+Math.sin(a)*tire*.96,z+Math.cos(a)*tire*.96,.24,.14,.12);
          tread.rotation.x=a-Math.PI/2;
        }
      }
      const arc=new T.Group();arc.position.set(s*width*.63+s*.203,tire,z);g.add(arc);hubs.push(arc);
      for(let i=0;i<5;i++){
        const a=i/5*Math.PI*2;
        const spoke=part(arc,box,'#fff1c8',0,Math.sin(a)*tire*.39,Math.cos(a)*tire*.39,.026,.13,.042);
        spoke.rotation.x=a-Math.PI/2;
      }
    }
    part(g,sphere,'#fff1a7',s*width*.38,.59,reach*.88,.123,.093,.092,true);
    part(g,sphere,'#ff738c',s*width*.38,.49,-reach*.96,.125,.095,.089,true);
    const motor=design.engine,exhaust=motor==='cyclone'||motor==='comet'?.17:.12;
    const tip=motor==='quiet'?'#9cfcca':motor==='fizz'?'#f68ce9':motor==='torque'?'#ffa952':'#444059';
    part(g,pin,tip,s*width*.36,.48+(motor==='comet'?.18:0),-reach*.94,
      exhaust,.43+(motor==='torque'?.15:0),exhaust,true).rotation.x=Math.PI/2;
  }
  const aero=choose('spoiler',design.spoiler).shape??design.spoiler;
  if(aero!=='none'){
    const height=['kite','twin','plume'].includes(aero)?.44:.23;
    if(aero==='fin'){
      const fin=part(g,cone,trim,0,.90,-.88,.085,.58,.48,true);fin.rotation.x=-.40;
    }else{
      for(const s of [-1,1]){
        block(g,'#473953',s*.34,.68+height/2,-.91,.083,height,.10);
        const tail=block(g,body,s*width*.59,.70+height,-.91,.09,.19,.34);
        if(aero==='kite')tail.rotation.z=s*.48;
      }
      block(g,trim,0,.69+height,-.91,width*1.25,.090,aero==='kite'?.44:.30);
      if(aero==='twin')block(g,trim,0,.89+height,-.95,width*1.12,.066,.23);
      if(aero==='plume')for(const s of [-1,0,1])part(g,cone,trim,s*.19,1.08,-1.03,.13,.32,.29).rotation.x=-.63;
    }
  }
  const sticker=choose('decal',design.decal).shape??design.decal;
  if(sticker!=='none'){
    const pattern=new T.Group();g.add(pattern);pattern.position.set(0,.852,.65);
    if(sticker==='stripe')for(const s of [-1,1])block(pattern,trim,s*.12,0,0,.095,.025,.59);
    else decorateHood(pattern,sticker,trim);
  }
  const rider=new T.Group();g.add(rider);rider.position.set(0,.93,-.35);
  drawRider(rider,driver?.animal??'fox',driver?.color??body,driver?.accent??trim);
  g.userData.hubs=hubs;g.userData.rider=rider;
  return g;
}

function decorateHood(pattern,id,tint){
  if(id==='check'||id==='dot'){
    const shape=id==='check'?box:sphere;
    for(let i=0;i<6;i++)part(pattern,shape,i%2?tint:'#fff7db',(i%3-1)*.146,0,(i<3?-.11:.11),.14,.026,.14);
    return;
  }
  const vertices={
    flame:[[0,.32],[.16,.06],[.20,-.16],[.09,-.25],[0,-.17],[-.13,-.27],[-.20,-.09],[-.08,.04]],
    wave:[[-.26,-.04],[-.10,.12],[.04,.18],[.16,.14],[.22,.04],[.13,.08],[.02,.04],[-.03,-.06],[.22,-.13],[-.10,-.18]],
    bolt:[[-.12,.25],[.16,.25],[.07,.05],[.21,.05],[-.14,-.27],[-.05,-.035],[-.21,-.035]],
    heart:[[0,-.24],[-.22,-.02],[-.22,.119],[-.15,.17],[0,.09],[.15,.17],[.22,.119],[.22,-.02]],
    leaf:[[0,.25],[.16,.11],[.16,-.03],[0,-.23],[-.14,-.10],[-.18,.06]],
    star:Array.from({length:10},(_,i)=>[Math.sin(i*Math.PI/5)*(i%2?.13:.26),Math.cos(i*Math.PI/5)*(i%2?.13:.26)])
  }[id];
  if(!vertices)return;
  const shape=new T.Shape();
  vertices.forEach((value,i)=>shape[i?'lineTo':'moveTo'](...value));shape.closePath();
  const geo=new T.ShapeGeometry(shape);
  const drawing=new T.Mesh(geo,paint(tint,true));drawing.rotation.x=-Math.PI/2;pattern.add(drawing);
}

function drawRider(g,animal,color,accent){
  const kind=animal.toLowerCase(),isBird=/bird|crow|pigeon|owl|duck|puffin|gull/.test(kind);
  const isSquid=/crab|squid|octopus/.test(kind),ears=/rabbit|hare|bunny|bat/.test(kind)?1.9:1;
  const isRound=/frog|toad|bear|panda|otter|hedgehog|pufferfish|tapir/.test(kind);
  part(g,sphere,accent,0,.03,0,.26,.25,.23);
  part(g,sphere,color,0,.30,.02,.28,.234,.26,true);
  for(const side of [-1,1]){
    if(isBird||isSquid){
      part(g,sphere,color,side*.26,isSquid?.10:.08,.13,.125,.11,.14);
      if(isSquid)part(g,gem,accent,side*.31,.22,.21,.115,.118,.10);
    }else{
      const ear=part(g,isRound?sphere:cone,color,side*.20,.52,.00,.093,.22*ears,.087);
      ear.rotation.z=-side*.29;
      part(g,sphere,accent,side*.21,.53,.056,.055,.067*ears,.033);
    }
    part(g,sphere,'#fff9e6',side*.112,.335,.245,.068,.071,.036);
    part(g,sphere,'#2b1d42',side*.117,.334,.274,.035,.043,.018);
    if(/raccoon|panda/.test(kind))
      part(g,sphere,'#342937',side*.166,.34,.208,.115,.049,.043).rotation.z=side*-.27;
  }
  part(g,isBird?cone:sphere,isBird?'#ffcd57':accent,0,.251,.275,.14,.080,.086).rotation.x=isBird?Math.PI/2:0;
  if(kind==='moth'){
    for(const s of [-1,1]){
      part(g,sphere,accent,s*.19,.39,-.07,.145,.20,.105).rotation.z=s*.48;
      part(g,pin,'#fbedbd',s*.105,.60,.004,.021,.22,.022).rotation.z=s*.34;
      part(g,sphere,accent,s*.143,.71,.005,.043,.041,.045,true);
    }
  }else if(/pufferfish|hedgehog/.test(kind)){
    for(let i=0;i<8;i++){
      const a=i/8*Math.PI*2;
      const prickle=part(g,cone,accent,Math.cos(a)*.25,.33+Math.sin(a)*.225,-.10,.049,.13,.052);
      prickle.rotation.z=a-Math.PI/2;
    }
  }else if(kind==='alpaca'){
    for(const a of [-1,0,1])part(g,sphere,'#fff1dc',a*.10,.48,.06,.12,.099,.085);
  }else if(/tapir|goat/.test(kind)){
    part(g,sphere,accent,0,.22,.31,.095,.056,.152);
  }else{
    part(g,hoop,'#ffe694',0,.314,.273,.232,.119,.039,true);
  }
}

const scenery=[
  {tag:'orchard',colors:['#ffd454','#f6487f','#ff8d58','#48cf91']},
  {tag:'parade',colors:['#ffd45b','#ed5b9e','#f7a94b','#47e2d2']},
  {tag:'mill',colors:['#ffbd50','#fc734f','#a54ef1','#fbdf97']},
  {tag:'garden',colors:['#ffe269','#ef65bb','#6450e7','#63e4cd']},
  {tag:'reef',colors:['#fe6a93','#ffdb62','#ac64ef','#46decf']},
  {tag:'causeway',colors:['#ffb651','#fd6581','#9d5bf3','#83f4df']},
  {tag:'harbor',colors:['#f672e7','#73ebed','#9b6aff','#ffdf65']},
  {tag:'storm',colors:['#be82ff','#ff6dbe','#78dcfc','#fae373']},
  {tag:'salt',colors:['#ffb8ed','#90eafb','#ddd6ff','#fff1a1']},
  {tag:'meteor',colors:['#fe74d7','#7565ff','#7cf2de','#ffe890']},
  {tag:'nightmarket',colors:['#ff9569','#f266cd','#8e6efe','#ffd75a']},
  {tag:'summit',colors:['#ff7bde','#9061fa','#68eff2','#ffe17b']}
];

function trackProp(draw,tag,colors,x,y,z,s,yaw){
  const [a,b,c,d]=colors;
  if(tag==='orchard'){
    draw(pin,b,x,y+s*.81,z,s*.61,s*1.35,s*.61);
    draw(ornament,a,x,y+s*1.51,z,s*.68,s*.26,s*.68);
    draw(box,'#fff0c1',x,y+s*.68,z+s*.60,s*.65,s*.47,.056);
    draw(gem,b,x,y+s*.70,z+s*.64,s*.127,s*.14,.062);
  }else if(['parade','harbor','nightmarket'].includes(tag)){
    draw(box,tag==='harbor'?c:b,x,y+s*.52,z,s*1.5,s*1.05,s*.89,yaw);
    draw(box,'#fce4b5',x,y+s*.94,z,s*1.63,s*.15,s*1.03,yaw);
    draw(cone,a,x,y+s*1.38,z,s*1.00,s*.85,s*.87,yaw);
    for(const side of [-1,1])
      draw(gem,d,x+side*s*.78,y+s*1.12,z,s*.11,s*.15,s*.11);
  }else if(tag==='mill'||tag==='storm'){
    draw(pin,c,x,y+s*.88,z,s*.32,s*1.75,s*.31,yaw);
    draw(sphere,a,x,y+s*1.81,z+.17,s*.18,s*.21,s*.15);
    const blades=Array.from({length:tag==='mill'?5:3},(_,i,all)=>i);
    for(const i of blades){
      const angle=Math.PI*2*i/blades.length+.25;
      draw(box,i%2?d:'#fff0cc',x+Math.sin(angle)*s*.54,y+s*1.81+Math.cos(angle)*s*.54,z+.16,
        s*.28,s*1.03,s*.10,0,-angle);
    }
  }else if(tag==='garden'||tag==='reef'){
    draw(pin,d,x,y+s*.89,z,s*.10,s*1.74,s*.10);
    const r=s*.47;
    for(let i=0;i<7;i++){
      const angle=i*Math.PI*2/7;
      draw(sphere,i%2?a:b,x+Math.sin(angle)*r,y+s*1.7+Math.cos(angle)*r,z,s*.31,s*.41,s*.19,0,-angle);
    }
    draw(sphere,c,x,y+s*1.7,z+.12,s*.30,s*.29,s*.24);
  }else if(tag==='causeway'){
    draw(pin,d,x,y+s*.72,z,s*.26,s*1.43,s*.25);
    draw(sphere,a,x,y+s*1.61,z,s*.71,s*.47,s*.49,0,.24);
    draw(gem,d,x+s*.21,y+s*1.96,z,s*.24,s*.12,s*.16,0,.25);
  }else{
    for(let i=0;i<5;i++){
      const offset=(i-2)*s*.26,height=i%3*.45+s;
      draw(gem,i%2?b:d,x+offset,y+height*.48,z+i%2*.47,s*.38,height,s*.31,i*.8,offset*.26);
    }
    if(tag==='summit')draw(gem,a,x,y+s*1.69,z,s*.37,s*.61,s*.35,yaw);
  }
}

const galleries={
  thimble:{wall:'#f6b979',seats:'#d85671',rail:'#fff2bd',tent:'#ff6d9c'},
  fizzbreak:{wall:'#74e4d7',seats:'#3e83be',rail:'#ffeda7',tent:'#fb845e'},
  prismwake:{wall:'#9778df',seats:'#6849ad',rail:'#aafaff',tent:'#ee72cb'}
};

function grandstands(field,draw,track,course,roadNodes,random){
  const {halfWidth:half,length}=course,build=galleries[track.cup],audience=[];
  const used=[];
  const seats=[
    [-.021,-1],[.019,1],[.155,-1],[.225,1],[.37,-1],[.585,1],[.77,-1],[.895,1]
  ];
  for(const [fraction,side] of seats){
    let found=null;
    for(const delta of [0,.026,-.036,.058,-.064,.093]){
      const p=course.sample((fraction+delta)*length),yaw=p.yaw;
      const dir=[Math.sin(yaw),Math.cos(yaw)],out=[Math.cos(yaw)*side,-Math.sin(yaw)*side];
      const x=p.x+out[0]*(half+5.1),z=p.z+out[1]*(half+5.1),span=fraction<.055?6.35:5.15;
      const clear=[-span/2,0,span/2].every(n=>[-1.42,.84].every(m=>{
        const px=x+n*dir[0]+m*out[0],pz=z+n*dir[1]+m*out[1];
        return roadNodes.every(r=>Math.hypot(r.x-px,r.z-pz)>half+1.57);
      }));
      if(!clear||used.some(([u,v])=>Math.hypot(x-u,z-v)<10.3))continue;
      found={p,x,z,dir,out,yaw,span};break;
    }
    if(!found)continue;
    const {p,x,z,dir,out,yaw,span}=found;
    used.push([x,z]);
    const base=p.y-.22;
    const place=(offset,step,fromBase)=>[x+dir[0]*offset+out[0]*step,base+fromBase,z+dir[1]*offset+out[1]*step];
    if(base>-.73)for(const edge of [-1,1]){
      for(const row of [-1,1])
        draw(box,build.wall,...place(edge*span*.39,row*.81,-(base+1.12)*.5),.27,base+1.12,.29,yaw);
    }
    for(let row=0;row<3;row++){
      const level=.30+row*.43,step=-.93+row*.79;
      draw(box,row%2?build.wall:build.seats,...place(0,step,level*.50),.98,level,span,yaw);
      draw(box,build.rail,...place(0,step-.38,level+.053),.18,.106,span,yaw);
      const count=Math.floor(span/.62);
      for(let i=0;i<count;i++){
        if(random()<.12&&row>0)continue;
        const offset=(i-(count-1)/2)*.61+(random()-.5)*.11;
        const [px,py,pz]=place(offset,step+.06,level);
        const fur=['#f1ac7d','#f2d3ab','#c88156','#bb759f','#f4e3bc','#87648e'][Math.floor(random()*6)];
        const shirt=['#ff576e','#ffcc57','#74ebdb','#aa80f1','#f37ab6','#f5e996'][Math.floor(random()*6)];
        audience.push({x:px,y:py,z:pz,dx:dir[0],dz:dir[1],fx:-out[0],fz:-out[1],yaw:Math.atan2(-out[0],-out[1]),
          phase:random()*Math.PI*2,fur,shirt,size:.80+random()*.23,flag:(row+i)%4===0});
      }
    }
    for(const s of [-1,1]){
      draw(box,build.rail,...place(s*(span/2+.11),-.85,1.18),.17,2.38,.15,yaw);
      draw(box,build.wall,...place(s*(span/2+.11),.88,1.52),.17,3.04,.15,yaw);
      draw(gem,build.tent,...place(s*(span/2+.11),.88,3.11),.17,.23,.17,yaw);
      draw(box,build.tent,...place(s*(span/2+.11),.12,.97),2.02,.16,.13,yaw);
    }
    draw(box,build.rail,...place(0,.99,2.26),.17,.19,span+.27,yaw);
    for(let stripe=0;stripe<8;stripe++){
      const color=stripe%2===0?build.tent:build.rail;
      draw(box,color,...place((stripe-3.5)*span/8,1.08,2.68),.85,.13,span/8-.015,yaw);
      draw(gem,color,...place((stripe-3.5)*span/8,-.81,2.57-Math.sin(stripe*Math.PI/7)*.29),.135,.19,.19,yaw);
    }
    draw(box,build.seats,...place(0,-1.47,.24),.32,.42,span+.45,yaw);
    for(let i=0;i<5;i++){
      draw(gem,i%2?build.tent:build.rail,...place((i-2)*span*.18,-1.50,.50),.165,.19,.165,yaw);
    }
  }
  if(!audience.length)return {animate(){},used,count:0};
  const flags=audience.filter(person=>person.flag);
  const sourceMaterial=new T.MeshStandardMaterial({color:'#fff8e4',roughness:.72,flatShading:true});
  const batches=[
    new T.InstancedMesh(sphere,sourceMaterial,audience.length),
    new T.InstancedMesh(sphere,sourceMaterial,audience.length),
    new T.InstancedMesh(sphere,sourceMaterial,audience.length*2),
    new T.InstancedMesh(sphere,sourceMaterial,audience.length*2),
    new T.InstancedMesh(sphere,sourceMaterial,audience.length*2),
    new T.InstancedMesh(box,sourceMaterial,flags.length*2)
  ];
  for(const [i,mesh] of batches.entries()){
    mesh.name='Cheering spectators '+i;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;field.add(mesh);
  }
  const color=new T.Color(),pose=new T.Object3D();
  for(const [i,viewer] of audience.entries()){
    batches[0].setColorAt(i,color.set(viewer.shirt));
    batches[1].setColorAt(i,color.set(viewer.fur));
    for(const s of [0,1]){
      batches[2].setColorAt(i*2+s,color.set(viewer.fur));
      batches[3].setColorAt(i*2+s,color.set(viewer.shirt));
      batches[4].setColorAt(i*2+s,color.set('#30233e'));
    }
  }
  for(const [i,viewer] of flags.entries()){
    batches[5].setColorAt(i*2,color.set('#fff2cd'));
    batches[5].setColorAt(i*2+1,color.set(viewer.shirt));
  }
  function set(batch,i,x,y,z,sx,sy,sz,yaw,roll=0){
    pose.position.set(x,y,z);pose.scale.set(sx,sy,sz);pose.rotation.set(0,yaw,roll,'YXZ');
    pose.updateMatrix();batches[batch].setMatrixAt(i,pose.matrix);
  }
  let next=0;
  function animate(seconds,intensity){
    if(seconds<next)return;
    next=seconds+.044;
    let banner=0;
    for(const [i,v] of audience.entries()){
      const speed=4.8+intensity*2.9,wave=Math.sin(seconds*speed+v.phase),swerve=Math.cos(seconds*(speed-.41)+v.phase);
      const bounce=Math.max(0,swerve)*(.046+intensity*.068),amp=v.size,head=v.y+.52*amp+bounce;
      set(0,i,v.x,v.y+.222*amp+bounce,v.z,.216*amp,.273*amp,.168*amp,v.yaw,wave*.08);
      set(1,i,v.x,head,v.z,.192*amp,.181*amp,.168*amp,v.yaw);
      for(const s of [0,1]){
        const side=s===0?-1:1,offset=side*.128*amp;
        const lift=.30+amp*(.19+Math.sin(seconds*speed+v.phase+s*2.3)*.10);
        set(2,i*2+s,v.x+v.dx*offset,head+.141*amp,v.z+v.dz*offset,.071*amp,.083*amp,.058*amp,v.yaw,-side*.28);
        set(3,i*2+s,v.x+side*v.dx*.212*amp+v.fx*.06,v.y+lift+bounce,v.z+side*v.dz*.212*amp+v.fz*.06,
          .069*amp,.156*amp,.061*amp,v.yaw,side*(.35+wave*.81));
        set(4,i*2+s,v.x+v.dx*offset*.55+v.fx*.143*amp,head+.011*amp,v.z+v.dz*offset*.55+v.fz*.143*amp,.025,.030,.021,v.yaw);
      }
      if(v.flag){
        const x=v.x+v.dx*.27+v.fx*.11,z=v.z+v.dz*.27+v.fz*.11,y=head+.39+wave*.105;
        set(5,banner*2,x,y-.12,z,.027,.41,.026,v.yaw,wave*.25);
        set(5,banner*2+1,x+v.dx*.133,y+.045,z+v.dz*.133,.25,.16,.041,v.yaw,wave*.13);
        banner++;
      }
    }
    for(const mesh of batches)mesh.instanceMatrix.needsUpdate=true;
  }
  animate(0,0);
  return {animate,used,count:audience.length};
}

function panorama(field,track,extent,cx,cz){
  const inside=new T.SphereGeometry(310,28,15);
  const light=track.cup==='thimble'?'#ffeb9a':track.cup==='fizzbreak'?'#ffeed7':'#ffd1f2';
  const top=new T.Color(track.colors.sky).multiplyScalar(track.cup==='prismwake'?.70:1.04);
  const low=new T.Color(track.colors.fog).lerp(new T.Color(track.colors.sky),track.cup==='prismwake'?.44:.43);
  const aurora=new T.Color(track.cup==='prismwake'?'#b59cfb':'#6be8f9');
  const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{
    horizon:{value:low},upper:{value:top},highlight:{value:aurora},celestial:{value:new T.Color(light)},
    night:{value:track.cup==='prismwake'?1:0},weather:{value:track.theme==='storm'?1:0}
  },vertexShader:`
    varying vec3 direction;
    void main(){direction=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
    varying vec3 direction;
    uniform vec3 horizon,upper,highlight,celestial;
    uniform float night,weather;
    void main(){
      vec3 d=normalize(direction);
      float rise=clamp(d.y,0.,1.);
      vec3 color=mix(horizon,upper,smoothstep(-.12,.52,rise));
      vec3 sun=normalize(vec3(-.57,.32,.71));
      float halo=pow(max(0.,dot(d,sun)),27.);
      float disk=smoothstep(.991,.995,dot(d,sun));
      float band=exp(-19.*abs(d.y-(.28+.07*sin(d.x*7.+d.z*3.))));
      color=mix(color,highlight,band*.24*night*max(0.,sin(d.z*5.+.2)));
      color=mix(color,celestial,halo*(.38-weather*.24));
      color=mix(color,celestial,disk*(1.-weather*.6));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `});
  const dome=new T.Mesh(inside,sky);
  dome.name='Tournament sky';dome.position.set(cx,-12,cz);dome.renderOrder=-5;field.add(dome);
  if(track.cup==='prismwake'||track.theme==='storm'){
    const accent=new T.Color(track.theme==='storm'?'#b3edff':'#ffe6c3');
    const random=seeded(28181+track.name.length),list=[];
    for(let i=0;i<120;i++){
      const a=i/120*Math.PI*2+random()*.19,r=extent+65+random()*38;
      list.push(cx+Math.cos(a)*r,24+random()*92,cz+Math.sin(a)*r);
    }
    const points=new T.BufferGeometry();
    points.setAttribute('position',new T.Float32BufferAttribute(list,3));
    field.add(new T.Points(points,new T.PointsMaterial({color:accent,size:.48,fog:false,depthWrite:false,transparent:true,opacity:.94})));
  }
}

function landmarkScenes(field,draw,track,course,nodes,standSites,random){
  const {halfWidth:half,length}=course;
  const c=track.colors,theme=track.theme,landmarks=[],orbit=[];
  const template=[.103,.252,.419,.642,.829];
  for(const [index,at] of template.entries()){
    const side=index%2?-1:1;
    let stage;
    for(const delta of [0,.028,-.029,.071,-.056]){
      const p=course.sample((at+delta)*length),yaw=p.yaw;
      const outward=[Math.cos(yaw)*side,-Math.sin(yaw)*side];
      const x=p.x+outward[0]*(half+11.7),z=p.z+outward[1]*(half+11.7);
      if(nodes.some(r=>Math.hypot(r.x-x,r.z-z)<half+7.0)||
        standSites.some(([u,v])=>Math.hypot(u-x,v-z)<10.3)||
        landmarks.some(({x:u,z:v})=>Math.hypot(u-x,v-z)<15.7))continue;
      stage={x,y:p.y,z,outward,yaw};break;
    }
    if(!stage)continue;
    landmarks.push(stage);
    const {x,y,z,yaw,outward}=stage,scale=(index%2?1.09:1.28);
    const across=(d)=>[x+Math.sin(yaw)*d,z+Math.cos(yaw)*d];
    const put=(geo,color,x1,y1,z1,w,h,d,angle=yaw,roll=0)=>draw(geo,color,x1,y1,z1,w*scale,h*scale,d*scale,angle,roll);
    put(pin,theme==='mirror'?'#fff5ed':c.edge,x,y-.56,z,4.7,1.13,4.7);
    if(y>.73&&track.cup!=='prismwake'){
      for(const j of [-1,1]){
        const [u,v]=across(j*2.9);
        draw(box,c.edge,u,(y-1.6)*.5,v,.61,Math.max(.15,y+.61),.65,yaw);
      }
    }
    if(theme==='jam'||theme==='orchard'){
      const kinds=['#f84678','#fa774b','#853dc5','#43be8d'];
      for(let j=0;j<4;j++){
        const [u,v]=across((j-1.5)*1.59);
        const h=2.3+j%3*.65;
        put(ornament,kinds[j],u,y+h*.63+.58,v,.71,h,.71);
        put(pin,j%2?'#ffcc6d':'#fff0bb',u,y+h*1.27+.58,v,.79,.27,.79);
        put(gem,'#fff0c1',u-outward[0]*.78,y+h*.73,v-outward[1]*.78,.27,.27,.19,yaw);
      }
      put(cone,'#f77eb1',x,y+5.25,z,2.1,1.9,2.1);
      orbit.push({x,y:y+6.6,z,gap:2.6,type:'petal'});
    }else if(theme==='parade'){
      for(let j=0;j<3;j++){
        const [u,v]=across((j-1)*2.15);
        put(box,'#dd8859',u,y+.55,v,2.85,.88,2.06);
        put(sphere,j%2?'#fe985a':'#5bdfd2',u,y+2.0+j%2*.38,v,1.19,.88,.94);
        put(gem,'#ffd35b',u,y+2.95+j%2*.38,v,.41,.42,.29);
        put(pin,'#fff5be',u,y+3.16,v,.072,2.48,.072);
      }
      orbit.push({x,y:y+5.2,z,gap:3.3,type:'kite'});
    }else if(theme==='mill'||theme==='storm'){
      const mill=theme==='mill';
      put(ornament,mill?'#ffd596':'#777cdf',x,y+2.40,z,1.28,4.1,1.28);
      put(cone,mill?'#eb567e':'#d6f5f6',x,y+5.41,z,1.55,1.9,1.55);
      const hub=new T.Group();field.add(hub);hub.position.set(x-outward[0]*1.48,y+4.14,z-outward[1]*1.48);
      hub.rotation.y=Math.atan2(-outward[0],-outward[1]);
      const spinner=new T.Group();hub.add(spinner);
      part(spinner,sphere,'#efd68f',0,0,0,.32,.32,.22,true);
      const blades=mill?6:3;
      for(let n=0;n<blades;n++){
        const angle=n/blades*Math.PI*2,blade=new T.Group();blade.rotation.z=angle;spinner.add(blade);
        block(blade,mill?'#ad5d5c':'#8b7dd3',0,1.05,0,.14,2.13,.14);
        block(blade,n%2?'#fff4c4':mill?'#ffae79':'#75e4ee',.15,1.67,.04,.45,1.45,.12);
      }
      orbit.push({x,y:y+6.3,z,gap:3.5,type:mill?'petal':'spray',spinner});
    }else if(theme==='garden'){
      for(let j=0;j<4;j++){
        const [u,v]=across((j-1.5)*1.53);
        const h=2.8+j%2*1.17;
        put(pin,'#4fad64',u,y+h*.53,v,.16,h,.16);
        for(let l=0;l<7;l++){
          const angle=l*Math.PI*2/7;
          put(sphere,j%2?'#ff6f9f':'#fc4e7e',u+Math.sin(angle)*.70,y+h+Math.cos(angle)*.70,v,
            .58,.53,.27,yaw,-angle);
        }
        put(sphere,'#ffec6e',u,y+h,v+.12,.49,.42,.31);
      }
      orbit.push({x,y:y+4.6,z,gap:3.4,type:'petal'});
    }else if(theme==='reef'||theme==='causeway'){
      const lemon=theme==='causeway';
      for(let j=0;j<7;j++){
        const a=j*2.39,r=1.1+j*.29,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
        const h=2.1+j%4*.73;
        put(lemon?pin:prism,lemon?'#73dbb3':j%2?'#fc73b8':'#87e2eb',u,y+h*.56,v,.35,h,.37,a,.16);
        put(lemon?sphere:gem,lemon?'#ffdc56':j%2?'#ffe174':'#bb82ff',u,y+h*1.11,v,.65,.49,.51,a,.42);
      }
      put(sphere,lemon?'#fff0b0':'#67eddf',x,y+1.17,z,2,.61,2);
      orbit.push({x,y:y+4.1,z,gap:3.8,type:'bubble'});
    }else if(theme==='harbor'){
      const boat=new T.Group();boat.position.set(x,y+.13,z);boat.rotation.y=yaw+.28;field.add(boat);
      const hull=part(boat,sphere,'#dc648f',0,.32,0,1.43,.49,2.39);hull.rotation.z=.13;
      block(boat,'#fff0b9',0,.62,0,2.45,.20,3.54);
      block(boat,'#41cbb5',0,1.12,-.32,1.63,.93,1.66);
      block(boat,'#67608a',0,1.60,-.32,1.83,.24,1.84);
      part(boat,pin,'#ffc156',0,2.19,-.45,.09,1.31,.09);
      part(boat,gem,'#ffdc7f',0,2.90,-.45,.21,.34,.21,true);
      for(let j=0;j<4;j++){
        const [u,v]=across((j-1.5)*1.14);
        put(box,j%2?'#fbad7c':'#8589e1',u,y+.35,v+2.3,.62,.66,.65,j%2*.29);
      }
      orbit.push({x,y:y+5.8,z,gap:4.7,type:'gull',boat,base:y+.13});
    }else if(theme==='nightmarket'){
      for(let j=0;j<3;j++){
        const [u,v]=across((j-1)*2.48);
        put(box,'#a3418e',u,y+1.19,v,1.69,2.24,2.01);
        put(cone,'#f66b9c',u,y+2.82,v,1.55,1.40,1.51);
        put(cone,'#fbb75e',u,y+3.76,v,1.15,1.05,1.25);
        put(gem,'#fff4b1',u,y+4.49,v,.14,.27,.14);
        for(const s of [-1,1])put(sphere,'#ffbb6e',u+s*.94,y+1.77,v+1.02,.23,.36,.23);
      }
      orbit.push({x,y:y+5.13,z,gap:3.2,type:'lantern'});
    }else{
      const mirrored=theme==='salt', summit=theme==='summit';
      const scaleHeight=summit?6.8:mirrored?4.7:5.7;
      for(let j=0;j<8;j++){
        const a=j*2.39,r=.94+j*.36,h=scaleHeight*(.36+j%4*.19);
        const [u,v]=[x+Math.sin(a)*r,z+Math.cos(a)*r];
        put(mirrored?prism:gem,j%3===0?c.accent:j%3===1?c.edge:'#e9a1f4',u,y+h*.54,v,
          .53+j%2*.31,h,.58+j%2*.30,a,j%2?.19:-.25);
        put(gem,'#fff3da',u,y+h*1.09,v,.12,.17,.12,a);
      }
      if(summit){
        for(let j=0;j<3;j++)
          put(hoop,['#f889d5','#ffdf81','#7df3e3'][j],x,y+5.5+j*.33,z,2.30+j*.28,1.75+j*.27,.49,
            yaw,.05+j*.10);
      }
      orbit.push({x,y:y+scaleHeight,z,gap:3.65,type:'starlight'});
    }
  }
  return {animate:airLife(field,orbit,random),landmarks};
}

function airLife(scene,points,random){
  const types={petal:'#ffc48d',kite:'#ff89be',bubble:'#a7fff5',spray:'#bce9fb',gull:'#fff2d4',lantern:'#ffd591',starlight:'#fff1ab'};
  const moving=[];
  for(const [type,color] of Object.entries(types)){
    const seeds=points.filter(site=>site.type===type).flatMap(site=>
      Array.from({length:type==='gull'?12:16},()=>({site,phase:random()*Math.PI*2,height:random()*2.2,pace:.42+random()*.85})));
    if(!seeds.length)continue;
    const shape=type==='gull'||type==='kite'?gem:type==='lantern'?ornament:sphere;
    const mat=new T.MeshBasicMaterial({color,transparent:true,opacity:type==='bubble'?.58:.93,depthWrite:false});
    const mesh=new T.InstancedMesh(shape,mat,seeds.length);
    mesh.name='Animated '+type;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);
    moving.push({type,seeds,mesh});
  }
  const pose=new T.Object3D();
  return time=>{
    for(const point of points){
      if(point.spinner)point.spinner.rotation.z=-time*(point.type==='spray'?1.43:.85);
      if(point.boat){point.boat.position.y=point.base+Math.sin(time*1.35)*.19;point.boat.rotation.z=Math.sin(time*1.08)*.08;}
    }
    for(const {type,seeds,mesh} of moving){
      for(const [i,{site,phase,height,pace}] of seeds.entries()){
        const a=time*pace+phase,r=site.gap*(.43+.56*pace);
        const x=site.x+Math.sin(a)*r,z=site.z+Math.cos(a)*r;
        const y=site.y+height-.82+(type==='bubble'||type==='spray'?(time*pace+phase)%2.5:Math.sin(a*1.57)*.7);
        pose.position.set(x,y,z);
        const scale=.081+pace*.071;
        pose.scale.set(scale*(type==='gull'?2.9:type==='kite'?2.0:1),scale*(type==='gull'?.49:type==='lantern'?1.60:1),scale);
        pose.rotation.set(Math.sin(a),a,type==='gull'?Math.sin(time*8+phase)*.7:a*.43);
        pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
}

export function kartTrackArt(scene,track,course,index){
  const {colors}=track,half=course.halfWidth;
  const random=seeded(19727+index*337);
  const {tag,colors:decor}=scenery[index%scenery.length];
  const groundColor=colors.ground, edge=colors.edge, glow=colors.accent;
  const sections=Math.ceil(course.length/2.1);
  const roadNodes=Array.from({length:sections+1},(_,i)=>course.sample(course.length*i/sections));
  const on=(x,y,z,at,lane)=>[x+Math.cos(at)*lane,y,z-Math.sin(at)*lane];
  const between=(sample,lane,height)=>on(sample.x,sample.y+height,sample.z,sample.yaw,lane);
  const field=new T.Group();scene.add(field);
  const deck=part(field,box,colors.sea??'#60ddd9',0,-2.5,0,1600,.18,1600);
  deck.material=paint(colors.sea??'#60ddd9');
  const ground=new T.Group();field.add(ground);
  const middle=roadNodes.reduce((point,p)=>[point[0]+p.x/roadNodes.length,point[1]+p.z/roadNodes.length],[0,0]);
  const extent=Math.max(...roadNodes.map(p=>Math.hypot(p.x-middle[0],p.z-middle[1])));
  panorama(field,track,extent,...middle);
  part(ground,pin,groundColor,middle[0],-1.6,middle[1],extent+17,.84,extent+17);
  for(let i=0;i<14;i++){
    const angle=i*Math.PI*2/14,rad=extent+20+(i%3)*7;
    const x=middle[0]+Math.cos(angle)*rad,z=middle[1]+Math.sin(angle)*rad;
    const hue=new T.Color(colors.ground).lerp(new T.Color(decor[i%4]),.62).getStyle();
    part(ground,sphere,hue,x,-2.1,z,15+random()*15,3+random()*6,13+random()*12);
    const farShade=new T.Color(colors.sky).lerp(new T.Color(colors.ground),.18+i%3*.08).getStyle();
    part(ground,sphere,farShade,x+Math.cos(angle)*33,-5,z+Math.sin(angle)*33,23+random()*18,8+random()*9,22+random()*14);
  }
  const stacks=new Map();
  const draw=(geo,color,x,y,z,w,h,d,yaw=0,tilt=0)=>{
    const key=geo.id+color;
    const list=stacks.get(key)??{geo,color,matrices:[]};
    const position=new T.Vector3(x,y,z),scale=new T.Vector3(w,h,d);
    const rotation=new T.Quaternion().setFromEuler(new T.Euler(0,yaw,tilt));
    list.matrices.push(new T.Matrix4().compose(position,rotation,scale));stacks.set(key,list);
  };
  const grandstand=grandstands(field,draw,track,course,roadNodes,random);
  const scenes=landmarkScenes(field,draw,track,course,roadNodes,grandstand.used,random);
  field.userData.spectatorCount=grandstand.count;
  field.userData.landmarkCount=scenes.landmarks.length;
  field.userData.animateCourse=(time,intensity)=>{
    grandstand.animate(time,intensity);
    scenes.animate(time);
  };
  function ribbon(left,right,high,shade){
    const coords=[];
    for(let i=1;i<roadNodes.length;i++){
      const a=roadNodes[i-1],b=roadNodes[i];
      const a0=between(a,left,high),a1=between(a,right,high),b0=between(b,left,high),b1=between(b,right,high);
      coords.push(...a0,...b0,...a1,...a1,...b0,...b1);
    }
    const meshGeo=new T.BufferGeometry();
    meshGeo.setAttribute('position',new T.Float32BufferAttribute(coords,3));meshGeo.computeVertexNormals();
    const material=new T.MeshStandardMaterial({color:shade,side:T.DoubleSide,roughness:.89});
    field.add(new T.Mesh(meshGeo,material));
  }
  ribbon(-half-2.6,half+2.6,-.12,edge);
  ribbon(-half,half,0,colors.road);
  for(const side of [-1,1]){
    ribbon(side*(half-.19),side*(half-.09),.021,'#fff2c7');
    ribbon(side*(half+1.65),side*(half+1.79),-.08,glow);
  }
  for(let distance=0,i=0;distance<course.length;distance+=3.8,i++){
    const p=course.sample(distance);
    for(const side of [-1,1]){
      draw(box,i%2?edge:'#fff6d8',...between(p,side*(half+.34),.035),.71,.19,3.54,p.yaw);
      if(i%3===0)draw(pin,i%2?'#fdf8d3':glow,...between(p,side*(half+1.85),.19),.16,.60,.16,p.yaw);
    }
    if(i%2===0)draw(box,'#f8eab9',p.x,p.y+.032,p.z,.12,.027,2.1,p.yaw);
    if(i%4===0&&p.y>1.55){
      for(const side of [-1,1]){
        draw(box,edge,...between(p,side*(half+.98),-(p.y+1.12)*.5),.44,p.y+1.12,.54,p.yaw);
        draw(box,glow,...between(p,side*(half+.98),-.30),.65,.20,.63,p.yaw);
      }
    }
  }
  const innerGap=3.1;
  for(let i=0;i<roadNodes.length;i+=9){
    const p=roadNodes[i];
    for(const side of [-1,1]){
      const lane=side*(half+innerGap+random()*11),pos=between(p,lane,.02);
      const [x,y,z]=pos;
      if(roadNodes.some(node=>Math.hypot(node.x-x,node.z-z)<half+2.1))continue;
      if(grandstand.used.some(([u,v])=>Math.hypot(x-u,z-v)<5.4)||
        scenes.landmarks.some(site=>Math.hypot(x-site.x,z-site.z)<5.05))continue;
      const color=decor[Math.floor(random()*4)],size=1.35+random()*3;
      draw(pin,edge,x,y-.95,z,size*.88,1.35,size*.93);
      if(y>1.3&&track.cup!=='prismwake')draw(pin,edge,x,(y-2.25)*.5,z,size*.36,y-.15,size*.37);
      if(i%4===0){
        trackProp(draw,tag,decor,x,y,z,size*.72,p.yaw);
      }else if(['reef','salt','meteor','summit'].includes(tag)){
        for(let j=0;j<5;j++){
          const a=j*2.39,b=.35+random()*size*.75;
          draw(gem,decor[(i+j)%4],x+Math.sin(a)*b,y+size*.28,z+Math.cos(a)*b,
            .62+size*.23,size*(.48+random()),.58+size*.19,a,a*.16);
        }
      }else if(['parade','storm','nightmarket','harbor'].includes(tag)){
        draw(pin,'#724377',x,y+size*.53,z,.13,size*1.20,.13);
        draw(gem,color,x,y+size*1.09,z,size*.44,size*.43,size*.44,i,.26);
        draw(sphere,'#fff2b6',x,y+size*1.06,z,size*.24,size*.24,size*.24);
        for(const s of [-1,1])
          draw(sphere,decor[(i+2)%4],x+s*size*.86,y+.40,z+.61,.48,.42,.48);
      }else{
        draw(pin,'#88486b',x,y+size*.49,z,.20,size*1.16,.21,i,.14);
        for(let j=0;j<5;j++){
          const a=j*2.39;
          draw(sphere,j%2?color:decor[(i+2)%4],x+Math.sin(a)*size*.52,y+size*(.96+j%2*.25),
            z+Math.cos(a)*size*.52,size*.64,size*.33,size*.54,a,.29);
        }
        for(let j=0;j<5;j++){
          const a=j*2.39;
          draw(sphere,decor[(i+j)%4],x+Math.sin(a)*size,y+.27,z+Math.cos(a)*size,.31,.25,.31);
        }
      }
    }
  }
  const boarding=['parade','causeway','harbor'].includes(tag);
  for(let i=0;i<roadNodes.length;i+=4){
    const p=roadNodes[i];
    for(const side of [-1,1]){
      const lane=side*(half+2.17+random()*2.9),[x,y,z]=between(p,lane,-.33);
      if(grandstand.used.some(([u,v])=>Math.hypot(x-u,z-v)<4.0)||
        scenes.landmarks.some(site=>Math.hypot(x-site.x,z-site.z)<4.01)||
        roadNodes.some(node=>Math.hypot(node.x-x,node.z-z)<half+1.42))continue;
      const base=boarding?'#f8ce93':track.cup==='prismwake'?'#af84db':'#55b46e';
      for(let j=0;j<4;j++){
        const seed=random(),offset=-.84+j*.55,px=x+Math.sin(p.yaw)*offset,pz=z+Math.cos(p.yaw)*offset;
        const height=.15+seed*.25;
        if(track.cup==='prismwake'){
          draw(gem,decor[(i+j)%4],px,y+height,pz,.19+seed*.16,height,.14+seed*.10,p.yaw+seed,seed*.45);
        }else{
          draw(sphere,base,px,y+.08,pz,.25+seed*.17,.14+seed*.083,.22+seed*.15,p.yaw);
          if(!boarding||j%2===0)draw(gem,decor[(i+j)%4],px,y+height+.07,pz,.07,.092,.075,p.yaw+seed,.14);
        }
      }
    }
  }
  for(let i=0;i<37;i++){
    const a=random()*Math.PI*2,r=extent+26+random()*110,y=9+random()*30;
    const x=middle[0]+Math.cos(a)*r,z=middle[1]+Math.sin(a)*r;
    for(let j=0;j<3;j++)
      draw(sphere,j===1?'#fff5dd':'#f9e3fa',x+j*5.2,y+(j===1?2:0),z+j*1.7,6+random()*5,2.1+random()*2,4.7);
  }
  const start=course.sample(0);
  for(const side of [-1,1]){
    draw(box,edge,...between(start,side*(half+1.03),2.42),.50,5.05,.60,start.yaw);
    draw(box,glow,...between(start,side*(half+1.03),.45),.92,.94,.78,start.yaw);
    draw(gem,'#fff4a8',...between(start,side*(half+1.03),5.31),.42,.65,.42,start.yaw);
  }
  draw(box,'#64335d',start.x,start.y+4.61,start.z,half*2+.72,.44,.60,start.yaw);
  for(let k=0;k<16;k++)
    draw(box,k%2?'#fff5d5':glow,...between(start,(k-7.5)*half*.129,4.59),half*.12,.34,.639,start.yaw);
  for(let column=0;column<16;column++)for(let row=0;row<2;row++){
    const p=course.sample(.28+row*.43);
    draw(box,(column+row)%2?'#fef4d4':'#3f2a4d',...between(p,(column-7.5)*half/8,.066),
      half/8+.016,.035,.445,p.yaw);
  }
  const title=new T.Group();field.add(title);
  title.position.set(start.x,start.y+5.25,start.z);title.rotation.y=start.yaw+Math.PI;
  const textArt=document.createElement('canvas');textArt.width=1024;textArt.height=144;
  const ctx=textArt.getContext('2d');ctx.fillStyle='#271c3c';ctx.fillRect(0,0,1024,144);
  ctx.strokeStyle='#ffdb75';ctx.lineWidth=15;ctx.strokeRect(9,9,1006,126);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 72px system-ui';ctx.fillStyle='#fff0c7';
  ctx.fillText(track.name,512,73,920);
  const texture=new T.CanvasTexture(textArt);texture.colorSpace=T.SRGBColorSpace;
  const plate=new T.Mesh(new T.PlaneGeometry(Math.min(half*1.65,11),1.15),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
  title.add(plate);
  for(const {geo,color,matrices} of stacks.values()){
    const mesh=new T.InstancedMesh(geo,paint(color),matrices.length);
    matrices.forEach((value,i)=>mesh.setMatrixAt(i,value));field.add(mesh);
  }
  return field;
}

export function kartTrophy(spec){
  const g=new T.Group(),{color,accent}=spec,crown=spec.shape;
  part(g,pin,'#40274b',0,.14,0,.63,.29,.63);
  part(g,pin,accent,0,.32,0,.55,.09,.55,true);
  part(g,pin,color,0,.57,0,.19,.48,.19,true);
  part(g,sphere,color,0,1.02,0,.51,.42,.49,true);
  hoopGroup(g,color,.99,.57);
  for(const side of [-1,1]){
    part(g,hoop,color,side*.46,1.07,0,.31,.31,.30,true);
    part(g,gem,accent,side*.71,1.47,0,.13,.15,.13,true);
  }
  if(crown==='wave'){
    const crest=part(g,hoop,accent,0,1.60,0,.32,.38,.28,true);crest.rotation.z=.33;
    for(let i=0;i<4;i++)part(g,gem,'#edffff',.12+i*.11,1.68-i*.07,.04,.08,.113,.085,true);
  }else if(crown==='thimble'){
    part(g,pin,accent,0,1.62,0,.31,.49,.30,true);
    for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      const a=i/8*Math.PI*2+j*.25;
      part(g,sphere,color,Math.cos(a)*.31,1.46+j*.14,Math.sin(a)*.31,.04,.042,.04,true);
    }
  }else{
    part(g,gem,accent,0,1.69,0,.32,.53,.27,true);
    for(const s of [-1,1])part(g,gem,'#f9d1ff',s*.34,1.59,0,.13,.30,.15,true).rotation.z=s*.30;
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    part(g,gem,'#fff4c9',Math.cos(a)*.37,1.20,Math.sin(a)*.37,.095,.13,.095,true);
  }
  return g;
}

export function kartPaddock(cup){
  const g=new T.Group(),tone=cup.color;
  const grass={thimble:'#74c634',fizzbreak:'#30bdb2',prismwake:'#7757bd'}[cup.id];
  const water={thimble:'#39cce0',fizzbreak:'#3e98e7',prismwake:'#685ccc'}[cup.id];
  const trim={thimble:'#ff78a6',fizzbreak:'#ffdf4a',prismwake:'#ff88e1'}[cup.id];
  part(g,pin,water,0,-.11,0,3.54,.12,3.05);
  part(g,pin,'#f9c67e',0,.02,0,2.83,.21,2.30);part(g,pin,grass,0,.16,0,2.74,.19,2.22);
  block(g,'#45405c',0,.25,0,.81,.065,3.80);block(g,'#45405c',0,.25,.24,4.35,.067,.75);
  for(let i=0;i<14;i++){
    const a=i/14*Math.PI*2;
    part(g,sphere,i%2?trim:tone,Math.cos(a)*2.46,.40,Math.sin(a)*1.58,.14+.05*(i%3),.20,.14);
  }
  for(let i=0;i<4;i++){
    const side=i%2?1:-1,z=i<2?-.99:1.04,x=side*1.24;
    block(g,'#ffe7b0',x,.48,z,.83,.49,.69);
    for(let j=0;j<5;j++)block(g,j%2?trim:tone,x+(j-2)*.178,.79,z,.183,.16,.78).rotation.x=.12;
    block(g,'#3f2953',x,.48,z+.355,.59,.30,.026);
    block(g,tone,x,.57,z+.379,.42,.056,.031);
    part(g,gem,'#fff2a1',x,1.05,z,.11,.21,.10,true);
    const sign=new T.Group();sign.position.set(x-side*.46,.31,z+.52);g.add(sign);
    for(let j=0;j<4;j++)block(sign,j%2?'#3c294a':'#fff4d8',(j%2-.5)*.11,.16+Math.floor(j/2)*.11,0,.12,.12,.016);
    block(sign,'#e6bf8c',-.13,.12,0,.031,.36,.031);
  }
  for(const s of [-1,1]){
    part(g,pin,'#ffeab7',s*.36,.64,1.64,.071,.80,.075);
    part(g,gem,tone,s*.36,1.09,1.64,.10,.17,.10,true);
  }
  block(g,'#fff5b6',0,1.04,1.64,.83,.118,.10);
  for(let i=0;i<6;i++)block(g,i%2?'#333343':trim,(i-2.5)*.116,.98,1.703,.116,.103,.015);
  for(let i=0;i<16;i++){
    const a=i*2.39,d=2.92+(i%3)*.10;
    block(g,'#c6f9ff',Math.cos(a)*d,.014,Math.sin(a)*d*.82,.23*(1+i%3),.018,.027).rotation.y=-a;
  }
  return g;
}

function hoopGroup(g,color,y,r){
  part(g,hoop,color,0,y+.275,0,r,r,r,true).rotation.x=Math.PI/2;
}
