import {regions,regionAt,species,villagers,wildlife} from './content.js';
import {atlas,homeland} from './horizons.js';
import {storyChapters} from './story-trails.js';
import {stops,trails} from './town-trails.js';
import {regionalRoomsFor} from './town-data.js';
import {undertowFriends} from './undertow-reef.js';
import {routeMaps} from './southeast-routes.js';
import {localEpics} from './route-epics.js';

const realmOf=id=>regions[id].realm??homeland;
const questGroups=Object.groupBy(villagers.filter(v=>!v.epic),v=>v.region??regionAt(v.x,v.z,v.realm));
const roomGroups=Object.groupBy(Object.keys(atlas).flatMap(regionalRoomsFor).filter(room=>room.activity),room=>room.place);
const localPets=new Map(Object.keys(regions).map(place=>[place,new Set()]));
for(const [id,x,z,,realm] of wildlife)localPets.get(regionAt(x,z,realm)).add(id);
for(const [id] of undertowFriends)localPets.get('corsairCove').add(id);
for(const [id,{forage,familiar}] of Object.entries(routeMaps)){
  localPets.get(id).add(forage).add(familiar);
}

const catalogs=Object.entries(regions).map(([id,place])=>{
  const realm=realmOf(id),trail=trails[realm];
  const quests=[
    ...(routeMaps[id]?[{name:place.sight.name,type:'Field note',key:id,field:'stamp',target:true}]:[]),
    ...(storyChapters[id]??[]).map(story=>({name:story.title.split(' · ')[0],type:'Story trail',key:story.id,field:'stories',target:story.steps.length})),
    ...(questGroups[id]??[]).map(v=>({name:v.quest,type:'Villager quest',key:v.id,field:'quests',target:'done'})),
    ...(localEpics[id]??[]).map(quest=>({name:quest.title,type:'Epic Quest',key:quest.id,field:'epics',target:quest.steps.length})),
    ...(trail&&atlas[realm].entry===id?[{name:trail.title,type:'Town mystery',key:realm,field:'trails',target:stops.length}]:[]),
    ...(roomGroups[id]??[]).map(room=>({name:room.activity.title,type:room.kind==='workshop'?'Commission':'Local activity',
      key:room.id,field:'roomActivities',target:room.activity.steps.length}))
  ];
  return {id,place,realm,quests,pets:[...localPets.get(id)]};
});

function count(entries){
  const done=entries.filter(entry=>entry.done).length;
  return {done,total:entries.length,remaining:entries.length-done,entries};
}

export function regionalProgress(state,realm){
  const befriended=new Set(state.companions);
  const local=catalogs.filter(place=>place.realm===realm);
  const locations=local.map(({id,place,quests,pets})=>({
    id,name:place.name,color:place.color,discovered:state.discoveries.includes(id),
    quests:count(quests.map(quest=>{
      const progress=state[quest.field]?.[quest.key];
      return {name:quest.name,type:quest.type,done:(quest.field==='epics'?progress?.step:progress)===quest.target};
    })),
    pets:count(pets.map(id=>({id,name:species[id].name,done:befriended.has(id)})))
  }));
  const quests=count(locations.flatMap(location=>location.quests.entries));
  const pets=count([...new Map(locations.flatMap(location=>location.pets.entries).map(pet=>[pet.id,pet])).values()]);
  return {name:atlas[realm].name,quests,pets,locations};
}
