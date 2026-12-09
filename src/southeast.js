import {sightApproach,southeastSights} from './southeast-discoveries.js';
import {isRouteMap,routeLinks,routeMaps,routeRoad,routeStructures,southeastLandmarkPlots} from './southeast-routes.js';

// The Tideglass coast has a single landward entrance. Every trail has two surveyed ends.
const entries=[
  ['sunwash','Sunwash Beach',[478,457],'coast',['#d5953e','#f2ca63','#965027','#008b9b'],
    'Amber sand, striped sails and a trail through the palms',
    [['sunglass','Sunglass Dunes',0,0],['sailwash','Sailwatch Point',-21,-18],['amberfoam','Amberfoam Pools',18,20]]],
  ['coralsteps','Coralstep Beach',[607,479],'coast',['#d29062','#f7be83','#ac5143','#e63f5c'],
    'Coral shelves and sheltering rocks along the tidal footpath',
    [['coralwalk','Coral Walk',0,0],['petalreef','Petal Reef',-20,20],['rosepool','Rosewater Pool',19,-18]]],
  ['tideglass','Tideglass Beach',[736,525],'coast',['#c3a74d','#ebcc69','#357e70','#00a99f'],
    'A sea cave and the last sandbar before the island',
    [['glassbar','Tideglass Sandbar',0,0],['saltarches','Salt Arches',-22,-18],['fanpool','Fan Shell Pool',20,19]]],
  ['sunseedisle','Sunleaf Island',[866,581],'island',['#4e9e16','#97ba29','#22683b','#e76426'],
    'A low, sea-level island of orchards, gardens and little farm roads',
    [['sunleaf','Sunleaf Village',0,0],['sunleaforchard','Windfall Orchard',-22,18],['sunleafspring','Buttercup Springs',20,-19]]],
  ['pearlyharbor','Pearly Harbor',[866,722],'harbor',['#bd833b','#e7b970','#077586','#d75825'],
    'A sheltered harbor with pearl-colored quays, a signal tower and sailmakers',
    [['pearlyquay','Pearlkeeper Quay',0,0],['harborlight','Beacon Head',22,-18],['coppersails','Copper Sail Yard',-23,18]]],
  ['mushytown','Mushy Town',[737,722],'garden',['#58961b','#9eb832','#2b6b26','#d93557'],
    'A market under giant caps, with spore terraces and orchards',
    [['capmarket','Cap and Kettle Square',0,0],['sporeterrace','Spore Terraces',20,-18],['velvetpatch','Velvetcap Hollow',-24,18]]],
  ['fairycity','Fairy City',[866,858],'grove',['#248752','#75b83b','#175963','#b044cf'],
    'Lantern bridges, tall silkwood crowns and garden pavilions',
    [['silkcourt','Silkwood Court',0,0],['mothsteps','Moonmoth Steps',19,-21],['dewgrove','Dew Lantern Grove',-21,19]]],
  ['rockymountains','Rocky Mountains',[607,807],'ridge',['#b76637','#e4a048','#873f33','#3d9b91'],
    'Rust-red ridges, sun-baked stonework and stacked lookout terraces',
    [['redstair','Red Stair Village',0,0],['copperledge','Copper Ledge',-22,20],['windcairn','Windcairn Pass',20,-18]]],
  ['jakartacity','SunLeaf City',[601,611],'canal',['#2d447c','#7fa1dd','#233c70','#56e2ff'],
    'Canal-side trading streets, tiled shophouses and a waterfront market',
    [['canalmarket','Canal Market',0,0],['redtile','Red Tile Lane',23,-19],['spicequay','Spice Quay',-23,19]]],
  ['darkdungeonforest','Dark Dungeon Forest',[737,866],'hollow',['#287256','#629341','#203953','#864fc4'],
    'A sunken woodland and the entrance to the twelve Lantern Burrows',
    [['rootgate','Rootgate Clearing',0,0],['amberroot','Amberroot Path',-21,18],['silenthollow','Silentbell Hollow',20,-19]]]
];

const districtSizes={
  sunwash:[67,53,'spit'],coralsteps:[61,63,'hollow'],tideglass:[74,52,'oval'],
  sunseedisle:[93,76,'terraces'],pearlyharbor:[109,91,'inlet'],mushytown:[78,81,'hollow'],
  fairycity:[82,92,'ridge'],rockymountains:[94,103,'ridge'],jakartacity:[112,106,'oval'],
  darkdungeonforest:[86,82,'hollow']
};
export const southeast=Object.fromEntries(entries.map(([id,name,[x,z],style,palette,note,places])=>[
  id,{name,x:478+(x-478)*1.58,z:457+(z-457)*1.58,style,palette,note,places,entry:places[0][0],
    rx:districtSizes[id][0],rz:districtSizes[id][1],contour:districtSizes[id][2],tone:palette[0]}
]));
export const isSoutheast=realm=>Object.hasOwn(southeast,realm)||isRouteMap(realm);
export const southeastRegion=realm=>routeMaps[realm]??southeast[realm];

// Coordinates are in each realm's local space. The signs face inland.
export const southeastLinks=[
  ['starward',31,44,'sunwash',-34,-12],
  ['sunwash',34,10,'coralsteps',-34,-10],
  ['coralsteps',34,9,'tideglass',-34,-12],
  ['tideglass',33,11,'sunseedisle',-34,-9],
  ['sunseedisle',10,35,'pearlyharbor',-10,-35],
  ['pearlyharbor',-35,3,'mushytown',35,6],
  ['pearlyharbor',7,35,'fairycity',8,-35],
  ['mushytown',-35,8,'rockymountains',34,-10],
  ['mushytown',-13,-34,'jakartacity',1,35],
  ['mushytown',10,35,'darkdungeonforest',0,-35],
  ['fairycity',-35,4,'darkdungeonforest',35,4],
  ['rockymountains',-9,-34,'jakartacity',-34,6],
  ['rockymountains',33,16,'darkdungeonforest',-34,11]
];

function trailEnd(realm,x,z,id){
  const length=Math.hypot(x,z);
  const inward=[-x/length,-z/length];
  return {id,realm,x,z,inward,yaw:Math.atan2(-inward[0],-inward[1]),
    arrival:[x+inward[0]*3.8,z+inward[1]*3.8]};
}

const trailsByRealm=new Map();
for(const [i,[a,x,z,b,u,v]] of [...southeastLinks,...routeLinks].entries()){
  const first=trailEnd(a,x,z,i),second=trailEnd(b,u,v,i);
  for(const [end,destination] of [[first,second],[second,first]]){
    if(!trailsByRealm.has(end.realm))trailsByRealm.set(end.realm,[]);
    trailsByRealm.get(end.realm).push({...end,destination});
  }
}
export const southeastTrails=realm=>trailsByRealm.get(realm)??[];

const southeastSteps=new Map();
export function nextSoutheastTrail(realm,destination){
  if(realm===destination||(!isSoutheast(realm)&&realm!=='starward'))return null;
  const end=isSoutheast(destination)?destination:'starward';
  const key=realm+'/'+end;
  if(southeastSteps.has(key))return southeastSteps.get(key);
  const visited=new Set([realm]);
  const queue=southeastTrails(realm).map(trail=>({realm:trail.destination.realm,first:trail}));
  for(const leg of queue){
    if(visited.has(leg.realm))continue;
    if(leg.realm===end){
      southeastSteps.set(key,leg.first);
      return leg.first;
    }
    visited.add(leg.realm);
    for(const trail of southeastTrails(leg.realm))queue.push({realm:trail.destination.realm,first:leg.first});
  }
  return null;
}

export const southeastPlaces=Object.fromEntries(entries.flatMap(([realm,name,,,palette,,places])=>
  places.map(([id,label,x,z],i)=>{
    const data=southeastSights[id];
    const yaw=Math.atan2(x-data.x,z+3-data.z);
    const sight={...data,yaw};
    return [id,{name:label,realm,x,z,travel:[x,z+4],marker:sightApproach(sight,yaw,2.7),sight,
      note:name,color:palette[i?1:0],discoverWithin:i?15:undefined}];
  })
));

export const southeastSightsIn=realm=>isRouteMap(realm)?[routeMaps[realm].sight]:
  (southeast[realm]?.places??[]).map(([id])=>southeastPlaces[id].sight);

export const southeastLandmarks={
  sunwash:[-12,-11,'The Sun Dial'],
  coralsteps:[-10,-13,'Rose Coral Shelf'],
  tideglass:[11,-13,'The Tideglass Arch'],
  sunseedisle:[-9,-8,'Windfall Cider Mill'],
  pearlyharbor:[-10,-12,'The Pearl Lantern'],
  mushytown:[-9,-9,'The Coppercap Pavilion'],
  fairycity:[-9,-10,'The Silkwood Lantern'],
  rockymountains:[-10,-10,'The Red Stair Observatory'],
  jakartacity:[-10,-12,'Pepper and Lantern Market'],
  darkdungeonforest:[-9,-7,'The Lantern Burrows']
};
export const burrows='lanternburrows';
export const burrowNames=[
  'Rootgate Warren','Resin Cistern','Split Antennae','Amber Switchbacks',
  'The Brood Tunnels','Echo Silkways','Siltglass Sluice','The Six Galleries',
  'Basalt Nursery','The Luminous Fault','Fallow Crown','The Lantern Heart'
];

const fauna=[
  ['sundialcrab','Sundial Crab','crab','#ea905c','#ffe19d','berry','sunglass',-5,10,'Its shell keeps the afternoon light long after dusk.'],
  ['kitemew','Kitemew','gull','#fbe6cb','#e47875','stone','sailwash',-16,-20,'It follows bright pennants when the wind changes.'],
  ['coralbutton','Coralbutton','snail','#e37888','#fbd091','petal','petalreef',-22,18,'It plants tiny anemones in the grooves of its shell.'],
  ['tideribbon','Tideribbon','silkskip','#65d2be','#fa999d','berry','rosepool',20,-18,'The edges of its fins curl up like ribbons in the shallows.'],
  ['glasshopper','Glasshopper','axolotl','#65c6cc','#cb92dc','berry','glassbar',8,9,'You can hear its glassy footfalls when the flats are quiet.'],
  ['saltflit','Saltflit','moth','#e6bbdf','#7adfd2','petal','saltarches',-21,-16,'It folds up like a salt crystal when it lands.'],
  ['quincequill','Quincequill','hedgehog','#dc9a56','#f9d263','berry','sunleaforchard',-21,19,'It carries fallen quince to hollow trees to ripen.'],
  ['saffronskip','Saffronskip','hare','#e4bc6c','#fff0ad','treat','sunleafspring',19,-15,'It hates getting its feet wet, even in a sun shower.'],
  ['pearlpip','Pearlpip','gull','#f4e3e1','#7f8dd5','berry','harborlight',23,-17,'It leaves strings of tiny shells on the beacon keeper’s sill.'],
  ['coppercleat','Coppercleat','crab','#c96759','#fedb85','stone','coppersails',-22,17,'It lifts its claws to the wind and coasts along the dock.'],
  ['velvetbonnet','Velvetbonnet','sprite','#f09d9d','#ee684a','treat','velvetpatch',-20,19,'It can pull its felt hood down until only its toes show.'],
  ['porciniroll','Porciniroll','berry','#e0a268','#f8ca87','petal','sporeterrace',19,-16,'It rolls downhill after rain to spread warm brown spores.'],
  ['silkbell','Silkbell','moth','#c1a0e9','#ffdb81','petal','mothsteps',19,-20,'Its wings chime when it lands on a silkwood leaf.'],
  ['threadfawn','Threadfawn','unicorn','#ccebb7','#6bb2aa','treat','dewgrove',-20,20,'It winds fallen silk around the bases of young trees.'],
  ['flintruff','Flintruff','fox','#cf794d','#f1d090','stone','copperledge',-22,20,'A line of quartz runs between the pads of its front feet.'],
  ['ridgeclinker','Ridgeclinker','dragon','#c38359','#7cd7bc','crystal','windcairn',22,-17,'It breaks loose slate by warming one side and cooling the other.'],
  ['gingertail','Gingertail','mouse','#6489c3','#e5a5cc','berry','redtile',23,-18,'It sleeps in empty baskets where spice dust still clings to the weave.'],
  ['banyankite','Banyan Kite','owl','#576da9','#9ce6ea','treat','spicequay',-23,19,'It follows boat lanterns home and nests in the roots of a banyan.'],
  ['amberdriller','Amberdriller','bee','#dfae54','#b9735c','treat','amberroot',-23,18,'It stores its collected resin beneath the burrow lanterns.'],
  ['umbrawick','Umbrawick','moth','#8c80b7','#e8a9ce','petal','silenthollow',22,-20,'Its violet light grows warmer as the forest gets darker.']
];

const familyByStyle={coast:'Shore',island:'Orchard',harbor:'Harbor',garden:'Woodland',grove:'Canopy',
  ridge:'Highland',canal:'Canal',hollow:'Burrow'};
const familyKinds={silkskip:'ray',berry:'spore roller'};
export const southeastSpecies=Object.fromEntries(fauna.map(([id,name,kind,color,accent,favorite,place,,,lore])=>{
  const {name:habitat,realm}=southeastPlaces[place],{style}=southeast[realm];
  return [id,{name,family:familyByStyle[style]+' '+(familyKinds[kind]??kind),
    kind,color,accent,favorite,trust:style==='coast'?1:2,place:habitat,lore}];
}));
export const southeastWildlife=fauna.map(([id,,,,,,place,x,z])=>[id,x,z,1.3,southeastPlaces[place].realm]);

const guides=[
  ['sunwash','Ina Selkie','Beach surveyor','A stone for the tide gauge','stone',2,'The Coral Walk is past the eastern trail sign. Before you go, could you help me weigh down this tide gauge?'],
  ['coralsteps','Paz Brine','Reef gardener','A basket for the reef','petal',3,'Coralbutton keeps taking the petals from my basket. Bring a few more and I’ll leave a stack for it.'],
  ['tideglass','Tala Reed','Sandbar warden','Light across the flats','crystal',2,'The far sign leads to Sunleaf Island. Bring me two crystals for its lamp so people can find it in the sea mist.'],
  ['sunseedisle','Mira Quince','Orchard keeper','First press of the season','berry',3,'The wind knocked fruit off the young trees. I’d like to press a little juice for the next beach traveler.'],
  ['pearlyharbor','Salma Pearl','Harbor lightkeeper','Glass for the Pearl Lantern','crystal',3,'The harbor light lost a pane in the last gale. The sail yard is gathering wood while I look for clear crystal.'],
  ['mushytown','Orla Bracket','Cap market cook','A capful of breakfast','treat',2,'The Velvetbonnets are fond of our mushroom eaves. If I leave a basket of biscuits out, they let me get the ovens lit.'],
  ['fairycity','Yuna Silkwright','Canopy gardener','The fallen lantern','petal',3,'I’m making paper for the lantern I found after the storm. Petals give the pulp enough color to see between the leaves.'],
  ['rockymountains','Rafi Cairn','Stone stair keeper','A warm step','stone',4,'I’ve been replacing the steps above the village, one at a time. The stones warm up before the sun comes over the ridge.'],
  ['jakartacity','Sari Wibowo','Canal market steward','The morning market','wood',3,'Welcome to '+southeast.jakartacity.name+'. I’m repairing a spice stall by the canal. Could you spare three pieces of wood for the awning?'],
  ['darkdungeonforest','Ivo Wick','Burrow cartographer','A light for the first descent','crystal',2,'The Lantern Burrows run twelve chambers deep. Read the rune clues and look for the wardens before you try the next passage.']
];
const materialLabels={berry:'sunberries',crystal:'crystals',wood:'pieces of wood',stone:'stones',petal:'bloom petals',treat:'meadow biscuits'};
export const southeastVillagers=guides.map(([realm,name,role,quest,item,count,intro],i)=>({
  id:'guide-'+realm,realm,region:southeast[realm].entry,name,role,x:5,z:-5,
  colors:[['#c29173','#a87557','#dea783'][i%3],southeast[realm].palette[3],'#493838'],
  quest,find:'Bring '+count+' '+materialLabels[item],goal:{item,count},intro,
  done:'Thank you. Take these for the next stretch of the trail.',
  after:realm==='darkdungeonforest'?'The burrow map fills in as you walk. Check it at each fork.':'The trail signs point to the next stop in either direction.',
  reward:{hpPotion:2,treat:3}
}));

export const jakartaBridges=[-53,-20,0,20,53].map(z=>[16.5-Math.sin(z*.068)*2.1,z]);
const districtRoads={
  sunwash:[[[-44,3],[-25,-9],[-8,-19],[14,-22],[33,-15],[46,1]]],
  coralsteps:[[[-37,9],[-26,19],[-5,26],[14,26],[33,10],[40,-8]]],
  tideglass:[[[-27,-20],[-7,-24],[11,-27],[37,-22],[46,-6]]],
  sunseedisle:[[[-42,12],[-21,18],[0,29],[25,32],[50,22],[55,-1],[41,-20],[21,-16]]],
  pearlyharbor:[[[0,0],[24,-8],[27,-24],[29,-42],[46,-51],[58,-32],[66,-5],[61,22],[44,36],[23,28],[7,35]],
    [[0,0],[-19,7],[-31,27],[-33,45],[-20,53],[10,56],[35,52]]],
  mushytown:[[[-35,8],[-34,-16],[-16,-24],[7,-29],[29,-26],[35,-10],[25,14],[10,28]]],
  fairycity:[[[8,-35],[26,-26],[41,-12],[46,13],[25,31],[-6,41],[-29,30],[-35,4]]],
  rockymountains:[[[-9,-34],[-36,-31],[-42,-13],[-31,-2],[-29,24],[-14,45],[8,43],[33,25]]],
  jakartacity:[[[-16,0],[33,0]],[[9,-20],[30,-20]],[[10,20],[30,20]],[[11,-56],[11,56]],[[23,-58],[23,58]],
    [[-48,-37],[-20,-52],[9,-53],[32,-53],[51,-40]], [[-45,35],[-16,51],[10,53],[30,53],[52,39]]],
  darkdungeonforest:[[[0,-35],[-25,-25],[-44,-9],[-39,13],[-31,36],[-6,54],[21,47],[36,21],[35,4]]]
};
export const southeastRoads=realm=>realm==='starward'?[[[35,33],[31,39],[31,44]]]:[
  ...southeastTrails(realm).map(({x,z,arrival})=>
    isRouteMap(realm)?routeRoad(realm,x,z):[[0,0],[x*.45,z*.45],arrival,[x,z]]),
  ...(southeast[realm]?.places.slice(1).map(([, ,x,z])=>[[0,0],[x*.58,z*.39],[x,z]])??[]),
  ...(districtRoads[realm]??[])
];

export const southeastStructures={
  ...routeStructures,
  sunwash:[['sundial',-12,-11,6,6],['awning',7,-8,6,4],['dune-rig',-15,-25,19,4]],
  coralsteps:[['coral',-10,-13,9,7],['awning',8,-7,6,4],['reef-nursery',13,-24,14,9]],
  tideglass:[['arch',11,-13,9,4],['awning',-8,-10,6,4],['salt-arches',16,-26,16,6]],
  sunseedisle:[['mill',-9,-8,8,7],['farm',10,-12,7,6],['farm',-16,6,7,6],['farm',15,10,7,6],
    ['orchard-terraces',-17,-28,17,11]],
  pearlyharbor:[['beacon',-10,-12,8,8],['quay',11,-8,8,6],['quay',-14,6,8,6],['awning',11,11,6,4],
    southeastLandmarkPlots.pearlyharbor,['quay',56,12,8,6],['awning',47,40,6,4],['quay',35,42,8,6],
    ['farm',-26,33,7,6],['farm',-18,39,7,6],['farm',-10,46,7,6],['beacon',55,-47,8,8]],
  mushytown:[['cap',-9,-9,10,10],['cap',10,-10,7,7],['cap',-13,6,7,7],['awning',10,11,6,4],
    ['cap-hall',4,-26,17,15]],
  fairycity:[['silkwood',-9,-10,10,10],['pagoda',11,-8,8,7],['pagoda',-12,7,8,7],['pagoda',12,10,8,7],
    ['canopy-lanterns',31,-14,16,12]],
  rockymountains:[['observatory',-10,-10,9,8],['terrace',10,-9,7,7],['terrace',-11,7,7,7],['terrace',11,11,7,7]],
  jakartacity:[['pasar',-10,-12,11,7],['shophouse',7,-12,7,6],['shophouse',-14,5,7,6],
    ['shophouse',7,11,7,6],['awning',-10,15,6,4],['shophouse',29,-10,7,6],
    ['shophouse',30,11,7,6],['shophouse',-21,-11,7,6],['shophouse',-16,39,9,7],['shophouse',-3,44,9,7],
    ['shophouse',-38,27,9,7],['pasar',-36,42,12,8],['pasar',36,-41,12,8],['shophouse',-12,-39,8,7],
    ['shophouse',-28,-33,8,7],['shophouse',35,40,8,7],['shophouse',42,23,8,7],['pasar',44,-25,12,8]],
  darkdungeonforest:[['silkwood',11,-11,10,10],['pagoda',8,12,8,7],['standing',-13,8,7,6],
    ['root-gallery',-9,-23,14,8]]
};
