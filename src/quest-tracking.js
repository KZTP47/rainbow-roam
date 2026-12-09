import {companionRequirement} from './companion-capture.js';
import {items,recipes,regions,species,villagers,wildlife,questReady} from './content.js';
import {atlas,homeland,spells} from './horizons.js';
import {closest,findItemTarget} from './item-tracking.js';
import {findBanditCamp} from './map-placement.js';
import {BANDITS} from './combat.js';
import {dungeonEntrances} from './dungeons.js';
import {cavePoints} from './adventure-doors.js';
import {christmasDate,christmasPetDays} from './christmas.js';
import {tidesMaps} from './tides-atlas.js';
import {burrows} from './southeast.js';
import {santaStops} from './christmas-stops.js';

const people=new Map(villagers.filter(npc=>!npc.epic).map(npc=>[npc.id,npc]));
const creatures=new Map(wildlife.map(([id,x,z,,realm=homeland])=>[id,{realm,x,z}]));

export function mapDestination(id){
  if(typeof id!=='string') return null;
  if(Object.hasOwn(tidesMaps,id)&&tidesMaps[id].floor){
    const cave=dungeonEntrances.find(entry=>entry.id===burrows);
    const [x,z]=cavePoints(cave,0,1.42);
    return {id,kind:'map',realm:cave.realm,x,z,label:'Lantern Burrows entrance',name:tidesMaps[id].name,
      floor:tidesMaps[id].floor,note:'Enter at Rootgate Clearing and follow the sealed passages'};
  }
  const place=Object.hasOwn(atlas,id)?regions[atlas[id].entry]:Object.hasOwn(regions,id)?regions[id]:null;
  if(!place) return null;
  const [x,z]=place.travel??[place.x,place.z];
  const name=Object.hasOwn(atlas,id)?atlas[id].name:place.name;
  return {id,realm:place.realm??homeland,x,z,name,kind:'map',label:name};
}

export function trackingSelection(state){
  const destination=mapDestination(state.trackingMap);
  if(destination) return {id:destination.id,kind:'map',title:destination.name};
  const quest=people.get(state.trackingQuest);
  if(quest&&state.quests[quest.id]!=='done') return {id:quest.id,kind:'quest',title:quest.quest};
  const id=state.trackingItem;
  if(Object.hasOwn(items,id)) return {id,kind:'item',title:items[id][0]};
  const friend=state.trackingFriend;
  if(canTrackFriend(state,friend)) return {id:friend,kind:'friend',title:species[friend]?.name??'Missing friend'};
  const bounty=BANDITS.find(wanted=>wanted.id===state.bounties.target);
  return bounty?{id:bounty.id,kind:'bounty',title:bounty.name}:null;
}

export function canTrackFriend(state,id){
  if(typeof id!=='string') return false;
  if(state.bounties.abducted?.pet===id) return true;
  return !state.companions.includes(id)&&(creatures.has(id)||species[id]?.reefIcon||
    (Object.hasOwn(christmasPetDays,id)&&christmasDate().active));
}

export function findFriendTarget(state,id,{creature,santa,camp}={}){
  if(!canTrackFriend(state,id)) return null;
  const name=species[id]?.name??'your friend';
  const missing=state.bounties.abducted;
  if(missing?.pet===id){
    const site=camp?camp(missing):findBanditCamp(missing.realm,missing);
    return site?{id,kind:'creature',realm:missing.realm,...site,label:'Rescue '+name+' from the bandit camp'}:null;
  }
  const requirement=companionRequirement(state,id);
  if(requirement&&!requirement.ready&&(requirement.invited||!requirement.day)){
    const first=findFriendTarget(state,requirement.prerequisite,{creature,santa,camp});
    if(first) return {...first,note:first.note??'Befriend '+species[first.id].name+' first'};
  }
  const habitat=creatures.get(id);
  if(habitat) return {id,kind:'creature',...habitat,...creature?.(id),label:'Find '+name};
  if(species[id]?.reefIcon){
    const cave=dungeonEntrances.find(entrance=>entrance.place==='corsairCove');
    const [x,z]=cavePoints(cave,0,1.42);
    return {id,kind:'creature',realm:cave.realm,x,z,label:'Find '+name+' in '+species[id].place,
      note:'Dive inside '+cave.name+' as a mermaid'};
  }
  const stop=closest(state,santaStops.map(stop=>({...stop,...santa?.(stop.id)})));
  return stop?{...stop,id,kind:'creature',label:'Visit Santa for '+name+' · December '+christmasPetDays[id]}:null;
}

export function findBountyTarget(id,camp){
  const wanted=BANDITS.find(bounty=>bounty.id===id);
  if(!wanted) return null;
  const site=camp?camp(wanted):findBanditCamp(wanted.realm,wanted);
  return site?{id,kind:'bounty',realm:wanted.realm,...site,label:wanted.name+'’s camp outside town'}:null;
}

export function findQuestTarget(state,id,{resources=null,resident,creature}={}){
  const tracked=people.get(id);
  if(!tracked||state.quests[id]==='done') return null;
  const seen=new Set();
  function person(npc,phase){
    return {id:npc.id,kind:'quest-npc',realm:npc.realm??homeland,
      ...(resident?.(npc.id)??{x:npc.x,z:npc.z}),phase,
      label:(phase==='turn-in'?'Return to ':'Talk to ')+npc.name};
  }
  function stock(item,note){
    const source=findItemTarget(state,item,resources);
    return source?{...source,note,stock:source.ingredient??item}:null;
  }
  function step(npc){
    if(seen.has(npc.id)) return null;
    seen.add(npc.id);
    const goal=npc.goal;
    if((goal.house||goal.spell)&&!state.magic.house)
      return person(people.get('mcgonagall'),'start');
    if(state.quests[npc.id]!=='active') return person(npc,'start');
    if(questReady(npc,state)) return person(npc,'turn-in');
    if(goal.quests){
      const prerequisite=goal.quests.find(id=>state.quests[id]!=='done');
      const next=prerequisite&&people.get(prerequisite);
      return next?step(next):null;
    }
    if(goal.stamp){
      const place=regions[goal.stamp],[x,z]=place.marker;
      return {id:goal.stamp,kind:'survey',realm:place.realm??homeland,x,z,label:'Survey the trail marker at '+place.name};
    }
    if(goal.spell){
      const spell=spells[goal.spell],[x,z]=spell.target;
      return {id:goal.spell,kind:'spell',realm:'hogwarts',x,z,label:spell.name+' at the '+spell.label.toLowerCase()};
    }
    if(goal.bond){
      const target=findFriendTarget(state,goal.bond,{creature});
      if(!target) return null;
      const spec=species[target.id];
      if(spec&&!(state.inventory[spec.favorite]>0)){
        const offering=stock(spec.favorite,'Bring an offering for '+spec.name);
        if(offering) return offering;
      }
      return target;
    }
    if(goal.item){
      const have=state.inventory[goal.item]??0;
      return stock(goal.item,items[goal.item][0]+' '+have+'/'+goal.count);
    }
    const piece=goal.place??goal.craft;
    if(goal.place&&state.inventory[piece]>0)
      return {id:piece,kind:'build',label:'Place '+items[piece][0].toLowerCase()+' on open ground'};
    const missing=Object.entries(recipes[piece].cost).filter(([item,count])=>(state.inventory[item]??0)<count);
    if(missing.length){
      const leads=missing.map(([item,count])=>stock(item,items[item][0]+' '+(state.inventory[item]??0)+'/'+count)).filter(Boolean);
      if(leads.length) return closest(state,leads);
    }
    return {id:piece,kind:'craft',label:'Craft '+items[piece][0].toLowerCase()};
  }
  return step(tracked);
}
