import {townsByPlace} from './town-data.js';
import {wards} from './city-wards.js';
import {marketStalls} from './market.js';
import {silverrunPlaces} from './silverrun.js';
import {silvercoastPlaces} from './silvercoast.js';

const extraSettlements=[
  ...Object.entries(silverrunPlaces).map(([id,place])=>({id,realm:'silverrun',x:place.x,z:place.z})),
  ...Object.entries(silvercoastPlaces).map(([id,place])=>({id,realm:'silvercoast',x:place.x,z:place.z})),
  ...Object.entries(wards).map(([realm,{place}])=>({id:place,realm,x:3.3,z:8.8}))
];

// Use the hall forecourt in towns and the lane near the counter at smaller trading stops.
export const santaStops=[
  ...Object.values(townsByPlace).map(town=>{
    if(town.place==='village') return {id:town.place,realm:town.realm,x:4,z:6.5};
    const {stop,yaw}=town.buildings.find(building=>building.kind==='hall');
    return {id:town.place,realm:town.realm,
      x:stop.x+Math.sin(yaw)*2.8+Math.cos(yaw)*2.9,
      z:stop.z+Math.cos(yaw)*2.8-Math.sin(yaw)*2.9};
  }),
  ...extraSettlements,
  ...marketStalls().filter(stall=>!Object.hasOwn(townsByPlace,stall.place))
    .map(stall=>({id:stall.place,realm:stall.realm,x:stall.x+1.4,z:stall.z+3.1}))
];

export function santaPosition(stop,isClear){
  const {x,z}=stop;
  if(isClear(x,z)) return [x,z];
  for(let radius=1;radius<=10;radius++){
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6,px=x+Math.sin(angle)*radius,pz=z+Math.cos(angle)*radius;
      if(isClear(px,pz)) return [px,pz];
    }
  }
  return null;
}
