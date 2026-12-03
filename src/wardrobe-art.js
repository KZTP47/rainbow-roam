import {buildPremiumGarment} from './premium-art.js';
import {part} from './models.js';
import {wardrobeStock} from './adventure-gear.js';

const profiles=[
  [.257,1.31,.163],
  [.237,1.31,.157],
  [.257,1.31,.163],
  [.439,.98,.323],
  [.351,.85,.259],
  [.252,1.35,.171]
];

export function colorSkin(look,color) {
  return wardrobeStock[look.finish]?.color??color;
}

const classicCuts={
  trailCape:{cut:'cape',detail:'petal',signature:'feathers'},
  velvetCoat:{cut:'liner',detail:'diamond',signature:'stitch'},
  frostWrap:{cut:'wraptop',detail:'check',signature:'holly'},
  tideSash:{cut:'wraptop',detail:'tie',signature:'waves'},
  sunMantle:{cut:'cape',detail:'lace',signature:'sun'},
  nightVest:{cut:'knitvest',detail:'argyle',signature:'star'}
};

export function fittedGarment(id){
  const item=wardrobeStock[id];
  if(item?.slot!=='clothing')return null;
  return item.premium?item:{...item,...classicCuts[id]};
}

export function dressTraveler(avatar,look) {
  const [width,y,depth]=profiles[look.morph]??profiles[0];
  const garment=fittedGarment(look.clothing),pin=wardrobeStock[look.pin],finish=wardrobeStock[look.finish];
  if(garment)buildPremiumGarment(avatar,look,garment);
  if(pin||finish){
    const [posX,posY,posZ]=avatar.garmentPin??[width*.43,y+.060,depth*.99+.013];
    const jewel=pin??finish;
    part(avatar.model,'soft',jewel.trim,posX,posY,posZ,.085,.083,.045);
    if(jewel.cut==='bells'){
      for(const side of [-1,1])part(avatar.model,'soft',jewel.color,posX+side*.037,posY-.015,posZ+.035,.034,.045,.026);
    }else if(jewel.cut==='holly'){
      for(const side of [-1,1])part(avatar.model,'fine',jewel.trim,posX+side*.052,posY+.026,posZ+.033,.056,.026,.016,0,0,side*.54);
      for(const [dx,dy] of [[-.027,0],[.025,0],[0,-.028]])part(avatar.model,'sphere',jewel.color,posX+dx,posY+dy,posZ+.050,.026,.025,.025);
    }else part(avatar.model,jewel.cut==='pearl'?'sphere':'diamond',jewel.color,posX,posY,posZ+.041,.055,.059,.030);
  }
  return avatar;
}
