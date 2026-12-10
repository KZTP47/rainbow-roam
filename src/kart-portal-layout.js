import {atlas,realmRegions} from './horizons.js';
import {regions,resourceSpots,villagers,wildlife} from './content.js';
import {paths} from './map-data.js';
import {routeLines} from './cartography.js';
import {townsByPlace} from './town-data.js';
import {marketStalls} from './market.js';
import {santaStops} from './christmas-stops.js';
import {aerieSailPosts,horizonTrailLights,valleyTrailLights} from './map-placement.js';

const extraTowns={
  silverrun:['spirehaven','millbrook'],silvercoast:['saltwick','corsairCove'],
  dyeward:['dyecourt'],cooperward:['hoopmarket'],starward:['starwalk']
};
// Hand-checked pullouts in districts where the scene adds local structures.
const townPullouts={
  village:[-7.08,10.09,1.52],
  heatherpost:[-30.42462,14.57538,1.44699],
  embercross:[-30.42462,14.57538,1.44699],
  pearlbreak:[-30.42462,14.57538,1.44699],
  saltbannertown:[-2,27.5,Math.PI],
  books:[-28.26744,-4.4812,1.6946],
  waterveil:[18.11529,23.17054,-1.75445],
  auroraglass:[-63,-45,Math.PI],
  lanternroot:[-191,142,Math.PI],
  sunspindle:[133,127,Math.PI],
  pearlfoam:[-194,257,Math.PI],
  owlpost:[-41,284,Math.PI],
  jadegale:[234,147,Math.PI],
  spirehaven:[4.31783,36.53885,Math.PI/2],
  millbrook:[-10,-19,Math.PI],
  saltwick:[-34.77798,.35943,Math.PI/2],
  corsairCove:[23.01118,9.66658,Math.PI/2],
  hollyworkshop:[-7.42462,-7.42462,-1.00025]
};

const valleyFeatures=[
  [-2.3,1,1.35],[17.95,-4,2.4],[5,14,2.6],[7,19,2.4],[-5,17,1.9],
  [-6.9,4,2.2],[8,-4,2.1],[-14,5,2],[-8,-3,1.75]
];
const grounds={half:1.88,rear:-.72,front:2.55};
const roadWidths={silverrun:2.72,silvercoast:2.80,hogwarts:3.58,holly:2.72,
  dyeward:3.68,cooperward:3.68,starward:3.68,sky:2.68};
const layouts=new Map();
const terrainLayouts=new WeakMap();
const sq=n=>n*n;

export function kartPortalTowns(realm){
  if(realm==='vowbell'||realm.startsWith('trail-')||!atlas[realm])return [];
  const physical=Object.values(townsByPlace).filter(town=>town.realm===realm)
    .map(town=>({id:town.place,center:town.center}));
  const extras=realm==='sky'?realmRegions(realm).map(([id])=>id):
    extraTowns[realm]??(physical.length?[]:[atlas[realm].entry]);
  return [...physical,...extras.flatMap(id=>{
    const here=regions[id]??(extras.length===1?regions[atlas[realm].entry]:null);
    return here?[{id,center:[here.x,here.z]}]:[];
  })].filter((point,i,all)=>all.findIndex(other=>other.id===point.id)===i);
}

export function kartPadPoint(gate,side,front){
  const c=Math.cos(gate.facing),s=Math.sin(gate.facing);
  return [gate.x+c*side+s*front,gate.z-s*side+c*front];
}

export function kartPadFootprint(gate,margin=0){
  const [x,z]=kartPadPoint(gate,0,(grounds.front+grounds.rear)/2);
  return {x,z,halfX:grounds.half+margin,halfZ:(grounds.front-grounds.rear)/2+margin,
    c:Math.cos(gate.facing),s:Math.sin(gate.facing)};
}

export function kartPadContains(gate,x,z,margin=0){
  const box=kartPadFootprint(gate);
  const dx=x-box.x,dz=z-box.z;
  return Math.abs(dx*box.c-dz*box.s)<box.halfX+margin&&Math.abs(dx*box.s+dz*box.c)<box.halfZ+margin;
}

function roadLayout(realm,landRoad){
  const cached=landRoad?terrainLayouts.get(landRoad):layouts.get(realm);
  if(cached)return cached;
  const places=realmRegions(realm).map(([,p])=>p);
  const width=roadWidths[realm]??(landRoad?3.11:2.33);
  const routes=realm==='valley'?paths:realm==='sky'?[]:routeLines(realm);
  const segments=routes.flatMap(route=>route.slice(1).map(([bx,bz],i)=>{
    const [ax,az]=route[i],dx=bx-ax,dz=bz-az;
    return {ax,az,dx,dz,length:dx*dx+dz*dz};
  })).filter(road=>road.length>0);
  const marks=places.flatMap(place=>[...(place.marker?[[...place.marker,1.95]]:[]),
    ...(place.travel?[[...place.travel,2.05]]:[]),
    ...(realm==='valley'?[]:[[...(place.gate??[place.x-6,place.z+6]),2.4]])]);
  for(const {x,z} of marketStalls(realm))marks.push([x,z,2.35]);
  for(const stop of santaStops)if(stop.realm===realm)marks.push([stop.x,stop.z,1.9]);
  if(realm==='valley'){
    marks.push(...valleyFeatures,...valleyTrailLights.map(([x,z])=>[x,z,.88]));
    for(const [,x,z] of resourceSpots)marks.push([x,z,1.25]);
  }
  if(realm!=='valley')marks.push(...horizonTrailLights(realm,places).map(([x,z])=>[x,z,.88]));
  if(realm==='sky')marks.push(...aerieSailPosts(places[0]).map(([x,z])=>[x+1.6,z,2.1]));
  for(const [,x,z,r,owner='valley'] of wildlife)if(owner===realm)marks.push([x,z,.88+Math.min(1.25,r??0)]);
  for(const entry of villagers){
    if((entry.realm??'valley')===realm&&Number.isFinite(entry.x)&&Number.isFinite(entry.z))
      marks.push([entry.x,entry.z,1.38]);
  }
  function nearest(x,z){
    let best=null,dist=Infinity;
    for(const {ax,az,dx,dz,length} of segments){
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/length));
      const px=ax+dx*t,pz=az+dz*t,gap=sq(x-px)+sq(z-pz);
      if(gap<dist){best=[px,pz];dist=gap;}
    }
    if(realm==='sky'){
      for(const here of places){
        const a=Math.atan2(z-here.z,x-here.x),r=11.5+Math.sin(a*3)*1.1;
        const px=here.x+Math.cos(a)*r,pz=here.z+Math.sin(a)*r,gap=sq(x-px)+sq(z-pz);
        if(gap<dist){best=[px,pz];dist=gap;}
      }
    }
    return {point:best,distance:Math.sqrt(dist)};
  }
  const layout={nearest,width,marks,clear(x,z){
    if(landRoad&&landRoad(x,z)<2.78)return false;
    if(realm==='silverrun'&&Math.abs(x-13)<12.20&&Math.abs(z-14)<8.6)return false;
    if(realm==='hogwarts'&&Math.abs(x)<11.9&&z>-30.2&&z<-6.8)return false;
    return nearest(x,z).distance>=width;
  }};
  if(landRoad)terrainLayouts.set(landRoad,layout);
  else layouts.set(realm,layout);
  return layout;
}

const padGrid=Array.from({length:7},(_,i)=>grounds.rear+(grounds.front-grounds.rear)*i/6)
  .flatMap(front=>[-grounds.half,-1.34,-.67,0,.67,1.34,grounds.half].map(side=>[side,front]));

export function validKartPortalSite(realm,gate,clear,height,placements,landRoad){
  const road=roadLayout(realm,landRoad),area=kartPadFootprint(gate);
  if(placements.clearPortalSite&&!placements.clearPortalSite(area))return false;
  if(road.marks.some(([x,z,r])=>kartPadContains(gate,x,z,r)))return false;
  const pad=padGrid.map(([side,front])=>kartPadPoint(gate,side,front));
  if(!pad.every(([x,z])=>road.clear(x,z)&&clear(x,z)&&
    (!placements.clearPortalSite?placements.clearScenery(x,z,.20):true)))return false;
  const samples=pad.map(([x,z])=>height(x,z));
  if(!samples.every(Number.isFinite)||Math.max(...samples)-Math.min(...samples)>.93)return false;
  return padGrid.filter(([side])=>Math.abs(side)<.68).every(([side,front])=>{
    const [x,z]=kartPadPoint(gate,side,front);
    return Math.abs(height(x,z)-gate.y)<.64;
  });
}

export function rankedKartPortalSites(realm,site,clear,height,placements,already=[],landRoad){
  const [x0,z0]=site.center,road=roadLayout(realm,landRoad),options=[];
  const freeOfGates=(x,z)=>already.every(other=>Math.hypot(other.x-x,other.z-z)>=8.7);
  const preferred=townPullouts[site.id];
  if(preferred){
    const [x,z,facing]=preferred,gate={id:site.id,x,y:height(x,z),z,facing};
    if(freeOfGates(x,z)&&validKartPortalSite(realm,gate,clear,height,placements,landRoad))
      options.push({gate,score:-1});
  }

  const offset=realm==='valley'?Math.PI/8:0;
  for(const radius of [10.5,12,14,16,18.5,21,24,27,30,34,38,7.8,6]){
    for(let i=0;i<32;i++){
      const angle=(i*13%32)*Math.PI/16+offset,x=x0+Math.sin(angle)*radius,z=z0+Math.cos(angle)*radius;
      const y=height(x,z);
      if(!Number.isFinite(y)||!clear(x,z)||!freeOfGates(x,z))continue;
      const nearest=road.nearest(x,z),orientation=nearest.point?Math.atan2(nearest.point[0]-x,nearest.point[1]-z):angle+Math.PI;
      if(nearest.distance<road.width+2.55)continue;
      const distancePenalty=nearest.distance>20?(nearest.distance-20)*.4:0;
      const score=radius+Math.abs(nearest.distance-7.5)*.81+distancePenalty;
      for(const turn of [0,.38,-.38,.73,-.73]){
        const gate={id:site.id,x,y,z,facing:orientation+turn};
        if(!validKartPortalSite(realm,gate,clear,height,placements,landRoad))continue;
        options.push({gate,score:score+Math.abs(turn)*2.1});
        break;
      }
    }
  }
  return options.sort((a,b)=>a.score-b.score).map(entry=>entry.gate);
}

export function kartPortalSites(realm,clear,height,placements,landRoad){
  const gates=[];
  for(const site of kartPortalTowns(realm)){
    const gate=rankedKartPortalSites(realm,site,clear,height,placements,gates,landRoad)[0];
    if(gate)gates.push(gate);
  }
  return gates;
}
