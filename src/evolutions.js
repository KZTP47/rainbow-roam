import {evolutionLevels,petProgress} from './adventure-gear.js';
import {species} from './content.js';
import {inheritedPet} from './pet-club.js';
import {evolutionDesigns} from './evolution-designs.js';
import {routeCurves} from './route-epics.js';

export const affinities = [4, 9];
export const evolutionIds = Object.keys(evolutionDesigns);
export const evolutionColumns = 8;

export function friendStage(state, id) {
  return Object.hasOwn(evolutionDesigns, id) ? state.evolutions?.[id] ?? 0 : 0;
}

export function displayedFriendStage(state,id) {
  const unlocked=friendStage(state,id);
  const preference=state.friendAppearances?.[id];
  return Number.isInteger(preference)&&preference>=0&&preference<=unlocked?preference:unlocked;
}

export function selectFriendAppearance(state,id,stage) {
  if(!state.companions.includes(id)||!Object.hasOwn(evolutionDesigns,id)||
    !Number.isInteger(stage)||stage<0||stage>friendStage(state,id)) return false;
  (state.friendAppearances??={})[id]=stage;
  return true;
}

export function friendForm(id, stage) {
  const base = species[id];
  if (!base || !stage) return base;
  const form = evolutionDesigns[id]?.[stage];
  if (!form) return base;
  const [name, motif, accent, lore] = form;
  return {...base, name, accent, lore, evolution:{stage, motif, originalAccent:base.accent}};
}

export function currentFriend(state, id) {
  return friendForm(id, displayedFriendStage(state, id)) ?? inheritedPet(state,species,id);
}

export function evolutionRequirement(state, id, stage) {
  if (!Object.hasOwn(evolutionDesigns, id) || ![1, 2].includes(stage)) return null;
  const item = stage === 1 ? species[id].favorite : evolutionDesigns[id][0];
  const count = stage === 1 || item === 'charm' ? 1 : 2;
  const affinity = affinities[stage - 1];
  const level=(routeCurves[id]?.levels??evolutionLevels)[stage-1], petLevel=petProgress(state,id).level;
  const bonded = state.companions.includes(id);
  const away = state.bounties?.abducted?.pet === id || state.townLife?.trip?.pet === id;
  const friendship = state.care[id]?.affinity ?? 0;
  const stock = state.inventory[item] ?? 0;
  const ready = bonded && !away && friendStage(state, id) === stage - 1 && petLevel >= level && friendship >= affinity && stock >= count;
  return {level, petLevel, affinity, item, count, bonded, away, friendship, stock, ready};
}

export function evolveFriend(state, id, stage) {
  const requirement = evolutionRequirement(state, id, stage);
  if (!requirement?.ready) return null;
  state.inventory[requirement.item] -= requirement.count;
  (state.evolutions ??= {})[id] = stage;
  if(state.friendAppearances) delete state.friendAppearances[id];
  return friendForm(id, stage);
}
