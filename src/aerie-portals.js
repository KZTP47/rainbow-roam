import {regionAt,regions} from './content.js';

const groundPortals={
  sail:['valley',4.2,-4,'#75e4ef'],
  waterveil:['delta',9,8,'#49e1c4'],
  orchid:['valley',-35,-9,'#f3a5e8'],
  moonrise:['valley',33,-51,'#bfacff'],
  auroraglass:['frost',11,-11,'#8de6ff'],
  lanternroot:['woods',9,10,'#bde774'],
  sunspindle:['mesa',14,-11,'#ffd168'],
  pearlfoam:['coast',12,10,'#9cc5ff'],
  owlpost:['hogwarts',8,16,'#deb9ff'],
  jadegale:['verdigris',9,9,'#7df4b4']
};

export const aeriePortals=Object.entries(groundPortals).map(([id,[realm,x,z,tint]])=>{
  const [airX,airZ]=regions[id].travel;
  return {id,tint,ground:{realm,x,z,place:regionAt(x,z,realm)},sky:{realm:'sky',x:airX+4,z:airZ,place:id}};
});

export function aeriePortalsIn(realm){
  return aeriePortals.flatMap(({id,tint,ground,sky})=>{
    if(realm==='sky')return [{id,tint,...sky,destination:ground}];
    if(realm===ground.realm)return [{id,tint,...ground,destination:sky}];
    return [];
  });
}
