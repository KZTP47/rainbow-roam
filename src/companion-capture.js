import {species,wildlife} from './content.js';
import {christmasClaimed,christmasPetDays} from './christmas.js';
import {routeFriendHomes} from './route-epics.js';
import {routeDistricts,routeLinks,routeMaps} from './southeast-routes.js';

export const starterFriends=['pearly','peach','dewbutton'];

const valley={
  mint:'pearly',moss:'mint',dawn:'pearly',ember:'dawn',
  ripple:'peach',dew:'ripple',thimble:'moss',nebula:'thimble',
  lanternbell:'dew',pennyglide:'lanternbell'
};
const realmMentors={
  valley:'mint',woods:'moss',frost:'dew',coast:'ripple',delta:'ripple',
  heath:'mint',cinder:'ember',reef:'dew',verdigris:'thimble',orchards:'dawn',
  sky:'nebula',holly:'dawn',hogwarts:'thimble'
};
let prerequisites;

function buildPrerequisites(){
  const rules={...valley},last={};
  for(const [id,,,,realm='valley'] of wildlife){
    if(starterFriends.includes(id)||Object.hasOwn(rules,id)||Object.hasOwn(routeFriendHomes,id)) continue;
    const habitat=realm==='valley'?realm+':'+species[id].place:realm;
    rules[id]=last[habitat]??realmMentors[realm]??'moss';
    last[habitat]=id;
  }

  // Grow one catch order per island along actual routes, starting at its junction.
  const companionsByMap=Object.fromEntries(Object.entries(routeFriendHomes).map(([id,map])=>[map,id]));
  const neighbors=new Map();
  for(const [a,,,b] of routeLinks){
    if(!routeMaps[a]||routeMaps[a].group!==routeMaps[b]?.group) continue;
    if(!neighbors.has(a)) neighbors.set(a,[]);
    if(!neighbors.has(b)) neighbors.set(b,[]);
    neighbors.get(a).push(b);neighbors.get(b).push(a);
  }
  for(const [district,{junction}] of Object.entries(routeDistricts)){
    const queue=[junction];
    const seen=new Set(queue);
    rules[companionsByMap[junction]]=last[district]??'thimble';
    for(const map of queue){
      for(const neighbor of neighbors.get(map)??[]){
        if(seen.has(neighbor)) continue;
        seen.add(neighbor);queue.push(neighbor);
        rules[companionsByMap[neighbor]]=companionsByMap[map];
      }
    }
  }

  let previous='dawn';
  for(const [id] of Object.entries(christmasPetDays).sort((a,b)=>a[1]-b[1])){
    rules[id]=previous;
    previous=id;
  }
  return rules;
}

export function companionRequirement(state,id){
  if(!Object.hasOwn(species,id)) return null;
  prerequisites??=buildPrerequisites();
  const pet=species[id];
  const starter=starterFriends.includes(id);
  const prerequisite=starter?null:prerequisites[id]??'moss';
  const count=pet.trust+(starter?0:2);
  const progress=Math.min(count,state.bonds?.[id]??0);
  const remaining=count-progress;
  const stock=state.inventory?.[pet.favorite]??0;
  const day=Object.hasOwn(christmasPetDays,id)?christmasPetDays[id]:null;
  const invited=!day||Object.keys(state.christmas??{}).some(year=>christmasClaimed(state,year,day));
  const ready=!prerequisite||state.companions.includes(prerequisite);
  return {starter,prerequisite,count,progress,remaining,stock,item:pet.favorite,ready,day,invited};
}

export function offerCompanion(state,id,{all=false}={}){
  const requirement=companionRequirement(state,id);
  if(!requirement||state.companions.includes(id)) return null;
  const {ready,invited,count,remaining,stock,item,progress,starter}=requirement;
  if(!ready||!invited) return {...requirement,status:'locked'};
  const cost=all?(starter?0:remaining):Math.min(1,remaining);
  if(stock<cost) return {...requirement,status:'stock',cost};
  if(cost) state.inventory[item]-=cost;
  const trust=all?count:progress+cost;
  state.bonds[id]=trust;
  if(trust<count) return {...requirement,status:'partial',progress:trust};
  state.companions.push(id);
  return {...requirement,status:'joined',progress:trust};
}
