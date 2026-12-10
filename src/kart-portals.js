import * as T from 'three';
import {townsByPlace} from './town-data.js';
import {part,branch,material} from './models.js';
import {atlas,realmRegions} from './horizons.js';
import {regions} from './content.js';

const plotExtra={
  vowbell:['vowbellQuay'],silverrun:['spirehaven','millbrook'],silvercoast:['saltwick','corsairCove'],
  dyeward:['dyecourt'],cooperward:['hoopmarket'],starward:['starwalk']
};
export function kartPortalTowns(realm){
  if(realm.startsWith('trail-')||!atlas[realm])return [];
  const physical=Object.values(townsByPlace).filter(town=>town.realm===realm)
    .map(town=>({id:town.place,center:town.center}));
  const extras=realm==='sky'?realmRegions(realm).map(([id])=>id):
    plotExtra[realm]??(physical.length?[]:[atlas[realm].entry]);
  return [...physical,...extras.flatMap(id=>{
    const here=regions[id]??(extras.length===1?regions[atlas[realm].entry]:null);
    return here?[{id,center:[here.x,here.z]}]:[];
  })].filter((point,i,all)=>all.findIndex(other=>other.id===point.id)===i);
}

function decide(site,clear,height,placements,already){
  const [x0,z0]=site.center;
  for(const radius of [10.5,13,16,19,23,27,6.5]){
    for(let i=0;i<16;i++){
      const angle=(i*5%16)*Math.PI/8,x=x0+Math.sin(angle)*radius,z=z0+Math.cos(angle)*radius;
      const facing=angle+Math.PI,y=height(x,z);
      if(!Number.isFinite(y)||already.some(gate=>Math.hypot(gate.x-x,gate.z-z)<9))continue;
      if(!placements.clearBuildings(x,z,2.1)||!placements.clearScenery(x,z,1.05))continue;
      const valid=[[-1.42,0],[1.42,0],[0,0],[0,1.7],[0,3.0],[-.75,1.7],[.75,1.7]].every(([side,front])=>{
        const px=x+Math.sin(facing)*front+Math.cos(facing)*side;
        const pz=z+Math.cos(facing)*front-Math.sin(facing)*side;
        return clear(px,pz)&&Math.abs(height(px,pz)-y)<.62;
      });
      if(valid)return {id:site.id,x,y,z,facing};
    }
  }
  return null;
}

function art(gate){
  const group=new T.Group();
  group.position.set(gate.x,gate.y,gate.z);group.rotation.y=gate.facing;
  const frame='#51234f',accent='#ec4e87',gold='#ffd77d';
  const neon=material('#61ecf6',{emissive:'#16bacb',emissiveIntensity:.7});
  for(const side of [-1,1]){
    const x=side*1.41;
    part(group,'cyl',frame,x,.14,0,.39,.27,.39);
    part(group,'cube',accent,x,1.37,0,.49,2.76,.50);
    part(group,'cube',gold,x,2.58,0,.58,.13,.56);
    part(group,'cyl',neon,x,1.48,.275,.032,1.68,.035);
    part(group,'diamond',neon,x,2.91,0,.19,.28,.19);
    branch(group,frame,[x,2.63,0],[side*.87,3.36,0],.18);
  }
  part(group,'cube',frame,0,3.36,0,1.92,.58,.24);
  for(let i=0;i<10;i++)for(let row=0;row<2;row++)
    part(group,'cube',(i+row)%2?'#fff6d8':'#433148',(i-4.5)*.177,3.23+row*.18,.137,.174,.178,.038);
  const board=document.createElement('canvas');board.width=512;board.height=114;
  const ctx=board.getContext('2d');
  ctx.fillStyle=frame;ctx.fillRect(0,0,512,114);ctx.strokeStyle=gold;ctx.lineWidth=7;ctx.strokeRect(5,5,502,104);
  ctx.fillStyle='#ffedb4';ctx.font='800 44px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('KART COAST',256,55);
  const texture=new T.CanvasTexture(board);texture.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(new T.PlaneGeometry(1.86,.42),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
  label.position.set(0,3.72,.016);group.add(label);
  const floor=new T.Mesh(new T.PlaneGeometry(2.54,1.75),new T.MeshBasicMaterial({color:'#3e3263',
    transparent:true,opacity:.76,side:T.DoubleSide}));
  floor.rotation.x=-Math.PI*.5;floor.position.set(0,.049,1.0);group.add(floor);
  for(let i=0;i<4;i++)for(const side of [-1,1]){
    part(group,'cube',neon,side*(.84-i*.18),.064,1.73-i*.37,.39,.026,.097).rotation.y=side*.51;
  }
  const glaze=new T.Mesh(new T.RingGeometry(.59,.626,40),new T.MeshBasicMaterial({color:'#94ffeb',side:T.DoubleSide,
    transparent:true,opacity:.88}));
  glaze.position.y=1.58;group.add(glaze);
  return {group,glaze};
}

export function kartPortalSites(realm,clear,height,placements){
  const gates=[];
  for(const site of kartPortalTowns(realm)){
    const gate=decide(site,clear,height,placements,gates);
    if(gate)gates.push(gate);
  }
  return gates;
}

export function installKartPortals(scene,realm,clear,height,placements){
  const gates=kartPortalSites(realm,clear,height,placements).map(gate=>{
    const model=art(gate);scene.add(model.group);
    return {...gate,...model};
  });
  const active=gates.length>0;
  return {gates,
    near(x,z){return active?gates.find(gate=>Math.hypot(x-gate.x,z-gate.z)<2.55):null;},
    blocks(x,z){
      return active&&gates.some(gate=>[-1.41,1.41].some(side=>
        Math.hypot(x-gate.x-Math.cos(gate.facing)*side,z-gate.z+Math.sin(gate.facing)*side)<.48));
    },
    update(time){
      for(const {glaze} of gates){
        const phase=time*2.35;
        glaze.material.opacity=.55+Math.sin(phase)*.31;
        glaze.rotation.y=Math.sin(phase*.67)*.32;
        glaze.scale.setScalar(1+Math.sin(phase)*.12);
      }
    }
  };
}
