import {items,recipes,species,regions,villagers,newGame,SAVE_KEY} from './content.js';
import {normalizeStories} from './story-trails.js';
import {wardrobeSlots,migratePetXP,levelXP,petLevelCap,petCurveVersion,normalizeCombatGear,protectionAmulet,fitToRide} from './adventure-gear.js';
import {evolutionIds} from './evolutions.js';
import {atlas,homeland,houses,spells} from './horizons.js';
import {normalizeLook} from './wardrobe.js';
import {normalizeHomestead,migrateHomesteadPosition} from './homestead.js';
import {normalizeBounties,grantBountyGrandPrize} from './combat.js';
import {normalizeLoot} from './loot.js';
import {normalizeTownLife} from './town-life.js';
import {inHold} from './marigold.js';
import {dialFaces,starDials} from './spirehaven-rooms.js';
import {trails} from './town-trails.js';
import {normalizeSoutheastLife} from './southeast-life.js';
import {normalizeRoomActivities} from './regional-interiors.js';
import {normalizeDungeons} from './dungeons.js';
import {normalizePetClub} from './pet-club.js';
import {normalizeJewels,normalizeWornJewels} from './jewelry.js';
import {normalizeChristmas} from './christmas.js';
import {canTrackFriend,mapDestination} from './quest-tracking.js';
import {normalizeEpics,routeCurves,routeItemDetails} from './route-epics.js';
import {normalizeVows} from './vowbell.js';
import {normalizeKartProgress} from './kart-data.js';

const format='rainbow-roam-save';
const checkpointKey='rainbowRoamCheckpoint';
const slotPreference=SAVE_KEY+'.slot';
const saveKey=slot=>slot==='visit'?SAVE_KEY+'.visit':SAVE_KEY;
const tabKey=slot=>slot==='visit'?checkpointKey+'Visit':checkpointKey;
const maxFileSize=2_000_000;
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const known=(record,id)=>typeof id==='string'&&Object.hasOwn(record,id);
const number=(value,fallback,min,max)=>Number.isFinite(value)?Math.min(max,Math.max(min,value)):fallback;
const counter=(value,fallback=0)=>Math.floor(number(value,fallback,0,1_000_000));
const filtered=(raw,keys,decode)=>Object.fromEntries(keys.flatMap(id=>{
  if(!isRecord(raw)||!Object.hasOwn(raw,id)) return [];
  const value=decode(raw[id],id);
  return value===undefined?[]:[[id,value]];
}));
const list=(raw,keys)=>Array.isArray(raw)?[...new Set(raw.filter(id=>known(keys,id)))]:[];
const speciesIds=Object.keys(species);
const itemIds=Object.keys(items);
const questIds=villagers.filter(person=>!person.epic).map(person=>person.id);
const regionIds=Object.keys(regions);
const levels=7;

export function normalizeSave(saved){
  if(!isRecord(saved)||saved.version!==1||!Number.isFinite(saved.player?.x)||
    !Number.isFinite(saved.player?.z)||!isRecord(saved.inventory)) throw new Error('This file is not a Rainbow Roam save.');
  const fresh=newGame();
  const bonded=list(saved.companions,species);
  const petClub=normalizePetClub(saved.petClub,species,bonded);
  const offspring=Object.keys(petClub.offspring);
  const companions=[...bonded,...offspring];
  const bounties=normalizeBounties(saved.bounties);
  const tracked=routeItemDetails[saved.trackingItem];
  const trackingItem=known(items,saved.trackingItem)&&
    !(tracked&&tracked.role!=='material'&&saved.inventory[saved.trackingItem]>0)?saved.trackingItem:null;
  const trackingQuest=!trackingItem&&questIds.includes(saved.trackingQuest)&&saved.quests?.[saved.trackingQuest]!=='done'?saved.trackingQuest:null;
  if(bounties.abducted&&!companions.includes(bounties.abducted.pet)) bounties.abducted=null;
  const realm=known(atlas,saved.realm)?saved.realm:homeland;
  const blocks=[],cells=new Set();
  if(Array.isArray(saved.blocks)){
    for(const block of saved.blocks.slice(0,800)){
      if(!isRecord(block)||!known(recipes,block.type)||!recipes[block.type].build||!
        [block.x,block.z,block.level,block.turn].every(Number.isInteger)) continue;
      const {x,z,level,type}=block;
      if(Math.max(Math.abs(x),Math.abs(z))>350||level<0||level>=levels) continue;
      const turn=(block.turn%4+4)%4,room=known(atlas,block.realm)?block.realm:homeland;
      const cell=[room,x,z,level].join(',');
      if(cells.has(cell)) continue;
      cells.add(cell);
      const construction={type,x,z,level,turn};
      if(room!==homeland||block.realm===homeland) construction.realm=room;
      blocks.push(construction);
    }
  }
  const discoveries=list(saved.discoveries,regions);
  if(!discoveries.includes('village')) discoveries.unshift('village');
  const spellIds=Object.keys(spells);
  const magic=saved.magic;
  const mode=saved.transit?.mode;
  const mount=saved.transit?.mount;
  const townLife=normalizeTownLife(saved.townLife,regions,species,companions);
  const active=companions.includes(saved.active)&&saved.active!==bounties.abducted?.pet&&saved.active!==townLife.trip?.pet?saved.active:null;
  const look=normalizeLook(saved.look),vows=normalizeVows(saved.vows);
  if(!(saved.inventory.vowbellBand>0)&&!vows.pending&&!vows.marriage)delete look.weddingRing;
  for(const slot of wardrobeSlots) if(!(saved.inventory[look[slot]]>0)) delete look[slot];
  const petXP=Object.fromEntries(companions.map(id=>{
    const xp=counter(saved.petXP?.[id]);
    const amount=saved.petCurve===petCurveVersion||routeCurves[id]?xp:migratePetXP(xp,saved.evolutions?.[id]);
    return [id,Math.min(levelXP(petLevelCap,id),amount)];
  }));
  const styleSpoils=filtered(saved.styleSpoils,['pet','bandit','monster'],counterValue);
  const riding=!mode&&active===saved.riding&&fitToRide({companions,bounties,townLife},active,species)?active:null;
  const position=realm===homeland&&!mode?migrateHomesteadPosition(saved.player,saved.homestead):saved.player;
  const normalized={
    ...fresh,...normalizeStories(saved.stories,saved.storyTrack),realm,petXP,styleSpoils,riding,companions,petClub,jewelry:normalizeJewels(saved.jewelry),wornJewels:normalizeWornJewels(saved.wornJewels,saved.jewelry),christmas:normalizeChristmas(saved.christmas),active,blocks,discoveries,bounties,townLife,loot:normalizeLoot(saved.loot),
    player:{x:number(position.x,0,-480,480),z:number(position.z,10,-480,480),yaw:number(saved.player.yaw,0,-1e6,1e6),
      ...(realm==='silvercoast'&&!mode&&saved.player.belowDeck===true&&inHold(saved.player.x,saved.player.z)?{belowDeck:true}:{})},
    transit:['fly','swim'].includes(mode)&&Number.isFinite(saved.transit.y)
      ? {mode,y:number(saved.transit.y,0,-100,110),mount:companions.includes(mount)&&mount!==bounties.abducted?.pet&&mount!==townLife.trip?.pet?mount:null}
      : null,
    look,time:number(saved.time,8,0,24)%24,sound:saved.sound!==false,
    friendAppearances:filtered(saved.friendAppearances,companions.filter(id=>evolutionIds.includes(id)),(value,id)=>
      [0,1,2].includes(value)&&[1,2].includes(saved.evolutions?.[id])&&value<=saved.evolutions[id]?value:undefined),
    evolutions:filtered(saved.evolutions,companions.filter(id=>evolutionIds.includes(id)),
      stage=>stage===1||stage===2?stage:undefined),
    stamp:filtered(saved.stamp,regionIds,v=>v===true||v===1?true:undefined),
    care:filtered(saved.care,[...speciesIds,...offspring],record=>isRecord(record)?{
      affinity:Math.min(12,counter(record.affinity)),resting:record.resting===true,
      ...filtered(record,['petAt','feedAt','playAt'],v=>number(v,0,0,Date.now()))
    }:undefined),
    magic:{house:known(houses,magic?.house)?magic.house:null,known:list(magic?.known,spells),
      mastered:filtered(magic?.mastered,spellIds,v=>v===true?true:undefined)},
    wallet:{coins:counter(saved.wallet?.coins,fresh.wallet.coins),badges:counter(saved.wallet?.badges)},
    inventory:filtered(saved.inventory,itemIds,counterValue),
    combatGear:normalizeCombatGear(saved.combatGear,saved.inventory),
    rideHotbar:saved.rideHotbar===true,
    protectionOn:saved.protectionOn===true&&saved.inventory[protectionAmulet]>0,
    bonds:filtered(saved.bonds,speciesIds,counterValue),
    quests:isRecord(saved.quests)?filtered(saved.quests,questIds,v=>v==='active'||v==='done'?v:undefined):fresh.quests,
    epics:normalizeEpics(saved.epics),
    crafted:filtered(saved.crafted,itemIds,counterValue),
    placed:filtered(saved.placed,itemIds,counterValue),
    harvested:filteredHarvests(saved.harvested),
    selected:known(recipes,saved.selected)&&recipes[saved.selected].build?saved.selected:fresh.selected,
    trackingMap:mapDestination(saved.trackingMap)?.id??null,trackingItem,trackingQuest,
    trackingFriend:!trackingItem&&!trackingQuest&&canTrackFriend({companions,bounties},saved.trackingFriend)?saved.trackingFriend:null,
    homestead:normalizeHomestead(saved.homestead),
    dungeons:normalizeDungeons(saved.dungeons),health:number(saved.health,5,.1,5),
    trails:filtered(saved.trails,Object.keys(trails),v=>Number.isInteger(v)&&v>0&&v<=5?v:undefined),
    roomActivities:normalizeRoomActivities(saved.roomActivities),
    southeastLife:normalizeSoutheastLife(saved.southeastLife),
    onlineTrade:normalizeOnlineTrade(saved.onlineTrade,itemIds),
    vows,kart:normalizeKartProgress(saved.kart),
    onlineEncounter:isRecord(saved.onlineEncounter)&&
      ['surface','dungeon'].includes(saved.onlineEncounter.kind)&&
      typeof saved.onlineEncounter.scope==='string'&&saved.onlineEncounter.scope.length<=160&&
      isRecord(saved.onlineEncounter.snapshot)?saved.onlineEncounter:null,
    spirehaven:{aligned:saved.spirehaven?.aligned===true,dials:filtered(saved.spirehaven?.dials,starDials,value=>
      Number.isInteger(value)&&value>=0&&value<dialFaces.length?value:undefined)}
  };
  grantBountyGrandPrize(normalized);
  return normalized;
}

function normalizeOnlineTrade(raw,knownItems){
  const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id);
  const pending=Object.fromEntries(Object.entries(isRecord(raw?.pending)?raw.pending:{}).slice(0,12).flatMap(([id,entry])=>{
    if(!validId(id)||!isRecord(entry)||!knownItems.includes(entry.give)||!knownItems.includes(entry.want)||
      ![entry.giveCount,entry.wantCount].every(count=>Number.isInteger(count)&&count>=1&&count<=99))return [];
    if(!validId(entry.host))return [];
    return [[id,{give:entry.give,giveCount:entry.giveCount,want:entry.want,wantCount:entry.wantCount,host:entry.host}]];
  }));
  const completed=Object.fromEntries(Object.entries(isRecord(raw?.completed)?raw.completed:{}).slice(-180)
    .filter(([id,result])=>validId(id)&&['commit','abort','reward'].includes(result)));
  const decisions=Object.fromEntries(Object.entries(isRecord(raw?.decisions)?raw.decisions:{}).slice(-180)
    .filter(([id,entry])=>validId(id)&&isRecord(entry)&&['commit','abort'].includes(entry.result)&&
      Array.isArray(entry.profiles)&&entry.profiles.length<=2&&entry.profiles.every(validId)));
  return {pending,completed,decisions};
}

function counterValue(value){
  return finiteNonnegative(value)?counter(value):undefined;
}

function finiteNonnegative(value){return Number.isFinite(value)&&value>=0;}

function filteredHarvests(raw){
  if(!isRecord(raw)) return {};
  const latest=Date.now()+180000;
  return Object.fromEntries(Object.entries(raw).filter(([id,value])=>{
    const key=/^(?:(.+)-)?r[0-9]{1,4}$/.exec(id);
    return key&&(!key[1]||known(atlas,key[1]))&&Number.isFinite(value)&&value>Date.now();
  }
  ).slice(0,3500).map(([id,value])=>[id,Math.min(value,latest)]));
}

function decodeCheckpoint(raw){
  try {
    if(!raw) return null;
    const saved=JSON.parse(raw);
    return {progress:normalizeSave(saved),savedAt:Number.isFinite(saved.savedAt)?saved.savedAt:0};
  } catch {return null;}
}

let lastSavedAt=0;

export function selectedSaveSlot(){
  try {return (sessionStorage.getItem(slotPreference)??localStorage.getItem(slotPreference))==='visit'?'visit':'solo';}
  catch {return 'solo';}
}

export function selectSaveSlot(slot){
  const value=slot==='visit'?'visit':'solo';
  try {sessionStorage.setItem(slotPreference,value);}catch {}
  try {localStorage.setItem(slotPreference,value);}catch {}
}

export function loadGame(slot='solo'){
  let shared,tab;
  try {shared=decodeCheckpoint(localStorage.getItem(saveKey(slot)));} catch {}
  try {tab=decodeCheckpoint(sessionStorage.getItem(saveKey(slot)));} catch {}
  let latest=shared;
  for(const checkpoint of [tab,decodeCheckpoint(history.state?.[tabKey(slot)])]){
    if(checkpoint&&(!latest||checkpoint.savedAt>latest.savedAt)) latest=checkpoint;
  }
  lastSavedAt=latest?.savedAt??0;
  return latest?.progress??null;
}

export function saveGame(progress,slot='solo'){
  const savedAt=Math.max(Date.now(),lastSavedAt+1);
  const raw=JSON.stringify({...progress,savedAt});
  try {
    localStorage.setItem(saveKey(slot),raw);
    lastSavedAt=savedAt;
    return 'browser';
  } catch {}
  try {
    sessionStorage.setItem(saveKey(slot),raw);
    lastSavedAt=savedAt;
    return 'tab';
  } catch {}
  try {
    // A history entry keeps its state across reloads even when site storage is blocked.
    history.replaceState({...history.state,[tabKey(slot)]:raw},'');
    lastSavedAt=savedAt;
    return 'tab';
  } catch {return null;}
}

export function encodeSave(state){
  return JSON.stringify({format,version:1,exportedAt:new Date().toISOString(),progress:state},null,2)+'\n';
}

export function decodeSave(text){
  let data;
  try {data=JSON.parse(text.replace(/^\uFEFF/,''));}
  catch {throw new Error('The file contains invalid JSON.');}
  if(data?.format===format){
    if(data.version!==1) throw new Error('This save uses a newer file format.');
    return normalizeSave(data.progress);
  }
  return normalizeSave(data);
}

export async function readSaveFile(file){
  if(file.size>maxFileSize) throw new Error('Choose a Rainbow Roam JSON save under 2 MB.');
  return decodeSave(await file.text());
}

export function downloadSave(state){
  const url=URL.createObjectURL(new Blob([encodeSave(state)],{type:'application/json'}));
  const link=document.createElement('a');
  link.download='Rainbow-Roam-'+new Date().toISOString().slice(0,10)+'.json';
  link.href=url;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
