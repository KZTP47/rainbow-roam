function carPart(id,name,details={}){
  return {id,name,...details};
}

export const kartParts={
  chassis:[
    carPart('pocket','Pocket Roadster',{shape:'pocket',speed:0,accel:1}),
    carPart('bullet','Bolt Racer',{shape:'bullet',speed:2,accel:-1,grip:-1}),
    carPart('wagon','Jam Wagon',{shape:'wagon',speed:-1,grip:2,boost:1}),
    carPart('buggy','Sand Hopper',{shape:'buggy',accel:1,grip:1}),
    carPart('skiff','Lagoon Rocket',{shape:'skiff',speed:1,grip:-1,boost:2}),
    carPart('pod','Bubble Pod',{shape:'pod',speed:-1,accel:2,boost:1}),
    carPart('cabrio','Deckchair Deluxe',{shape:'pocket',speed:1,accel:-1,grip:1}),
    carPart('parcel','Express Parcel',{shape:'wagon',speed:-2,accel:2,grip:1})
  ],
  tires:[
    carPart('street','Street tires'),
    carPart('slick','Racing slicks',{speed:1,grip:-1}),
    carPart('mud','Mud buttons',{speed:-1,grip:2}),
    carPart('bubble','Bubble treads',{grip:1,boost:1}),
    carPart('spoke','Gold spokes',{speed:1,accel:1,grip:-1}),
    carPart('dune','Dune paddles',{speed:-1,accel:1,grip:2})
  ],
  engine:[
    carPart('sprinter','Sprinter'),
    carPart('torque','Taffy Torque',{speed:-1,accel:2}),
    carPart('cyclone','Cyclone Twin',{speed:2,accel:-1}),
    carPart('fizz','Fizz Chamber',{accel:-1,boost:2}),
    carPart('quiet','Bumble Motor',{speed:-1,accel:1,grip:1,boost:1}),
    carPart('comet','Comet Stack',{speed:1,grip:-1,boost:1})
  ],
  spoiler:[
    carPart('lip','Lip wing'),
    carPart('none','Clean deck',{accel:1,grip:-1}),
    carPart('fin','Dorsal fin',{speed:1,accel:-1}),
    carPart('kite','Kite tail',{speed:-1,grip:2}),
    carPart('twin','Twin sail',{accel:-1,boost:2}),
    carPart('plume','Plume rack',{grip:1,boost:1})
  ],
  paint:[
    carPart('coral','Guava red',{color:'#ff497b'}),carPart('lime','Key lime',{color:'#9fe328'}),
    carPart('sun','Sun zest',{color:'#ffbc27'}),carPart('aqua','Lagoon aqua',{color:'#13d5c6'}),
    carPart('indigo','Indigo pop',{color:'#5d4ce7'}),carPart('berry','Berry purple',{color:'#bd47db'}),
    carPart('pink','Dragonfruit',{color:'#ff75c7'}),carPart('tide','Cerulean',{color:'#2484ee'}),
    carPart('mint','Frosted mint',{color:'#96f5bb'}),carPart('orange','Tangerine',{color:'#fb741f'}),
    carPart('rose','Wild raspberry',{color:'#d32d5c'}),carPart('plum','Midnight plum',{color:'#63307c'})
  ],
  accent:[
    carPart('cream','Vanilla',{color:'#fff1d2'}),carPart('ink','Licorice',{color:'#27273b'}),
    carPart('gold','Honey gold',{color:'#ffc750'}),carPart('glass','Sea glass',{color:'#88fff0'}),
    carPart('lilac','Pale lilac',{color:'#ebc1ff'}),carPart('red','Poppy',{color:'#ff5047'}),
    carPart('petal','Rosewater',{color:'#ffa9bf'}),carPart('ice','Cyan frost',{color:'#c6f5ff'}),
    carPart('lime','Citron',{color:'#dbff78'}),carPart('silver','Moon silver',{color:'#c3d6e8'})
  ],
  decal:[
    carPart('stripe','Rally stripes',{shape:'stripe'}),carPart('check','Checkerboard',{shape:'check'}),
    carPart('flame','Flame tongue',{shape:'flame'}),carPart('star','Starlight',{shape:'star'}),
    carPart('wave','Breaker',{shape:'wave'}),carPart('dot','Jam dots',{shape:'dot'}),
    carPart('bolt','Lightning',{shape:'bolt'}),carPart('heart','Two hearts',{shape:'heart'}),
    carPart('leaf','Clover leaf',{shape:'leaf'}),carPart('none','Solid paint',{shape:'none'})
  ]
};

export const defaultKart={
  name:'Guava Comet',chassis:'pocket',tires:'street',engine:'sprinter',spoiler:'lip',
  paint:'coral',accent:'cream',decal:'stripe'
};

export function normalizeKartDesign(raw){
  const clean={name:typeof raw?.name==='string'?raw.name.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,30):''};
  clean.name||=defaultKart.name;
  for(const [slot,parts] of Object.entries(kartParts)){
    clean[slot]=parts.some(part=>part.id===raw?.[slot])?raw[slot]:defaultKart[slot];
  }
  return clean;
}

const ratings={speed:6,accel:5,grip:6,boost:5};
export function kartStats(raw){
  const design=normalizeKartDesign(raw),values={...ratings};
  for(const [slot,parts] of Object.entries(kartParts)){
    const part=parts.find(option=>option.id===design[slot]);
    for(const key of Object.keys(ratings))values[key]+=part[key]??0;
  }
  for(const key of Object.keys(ratings))values[key]=Math.max(1,Math.min(10,values[key]));
  return values;
}

export const kartItems={
  fizz:{name:'Rocket Fizz',description:'Vent a bottle for a burst of speed.',color:'#ffb13a'},
  bubble:{name:'Pearl Bubble',description:'Blocks the next trap or rival hit.',color:'#79f4f3'},
  tack:{name:'Jam Patch',description:'Drop a sticky puddle behind you.',color:'#ee67aa'},
  spark:{name:'Spark Puck',description:'Zap the nearest rival in front of you.',color:'#efdf75'}
};

function driver(id,name,animal,quip,color,accent,design){
  return {id,name,animal,quip,color,accent,design:normalizeKartDesign({name,...design})};
}

export const kartCups=[
  {
    id:'thimble',name:'Thimble Cay',color:'#f89340',
    description:'Orchard boulevards, a parade pier and a cast of farm-stand hotshots.',
    trophy:{name:'Golden Thimble Cup',shape:'thimble',color:'#ffbd40',accent:'#fa527e'},
    tracks:['jam','parade','cider','poppy'],
    drivers:[
      driver('clank','Clank Marmalade','raccoon','Pit strategy is mostly snacks.','#69798a','#ff965c',{chassis:'wagon',paint:'orange',accent:'cream',decal:'check'}),
      driver('dizzy','Dizzy Peep','duck','I fitted a horn. It sounds exactly like me.','#fbe36f','#ff6f52',{chassis:'pod',paint:'sun',accent:'red',decal:'star'}),
      driver('pippin','Pippin Pockets','rabbit','Three pockets full of spare tires!','#e7c1ed','#a665ce',{chassis:'bullet',paint:'berry',accent:'lilac',decal:'stripe'}),
      driver('turnip','Turnip Turbo','goat','This beard is aerodynamic.','#ddd6c9','#815f53',{chassis:'buggy',paint:'lime',accent:'ink',decal:'bolt'}),
      driver('whistle','Whistlestitch','hedgehog','I sew my own checkered flags.','#b77a57','#ff8eb6',{chassis:'cabrio',paint:'pink',accent:'gold',decal:'heart'})
    ]
  },
  {
    id:'fizzbreak',name:'Fizzbreak Isle',color:'#20c8cf',
    description:'Stormy inlets and bright boardwalks run by a crew of oddball coast racers.',
    trophy:{name:'Silver Breakwater Cup',shape:'wave',color:'#91f2ef',accent:'#527eea'},
    tracks:['kelp','lemon','gull','storm'],
    drivers:[
      driver('crimp','Captain Crimp','crab','I brake sideways. It is a crab thing.','#fc7255','#ffa776',{chassis:'skiff',paint:'coral',accent:'gold',decal:'wave'}),
      driver('nori','Nori Two-Laps','otter','Your hubcaps look like my favorite shells.','#884f42','#f5ba88',{chassis:'buggy',paint:'tide',accent:'ice',decal:'bolt'}),
      driver('bubbleby','Baron Bubbleby','pufferfish','Careful. I inflate when excited.','#accf66','#feea6c',{chassis:'pod',paint:'mint',accent:'lime',decal:'dot'}),
      driver('goggle','Goggle Finch','seagull','The wheels were my idea.','#e7f4ff','#abdbe8',{chassis:'bullet',paint:'aqua',accent:'cream',decal:'flame'}),
      driver('parcel','Postmaster Puddle','frog','Rain or shine. Mostly rain.','#63c99c','#cdec84',{chassis:'parcel',paint:'lime',accent:'glass',decal:'star'})
    ]
  },
  {
    id:'prismwake',name:'Prismwake Atoll',color:'#ac64eb',
    description:'Glowing salt flats, gem bridges and starlit banks host the final tournament.',
    trophy:{name:'Prismwake Grand Cup',shape:'prism',color:'#bc92ff',accent:'#ffcf69'},
    tracks:['mirror','meteor','lantern','prism'],
    drivers:[
      driver('duchess','Duchess Dazzlewool','alpaca','This cape was wind-tunnel tested.','#eed4f3','#8753ce',{chassis:'cabrio',paint:'plum',accent:'lilac',decal:'star'}),
      driver('velvet','Velvet Comet','bat','My sonar does call out split times.','#664f8a','#fb94a8',{chassis:'bullet',paint:'indigo',accent:'petal',decal:'bolt'}),
      driver('wobble','Dr. Wobblepaws','red panda','I designed the cup holder first.','#c56746','#fff0d9',{chassis:'wagon',paint:'rose',accent:'cream',decal:'check'}),
      driver('nova','Nova Spingle','moth','The finish beacon is absolutely dazzling.','#e9c983','#a071ca',{chassis:'pod',paint:'berry',accent:'lime',decal:'dot'}),
      driver('glimmer','Glimmer Snout','tapir','My left turn signal is a party kazoo.','#574468','#f0b5db',{chassis:'skiff',paint:'tide',accent:'gold',decal:'wave'})
    ]
  }
];

const pickup=(at,...lanes)=>lanes.map(lane=>({type:'pickup',at,lane}));
const fixture=(type,at,lane)=>({type,at,lane});
// Rival drivers leave a little extra margin on salt and the steepest summit approach.
const paceAdjustments={mirror:-1.52,prism:-.38};
function track(cup,id,name,theme,description,colors,nodes,width,laps,...features){
  const [sky,fog,ground,road,edge,accent,sea]=colors;
  return [id,{cup,id,name,theme,description,colors:{sky,fog,ground,road,edge,accent,sea},nodes,width,laps,
    rivalPace:paceAdjustments[id]??0,features:features.flat()}];
}

export const kartTracks=Object.fromEntries([
  track('thimble','jam','Jam Jar Junction','orchard',
    'Crest the orchard ridge, switch back between the jam stands, then race down through the picking lanes.',
    ['#6be8fa','#fff5c3','#79d331','#625c79','#f84e8c','#ffc84b','#36ccd1'],
    [[0,-38,0],[18,-43,0],[34,-38,.8],[50,-25,1.4],[54,-7,2.6],[42,9,3.8],
      [25,8,4.2],[11,12,3.5],[1,27,2.1],[-18,34,1.25],[-38,31,.7],[-52,15,.2],
      [-52,-8,0],[-41,-28,0],[-23,-33,0]],
    13.2,3,pickup(.16,-.65,0,.65),pickup(.58,-.65,0,.65),fixture('pad',.33,.58),
    fixture('slick',.44,-.54),fixture('bump',.72,0),fixture('pad',.78,-.60)),
  track('thimble','parade','Ribbon Pier Parade','parade',
    'Follow a ribbon chicane on the front pier, then weave between the twin parade pavilions.',
    ['#56ccfd','#ffe3cc','#ff9e74','#645d82','#f52791','#ffdf32','#2bd8c6'],
    [[-54,-21,0],[-34,-31,.2],[-14,-28,.6],[7,-35,1.6],[28,-34,2.7],[53,-21,3.4],
      [61,-2,2.7],[54,19,1.1],[33,28,.2],[11,24,0],[-7,14,.2],[-25,15,.7],
      [-43,32,1.6],[-63,30,2.0],[-73,13,1.9],[-69,-6,.9]],
    12.8,3,pickup(.19,-.64,0,.64),pickup(.62,-.62,0,.62),fixture('pad',.13,0),
    fixture('sweeper',.45,-.10),fixture('bump',.79,.24),fixture('slick',.83,-.57)),
  track('thimble','cider','Ciderwheel Switchback','mill',
    'Climb above the millpond, cut back around the waterwheel, and descend a long staircase of bends.',
    ['#91d5ff','#fff2c5','#a3cc32','#725776','#f86343','#ffe438','#4bc4d1'],
    [[-39,-38,0],[-9,-39,1.0],[17,-41,2.6],[39,-27,4.7],[41,-7,5.6],[22,5,5.4],
      [-2,7,5.05],[-8,24,4.5],[8,41,3.0],[32,35,2.4],[53,39,1.9],[59,57,1.4],
      [35,70,1.1],[6,72,.9],[-23,63,.7],[-47,47,.3],[-44,27,.1],[-64,8,.35],
      [-65,-14,.2],[-58,-29,0]],
    12.6,3,pickup(.16,-.62,0,.62),pickup(.54,-.58,0,.58),pickup(.82,-.66,0,.66),
    fixture('pad',.61,-.58),fixture('sweeper',.27,.1),fixture('slick',.45,.42),fixture('bump',.78,.18)),
  track('thimble','poppy','Poppy Float Run','garden',
    'Thread five garden bends and a sunken flower bowl before the sprint past the floats.',
    ['#7df1e9','#ffdeac','#a1e334','#67547d','#ff477e','#fac735','#48c9da'],
    [[-17,-57,0],[12,-54,0],[39,-50,1.1],[54,-30,2],[49,-7,2.7],[29,2,2.7],
      [34,23,2.2],[57,35,1.6],[58,57,1.4],[36,70,2.0],[17,65,3.3],[6,47,3.9],
      [-15,42,3.3],[-38,50,2.1],[-55,37,1.1],[-48,13,.4],[-59,-6,.7],[-62,-30,1.2],[-45,-49,.5]],
    12.2,3,pickup(.14,-.64,0,.64),pickup(.46,-.62,0,.62),pickup(.78,-.63,0,.63),fixture('pad',.36,-.59),fixture('bump',.24,.3),fixture('slick',.65,-.43),fixture('sweeper',.84,.12)),
  track('fizzbreak','kelp','Kelp Postway','reef',
    'Rise over the kelp bridge and pick your line through two reef chicanes and swaying spools.',
    ['#49e9ef','#a5fff0','#63d68f','#477381','#ff895f','#ffe770','#15accd'],
    [[0,-58,0],[25,-51,.3],[46,-36,.6],[62,-15,2.1],[59,6,3.45],[40,21,3.7],
      [21,18,2.4],[7,31,.7],[12,51,0],[-8,65,.4],[-31,54,1.55],[-38,33,1.5],
      [-30,13,.8],[-48,-2,.75],[-61,-20,1.25],[-46,-40,.5],[-23,-56,0]],
    13.2,3,pickup(.12,-.63,0,.63),pickup(.46,-.61,0,.61),pickup(.8,-.64,0,.64),
    fixture('pad',.58,.60),fixture('sweeper',.31,-.17),fixture('sweeper',.70,.20),
    fixture('bump',.90,0),fixture('pad',.89,.63)),
  track('fizzbreak','lemon','Lemonade Causeway','causeway',
    'Wind over two lagoon bridges before the alternating bends through the lemonade stand.',
    ['#51ccfc','#fff49a','#e5bd37','#5c5b88','#fe5e72','#ffea37','#02bfd0'],
    [[-64,-31,0],[-39,-44,0],[-15,-37,1],[7,-30,2.9],[23,-45,4.5],[44,-51,5.1],
      [67,-34,4.4],[73,-9,3.0],[62,12,2],[43,22,1],[22,13,.4],[5,26,0],
      [-9,49,.7],[-32,59,2],[-54,48,1.8],[-58,24,.9],[-72,4,.1]],
    12.5,3,pickup(.15,-.63,0,.63),pickup(.51,-.61,0,.61),pickup(.75,-.66,0,.66),fixture('pad',.33,.48),fixture('pad',.65,-.50),fixture('slick',.41,-.27),fixture('sweeper',.70,.04),fixture('bump',.87,0)),
  track('fizzbreak','gull','Gull Postal Dash','harbor',
    'Loop through stacked dock roads, square the sorting-yard bends and dive under the mail crane.',
    ['#60c2ff','#ffd9ed','#40cb8c','#4f5c80','#f65fb0','#ffe153','#25a6e2'],
    [[-59,-32,0],[-42,-55,.65],[-18,-57,1.7],[4,-50,2.8],[28,-55,4.0],[53,-58,5.2],
      [69,-40,6.1],[61,-19,5.9],[38,-11,4.75],[19,4,3.4],[37,25,1.6],[48,45,.4],
      [34,61,0],[11,59,.2],[-7,43,1.0],[-16,22,.55],[-38,21,.5],[-62,14,1.2],[-70,-10,1.2]],
    12.7,3,pickup(.11,-.62,0,.62),pickup(.47,-.61,0,.61),pickup(.78,-.65,0,.65),fixture('pad',.14,.58),fixture('sweeper',.26,.20),fixture('slick',.57,-.56),fixture('bump',.63,.32),fixture('slick',.86,.42)),
  track('fizzbreak','storm','Storm Siphon Speedway','storm',
    'Spiral past wind turbines to the highest boardwalk, then race a steep descent through spray gates.',
    ['#6a73db','#dfbaff','#239caa','#41466d','#ff713e','#fdf452','#375bd1'],
    [[-28,-59,0],[-3,-54,.2],[23,-63,1.6],[49,-52,3.3],[57,-30,5.3],[43,-13,7.3],
      [49,7,9.4],[72,21,10.9],[73,44,9.8],[56,64,7.2],[34,63,5.4],[15,51,3.0],
      [-7,49,1.1],[-24,59,1.4],[-46,52,1.6],[-58,34,1],[-57,14,.3],[-67,-7,.45],[-53,-35,.2]],
    12.15,3,pickup(.13,-.65,0,.65),pickup(.45,-.62,0,.62),pickup(.78,-.60,0,.60),fixture('pad',.52,-.65),fixture('bump',.32,.19),fixture('sweeper',.59,.08),fixture('sweeper',.70,-.06),fixture('slick',.84,.58)),
  track('prismwake','mirror','Mirror Salt Slalom','salt',
    'The salt slalom alternates three sharp direction changes with a wide double-apex bowl.',
    ['#f38cdc','#fce2ff','#8d99ed','#54577b','#50e7e2','#f8e864','#6b7fff'],
    [[-51,-39,0],[-28,-55,.8],[-6,-45,1.75],[18,-54,2.2],[53,-48,2.1],[67,-27,1.2],
      [52,-4,0],[32,9,0],[40,27,.7],[58,42,2.4],[55,62,4.3],[33,76,5.1],
      [10,69,3.7],[-3,51,1.9],[-8,30,.7],[-29,23,.3],[-49,31,1.4],[-67,17,1.5],[-66,-10,.6]],
    12.4,3,pickup(.14,-.62,0,.62),pickup(.52,-.62,0,.62),pickup(.82,-.64,0,.64),
    fixture('pad',.37,.60),fixture('slick',.25,.43),fixture('sweeper',.58,.02),
    fixture('bump',.68,-.16),fixture('slick',.89,-.53),fixture('pad',.86,.51)),
  track('prismwake','meteor','Meteor Meadow','meteor',
    'Dive into a crater, climb the meteor rim and link the two jumps over glowing rock gullies.',
    ['#482b83','#c682e6','#6952ab','#3c457a','#fa507f','#53ffc8','#4b4cd0'],
    [[-2,-63,0],[24,-67,.15],[51,-53,.8],[65,-30,3.2],[61,-5,6.1],[40,10,7.7],
      [24,26,3.95],[35,45,1.0],[47,63,2.5],[29,83,4.5],[4,87,4.7],[-16,73,3.4],
      [-38,75,1.9],[-58,59,2.8],[-62,34,4.0],[-55,11,2.2],[-69,-13,.5],[-51,-38,0],[-24,-53,0]],
    12.7,3,pickup(.14,-.67,0,.67),pickup(.47,-.59,0,.59),pickup(.8,-.60,0,.60),
    fixture('pad',.60,.55),fixture('bump',.35,-.18),fixture('bump',.54,.12),
    fixture('sweeper',.73,.02),fixture('slick',.88,-.43),fixture('pad',.94,-.65)),
  track('prismwake','lantern','Lantern Coil','nightmarket',
    'Snake around the lantern bazaar, turn back at the rooftops and descend through the night stalls.',
    ['#4c3a9d','#ca9deb','#8a59a7','#50416e','#f43c8d','#fbcd5c','#3248bb'],
    [[-52,-52,0],[-29,-61,1.95],[-6,-55,3.1],[17,-62,3.9],[43,-59,4.9],[63,-44,6.0],
      [65,-21,7.25],[43,-5,8.7],[15,-12,9.0],[-8,-1,8.6],[-9,21,6.5],[12,38,4.4],
      [37,27,3.2],[63,29,2.7],[77,50,2.25],[60,73,1.9],[35,82,1.5],[12,74,.9],
      [-12,82,.6],[-40,70,.4],[-54,49,.45],[-52,26,.65],[-68,8,.55],[-71,-20,.4]],
    12.1,3,pickup(.10,-.62,0,.62),pickup(.40,-.66,0,.66),pickup(.71,-.63,0,.63),fixture('pad',.46,-.57),fixture('pad',.86,.57),fixture('sweeper',.27,-.11),fixture('slick',.52,.47),fixture('bump',.56,-.1),fixture('sweeper',.79,.13)),
  track('prismwake','prism','Prism Crown Summit','summit',
    'Climb the six-peak ridge, chain the summit switchbacks and choose a downhill line through two crystal gates.',
    ['#6e3bc1','#ffd0fd','#a071d8','#4e4585','#6ef5de','#ffe369','#486be2'],
    [[-48,-64,0],[-22,-73,.9],[4,-65,1.7],[29,-73,3.6],[58,-63,5.5],[77,-46,7.5],
      [78,-21,9.65],[59,-1,11.7],[34,-2,13.4],[13,13,14.4],[25,37,13.8],[53,36,11.3],
      [75,50,9.1],[76,72,6.1],[55,90,4.3],[29,93,3.0],[5,79,1.9],[-19,88,1.55],
      [-45,80,1.3],[-62,62,1.45],[-63,38,.85],[-51,17,.4],[-68,-4,.8],[-75,-31,.6],[-67,-53,.4]],
    12.35,3,pickup(.11,-.67,0,.67),pickup(.39,-.61,0,.61),pickup(.70,-.62,0,.62),
    pickup(.88,-.63,0,.63),fixture('pad',.34,-.64),fixture('pad',.78,.62),
    fixture('sweeper',.25,.05),fixture('bump',.54,.12),fixture('slick',.60,-.48),
    fixture('sweeper',.82,.08),fixture('bump',.69,.55))
]);

export const kartGarageLimit=12;
function checkedTimes(raw){
  return Object.fromEntries(Object.keys(kartTracks).flatMap(id=>{
    const time=raw?.[id];
    return Number.isFinite(time)&&time>0&&time<=36000?[[id,time]]:[];
  }));
}

export function normalizeKartProgress(raw){
  const cars=Array.isArray(raw?.cars)
    ?raw.cars.slice(0,kartGarageLimit).filter(car=>car&&typeof car==='object').map(normalizeKartDesign)
    :[];
  if(!cars.length)cars.push({...defaultKart});
  const index=Number.isInteger(raw?.selected)?raw.selected:0;
  return {cars,selected:Math.max(0,Math.min(cars.length-1,index)),wins:checkedTimes(raw?.wins),times:checkedTimes(raw?.times)};
}

export function kartCupWon(progress,cupId){
  const cup=kartCups.find(candidate=>candidate.id===cupId);
  return Boolean(cup?.tracks.every(id=>Number.isFinite(progress?.wins?.[id])&&progress.wins[id]>0));
}

export function isKartCupOpen(progress,cupId){
  const index=kartCups.findIndex(cup=>cup.id===cupId);
  return index>=0&&kartCups.slice(0,index).every(cup=>kartCupWon(progress,cup.id));
}

export function recordKartResult(progress,trackId,{place,time}={}){
  const next=normalizeKartProgress(progress);
  const circuit=Object.hasOwn(kartTracks,trackId)?kartTracks[trackId]:null;
  if(!circuit||!isKartCupOpen(next,circuit.cup)||!Number.isInteger(place)||place<1||place>6
    ||!Number.isFinite(time)||time<=0||time>36000)return next;
  next.times[trackId]=Math.min(time,next.times[trackId]??Infinity);
  if(place===1)next.wins[trackId]=Math.min(time,next.wins[trackId]??Infinity);
  return next;
}
