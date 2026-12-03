import * as T from 'three';
import {hollyRooms} from './holly-content.js';
import {roomBlockers} from './spirehaven-rooms.js';
import {part,branch,material} from './models.js';

const red='#cc2140',deep='#92233b',green='#157954',pine='#195743',cream='#fff0d4',gold='#ffc557',snow='#f4faff';
const roofShape=new T.Shape().moveTo(-5.65,0).lineTo(0,3.8).lineTo(5.65,0).closePath();
const roofGeometry=new T.ExtrudeGeometry(roofShape,{depth:7.7,bevelEnabled:false});

export function hollyVillage(group,scene,height,blockers,preview=false){
  const lights=[];
  for(const room of hollyRooms)lights.push(...holidayBuilding(group,room,height,blockers));
  sleighArt(group,height,-19.8,7.25);
  sleighArt(group,height,-23.4,10.7,true);
  blockers.push([-19.8,7.25,.84,1.08],[-23.4,10.7,.58,.67]);
  const workshop=new T.Group();workshop.position.set(0,height(0,-8),-8);group.add(workshop);
  const wood=(color,x,y,z,w,h,d)=>part(workshop,'cube',color,x,y,z,w,h,d);
  const glow=material('#ffda93',{emissive:'#ffbc71',emissiveIntensity:.75});
  wood('#a13643',0,.31,0,10.8,.66,7.5);
  wood('#ad6044',0,2.38,0,10.7,4.35,7.1);
  wood('#cf8555',0,2.48,3.58,10.32,3.89,.16);
  for(let i=0;i<11;i++){
    const y=.70+i*.33;
    wood(i%3?'#d99263':'#e5a377',0,y,3.67,10.29,.306,.04);
  }
  for(const s of [-1,1]){
    wood(cream,s*5.12,2.46,3.76,.20,4.14,.20);
    wood('#9e503d',s*4.82,2.45,3.71,.082,3.91,.083);
    wood('#ab5645',s*2.08,.75,3.71,.13,1.34,.09);
  }
  const roof=new T.Mesh(roofGeometry,material(red));roof.position.set(0,4.54,-3.82);workshop.add(roof);roof.castShadow=true;
  const a=Math.atan2(3.8,5.65);
  for(const s of [-1,1]){
    part(workshop,'cube',snow,s*2.85,6.51,.02,6.98,.25,8.0,0,0,-s*a);
    part(workshop,'cube',cream,s*2.85,6.46,4.02,6.94,.26,.23,0,0,-s*a);
    for(let i=0;i<8;i++){
      const x=s*(.64+i*.63);
      part(workshop,'sphere',i%3?cream:gold,x,8.43-Math.abs(x)*.68,4.13,.098,.091,.092);
    }
    const x=s*3.23;
    wood(deep,x,2.68,3.72,1.98,1.84,.22);
    wood(glow,x,2.68,3.855,1.65,1.48,.10);
    wood(cream,x,2.68,3.955,.105,1.56,.09);
    wood(cream,x,2.68,3.955,1.74,.105,.09);
    wood(green,x,1.75,3.97,2.1,.20,.43);
    for(let i=0;i<3;i++)part(workshop,'sphere',snow,x+(i-1)*.52,1.88,4.06,.40,.16,.17);
  }
  wood(deep,0,1.63,3.88,2.30,2.77,.24);
  wood(green,0,1.56,4.01,1.93,2.53,.17);
  wood('#26916a',0,1.58,4.115,.071,2.48,.026);
  for(const s of [-1,1])part(workshop,'sphere',gold,s*.20,1.51,4.13,.075,.075,.06);
  wood(deep,3.71,6.77,-1.07,.75,2.25,.78);wood(snow,3.71,7.92,-1.07,.95,.18,.99);
  const wreath=new T.Mesh(new T.TorusGeometry(.90,.205,11,45),material(pine));
  wreath.position.set(0,5.15,3.94);workshop.add(wreath);
  for(let i=0;i<14;i++){
    const t=i*Math.PI/7;
    part(workshop,'sphere',i%3?green:red,Math.sin(t)*.91,5.15+Math.cos(t)*.91,4.12,.15,.15,.13);
  }
  part(workshop,'fine',red,-.25,4.50,4.16,.33,.13,.10,0,0,-.35);
  part(workshop,'fine',red,.25,4.50,4.16,.33,.13,.10,0,0,.35);
  part(workshop,'sphere',gold,0,4.48,4.22,.13,.13,.08);
  blockers.push([0,-8,5.6,4.25]);

  // A pair of toy stalls frames the ramp with room to walk between the gift piles.
  for(const [x,z,shade] of [[-12,-1,red],[11,-1,green]]){
    const stall=new T.Group();stall.position.set(x,height(x,z),z);group.add(stall);
    stall.rotation.y=x<0?.29:-.32;
    part(stall,'cube','#ac714e',0,.46,0,2.52,.91,1.27);
    part(stall,'cube',shade,0,.79,.64,2.38,.29,.12);
    part(stall,'cube',cream,0,.995,0,2.72,.15,1.38);
    for(const s of [-1,1]){
      branch(stall,'#997264',[s*1.17,.92,-.52],[s*1.17,2.53,-.52],.075);
      branch(stall,'#997264',[s*1.17,.92,.49],[s*1.17,2.24,.49],.073);
    }
    for(let i=0;i<11;i++)part(stall,'cube',i%2?cream:shade,(i-5)*.255,2.36,.06,.254,.096,1.52,.23);
    for(let i=0;i<5;i++){
      const tx=(i-2)*.40,sz=i%2?.28:.34;
      part(stall,'cube',i%2?green:red,tx,1.12,-.16,sz,.30,sz);
      part(stall,'cube',gold,tx,1.29,-.16,.06,.042,sz);
    }
    blockers.push([x,z,1.47,.90]);
  }
  for(let n=0;n<12;n++){
    const x=(n%2?1:-1)*(.46+(n%3)*.10),z=5.8-n*.71;
    const stone=part(group,'soft',n%3?'#d4d7e2':'#dfcfc6',x,height(x,z)+.017,z,.59,.041,.37,0,n*.81);
    stone.castShadow=false;
  }

  function evergreen(x,z,size,decorated){
    const tree=new T.Group();tree.position.set(x,height(x,z),z);tree.scale.setScalar(size);group.add(tree);
    part(tree,'cyl','#805146',0,.44,0,.21,.91,.21);
    for(let i=0;i<4;i++){
      const width=1.42-i*.29,y=.82+i*.65;
      part(tree,'cone',i%2?green:pine,0,y+.61,0,width,1.71,width*.91);
      part(tree,'cone',snow,0,y+1.00,0,width*.83,1.16,width*.74);
      if(decorated)for(let j=0;j<9;j++){
        const angle=j*Math.PI*2/9+i*.35;
        part(tree,'sphere',[red,gold,'#e7e0fa'][j%3],Math.sin(angle)*width*.86,y+.34,Math.cos(angle)*width*.79,.105,.12,.11);
      }
    }
    if(decorated)part(tree,'diamond',glow,0,3.73,0,.22,.38,.19);
    blockers.push([x,z,.56*size]);
  }
  const main=[-7,1];evergreen(...main,2.0,true);
  for(const [x,z,s] of [[-13,-9,1.3],[13,-7,1.7],[10,4,1.25],[-15,5,1.53],[15,11,1.30],[18,-14,1.46],[-13,-18,1.4],[14,-19,1.9],[-8,-18,1.1],[9,-19,1.48],[-2,-21,1.72],[-9,15,1.31]]){
    if(hollyRooms.some(room=>Math.abs(x-room.x)<room.width/2+1&&Math.abs(z-room.z)<room.depth/2+1))continue;
    evergreen(x,z,s,false);
  }
  for(const [i,[x,z,w,yaw]] of [[-6,1.6,.62,.18],[-7.44,2.46,.86,-.18],[-8.23,.54,.73,.11],[-5.78,.53,.45,-.35],[5.3,-1.6,.69,.38],[4.4,-2.16,.47,0],[6.26,-1.87,.77,-.38],[-5.1,4.31,.43,.27]].entries()){
    const b=new T.Group();b.position.set(x,height(x,z),z);b.rotation.y=yaw;group.add(b);
    const color=i%3===0?red:i%3===1?green:'#5376a8',r=i%3===2?cream:gold;
    part(b,'cube',color,0,w*.43,0,w,w*.86,w*.88);
    part(b,'cube',color,0,w*.88,0,w*1.07,w*.16,w*.95);
    part(b,'cube',r,0,w*.47,0,w*.16,w*.99,w*.97);
    part(b,'cube',r,0,w*.885,0,w*1.09,w*.16,w*.16);
    for(const s of [-1,1]) part(b,'fine',r,s*w*.129,w*.98,0,w*.19,w*.076,w*.105,0,0,s*.45);
  }
  for(const [x,z] of [[-2.95,6],[2.95,6],[-8,10],[8,10],[-3.65,1],[3.65,1]]){
    const y=height(x,z);
    part(group,'cyl',cream,x,y+.94,z,.108,1.88,.108);
    for(let i=0;i<7;i++)part(group,'cyl',red,x,y+.17+i*.244,z,.111,.095,.111);
    branch(group,cream,[x,y+1.8,z],[x+.30,y+1.98,z],.086);
    part(group,'soft',glow,x+.34,y+1.89,z,.123,.17,.123);
  }
  if(preview)return;
  const count=140,coordinates=new Float32Array(count*3);
  const geometry=new T.BufferGeometry();
  const attribute=new T.BufferAttribute(coordinates,3);attribute.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',attribute);
  const snowflakes=new T.Points(geometry,new T.PointsMaterial({color:'#fff8eb',size:.105,transparent:true,opacity:.66,depthWrite:false}));
  snowflakes.frustumCulled=false;scene.add(snowflakes);
  const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const source=Array.from({length:count},(_,i)=>[Math.sin(i*51.75)*31,Math.cos(i*13.39)*29,(i*2.319)%13,i*.92]);
  return (time,player)=>{
    const t=still?0:time;
    for(const [i,[x,z,y,pulse]] of source.entries()){
      attribute.setXYZ(i,x+Math.sin(t*.57+pulse)*.97,height(x,z)+.35+(y+130-t*.64%13)%13,z+.70*Math.cos(t*.56+pulse));
    }
    attribute.needsUpdate=true;
    snowflakes.visible=Math.hypot(player.x,player.z)<51;
    for(const [i,light] of lights.entries())light.emissiveIntensity=.9+.28*Math.sin(t*1.9+i*.73);
  };
}

function holidayBuilding(group,room,height,blockers){
  const root=new T.Group();
  root.position.set(room.x,height(room.x,room.z),room.z);group.add(root);
  const {width:w,depth:d,roof,wall,doorWidth:door,design}=room;
  const beam='#82483e',dark='#442e3c';
  const base=design==='stable'?2.65:3.18,rise=design==='post'?3.55:design==='toys'?2.63:2.28;
  const eave=w/2+.24,slope=Math.atan2(rise,eave),edge=Math.hypot(eave,rise);
  const put=(color,x,y,z,sx,sy,sz,rz=0)=>part(root,'cube',color,x,y,z,sx,sy,sz,0,0,rz);
  const colors=['#ffc34a','#ff436b','#7ee9bc'];
  const glow=colors.map(color=>material(color,{emissive:color,emissiveIntensity:1.04}));
  const glass=material('#f5b873',{emissive:'#ff943c',emissiveIntensity:.74});
  const sides=(w-door)/2;
  for(const s of [-1,1]){
    put(wall,s*w*.50,base*.5,0,.24,base,d+.18);
    put(wall,s*(door+sides)/2,base*.5,d/2,sides,base,.25);
    for(let i=0;i<6;i++)put(i%2?wall:beam,s*(door+sides)/2,.32+i*.33,d/2+.141,sides*.965,.034,.022);
    put(beam,s*(door/2+.035),1.01,d/2+.14,.158,2.1,.19);
    put(cream,s*(door/2+.100),.99,d/2+.232,.082,2.0,.061);
    put(beam,s*(w/2-.06),base*.50,d/2+.112,.21,base,.16);
    const x=s*(door/2+sides*.53),y=1.65;
    put(dark,x,y,d/2+.16,1.42,1.20,.17);
    put(glass,x,y,d/2+.247,1.22,1.01,.066);
    for(const t of [-1,1])put(cream,x+t*.62,y,d/2+.288,.082,1.12,.071);
    put(cream,x,y+.015,d/2+.292,1.28,.071,.074);
    put(cream,x,y,d/2+.292,.074,1.07,.073);
    put(beam,x,y-.583,d/2+.29,1.56,.14,.32);
    part(root,'fine',snow,x,y-.49,d/2+.35,.74,.104,.21);
    const roofX=s*eave*.5;
    put(roof,roofX,base+rise*.5,0,edge+.22,.31,d+.63,-s*slope);
    put(snow,roofX,base+rise*.5+.21,0,edge+.19,.18,d+.70,-s*slope);
    put(cream,roofX,base+rise*.5+.05,d/2+.37,edge+.23,.145,.16,-s*slope);
    for(let step=0;step<9;step++){
      const tx=s*(step+.65)*eave/9;
      const ty=base+rise*(1-Math.abs(tx)/eave)-.13;
      part(root,'sphere',glow[(step+(s===1?1:0))%glow.length],tx,ty,d/2+.38,.075,.09,.075);
    }
  }
  put(wall,0,base*.50,-d/2,w,base,.24);
  put(wall,0,base-.45,d/2,door+.03,.96,.26);
  put(beam,0,2.07,d/2+.165,door+.23,.18,.23);
  put('#ce9e7d',0,.035,d/2+.35,door+.18,.075,.81);
  const gable=new T.Shape().moveTo(-w/2,0).lineTo(w/2,0).lineTo(0,rise-.12).closePath();
  const gableMesh=new T.Mesh(new T.ShapeGeometry(gable),material(wall,{side:T.DoubleSide}));
  gableMesh.position.set(0,base-.04,d/2);root.add(gableMesh);
  const backGable=new T.Mesh(gableMesh.geometry,gableMesh.material);
  backGable.position.set(0,base-.04,-d/2);root.add(backGable);

  const face=part(root,'cyl',roof,0,base+.71,d/2+.077,.55,.16,.55,Math.PI*.5);
  face.castShadow=false;
  part(root,'cyl',cream,0,base+.71,d/2+.16,.44,.062,.44,Math.PI*.5);
  const emblem=(color,x,y,w,h,angle=0)=>put(color,x,base+.71+y,d/2+.226,w,h,.043,angle);
  if(design==='post'){
    emblem('#3d6287',0,0,.55,.32);
    emblem(cream,-.115,.015,.28,.036,-.51);emblem(cream,.115,.015,.28,.036,.51);
    put('#3b5076',-w*.325,base+1.62,-d*.20,.72,2.75,.71);
    part(root,'cone',roof,-w*.325,base+3.46,-d*.20,.78,1.15,.78);
    part(root,'diamond',glow[0],-w*.325,base+4.18,-d*.20,.16,.25,.16);
    put('#293c66',w*.38,.86,d/2+1.55,.61,.41,.42);
    put('#825044',w*.38,.40,d/2+1.55,.18,.77,.17);
    blockers.push([room.x+w*.38,room.z+d/2+1.55,.35]);
  }else if(design==='stable'){
    const ring=new T.Mesh(new T.TorusGeometry(.23,.062,9,24,Math.PI*1.58),material('#ac7744'));
    ring.rotation.z=-Math.PI*.285;ring.position.set(0,base+.71,d/2+.231);root.add(ring);
    for(const [x,z] of [[-w/2-1,-1.7],[w/2+.86,-.78]]){
      for(let i=0;i<3;i++)put(i%2?'#d6a64c':'#dcbc65',x,.26+i*.25,z,.74-i*.1,.25,.68);
      blockers.push([room.x+x,room.z+z,.50]);
    }
  }else if(design==='bread'){
    part(root,'fine','#ab593c',0,base+.71,d/2+.235,.255,.255,.045);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      part(root,'sphere','#ffe9b6',Math.cos(a)*.144,base+.71+Math.sin(a)*.144,d/2+.272,.038,.038,.019);
    }
    for(const x of [-w*.436,w*.436]){
      for(let i=0;i<10;i++)put(i%2?red:cream,x,.12+i*.24,d/2+.22,.145,.241,.15);
    }
  }else{
    emblem('#357e64',0,-.076,.56,.27);
    emblem(red,0,.061,.55,.12);
    emblem('#e4aa59',0,-.031,.076,.35);
    part(root,'fine','#d89a40',0,base+.71+.175,d/2+.232,.17,.055,.04);
  }
  blockers.push(...roomBlockers({...room,fixtures:[]}));
  return glow;
}

function sleighArt(group,height,x,z,small=false){
  const sled=new T.Group();sled.position.set(x,height(x,z),z);
  sled.rotation.y=small?-.54:.43;sled.scale.setScalar(small?.63:1);
  group.add(sled);
  const size=small?'#277e62':'#bc314e';
  for(const s of [-1,1]){
    const runner=[[s*.57,.115,-1.17],[s*.57,.14,.98],[s*.57,.24,1.27],[s*.57,.51,1.39]];
    for(let i=1;i<runner.length;i++)branch(sled,'#dca95e',runner[i-1],runner[i],.065);
    branch(sled,'#d1a069',[s*.57,.18,-.78],[s*.58,.64,-.67],.069);
    branch(sled,'#d1a069',[s*.57,.17,.63],[s*.58,.64,.58],.069);
    part(sled,'cube',size,s*.68,.77,-.05,.10,.53,1.94);
    part(sled,'fine',size,s*.68,.96,-.62,.078,.42,.60,Math.PI*.04);
    part(sled,'cube','#f4bd6c',s*.69,.983,.33,.13,.087,1.10);
    part(sled,'diamond','#eac674',s*.74,.80,.36,.069,.10,.062);
  }
  part(sled,'cube','#845044',0,.61,-.04,1.35,.17,1.91);
  part(sled,'cube',size,0,.98,-.84,1.34,.66,.17);
  part(sled,'cube','#684255',0,.782,-.43,1.20,.17,.57);
  part(sled,'cube','#338a61',-.24,.91,.52,.45,.52,.47);
  part(sled,'cube','#d8b15e',-.24,.91,.52,.072,.54,.49);
}

export function decorateHollyRoom(root,room){
  const [,x,z]=room.fixtures[2];
  const base=room.design==='post'?.68:.798;
  if(room.design==='toys'){
    for(let i=0;i<3;i++){
      const tx=x+(i-1)*.34,shade=['#b63751','#237d5c','#455887'][i];
      part(root,'cube',shade,tx,base+.14,z-.083,.24,.218,.19);
      part(root,'cube',shade,tx,base+.056,z+.082,.26,.12,.34);
      part(root,'cube',cream,tx,base+.20,z-.175,.119,.052,.025);
      for(const side of [-1,1])part(root,'cyl','#d8a85e',tx+side*.121,base+.05,z+.036,.055,.047,.055,0,0,Math.PI*.50);
    }
  }else if(room.design==='bread'){
    for(const dx of [-.35,0,.35]){
      part(root,'cube','#ba763e',x+dx,base+.12,z,.215,.23,.223);
      for(const side of [-1,1]){
        part(root,'cube','#fff1d2',x+dx+side*.065,base+.30,z,.154,.043,.249,0,0,-side*.65);
        part(root,'soft','#db4860',x+dx+side*.053,base+.098,z+.117,.026,.045,.013);
      }
    }
  }else if(room.design==='post'){
    for(const [i,tint] of [red,green,'#567ba7'].entries()){
      const tx=x+(i-1)*.31;
      part(root,'cube',tint,tx,base+.103,z,.234,.29,.232);
      part(root,'cube','#f2d594',tx,base+.164,z+.117,.132,.093,.027);
      part(root,'cube','#f4e3c9',tx,base+.272,z,.175,.064,.181,0,i*.16);
    }
  }else{
    for(const dx of [-.31,.31]){
      part(root,'fine','#aa5c46',x+dx,base+.084,z,.199,.151,.226);
      part(root,'fine',green,x+dx,base+.142,z+.064,.191,.062,.208);
      part(root,'cube','#d3ac6f',x+dx,base+.126,z+.206,.118,.074,.042);
      part(root,'diamond',gold,x+dx,base+.135,z+.240,.038,.04,.021);
    }
  }
}
