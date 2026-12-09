import * as T from 'three';
import {part,material} from './models.js';
import {homesteadDoorHalfWidth,homesteadLayout,porchRoofBounds} from './homestead.js';

const siding='#efd2ab',base='#ad8a79',wood='#78554e';
const roof='#ab748f',ridge='#854f70',roofLight='#b9809a',glazing='#f7d8a1';
const wallHeight=2.49;
const padding=.19;
const main={id:'house',x0:-2.87,x1:2.87,z0:-2.07,z1:2.07};
const box=(root,color,x,y,z,w,h,d,rx=0,rz=0)=>part(root,'cube',color,x,y,z,w,h,d,rx,0,rz);
const roofHeight=x=>4.04-.452*Math.min(Math.abs(x),2.87)-.091*Math.max(0,Math.abs(x)-2.87);
const porchHeight=z=>3.16-.155*(z-1.6);
const sides=[
  {id:'south',axis:'z',from:'z1',other:'z0',line:['x0','x1'],yaw:0},
  {id:'north',axis:'z',from:'z0',other:'z1',line:['x0','x1'],yaw:Math.PI},
  {id:'east',axis:'x',from:'x1',other:'x0',line:['z0','z1'],yaw:Math.PI/2},
  {id:'west',axis:'x',from:'x0',other:'x1',line:['z0','z1'],yaw:-Math.PI/2}
];

function roofPlane(root,x0,x1,z0,z1,{openNorth=false,openSouth=false}={}){
  const breakpoints=[x0,...[-2.87,0,2.87].filter(x=>x>x0+.0001&&x<x1-.0001),x1];
  for(let i=1;i<breakpoints.length;i++){
    const a=breakpoints[i-1],b=breakpoints[i],y0=roofHeight(a),y1=roofHeight(b);
    const pitch=Math.atan2(y1-y0,b-a),length=Math.hypot(b-a,y1-y0);
    const x=(a+b)/2,y=(y0+y1)/2,z=(z0+z1)/2,depth=z1-z0;
    box(root,roof,x,y,z,length+.012,.14,depth,0,pitch);
    for(let seam=Math.ceil(z0/.48)*.48;seam<z1-.05;seam+=.48)
      box(root,roofLight,x,y+.08,seam,length,.026,.045,0,pitch);
    for(const end of [...(openNorth?[]:[z0]),...(openSouth?[]:[z1])])
      box(root,ridge,x,y-.008,end,length+.018,.161,.085,0,pitch);
  }
  if(x0<0&&x1>0) box(root,ridge,0,roofHeight(0)+.065,(z0+z1)/2,.18,.11,z1-z0+.03);
}

function fascia(root,rect,side,at,a,b){
  const yAt=u=>rect.porch?porchHeight(side.axis==='z'?at:u):roofHeight(side.axis==='z'?u:at);
  const corners=[a,...(side.axis==='z'&&a<0&&b>0&&!rect.porch?[0]:[]),b];
  const vertices=[];
  const point=(u,y)=>side.axis==='z'?[u,y,at]:[at,y,u];
  for(let i=1;i<corners.length;i++){
    const lo=corners[i-1],hi=corners[i];
    const p0=point(lo,wallHeight-.028),p1=point(hi,wallHeight-.028);
    const p2=point(hi,yAt(hi)),p3=point(lo,yAt(lo));
    const forward=side.id==='south'||side.id==='west';
    vertices.push(...(forward?[...p0,...p1,...p2,...p0,...p2,...p3]:[...p0,...p2,...p1,...p0,...p3,...p2]));
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  geometry.userData.cottageEnvelope=true;
  const panel=new T.Mesh(geometry,material(siding));
  panel.castShadow=panel.receiveShadow=true;
  root.add(panel);
}

function facePiece(root,side,at,u){
  const frame=new T.Group();
  frame.position.set(side.axis==='z'?u:at,0,side.axis==='z'?at:u);
  frame.rotation.y=side.yaw;
  root.add(frame);
  return frame;
}

function windowFrame(frame,length,greenhouse=false){
  const center=greenhouse?1.49:1.43,height=greenhouse?1.23:.86;
  box(frame,wood,0,center,.132,length,height,.12);
  box(frame,greenhouse?'#bad0a4':glazing,0,center,.20,length-.105,height-.11,.038);
  box(frame,wood,0,center,.23,.053,height-.05,.042);
  box(frame,wood,0,center,.23,length-.038,.051,.041);
  box(frame,'#b68b76',0,center-height/2-.055,.20,length+.12,.097,.225);
}

function openIntervals(a,b,occluders){
  let start=a;
  const gaps=[];
  for(const [lo,hi] of occluders.toSorted((a,b)=>a[0]-b[0])){
    if(lo>start+.015) gaps.push([start,lo]);
    start=Math.max(start,hi);
  }
  if(b>start+.015) gaps.push([start,b]);
  return gaps;
}

function facade(root,rect,shell){
  for(const side of sides){
    const at=rect[side.from],[lo,hi]=side.line.map(key=>rect[key]);
    const occluders=shell.flatMap(other=>{
      if(other===rect||Math.abs(other[side.other]-at)>.024) return [];
      const [a,b]=side.line.map(key=>other[key]);
      return Math.min(hi,b)>Math.max(lo,a)?[[Math.max(a,lo),Math.min(b,hi)]]:[];
    });
    const door=side.id==='south'?(rect.id==='house'?0:rect.id==='wizardTower'?(rect.x0+rect.x1)/2:null):null;
    for(const [a,b] of openIntervals(lo,hi,occluders)){
      const range=door!==null&&door>a&&door<b?[door-homesteadDoorHalfWidth,door+homesteadDoorHalfWidth]:null;
      const runs=range?openIntervals(a,b,[range]):[[a,b]];
      const beam=(tint,low,high,y,height,depth)=>{
        const u=(low+high)/2,width=high-low;
        box(root,tint,side.axis==='z'?u:at,y,side.axis==='z'?at:u,
          side.axis==='z'?width:depth,height,side.axis==='z'?depth:width);
      };
      for(const [low,high] of runs){
        beam(siding,low,high,wallHeight/2,wallHeight,.244);
        beam(base,low,high,.16,.35,.30);
        beam(wood,low,high,2.42,.09,.278);
        const length=high-low;
        if(length<.82) continue;
        const windows=Math.max(1,Math.floor(length/1.82));
        for(let i=0;i<windows;i++)
          windowFrame(facePiece(root,side,at,low+length*(i+.5)/windows),Math.min(.87,length/windows-.22),rect.id==='sunroom');
      }
      if(range){
        beam(siding,range[0],range[1],2.42,.14,.244);
        const frame=facePiece(root,side,at,door);
        for(const x of [-.724,.724]) box(frame,wood,x,1.15,.095,.115,2.30,.26);
        box(frame,wood,0,2.30,.095,1.57,.14,.26);
      }
      fascia(root,rect,side,at,a,b);
    }
  }
}

function porch(root,shell){
  const {x0,x1,z0,z1}=porchRoofBounds,near=porchHeight(z0),far=porchHeight(z1);
  const rx=Math.atan2(near-far,z1-z0),length=Math.hypot(z1-z0,near-far);
  box(root,roof,0,(near+far)/2,(z0+z1)/2,x1-x0,.15,length,rx);
  for(let x=Math.ceil(x0/.47)*.47;x<x1-.05;x+=.47)
    box(root,roofLight,x,(near+far)/2+.076,(z0+z1)/2,.046,.026,length,rx);
  box(root,ridge,0,far-.038,z1,x1-x0+.03,.175,.096);
  for(const x of [x0,x1]){
    box(root,ridge,x,(near+far)/2-.036,(z0+z1)/2,.093,.13,length,rx);
    if(shell.every(rect=>!rect.porch||x<rect.x0-.30||x>rect.x1+.30))
      box(root,wood,x*.93,far*.5-.07,z1-.27,.16,far-.08,.16);
  }
  for(const x of [-.91,.91])
    box(root,wood,x,far*.5-.045,z1-.267,.14,far-.08,.14);
  box(root,base,0,-.015,3.83,1.58,.14,3.49);
  for(let z=2.32;z<5.55;z+=.36) box(root,'#c6a188',0,.067,z,1.52,.05,.345);
}

function tower(root){
  const turret=new T.Group();
  turret.position.set(1.43,0,-.46);
  root.add(turret);
  part(turret,'cyl',siding,0,3.91,0,.70,1.47,.70);
  part(turret,'cyl',wood,0,4.59,0,.75,.115,.75);
  part(turret,'cone',roof,0,5.08,0,.89,.98,.89);
  part(turret,'cone',ridge,0,5.55,0,.19,.24,.19);
  part(turret,'diamond','#eadaa0',0,5.76,0,.105,.17,.105);
  for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const face=new T.Group();face.rotation.y=angle;turret.add(face);
    box(face,wood,0,4.07,.675,.31,.52,.085);
    box(face,'#d9bce3',0,4.07,.723,.228,.416,.041);
    box(face,wood,0,4.07,.754,.035,.43,.023);
  }
}

export function drawCottageEnvelope(root,extensions){
  const shell=[main,...Object.entries(homesteadLayout).flatMap(([id,room])=>extensions?.[id]?[{
    id,x0:room.x-room.halfWidth,x1:room.x+room.halfWidth,z0:room.z-room.halfDepth,z1:room.z+room.halfDepth,
    porch:room.join==='south',join:room.join
  }]:[])];
  const exterior=new T.Group(),canopy=new T.Group();
  exterior.name='Cottage exterior';canopy.name='Continuous cottage roof';
  root.add(exterior,canopy);
  for(const rect of shell) facade(exterior,rect,shell);
  const north=shell.filter(rect=>rect.join==='north');
  const west=shell.find(rect=>rect.join==='west'),east=shell.find(rect=>rect.join==='east');
  roofPlane(canopy,west?-2.87:main.x0-padding,east?2.87:main.x1+padding,main.z0-padding,main.z1+padding,{openNorth:north.length>0});
  for(const [a,b,side] of [[west?.x0-padding,main.x0,west],[main.x1,east?.x1+padding,east]]){
    if(side) roofPlane(canopy,a,b,side.z0-padding,side.z1+padding);
  }
  if(north.length){
    const rear=Math.min(...north.map(rect=>rect.z0));
    roofPlane(canopy,Math.min(...north.map(rect=>rect.x0))-padding,
      Math.max(...north.map(rect=>rect.x1))+padding,rear-padding,main.z0-padding,{openSouth:true});
  }
  if(west){
    const x=(west.x0+main.x0)/2;
    for(const z of [-1.22,-.41,.40]){
      box(canopy,wood,x,roofHeight(x)+.084,z,.86,.054,.64,0,.091);
      box(canopy,'#a8b7aa',x,roofHeight(x)+.119,z,.73,.027,.51,0,.091);
      box(canopy,wood,x,roofHeight(x)+.139,z,.052,.025,.51,0,.091);
    }
  }
  if(shell.some(rect=>rect.porch)) porch(canopy,shell);
  if(extensions?.wizardTower) tower(canopy);
  box(canopy,wood,1.86,3.63,-1.03,.56,1.64,.62);
  box(canopy,'#a67a78',1.86,4.47,-1.03,.73,.16,.79);
  return {
    canopy,
    dispose(){
      exterior.traverse(object=>{
        if(object.geometry?.userData.cottageEnvelope) object.geometry.dispose();
      });
    }
  };
}
