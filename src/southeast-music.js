import {routeMaps} from './southeast-routes.js';

export const southeastTracks=Object.freeze({
  sunwash:'Sails at First Light',
  coralsteps:'Gardens Beneath the Tide',
  tideglass:'The Saltglass Steps',
  sunseedisle:'Pippin Weather',
  pearlyharbor:'Wires in the Sea Wind',
  mushytown:'The Oven Door Waltz',
  fairycity:'The Silkwood Lamps',
  rockymountains:'The Copper Switchbacks',
  jakartacity:'After the Last Ferry',
  darkdungeonforest:'Under the Resin Moon',
  lanternburrows:'Lanterns Beneath the Roots'
});

export function trackFor(realm,dungeon){
  if(dungeon==='lanternburrows')return dungeon;
  const district=routeMaps[realm]?.group??realm;
  return Object.hasOwn(southeastTracks,district)?district:null;
}

export function soundtrackUrl(district){
  if(typeof __ROAM_OFFLINE_MUSIC__!=='undefined')return __ROAM_OFFLINE_MUSIC__[district];
  return `${import.meta.env.BASE_URL}music/${district}.ogg`;
}
