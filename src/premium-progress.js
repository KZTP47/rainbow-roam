import {premiumClothes} from './premium-clothes.js';
import {petProgress} from './adventure-gear.js';
import {storyIndex} from './story-trails.js';

export const premiumRoutes={
  regions:['Explore','Discover atlas destinations'],
  recipes:['Craft','Make different recipes at the crafting bench'],
  bandits:['Capture bandits','Complete named bounties'],
  friends:['Befriend','Bring new pets into your Field Guide'],
  monsters:['Defeat monsters','Win fights against dungeon monsters'],
  battles:['Win pet battles','Win arena matches or wild battles'],
  quests:['Finish stories','Complete villager quests or Story Trails'],
  vaults:['Open guarded hoards','Claim the final vault chest in different dungeons'],
  runes:['Open rune seals','Solve rune puzzles on dungeon floors'],
  level:['Train a pet','Raise one pet to the required level']
};

export function premiumProgress(state){
  const expeditions=Object.values(state.dungeons?.expeditions??{});
  return {
    regions:state.discoveries.length,
    recipes:Object.values(state.crafted).filter(count=>count>0).length,
    bandits:Object.values(state.bounties.captured).filter(Boolean).length,
    friends:state.companions.length,
    monsters:state.styleSpoils?.monster??0,
    battles:state.styleSpoils?.pet??0,
    quests:Object.values(state.quests).filter(status=>status==='done').length+
      Object.entries(state.stories).filter(([id,count])=>storyIndex[id]?.steps?.length===count).length,
    vaults:expeditions.filter(trip=>trip.opened.includes('vault')).length,
    runes:expeditions.reduce((total,trip)=>total+Number(Boolean(trip.seal))+
      Object.values(trip.floors??{}).filter(floor=>floor.seal).length,0),
    level:state.companions.reduce((best,id)=>Math.max(best,petProgress(state,id).level),1)
  };
}

export function unlockPremium(state){
  const progress=premiumProgress(state),unlocked=[];
  for(const [id,item] of Object.entries(premiumClothes)){
    if(progress[item.route]<item.target||state.inventory[id]>0) continue;
    state.inventory[id]=1;
    unlocked.push(item);
  }
  return unlocked;
}
