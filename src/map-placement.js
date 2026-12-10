import {townsByPlace,townPavement,regionalRoomsFor,regionalRoomById} from './town-data.js';
import {rooms,roomPoint} from './spirehaven-rooms.js';
import {silverrunWalls} from './silverrun.js';
import {geography} from './overworld.js';
import {wards} from './city-wards.js';
import {home,exteriorSpots,gardenOffsetX,homesteadLayout,porchRoofBounds} from './homestead.js';
import {aeriePortalsIn} from './aerie-portals.js';
import {realmRegions} from './horizons.js';
import {vowbellBounds,vowbellRealm,vowbellFootprints} from './vowbell.js';
import {dungeonEntrances} from './dungeons.js';
import {isSoutheast,jakartaBridges,southeast,southeastSightsIn,southeastStructures,southeastTrails} from './southeast.js';
import {sightApproach} from './southeast-discoveries.js';
import {routeMaps} from './southeast-routes.js';

export const valleyTrailLights=[[1.9,8],[-3.6,1],[2.3,-7],[-4.2,-13],[2,-20],[-22,-12],
  [-35,-15],[14,-5],[-25,56],[60,10],[-55,32],[13,60],[35,-44],[0,34],[-55,-34],[10,-48],[-17,-51],[43,31]];
export function horizonTrailLights(realm,places){
  if(realm==='hogwarts')return [[-3,12],[3,4],[-4,-5],[7,-3],[15,9],[-18,7]];
  return places.flatMap(({x,z})=>[[x+2.6,z+7],[x-4,z+2],[x+2.7,z-5]]);
}
export function aerieSailPosts({x,z}){
  return Array.from({length:6},(_,i)=>[x+Math.cos(i*2.4)*9.4,z+Math.sin(i*2.4)*8.1]);
}

export const valleyHouses=[
  [-8,-15,.1,'#aa788f','#ffe0a4',1.07],
  [7,-17,-.22,'#cc817d','#f9dcac',.91],
  [-3,-23,.14,'#6c9f9e','#ffda9d',.88],
  [-13,-8,.33,'#aa829c','#f4cba1',.72],
  [-28,-16,.31,'#8e789f','#fbe2af',.76],
  [-5,36,-.14,'#d49970','#ffdfad',.83],
  [36,-45,.24,'#8289ad','#e7d4aa',.74]
];

export function footprint({x,z,width,depth,yaw=0}){
  return {x,z,halfX:width/2,halfZ:depth/2,c:Math.cos(yaw),s:Math.sin(yaw)};
}

export function containsFootprint(area,x,z,margin=0){
  const dx=x-area.x,dz=z-area.z;
  return Math.abs(area.c*dx-area.s*dz)<=area.halfX+margin&&
    Math.abs(area.s*dx+area.c*dz)<=area.halfZ+margin;
}

export function overlapsFootprint(first,second,margin=0){
  const dx=second.x-first.x,dz=second.z-first.z;
  const radius=(area,x,z)=>area.halfX*Math.abs(area.c*x-area.s*z)+area.halfZ*Math.abs(area.s*x+area.c*z);
  for(const [x,z] of [[first.c,-first.s],[first.s,first.c],[second.c,-second.s],[second.s,second.c]]){
    const gap=Math.abs(dx*x+dz*z)-radius(first,x,z)-radius(second,x,z);
    if(gap>margin)return false;
  }
  return true;
}

function buildingFootprint(building){
  const {kind,width,depth}=building;
  // Floor, roof overhangs and the front step or market canopy reserve one continuous area.
  const forward=kind==='market'?.70:.33;
  const [x,z]=roomPoint({...building,yaw:building.yaw??0},0,forward);
  return footprint({...building,x,z,width:width+.64,depth:depth+2*forward+.64});
}

export function buildingFootprints(realm){
  const towns=Object.values(townsByPlace).filter(town=>town.realm===realm);
  const buildings=towns.flatMap(town=>town.buildings.map(buildingFootprint));
  for(const [,x,z,width,depth] of southeastStructures[realm]??[]) buildings.push(footprint({x,z,width,depth}));
  if(realm==='jakartacity')for(const [x,z] of jakartaBridges) buildings.push(footprint({x,z,width:8.5,depth:6.7}));
  const interiors=realm==='silverrun'?rooms:regionalRoomsFor(realm);
  for(const room of interiors){
    // A town shell and its cutaway interior share the same footprint.
    if(towns.some(town=>town.buildings.some(building=>regionalRoomById(building.stop?.id)===room)))continue;
    buildings.push(buildingFootprint(room));
  }
  if(realm==='valley'){
    for(const [x,z,yaw,,,size] of valleyHouses)buildings.push(footprint({x,z,yaw,width:6.05*size,depth:5.72*size}));
    buildings.push(footprint({...home,width:6.78,depth:5.15}));
    for(const room of Object.values(homesteadLayout))buildings.push(footprint({
      x:home.x+room.x,z:home.z+room.z,width:room.halfWidth*2+.45,depth:room.halfDepth*2+.45
    }));
  }
  return buildings;
}

function publicStructures(realm){
  if(realm===vowbellRealm)return vowbellFootprints.map(([x,z,width,depth])=>footprint({x,z,width,depth}));
  const caves=dungeonEntrances.filter(cave=>cave.realm===realm).map(cave=>{
    const [x,z]=roomPoint({...cave,yaw:cave.yaw??0},0,-1.7);
    return footprint({...cave,x,z,width:7.1,depth:6.7});
  });
  const gates=isSoutheast(realm)?[]:realm==='valley'?[[5,14]]:realm==='hogwarts'?[[-5,19]]:
    realmRegions(realm).map(([,place])=>place.gate??[place.x-6,place.z+6]);
  return [...caves,...gates.map(([x,z])=>footprint({x,z,width:3.26,depth:2.30}))];
}

export function portalFootprint({x,z}){
  return footprint({x,z:z+.53,width:3.18,depth:3.30});
}

const townZones=new Map();

function townBoundary(town){
  const areas=town.buildings.map(buildingFootprint);
  if(town.place==='village'){
    for(const [x,z,yaw,,,size] of valleyHouses.slice(0,5))
      areas.push(footprint({x,z,yaw,width:6.05*size,depth:5.72*size}));
    areas.push(footprint({x:0,z:10,width:18,depth:7}));
  }
  for(const [x,z,width,depth] of townPavement(town)) areas.push(footprint({x,z,width,depth}));
  const corners=areas.flatMap(a=>[-1,1].flatMap(i=>[-1,1].map(j=>{
    const u=i*(a.halfX+1.6),v=j*(a.halfZ+1.6);
    return [a.x+a.c*u+a.s*v,a.z-a.s*u+a.c*v];
  }))).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const half=points=>{
    const edge=[];
    for(const p of points){
      while(edge.length>=2&&cross(edge.at(-2),edge.at(-1),p)<=0) edge.pop();
      edge.push(p);
    }
    return edge.slice(0,-1);
  };
  return [...half(corners),...half(corners.toReversed())];
}

function safeZones(realm){
  if(townZones.has(realm)) return townZones.get(realm);
  const zones=Object.values(townsByPlace).filter(town=>town.realm===realm).map(townBoundary);
  const rectangle=(left,top,right,bottom)=>[[left,top],[right,top],[right,bottom],[left,bottom]];
  const {west,east,north,south}=silverrunWalls;
  if(realm==='silverrun') zones.push(rectangle(west,north,east,south));
  if(wards[realm]) zones.push(rectangle(-37,-24,36,35));
  if(southeast[realm]&&southeast[realm].style!=='coast') zones.push(rectangle(-20,-17,18,18));
  if(['kitchen','wharf'].includes(routeMaps[realm]?.kind)) zones.push(rectangle(-17,-15,17,14));
  if(realm==='silvercoast') zones.push(rectangle(-41,1,-17,24),rectangle(19,1,39,20));
  if(realm==='sky') for(const [,{x,z}] of realmRegions(realm)) zones.push(rectangle(x-6,z-8,x+6,z+5));
  if(realm==='holly') zones.push([[-30,-14],[-4,-27],[7,-28],[24,-6],[24,12],[-28,23],[-31,18]]);
  if(realm==='hogwarts') zones.push([[-26,-30],[23,-30],[24,8],[6,22],[-13,22],[-28,7]]);
  if(realm===vowbellRealm){
    const {rx,rz}=vowbellBounds;
    zones.push(rectangle(-rx,-rz,rx,rz));
  }
  townZones.set(realm,zones);
  return zones;
}

export function inTownSafeZone(realm,x,z,margin=0){
  return safeZones(realm).some(zone=>zone.every(([ax,az],index)=>{
    const [bx,bz]=zone[(index+1)%zone.length],dx=bx-ax,dz=bz-az;
    return dx*(z-az)-dz*(x-ax)>=-margin*Math.hypot(dx,dz);
  }));
}

export function findBanditCamp(realm,origin,walkable=()=>true,maxRadius=64,margin=3){
  const land=geography[realm];
  if(!land) return null;
  const valid=(x,z)=>Math.abs(x)<land.rx&&Math.abs(z)<land.rz&&
    !inTownSafeZone(realm,x,z,margin)&&walkable(x,z);
  if(valid(origin.x,origin.z)) return {x:origin.x,z:origin.z};
  for(let radius=1;radius<=maxRadius;radius++){
    const steps=Math.ceil(radius*Math.PI);
    for(let i=0;i<steps;i++){
      const angle=Math.PI*2*i/steps;
      const x=origin.x+Math.cos(angle)*radius,z=origin.z+Math.sin(angle)*radius;
      if(valid(x,z)) return {x,z};
    }
  }
  return null;
}

export function mapPlacements(realm){
  const buildings=[...buildingFootprints(realm),...publicStructures(realm)];
  const clearEndpoint=(id,endpoint,foundations)=>{
    const area=portalFootprint(endpoint);
    const neighbors=aeriePortalsIn(endpoint.realm).filter(portal=>portal.id!==id).map(portalFootprint);
    return [...foundations,...neighbors].every(solid=>!overlapsFootprint(area,solid,.24));
  };
  const portals=aeriePortalsIn(realm).filter(portal=>
    clearEndpoint(portal.id,portal,buildings)&&
    clearEndpoint(portal.id,portal.destination,[...buildingFootprints(portal.destination.realm),...publicStructures(portal.destination.realm)])
  ).map(portal=>({...portal,area:portalFootprint(portal)}));
  const trailArea=({x,z,inward})=>footprint({x:x+inward[0]*2,z:z+inward[1]*2,
    width:4.7,depth:7.6,yaw:Math.atan2(...inward)});
  const trails=southeastTrails(realm).map(trail=>({...trail,area:trailArea(trail)}));
  const sights=southeastSightsIn(realm).map(sight=>{
    const {yaw}=sight;
    const [x,z]=sightApproach(sight,yaw,.9);
    const [lookX,lookZ]=sightApproach(sight,yaw,9);
    return {sight,area:footprint({x,z,width:6.5,depth:7.25,yaw}),
      solid:footprint({...sight,width:5.54,depth:4.22}),
      sightline:footprint({x:lookX,z:lookZ,width:4.4,depth:10.5,yaw})};
  });
  const cottageGround=realm==='valley'?[
    footprint({x:19.5+gardenOffsetX,z:22.95,width:5.05,depth:8.20}),
    footprint({x:home.x,z:home.z+4.0,width:1.55,depth:4.20}),
    footprint({x:home.x,z:home.z+(porchRoofBounds.z0+porchRoofBounds.z1)/2,
      width:porchRoofBounds.x1-porchRoofBounds.x0,depth:porchRoofBounds.z1-porchRoofBounds.z0}),
    footprint({x:home.sign[0],z:home.sign[1],width:1.3,depth:1.1}),
    ...exteriorSpots.filter(spot=>!spot.mount).map(({x,z})=>footprint({x:home.x+x,z:home.z+z,width:1.65,depth:1.65}))
  ]:[];
  const surfaces=[...buildings,...cottageGround,...portals.map(portal=>portal.area),...trails.map(trail=>trail.area),...sights.map(entry=>entry.area)];
  const paved=Object.values(townsByPlace).filter(town=>town.realm===realm).flatMap(townPavement)
    .map(([x,z,width,depth])=>footprint({x,z,width,depth}));
  const scenery=[...surfaces,...paved,...sights.map(entry=>entry.sightline)];
  return {
    portals,trails,sights,
    clearPortalSite:area=>scenery.every(solid=>!overlapsFootprint(area,solid,.43)),
    clearBuildings:(x,z,margin=0)=>!buildings.some(area=>containsFootprint(area,x,z,margin)),
    clearSights:(x,z)=>sights.every(({solid})=>!containsFootprint(solid,x,z)),
    clearScenery:(x,z,margin=.30)=>!scenery.some(area=>containsFootprint(area,x,z,margin)),
    clearPortal:(x,z,margin=0)=>!portals.some(({area})=>containsFootprint(area,x,z,margin)),
    clearConstruction:(x,z,size)=>!surfaces.some(area=>overlapsFootprint(footprint({x,z,width:size,depth:size}),area,.12))
  };
}

export function reserveKartPads(placement,areas){
  return {...placement,
    clearScenery:(x,z,margin=.3)=>placement.clearScenery(x,z,margin)&&
      areas.every(area=>!containsFootprint(area,x,z,margin+.12)),
    clearConstruction:(x,z,size)=>placement.clearConstruction(x,z,size)&&areas.every(area=>
      !overlapsFootprint(footprint({x,z,width:size,depth:size}),area,.12))
  };
}
