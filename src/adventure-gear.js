import {premiumClothes} from './premium-clothes.js';
import {routeCurves,routeWearables} from './route-epics.js';
import {weddingClothes} from './vowbell.js';

export const wardrobeStock = {
  ...weddingClothes,
  ...premiumClothes,
  ...routeWearables,
  trailCape: {name:'Kingfisher mantle', slot:'clothing', price:20, color:'#176e80', trim:'#efd47e', cut:'mantle'},
  velvetCoat: {name:'Mulberry quilt jacket', slot:'clothing', price:24, color:'#92385e', trim:'#f4bca7', cut:'jacket'},
  frostWrap: {name:'Holly courier wrap', slot:'clothing', price:22, color:'#b82c45', trim:'#fff1d2', cut:'wrap'},
  tideSash: {name:'Seaglass sash', slot:'clothing', color:'#328c83', trim:'#f6d79d', cut:'wrap'},
  sunMantle: {name:'Sunspun mantle', slot:'clothing', color:'#dc803d', trim:'#fff0a7', cut:'mantle'},
  nightVest: {name:'Nightwatch vest', slot:'clothing', color:'#342f62', trim:'#bba4ef', cut:'jacket'},
  bellBrooch: {name:'Little brass bells', slot:'pin', price:12, color:'#ffd279', trim:'#b76764', cut:'bells'},
  pearlBrooch: {name:'Tide pearl clasp', slot:'pin', color:'#d5fbef', trim:'#6faabc', cut:'pearl'},
  cometBrooch: {name:'Cometglass pin', slot:'pin', color:'#dfc2ff', trim:'#efe297', cut:'star'},
  hollyBrooch: {name:'Holly berry pin', slot:'pin', color:'#db334b', trim:'#2d9660', cut:'holly'},
  auroraSkin: {name:'Aurora traveler', slot:'finish', color:'#b98cda', trim:'#8aefd5'},
  honeySkin: {name:'Honeyglow traveler', slot:'finish', color:'#e1a260', trim:'#ffe89f'},
  tideSkin: {name:'Moon-tide traveler', slot:'finish', color:'#81bedd', trim:'#d6f4fb'},
  hollySkin: {name:'Hearthlight traveler', slot:'finish', color:'#d88b8c', trim:'#fce38e'}
};

export const wardrobeSlots = ['clothing','pin','finish'];
const icon = {clothing:'shirt',pin:'sparkles',finish:'gem'};
export const wardrobeItems = Object.fromEntries(Object.entries(wardrobeStock).map(([id,item])=>[id,[item.name,icon[item.slot]]]));
export const tailoring = Object.entries(wardrobeStock).filter(([id,item])=>item.price&&id!=='frostWrap').map(([id,item])=>[id,item.price]);
export const festiveTailoring = [['frostWrap',22],['hollyBrooch',14]];
const spoils = {
  pet:['tideSash','pearlBrooch','honeySkin','sunMantle','cometBrooch','auroraSkin'],
  bandit:['nightVest','cometBrooch','auroraSkin','trailCape','bellBrooch','honeySkin'],
  monster:['sunMantle','cometBrooch','tideSkin','tideSash','pearlBrooch','auroraSkin']
};
const supplies = {pet:['berry','petal','treat'],monster:['stone','crystal','hpPotion']};

export function rewardStock(state, source, weight=1) {
  const counters=state.styleSpoils??={};
  const count=counters[source]=(counters[source]??0)+1;
  const gear=spoils[source];
  const next=gear[Math.floor((count-1)/2)];
  const gifts=next&&count%2===1&&!state.inventory[next]?{[next]:1}:{};
  const item=supplies[source]?.[(count-1)%3];
  if(item) gifts[item]=weight;
  return gifts;
}

export function receiveStock(state, stock) {
  for(const [id,count] of Object.entries(stock)) state.inventory[id]=(state.inventory[id]??0)+count;
}

export function equipStock(state, slot, id) {
  if(!wardrobeSlots.includes(slot)) return false;
  if(id&&(!(state.inventory[id]>0)||!Object.hasOwn(wardrobeStock,id)||wardrobeStock[id].slot!==slot)) return false;
  if(id) state.look[slot]=id;
  else delete state.look[slot];
  return true;
}

export const petLevelCap=100;
export const evolutionLevels=[25,70];
export const petCurveVersion=2;

const xpThresholds=[0];
for(let step=0;step<petLevelCap-1;step++){
  xpThresholds.push(xpThresholds.at(-1)+20+2*step+Math.floor(step*step/55));
}

export function levelXP(level,id) {
  const curve=routeCurves[id]?.curve??xpThresholds;
  return curve[Math.max(0,Math.min(petLevelCap-1,Math.floor(level)-1))];
}

export function migratePetXP(xp,stage){
  const oldThreshold=level=>20*(level-1)+5*(level-1)*(level-2);
  const oldMin=stage===1?oldThreshold(5):stage===2?oldThreshold(12):0;
  const amount=Math.max(xp,oldMin);
  let level=1;
  while(level<20&&oldThreshold(level+1)<=amount)level++;
  if(level===20)return levelXP(20);
  const fraction=(amount-oldThreshold(level))/(oldThreshold(level+1)-oldThreshold(level));
  return levelXP(level)+Math.floor(fraction*(levelXP(level+1)-levelXP(level)));
}

export function petProgress(state,id) {
  const xp=Math.min(levelXP(petLevelCap,id),state.petXP?.[id]??0);
  let level=1;
  while(level<petLevelCap&&levelXP(level+1,id)<=xp) level++;
  return {xp,level,current:xp-levelXP(level,id),next:level===petLevelCap?0:levelXP(level+1,id)-levelXP(level,id)};
}

export function awardPetXP(state,id,amount) {
  const before=petProgress(state,id);
  const xp=Math.min(levelXP(petLevelCap,id),before.xp+amount);
  (state.petXP??={})[id]=xp;
  return {gained:xp-before.xp,level:petProgress(state,id).level,previous:before.level};
}

export const isNight=time=>time>=18||time<6;
export const restedTime=6.35;

export function advanceClock(time,seconds) {
  const phase=time>=6?time-6:time+18;
  const daySeconds=510,nightSeconds=82;
  const at=phase<12 ? phase/12*daySeconds : daySeconds+(phase-12)/12*nightSeconds;
  const next=(at+seconds)%(daySeconds+nightSeconds);
  return (6+(next<daySeconds?next/daySeconds*12:12+(next-daySeconds)/nightSeconds*12))%24;
}

export function sleepThroughNight(state) {
  if(!isNight(state.time)) return false;
  state.time=restedTime;
  return true;
}

export const ableToCarryRider=(id,species)=>id==='rudolf'||species[id]?.kind==='unicorn';
export const fitToRide=(state,id,species)=>ableToCarryRider(id,species)&&state.companions.includes(id)&&
  state.bounties?.abducted?.pet!==id&&state.townLife?.trip?.pet!==id;

export const adventureQuickSlots=[
  ['attack','Strike','sword','R2'],['bow','Bow','bow','R1'],['dodge','Dodge','wind','○'],
  ['potion','Heartleaf potion','heart','↓'],['ride','Ride companion','paw','→']
];

export const protectionAmulet='protectionAmulet';
export const combatGear={
  dawnsteelBlade:{name:'Dawnsteel Blade',slot:'blade',icon:'sword',bonus:1.55,price:38},
  starwoodBow:{name:'Starwood Bow',slot:'bow',icon:'bow',bonus:1.48,price:34},
  rangerMail:{name:'Ranger Mail',slot:'armor',icon:'shield',bonus:.65,price:31}
};
export const combatGoods=[
  ...Object.entries(combatGear).map(([id,gear])=>[id,gear.price]),
  [protectionAmulet,26]
];
export const uniqueFieldGear=id=>Object.hasOwn(combatGear,id)||id===protectionAmulet;
export const protectionActive=state=>state.protectionOn===true&&(state.inventory[protectionAmulet]??0)>0;
export const combatModifier=(state,slot)=>
  (state.inventory[state.combatGear?.[slot]]??0)>0?combatGear[state.combatGear[slot]]?.bonus??1:1;
export function normalizeCombatGear(raw,inventory){
  return Object.fromEntries(Object.entries(combatGear).flatMap(([id,gear])=>
    raw?.[gear.slot]===id&&inventory[id]>0?[[gear.slot,id]]:[]));
}

export const fieldItems={
  ...Object.fromEntries(Object.entries(combatGear).map(([id,gear])=>[id,[gear.name,gear.icon]])),
  [protectionAmulet]:['amulett of protection','gem'],
  caveLight:['Glowglass flare','lamp'],
  trailBed:['Trail bed','armchair']
};
