export const vowbellRealm='vowbell';
export const vowbellBounds={rx:76,rz:69};
export const weddingRing='vowbellBand';
export const weddingClothes={
  vowbellGown:{name:'Pearlblossom wedding dress',slot:'clothing',color:'#fff0df',trim:'#dd95ae',cut:'vowgown',detail:'pearl'},
  vowbellSuit:{name:'Moonrose wedding suit',slot:'clothing',color:'#473759',trim:'#eec6d4',cut:'blazer',detail:'lace'},
  vowbellWrap:{name:'Rosewater wedding wrap',slot:'clothing',color:'#f5bad0',trim:'#ffedb9',cut:'cape',detail:'petal',signature:'leaf'}
};

export const vowbellPlaces={
  vowbellQuay:{name:'Ribbon Quay',x:0,z:22,travel:[0,22],gate:[0,35],color:'#efb590',note:'Island landing'},
  vowbellRings:{name:'Knot & Pearl',x:-13,z:11,color:'#e8a635',note:'Wedding rings and keepsakes'},
  vowbellAtelier:{name:'Rosewater Atelier',x:13,z:11,color:'#f273a7',note:'Wedding clothes and scarves'},
  vowbellSalon:{name:'The Ribbon Mirror',x:-15,z:-2,color:'#a171d6',note:'Hair styling and colors'},
  vowbellStudio:{name:'Opal Color Studio',x:-10,z:4,color:'#38bac4',note:'Traveler features and colors'},
  vowbellGifts:{name:'Wishpost Garden',x:15,z:-2,color:'#ee7859',note:'Cards, ribbons and wedding gifts'},
  vowbellChapel:{name:'Petal Chapel',x:-14,z:-17,color:'#edb6c8',note:'Rose windows, a bell tower and a flower-lined aisle',theme:'garden'},
  vowbellHall:{name:'Pearlglass Cathedral',x:14,z:-17,color:'#c8c0eb',note:'Twin spires and a vaulted stained-glass nave',theme:'glass'},
  vowbellTable:{name:'Honeytoast Terrace',x:16,z:-31,color:'#ffce91',note:'Cake, tea and the reception'},
  vowbellWalk:{name:'Two Hearts Walk',x:-17,z:-31,color:'#bfb6df',note:'A quiet walk and flower lookout'},
  vowbellWest:{name:'Lilac Meadow',x:-32,z:13,color:'#d1a7ec',note:'Picnic flowers and wild sunberries'},
  vowbellEast:{name:'Satin Meadow',x:33,z:13,color:'#d9bcef',note:'Tall flowers beside the sea'},
  vowbellGrove:{name:'Mulberry Grove',x:-34,z:-12,color:'#9888c0',note:'Shaded trails and gathering'},
  vowbellOrchard:{name:'Bellplum Grove',x:34,z:-12,color:'#c592c7',note:'Blossoming trees and a shore lookout'},
  vowbellGames:{name:'Maypole Green',x:0,z:-36,color:'#b5dbac',note:'A lantern trail through the island'},
  vowbellPavilion:{name:'Moonblossom Pavilion',x:-47,z:-24,color:'#c38bf1',note:'A seaside dance floor and wedding musicians'},
  vowbellPromenade:{name:'Promise Promenade',x:47,z:-23,color:'#eaa5e4',note:'Reflecting pools along a shaded garden walk'},
  vowbellSweets:{name:'Sugarplum Bakery',x:-44,z:21,color:'#ff8dac',note:'Wedding cakes and little treats'},
  vowbellPortraits:{name:'Starlace Portrait Garden',x:45,z:22,color:'#b689f0',note:'A portrait arch dressed in roses'},
  vowbellOverlook:{name:'Lanternveil Overlook',x:-10,z:-51,color:'#f2b27a',note:'A lantern colonnade facing the sea'},
  vowbellHarbor:{name:'Honeymoon Harbor',x:30,z:41,color:'#68d4d7',note:'Moored wedding boats and a quiet promenade'}
};
for(const place of Object.values(vowbellPlaces)){
  place.realm=vowbellRealm;
  place.travel??=[place.x,place.z+2.7];
}

export const vowbellVendors={
  vowbellRings:{point:[-13,12.9],goods:[[weddingRing,12]]},
  vowbellAtelier:{point:[13,12.9],goods:[['vowbellGown',18],['vowbellSuit',18],['vowbellWrap',10]]},
  vowbellGifts:{point:[15,-.1],goods:[['pearlBrooch',8],['lantern',7],['petal',2]]},
  vowbellTable:{point:[16,-29.1],goods:[['berryCompote',5],['honeyStew',8],['treat',4]]},
  vowbellSweets:{point:[-44,22.9],goods:[['berryCompote',7],['honeyStew',7],['treat',4]]}
};

export const vowbellChurches={
  vowbellChapel:{half:5.76,front:5.80,back:-6.05,wall:4.48,roof:6.25,door:1.55,opening:3.98},
  vowbellHall:{half:6.25,front:6.12,back:-6.95,wall:5.50,roof:7.84,door:1.79,opening:4.65}
};

export function insideVowbellChurch(x,z){
  return Object.entries(vowbellChurches).some(([id,plan])=>{
    const place=vowbellPlaces[id],depth=z-place.z;
    return Math.abs(x-place.x)<plan.half-.16&&depth>plan.back+.22&&depth<plan.front-.32;
  });
}

// Rectangles include awnings and adjacent paving. Walls and posts supply collision separately.
export const vowbellFootprints=[
  [0,28,7,20], [0,8,7.3,18], [0,-15,6,30],
  [-13,10.6,10.6,7.7], [13,10.6,10.6,7.7], [-15,-2.5,10.6,7.7], [-10,3.8,9.3,7.3], [15,-2.5,10.6,7.7],
  [-14,-17.5,13.4,15.1], [14,-17.5,14.4,16.3], [-17,-31,10,7], [16,-31.6,13,8], [0,-36,10,8],
  [-14,-9.6,4.0,4], [14,-9.6,4.4,4],
  [-4.7,-12.2,4.4,4.4], [4.7,-12.2,4.4,4.4],
  [0,11.8,29,3.8], [0,-.8,34,3.8], [0,-8.25,70,3.2], [0,-29.5,33,3.9],
  [-25,13,17,3.6], [25,13,17,3.6], [-26,-11,19,3.4], [26,-11,19,3.4],
  [-47,-24,14.4,11.8], [47,-23,14.5,12], [-44,20,11,8.5],
  [45,22,14.4,12.8], [-10,-51,14.7,9.3], [30,41,14.9,13.4]
];
export const vowbellPaths=[
  [[0,36],[0,-36]], [[-32,13],[33,13]], [[-15,-.85],[15,-.85]],
  [[-34,-8.25],[34,-8.25]], [[-17,-30],[16,-30]],
  [[-14,-8.25],[-14,-12]], [[14,-8.25],[14,-12]],
  [[-32,13],[-34,-12]], [[33,13],[34,-12]],
  [[-34,-12],[-42,-15],[-47,-20]], [[34,-12],[42,-15],[47,-19]],
  [[-32,13],[-37,18],[-38,24],[-44,24]], [[33,13],[37,18],[37,26.1],[45,26.1],[45,22]],
  [[-.75,-37],[-5,-42],[-10,-48]], [[2,31],[15,34],[21,34.8],[29,36.8],[30,39],[30,42]]
];
export const vowbellLanterns=[
  [-5,-29],[-17,-25],[-27,-12],[-24,13],[0,18],[25,13],[29,-12],[14,-26]
];

export function weddingVenue(frame){
  if(frame?.realm!==vowbellRealm||frame.dungeon||!frame.grounded||frame.transit)return null;
  return ['vowbellChapel','vowbellHall'].find(id=>{
    const place=vowbellPlaces[id];
    return Math.hypot(frame.x-place.x,frame.z-place.z)<5.4;
  })??null;
}

export const vowToken=value=>typeof value==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(value);

function marriageRecord(value){
  if(!value||!vowToken(value.id)||!vowToken(value.partner)||typeof value.name!=='string'||
    !weddingThemes.includes(value.venue)||!Number.isSafeInteger(value.date)||value.date<=0)return null;
  return {id:value.id,partner:value.partner,name:value.name.trim().slice(0,24)||'Traveler',venue:value.venue,date:value.date};
}

const weddingThemes=Object.keys(vowbellPlaces).filter(id=>vowbellPlaces[id].theme);

export function normalizeVows(raw){
  const pending=marriageRecord(raw?.pending);
  const decisions=Object.entries(raw?.decisions??{}).slice(-180).flatMap(([id,entry])=>{
    if(!vowToken(id)||!Array.isArray(entry?.members)||entry.members.length!==2)return [];
    const members=entry.members.map(member=>[member?.profile,marriageRecord(member?.record)]);
    if(members.some(([profile,record])=>!vowToken(profile)||record?.id!==id))return [];
    return [[id,{members:members.map(([profile,record])=>({profile,record}))}]];
  });
  return {marriage:marriageRecord(raw?.marriage),pending:pending&&vowToken(raw.pending.host)?{...pending,host:raw.pending.host}:null,
    decisions:Object.fromEntries(decisions),
    trail:Number.isInteger(raw?.trail)&&raw.trail>=0&&raw.trail<=vowbellLanterns.length?raw.trail:0};
}
