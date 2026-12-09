import {dungeonCell,dungeonDistanceField} from './dungeons.js';

// Keep people and workstations in reachable courts, off trail mouths and standing routes.
export function southeastStandingPoints(life, entry, clear, trails){
  const occupied=[];
  const excluded=trails.flatMap(({x,z,arrival})=>[[x,z],arrival]);
  const stand=(x,z,gap,inside)=>clear(x,z,inside)&&
    excluded.every(([px,pz])=>Math.hypot(px-x,pz-z)>3.2)&&
    occupied.every(([px,pz])=>Math.hypot(px-x,pz-z)>=gap);
  function reserve(anchor,phase,inside=false){
    const search=(gap)=>{
      for(let radius=0;radius<=32;radius+=1.3){
        const samples=radius===0?1:Math.max(8,Math.ceil(radius*2.7));
        for(let i=0;i<samples;i++){
          const angle=phase+i*2*Math.PI/samples;
          const x=anchor[0]+radius*Math.cos(angle),z=anchor[1]+radius*Math.sin(angle);
          if(stand(x,z,gap,inside))return [x,z];
        }
      }
      return null;
    };
    const position=search(2.2)??search(1.05);
    if(position)occupied.push(position);
    return position;
  }
  const scale=life.residents.length>10?23:life.residents.length>5?13:7;
  const residents=life.residents.flatMap((data,i)=>{
    const angle=i*2.39996323;
    const spread=data.game&&(i===0||!life.residents[0].game)?4.2:scale*(.48+(i%4)*.17);
    const point=reserve(data.at??[entry[0]+spread*Math.cos(angle),entry[1]+spread*Math.sin(angle)],angle);
    return point?[{...data,x:point[0],z:point[1]}]:[];
  });
  const steps=life.activity.steps.map((step,i)=>{
    const angle=(i*2.39996323)+2.1, distance=Math.min(scale+3,8+i*5);
    return reserve(step.at??[entry[0]+Math.cos(angle)*distance,entry[1]+Math.sin(angle)*distance],angle,step.fx==='windfall');
  });
  return {residents,steps};
}

export function southeastFlightCourse(realm,stations,height){
  if(!['sunwash','trail-the-red-sail-landing'].includes(realm)||!stations[0]||!stations[1])return null;
  const [a,b]=stations,[dx,dz]=[b[0]-a[0],b[1]-a[1]];
  const length=Math.hypot(dx,dz);
  if(length<3)return null;
  const side=[-dz/length,dx/length],bend=Math.min(5,length*.19);
  const gates=[[.21,bend,4.2],[.52,-bend*.5,7.2],[.81,0,4.6]].map(([t,offset,rise])=>{
    const x=a[0]+dx*t+side[0]*offset,z=a[1]+dz*t+side[1]*offset;
    return {x,z,y:height(x,z)+rise};
  });
  return {gates,yaw:Math.atan2(dx,dz)};
}

const activityWildlife={
  'trail-pipwheel-lane':[['saffronskip',2,1.8],['saffronskip',2,2.1]],
  'trail-windfall-shed':[['quincequill',2,.32]],
  coralsteps:[['tideribbon',1,1.5]],
  'trail-crimson-fan-point':[['tideribbon',1,1.3]],
  tideglass:[['glasshopper',2,.70]],
  'trail-mirror-rock':[['glasshopper',2,.70]],
  fairycity:[['silkbell',1,2.2],['silkbell',1,1.9],['threadfawn',2,.56]],
  darkdungeonforest:[['umbrawick',1,1.7],['umbrawick',1,1.9]],
  'trail-the-night-basin':[['umbrawick',1,1.4]]
};

export function southeastActivityWildlife(realm){
  return activityWildlife[realm]??[];
}

const cardinal=[[1,0],[0,1],[-1,0],[0,-1]];

export function burrowCamp(layout){
  const entryField=dungeonDistanceField(layout,layout.entry);
  const reserved=new Set([
    layout.entry,layout.exit,layout.descent,layout.returnPassage,layout.puzzle?.approach,
    layout.puzzle?.gate,layout.inscription?.cell,layout.tower,
    ...layout.chests.map(chest=>chest.cell),...layout.enemies.map(enemy=>enemy.cell)
  ].filter(Boolean).map(cell=>cell.index));
  const candidates=layout.tiles.filter(cell=>cell&&entryField[cell.index]>=2&&!cell.flooded&&!reserved.has(cell.index));
  const score=cell=>{
    const exits=cardinal.filter(([dx,dz])=>dungeonCell(layout,cell.x+dx,cell.z+dz)).length;
    return Math.abs(entryField[cell.index]-4)*2+exits;
  };
  return candidates.sort((a,b)=>score(a)-score(b)||a.index-b.index)[0]??null;
}
