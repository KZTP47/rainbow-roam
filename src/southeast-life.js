import {burrows,burrowNames,southeast} from './southeast.js';
import {routeMaps} from './southeast-routes.js';
import {burrowActivity,districtActivities,orderActivityChoices,trailActivity} from './southeast-activities.js';

const games=['tictactoe','chess','checkers','morris','congklak','gaple','dots','courier'];
const skin=['#a66e54','#c9946f','#aa7466','#d9a780','#e8bf9a','#855649'];
const hair=['#35313b','#503b38','#624235','#4b4b60','#d7b8a0','#3d322c'];
const lifeByMap=new Map();

function nameSeed(key){
  let seed=2166136261;
  for(const letter of key) seed=Math.imul(seed^letter.charCodeAt(0),16777619);
  return seed>>>0;
}

const given=[
  'Ari','Bela','Caro','Dara','Elin','Fenn','Gia','Hani','Ila','Jori','Kira','Lani',
  'Maren','Niko','Ona','Pia','Ren','Sela','Tari','Uma','Vale','Wren','Yali','Zia',
  'Asha','Bima','Clove','Dian','Elo','Fia','Galen','Hera','Iska','Jaya','Kestrel','Lio',
  'Mika','Noor','Olin','Perri','Rhea','Sinta','Teo','Una','Vika','Willa','Yori','Zuri'
];

const districtPeople={
  sunwash:[['Ada Saffron','Dune rigger','dots'],['Ruan Gale','Glider marshal'],['Lin Salt','Landing judge'],['Osa Hem','Sail mender'],['Neri Pip','Wind reader']],
  coralsteps:[['Kira Reef','Channel keeper','tictactoe'],['Bryn Shell','Nursery runner'],['Mina Fan','Marker carver'],['Yori Brine','Wading guide'],['Lio Teal','Reef watch']],
  tideglass:[['Sela Salt','Sandbar watcher','checkers'],['Olan Reed','Cave guide'],['Gia Glass','Tide observer'],['Dara Bell','Flats drummer'],['Tari Silt','Shell marker reader']],
  sunseedisle:[
    ['Asha Pippin','Cider judge','checkers'],['Tamsin Brook','Millwright'],['Opal Quince','Orchard steward'],['Fenn Pail','Water carrier'],
    ['Cleo Russet','Fruit grader'],['Maren Spile','Cask maker','morris'],['Rue Peel','Windfall picker'],['Jori Fork','Cart handler'],
    ['Pia Hush','Vine pruner'],['Ila Plume','Tasting host'],['Bela Core','Pantry keeper'],['Uma Rustle','Spring inspector']
  ],
  pearlyharbor:[
    ['Neri Pearl','Dockmaster','gaple'],['Lale Pennant','Signal apprentice'],['Nima Wake','Quay keeper','dots'],['Ari Starboard','Jib rigger'],
    ['Teo Tern','Tug pilot'],['Fara Line','Rope maker'],['Ila Float','Fender keeper'],['Caro Shale','Slip painter'],
    ['Bram Tide','Ship carpenter','morris'],['Osa Plum','Harbor cook'],['Jaya Cord','Weigh keeper'],['Kestrel Plank','Pier runner'],
    ['Wren Kite','Weather listener'],['Hani Deck','Night watch'],['Zia Purl','Tally clerk'],['Clove Keel','Boat builder']
  ],
  mushytown:[
    ['Lani Oat','Second cook','tictactoe'],['Teo Ladle','Broth server'],['Una Gills','Spore sorter'],['Ari Dusk','Greengrocer'],
    ['Bela Felt','Basket maker','dots'],['Mika Crumb','Recipe keeper'],['Jori Kettle','Oven stoker'],['Niko Top','Morning regular'],
    ['Hani Moss','Cap gardener'],['Zuri Tin','Dishwasher'],['Perri Brim','Awning keeper'],['Noor Rise','Market watcher']
  ],
  fairycity:[
    ['Nori Veil','Silkwood groundskeeper','chess'],['Perri Chime','Lantern preserver'],['Elin Dew','Canopy gardener'],
    ['Mika Shuttle','Loom keeper','chess','endgame'],['Ona Cedar','Bridge tender'],['Lio Pollen','Moonmoth watcher'],
    ['Yali Petal','Silk-rope spinner'],['Fia Wrap','Court apprentice'],['Maren Span','Rigging keeper'],
    ['Sela Bell','Walkway listener'],['Kestrel Moth','Lamp lighter'],['Rhea Leaf','Pavilion caretaker']
  ],
  rockymountains:[
    ['Vale Slate','Copper lift forewoman','morris'],['Ila Cairn','Stair surveyor'],['Galen Flint','Counterweight keeper'],
    ['Dara Ore','Bunkhouse host','checkers'],['Bela Hinge','Step mason'],['Ona Trestle','Hoist guide'],['Fenn Copper','Ore grader'],
    ['Niko Rise','Observatory porter'],['Cleo Rust','Passing surveyor']
  ],
  jakartacity:[
    ['Sari Wibowo','Canal market steward','congklak'],['Bima Pranata','Canal boat foreman','gaple'],['Sinta Mahari','Pandan tea seller'],
    ['Dian Putri','Ginger cook'],['Jaya Kartika','Clove merchant'],['Ari Santosa','Waybill clerk'],['Dara Cahyani','Canal gardener'],
    ['Bela Iskandar','Tile maker','dots'],['Noor Permata','Cloth merchant'],['Mika Aditya','Barge apprentice'],
    ['Lani Widodo','Float repairer'],['Rhea Kusuma','Hill bridge inspector'],['Pia Haryanto','Lamp shopkeeper'],
    ['Wren Dewi','Floating basket seller'],['Kira Saputra','Canal musician'],['Tari Anggara','Tea bench host','checkers'],
    ['Fia Surya','Delivery captain'],['Ruan Rahayu','Market scale keeper']
  ],
  darkdungeonforest:[
    ['Iska Wick','Rootgate listener','courier'],['Fia Amber','Moth surveyor'],['Wren Moss','Dark trail runner'],['Ila Resin','Rubbing maker'],
    ['Opal Kindling','Watch cook','morris']
  ]
};

// District casts spread into the work neighborhoods. The world finds a clear
// stance near each anchor, leaving entrances and the main walking lines open.
const districtStations={
  pearlyharbor:[[-8,6],[-4,-13],[48,14],[34,-19],[54,-7],[40,36],[50,39],[-17,32],
    [39,45],[-19,38],[-30,36],[35,54],[18,56],[53,-43],[-8,48],[49,-21]],
  fairycity:[[6,2],[-9,-5],[-25,27],[21,-16],[39,-12],[24,27],[-14,31],[-27,34],
    [33,9],[42,13],[-29,15],[8,34]],
  jakartacity:[[5,-5],[25,21],[26,-24],[-14,34],[-29,-27],[-13,0],[40,31],
    [-41,27],[40,-18],[21,47],[42,23],[-22,-47],[-23,41],[-33,42],[-12,33],
    [38,38],[24,-38],[-7,-31]]
};


const districtMonikers={
  sunwash:['Sail','Gale','Kite','Whelk','Dune','Stripe','Plover','Reel','Tern','Saffron'],
  coralsteps:['Shell','Coral','Comb','Fan','Nacre','Rope','Brine','Shoal','Curl','Rose'],
  tideglass:['Bell','Drift','Reed','Glass','Rill','Salt','Flats','Bar','Slip','Whitecap'],
  sunseedisle:['Quince','Brook','Pip','Bushel','Spile','Windfall','Bud','Rind','Seed','Russet'],
  pearlyharbor:['Pearl','Wake','Pennant','Keel','Davit','Cord','Gaff','Line','Shore','Cleat'],
  mushytown:['Frond','Top','Rook','Brim','Felt','Gill','Dew','Ladle','Cap','Velvet'],
  fairycity:['Shuttle','Pollen','Thread','Briar','Chime','Span','Veil','Moth','Silk','Dew'],
  rockymountains:['Cairn','Slate','Hoist','Ore','Shale','Copper','Furnace','Trail','Cliff','Dust'],
  jakartacity:['Pranata','Mahari','Putri','Kartika','Santosa','Cahyani','Iskandar','Permata','Widodo','Kusuma'],
  darkdungeonforest:['Lamp','Root','Bell','Wick','Amber','Resin','Moth','Sill','Ledge','Kindling']
};

const workers={
  wind:['Wind reader','Rigger','Pennant mender','Landing marshal','Sky watcher'],
  signal:['Watch keeper','Lookout apprentice','Signal runner','Bell maker','Relay keeper'],
  pool:['Gauge reader','Pool tender','Water recorder','Shell sorter','Crossing watcher'],
  reef:['Reef tender','Nursery hand','Wading guide','Shell recorder','Marker keeper'],
  stone:['Survey keeper','Marker carver','Stair keeper','Cart runner','Wall mender'],
  garden:['Bed keeper','Seed sorter','Water carrier','Compost keeper','Planting hand'],
  press:['Press operator','Fruit sorter','Cask maker','Juice runner','Scale reader'],
  wharf:['Dock steward','Rope runner','Boat worker','Cargo sorter','Quay keeper'],
  kitchen:['Counter keeper','Second cook','Stall runner','Morning regular','Recipe keeper'],
  fungi:['Spore keeper','Cap sorter','Beds apprentice','Clipping carver','Tally keeper'],
  lantern:['Lantern keeper','Shade maker','Moth watcher','Route listener','Lamp lighter'],
  root:['Root keeper','Rubbing maker','Moss cutter','Watch runner','Forest surveyor']
};

const hostGames={
  wind:['dots','tictactoe','checkers'], signal:['tictactoe','chess','dots'],
  pool:['congklak','checkers','tictactoe'], reef:['tictactoe','congklak','dots'],
  stone:['morris','checkers','chess'], garden:['congklak','tictactoe','checkers'],
  press:['checkers','dots','congklak'], wharf:['gaple','morris','dots'],
  kitchen:['gaple','dots','tictactoe'], fungi:['tictactoe','morris','congklak'],
  lantern:['chess','courier','morris'], root:['courier','morris','checkers']
};

const specifically=[
  ['trail-pipwheel-lane','Tamsin Brook','Millwright','checkers'],
  ['trail-honey-press-field','Mira Quince','Orchard keeper','congklak'],
  ['trail-windfall-shed','Rue Peel','Barn keeper','tictactoe'],
  ['trail-dawn-flag-terrace','Ada Pennant','Flag keeper','tictactoe'],
  ['trail-foamlatch-tower','Lale Wake','Tower keeper','chess','endgame'],
  ['trail-pearl-lantern-walk','Salma Pearl','Harbor lightkeeper','dots'],
  ['trail-the-last-lantern','Hani Deck','Night watch','courier'],
  ['trail-the-glass-loom','Mika Shuttle','Loom keeper','chess','endgame'],
  ['trail-the-steep-hoist','Vale Slate','Lift forewoman','morris'],
  ['trail-warm-cap-steps','Orla Bracket','Cap market cook','tictactoe'],
  ['trail-spice-boat-corner','Bima Pranata','Canal boat foreman','gaple'],
  ['trail-the-night-basin','Fia Amber','Moth surveyor','courier']
];

const locations=new Map(specifically.map(([id,...row])=>[id,row]));

const floorKeepers=[
  ['Ansel Root','Rootgate surveyor','tictactoe'],['Lin Cistern','Water recorder','congklak'],
  ['Ona Echo','Sound surveyor','courier'],['Bela Amber','Counterweight tender','checkers'],
  ['Sela Brood','Clock keeper','dots'],['Kira Weft','Silkways weaver','courier'],
  ['Teo Silt','Sluice warden','gaple'],['Mika Chime','Gallery bell keeper','courier'],
  ['Galen Basalt','Nursery keeper','morris'],['Rhea Fault','Mirror warden','courier'],
  ['Ila Fallow','Memorial warden','chess','endgame'],['Jori Heart','Return passage keeper','courier']
];

function makeResidents(id,palette,entries,activity){
  return entries.map(([name,role,game,variant],index)=>{
    const seed=nameSeed(id+'-'+index);
    const introduction=index===0?activity.intro:
      index===1?activity.steps[0].text:
        index===2?activity.steps.at(-1).text:
          game?'I set my board here when the work slows. You’re welcome to take the other seat.':[
            'I’ve set my things down by the path. I’ll be here until the next crew comes through.',
            'The first watch left their slate at the station. They always write down the small details.',
            'The best part of the day is when the last visitor stops to watch the shift change.',
            'I keep a spare seat for anybody waiting for the crew.'
          ][seed%4];
    return {at:districtStations[id]?.[index],id:id+'-resident-'+index,name,role,game,variant,difficulty:index===0?seed%3:(seed>>>7)%3,
      intro:introduction,after:index===0?activity.done:'Ask me about the next shift any time.',
      colors:[skin[seed%skin.length],palette[(seed>>>8)%palette.length],hair[(seed>>>14)%hair.length]]};
  });
}

function trailResidents(map){
  const {group,id,kind,seed,branchIndex}=map;
  const roster=workers[kind],games=hostGames[kind];
  const variation=(seed>>>9)%3;
  const sizeCounts={pocket:2+(seed%2),lane:3+(seed%2),stop:4+variation,grounds:6+(seed%2)};
  const count=branchIndex<0?6:(sizeCounts[map.tier]??5);
  const position=(map.order+12*Math.max(0,map.branchIndex))*7;
  const rows=Array.from({length:count},(_,index)=>{
    const k=position+index,first=given[k%given.length];
    const last=districtMonikers[group][(Math.floor(k/given.length)*3+index+(seed>>>11))%10];
    return [first+' '+last,roster[(index+(seed>>>3))%roster.length],index===0?games[(seed>>>2)%games.length]:undefined];
  });
  const special=locations.get(id);
  if(special) rows[0]=special;
  return rows;
}

// The atlas uses its own floor link IDs. Life state uses zero-based depth, like
// dungeonLayout and saved expeditions. Keep this identity stable across layout edits.
function describe(realm,depth){
  if(realm===burrows){
    const name=burrowNames[depth];
    if(!name)return null;
    const id=burrows+'-'+depth,activity=burrowActivity(depth);
    const guests=[floorKeepers[depth]];
    if(depth%3===2) guests.push([given[(depth+15)%given.length]+' Wick','Camp assistant']);
    const palette=['#d0a167','#688978','#a66c79','#9165aa'];
    return {id,realm,depth,name,residents:makeResidents(id,palette,guests,activity),activity};
  }
  const route=Object.hasOwn(routeMaps,realm)?routeMaps[realm]:null;
  const district=Object.hasOwn(southeast,realm)?southeast[realm]:null;
  if(!route&&!district)return null;
  const spec=route??district,activity=route?trailActivity(route):districtActivities[realm];
  const entries=route?trailResidents(route):districtPeople[realm];
  return {id:realm,realm,depth:0,name:spec.name,residents:makeResidents(realm,spec.palette,entries,activity),activity};
}

export function southeastLife(realm,depth=0){
  if(typeof realm!=='string'||!Number.isInteger(depth)||depth<0||(realm!==burrows&&depth>0))return null;
  const key=realm===burrows?realm+'-'+depth:realm;
  if(lifeByMap.has(key))return lifeByMap.get(key);
  const life=describe(realm,depth);
  if(!life)return null;
  life.activity=orderActivityChoices(life.activity,nameSeed(key));
  lifeByMap.set(key,life);
  return life;
}

function counter(value,max=1000000){
  return Number.isInteger(value)&&value>=0?Math.min(value,max):0;
}

export function normalizeSoutheastLife(saved){
  const activities={},games={};
  if(!saved||typeof saved!=='object')return {activities,games};
  const ids=[...Object.keys(southeast),...Object.keys(routeMaps)];
  const maps=[...ids.map(id=>southeastLife(id)),...burrowNames.map((_,depth)=>southeastLife(burrows,depth))];
  for(const {id,residents,activity} of maps){
    const stage=counter(saved.activities?.[id],activity.steps.length);
    if(stage) activities[id]=stage;
    for(const resident of residents){
      const scores=saved.games?.[resident.id];
      if(!resident.game||!scores||typeof scores!=='object')continue;
      games[resident.id]={wins:counter(scores.wins),losses:counter(scores.losses),draws:counter(scores.draws)};
    }
  }
  return {activities,games};
}

export function advanceSoutheastActivity(progress,realm,depth,stepIndex,choiceIndex){
  if(!progress?.activities||!Number.isInteger(stepIndex)||!Number.isInteger(choiceIndex))return null;
  const life=southeastLife(realm,depth);
  if(!life||(progress.activities[life.id]??0)!==stepIndex)return null;
  const step=life.activity.steps[stepIndex],choice=step?.choices[choiceIndex];
  if(!choice)return null;
  if(!choice.correct)return {status:'wrong',feedback:choice.feedback,finished:false};
  const next=stepIndex+1,finished=next===life.activity.steps.length;
  progress.activities[life.id]=next;
  return {status:'correct',feedback:choice.feedback,finished,fx:step.fx};
}

export function recordSoutheastGame(progress,life,residentId,result){
  const host=life?.residents.find(resident=>resident.id===residentId&&games.includes(resident.game));
  const field={win:'wins',loss:'losses',draw:'draws'}[result];
  if(!progress?.games||!host||!['wins','losses','draws'].includes(field))return null;
  const scores=progress.games[host.id]??={wins:0,losses:0,draws:0};
  scores[field]=counter(scores[field]+1);
  return {...scores};
}

