import {pathDistance} from './new-regions.js';

// Routes are ordered from the local junction to the far landmark. Each entry is a separate scene.
const districts=[
  ['sunwash','Sunwash Dunes',[3,-29],[
    ['The riggers’ walk','wind','Canvas Gate|Clothline Bluff|Needle Dune|The Red Sail Landing'],
    ['The shell collectors’ pools','pool','Whelk Stairs|Saffron Tide Table|Pearl Lip|Plover’s Bath|Amberback Pool'],
    ['The outer reef','reef','Carmine Shelf|Thimble Bank|Breakwater Perch|Gull’s Last Rock']
  ]],
  ['coralsteps','The Coral Causeway',[-5,-29],[
    ['The coral wardens’ path','reef','Pink Comb Walk|Thread Coral Garden|Tangerine Fingers|The Bristle Beds|Crimson Fan Point'],
    ['The tidal stair','pool','Clamshell Stair|Ribbonpool|Rosesalt Basin|The Half-Moon Flat|Waterline Watch'],
    ['The rope road','signal','Old Rope Gate|Buoy Keep|The Coral Lookout|Nightkeeper’s Mooring']
  ]],
  ['tideglass','Tideglass Causeway',[-6,-28],[
    ['The salt works','stone','Salt Pan Steps|White Kettle Yard|The Clear Brine House|Salt Basket Keep|Mirror Rock'],
    ['The fan shell run','pool','Reedglass Inlet|Three Fan Pools|Green Slip|The Foam Stairs|Blue Wash'],
    ['The storm coast','signal','Keeper’s Footbridge|The Glass Bell|Dry-Lamp Head|Last Flats Beacon']
  ]],
  ['sunseedisle','Sunleaf Crossing',[4,-29],[
    ['The homestead lane','garden','Quince Cart Lane|Buttercup Door|Lemonleaf Corner|The Plum Wall|Old Seedloft|Stone Sill|Ashgold Terrace|Kettlefoot Farm'],
    ['The cider trail','press','Pipwheel Lane|Crib Apple Bend|Honey Press Field|Windfall Shed|Cider Run|Quince Bank|The Orchard Cradle|Last Basket Hill'],
    ['The spring loop','pool','Primrose Weir|Buttercup Brook|The Rain Bowl|Fordstone Green|Sunspoke Brook|Frostmint Hollow|The Mill Pond'],
    ['The island rim','wind','Saffron Kite Field|The Wind Map|Pear Basket Head|Lemonlight Lookout|Hillgoat Step|Dry Lantern Edge|The Golden Landing|Canvas Ridge|Far Orchard Pier']
  ]],
  ['pearlyharbor','The Harbor Exchange',[-2,27],[
    ['The boatmakers’ lane','wharf','Tarpitch Row|The Bronze Cleat|Longbeam Slip|Clinker Yard|Copper Tie|The Old Crane|Low Sail Quay|The Rigger’s Basin'],
    ['The harbor watch','signal','Pearl Gate|Dawn Flag Terrace|Three Lamps Ride|The Bar Lookout|Pearl Lantern Walk|Gullkeeper’s Walk|Foamlatch Tower|The Last Lantern'],
    ['The tide district','pool','Silt Table|Sandbar Market|Low Bell Flats|Pearly Creek|Weighmaster’s Pool|Stormwater Curve|The Blue Moorings|Oysterbank'],
    ['The sail trade','wind','Red Canvas Row|Sailmaker’s Court|The Indigo Test|Linen Patch|The Gaff Loft|Coppersail Reach|The Wind Ledger|Spun Rope Corner']
  ]],
  ['mushytown','The Cap Market Lanes',[-2,27],[
    ['The kitchen road','kitchen','Plumcap Passage|Orange Kettle Row|Buttercap Bench|The Ginger Shelf|Saffron Fry Yard|Poppy Bun Street|The Charcoal Stove|Clover Ladle Lane|Warm Cap Steps'],
    ['The spore terraces','fungi','Brightgill Steps|Peacock Spore Beds|Two-Color Bank|Dewcap Garden|Copper Button Beds|The Spore Rookery|Tallcap Rise|The Rain Gill|Pink Spore Meadow|Bluecap Nursery'],
    ['The basket gardens','garden','Moss Whistle Walk|Softcap Fence|Fiddleneck Garden|The Teacap Yard|Dill Bark Terrace|The Felt Beds|Velvet Hedge|Sporewind Corner|Umber Seed Beds'],
    ['The velvet woodland','root','Red Moss Notch|Pinecap Knoll|Earthroot Barrow|Spindlecap Way|Milkcap Clearing|Sleeping Gills|The Crooked Trunk|Ambercap Grove|Foxcap Lookout']
  ]],
  ['fairycity','Silkwood Crossings',[-4,27],[
    ['The ribbon walk','lantern','Wild Silk Gate|Blue Thread Steps|The Glass Loom|Falling Ribbon|Bower of Knots|Lantern Comb|The Reed Chimes|Silkwind Landing|The Tailor’s Bridge'],
    ['The moonmoth gardens','garden','Mothsilk Orchard|Droopbell Arch|Foxglove Terrace|Satin Briar|Lilac Pollen Beds|Seven Petal Walk|The Hollow Loom|Dew Ribbons|Pollen Nest'],
    ['The woodland arcades','root','The Briar Nave|Alder Ring|Silver Root Gallery|Loopwood Arch|Fern Bow|The Green Stair|Mothkeeper’s Grove|Weftwood Path|The High Lantern'],
    ['The spring glades','pool','Veilwater Basin|Hushwater Verge|The Dripping Bower|Sunglint Nook|Three Brocade Pools|The Cedar Spring|Mothglass Pool|The Night Basin']
  ]],
  ['rockymountains','The Red Stair Junction',[2,28],[
    ['The stair terraces','stone','Iron Dust Steps|The Terracotta Gate|Three Cairns Turn|Furnace Ledge|Ochre Rest|Surveyor’s Rise|Slabcut Ridge|The Upper Zigzag|Dustbell Pass'],
    ['The copper trade','wharf','Ore Basket Yard|Copper Pulley|The Iron Trestle|Coppercoil Shed|The Steep Hoist|Ember Scale|South Ore Court|Crimson Cart Path'],
    ['The windswept ridge','signal','Needle Summit|The Copper Weathervane|Widow’s Bell|Spinewind Camp|The Rust Beacon|Brasswind Outlook|Updraft Cairn|The Red Crown'],
    ['The springs below','pool','Orange Seep|Watermark Cut|Gravel Bath|Bluestone Spring|The Spill Cup|Shelfwater Pool|Pumice Steps|Emberwash']
  ]],
  ['jakartacity','Canal Market Crossroads',[-5,-27],[
    ['The market walks','kitchen','Clove Sellers’ Court|Ginger Awnings|Lime Basket Lane|Pandan Arcade|Pepper Steps|The Oyster Cart|Cinnamon Passage|Tamarind Market'],
    ['The red tile quarter','stone','Brick Kiln Steps|Glaze Court|Indigo Shutter Row|Red Clay Walk|Potters’ Bridge|The Terracotta Stacks|Lampwright’s Court|The Kiln Door'],
    ['The boatmen’s lanes','wharf','Spice Boat Corner|Coconut Racks|The Saffron Scales|Needle Quay|The Barge Posts|Rattan Slip|Tin Barge Reach|Floating Basket Court'],
    ['The canal gardens','garden','Banyan Shade|Pandan Trellis|The Lime Beds|Rambutan Arcade|Three Canal Gardens|Lotus Walkway|The Nutmeg Orchard|The Red Bridge Garden']
  ]],
  ['darkdungeonforest','The Rootgate Trails',[2,27],[
    ['The lantern keepers’ path','lantern','Blue-Lamp Thicket|Warden’s Walk|Dim Bell Crossing|The Old Watch Tree|Moss Lantern Row|Deepwick Gate|Amber Watch'],
    ['The forest roots','root','Old Kindling Arch|Rope Root Rise|Hush Oak|Rootglass Fork|Spirit Bark Hollow|Lanternkeeper’s Root|Bitterthorn Passage'],
    ['The resin beds','garden','Fossil Drip Walk|Resin Sill|The Amber Dishes|Sporekeeper’s Garden|Fallow Amber Clearing|The Old Resin Sheds'],
    ['The wet woodland','pool','Dark Fern Well|Glow Reed Cut|Nightwater Shelf|Murkbell Spring|The Quiet Run|Last Water Gate']
  ]]
];

const details={
  wind:['Striped sail frames','The windward frames show which paths are sheltered when the afternoon gusts pick up.'],
  signal:['Trail signal','Watch the vane and bell. Locals use them to relay route and weather changes past the next ridge.'],
  pool:['Water marks','The highest tile marks the wet season. Look for its color on the way to the next crossing.'],
  reef:['Reef nursery','Reef tenders use blue and red markers to keep the growing fans clear of foot traffic.'],
  stone:['Survey stones','The large stones frame a sightline through the pass. The small ones record who surveyed it.'],
  garden:['Planting beds','Locals mark cuttings with patterned cloth so seed traders can match them to the right bed.'],
  press:['Harvest press','The low tray carries the first pressing to the baskets before the press closes for the evening.'],
  wharf:['Trade scales','The beam keeps a tally of the baskets carried over from the previous crossing.'],
  kitchen:['Market stall','The lidded jars hold the ingredients for the early shift. The open ones are ready to carry down to the road.'],
  fungi:['Spore beds','The brightest caps have already released their spores. The darker ones are still growing.'],
  lantern:['Lantern frame','The lantern keepers use the spacing between lights to flag where the road changes direction.'],
  root:['Root arch','The first crews bent the young roots around the path, leaving room for the watch lantern.']
};
const palettes={
  sunwash:[['#cc8c32','#f3c269','#8f4b24','#0799aa'],['#dc9c2f','#f3d16b','#7a5524','#e94434']],
  coralsteps:[['#d38052','#f2b27a','#b43c47','#127d82'],['#cb785b','#f8c28c','#7d3b63','#e83e6f']],
  tideglass:[['#c0a444','#e4c867','#337465','#008890'],['#ba8d53','#eed46f','#546b6e','#138dc3']],
  sunseedisle:[['#559f32','#a6c34c','#2b622c','#da562b'],['#769d26','#b2b541','#3a7841','#da7226']],
  pearlyharbor:[['#c38843','#e9bf7b','#087d8d','#d65327'],['#b28a47','#e2c36e','#0f6977','#ca533c']],
  mushytown:[['#6da126','#a0bd45','#326327','#d92958'],['#4da64a','#8dbd4a','#41683c','#e74432']],
  fairycity:[['#25864e','#7abb4e','#205a60','#b032d2'],['#267f63','#80b94c','#214d65','#6445cc']],
  rockymountains:[['#b96b3d','#eaac56','#8a492c','#359385'],['#b86744','#e59e54','#643e42','#8eb540']],
  jakartacity:[['#263f75','#628bc3','#1c376d','#37ddfd'],['#374a86','#748fd2','#25385c','#f269d8']],
  darkdungeonforest:[['#2d7958','#6c9e45','#233952','#8750c5'],['#1f6859','#529452','#313f67','#6a4ebe']]
};
const styles={sunwash:'coast',coralsteps:'coast',tideglass:'coast',sunseedisle:'island',pearlyharbor:'harbor',
  mushytown:'garden',fairycity:'grove',rockymountains:'ridge',jakartacity:'canal',darkdungeonforest:'hollow'};
const encounters={sunwash:['sundialcrab','kitemew'],coralsteps:['coralbutton','tideribbon'],tideglass:['glasshopper','saltflit'],
  sunseedisle:['quincequill','saffronskip'],pearlyharbor:['pearlpip','coppercleat'],mushytown:['velvetbonnet','porciniroll'],
  fairycity:['silkbell','threadfawn'],rockymountains:['flintruff','ridgeclinker'],jakartacity:['gingertail','banyankite'],
  darkdungeonforest:['amberdriller','umbrawick']};
const altKinds={wind:'signal',signal:'wind',pool:'reef',reef:'pool',stone:'signal',garden:'press',press:'garden',
  wharf:'wind',kitchen:'wharf',fungi:'garden',lantern:'root',root:'lantern'};

export const routeMaps={};
export const routeDistricts={};
export const routePlaces={};
export const routeResources={};
const slots=[];
const neighbors=new Map();
const anchorEdges=[];
const origin=1800,spacing=134,columns=20;
const evenAngle=Math.PI*2;

// Physical footprints, in world units. Keep the route grid and stable realm IDs
// so older exploration progress and realm-local saves still resolve.
const sizesByTier={
  pocket:[28,24], lane:[37,32], stop:[46,40], grounds:[57,51]
};
const silhouettes=['spit','terraces','hollow','ridge','inlet','mesa','oval'];
const namedLayouts={
  'trail-dawn-flag-terrace':['pocket','spit'],
  'trail-foamlatch-tower':['stop','terraces'],
  'trail-pipwheel-lane':['lane','inlet'],
  'trail-honey-press-field':['grounds','oval'],
  'trail-windfall-shed':['stop','hollow'],
  'trail-the-glass-loom':['stop','ridge'],
  'trail-the-steep-hoist':['grounds','ridge']
};
export const southeastLandmarkPlots={
  'trail-dawn-flag-terrace':['flag-terrace',0,-9,4.2,3.8],
  'trail-foamlatch-tower':['foamlatch',0,-11,17,17],
  'trail-pipwheel-lane':['pipwheel',0,-16,10,7.8],
  'trail-honey-press-field':['honey-press',0,-12,9.2,7],
  'trail-windfall-shed':['windfall-barn',0,-14,12.4,11.1],
  'trail-the-glass-loom':['glass-loom',0,-18,24,10.4],
  'trail-the-steep-hoist':['steep-hoist',0,-17,9.2,8.8],
  pearlyharbor:['dry-dock',37,-29,18,14]
};

function hash(value){
  let seed=2166136261;
  for(const letter of value)seed=Math.imul(seed^letter.charCodeAt(0),16777619);
  return seed>>>0;
}

function map(group,name,kind,branch,order,branchIndex){
  const index=slots.length,id='trail-'+name.toLowerCase().replace(/’/g,'').replace(/[^a-z]+/g,'-');
  if(routeMaps[id])throw new Error('Duplicate southeast map name: '+name);
  const seed=hash(id),palette=palettes[group][seed%2],side=seed%2===0?-1:1;
  const [tier,contour]=namedLayouts[id]??[
    branchIndex<0?'grounds':['pocket','lane','stop','grounds','lane','stop'][((seed>>>9)+order)%6],
    silhouettes[((seed>>>12)+order)%silhouettes.length]
  ];
  const [wide,deep]=sizesByTier[tier];
  const rx=wide+(seed>>>16)%4;
  const rz=deep+(seed>>>20)%4;
  const outline=seed%5;
  const [feature,note]=details[kind];
  const sight={x:side*((tier==='pocket'?8:10)+seed%4),z:-5+(seed>>>4)%5,yaw:0,kind,name:feature,note,primary:palette[3],accent:palette[1]};
  const travel=[0,5],marker=[sight.x,sight.z+2.7];
  slots.push(id);
  routeMaps[id]={id,entry:id,group,name,note:branch,kind,order,branchIndex,style:styles[group],palette,seed,side,outline,tier,contour,
    tone:palette[0],x:origin+spacing*(index%columns),z:origin+spacing*Math.floor(index/columns),rx,rz,sight,
    forage:encounters[group][(seed>>>3)%2],familiar:encounters[group][1-(seed>>>3)%2]};
  routePlaces[id]={name,realm:id,x:0,z:0,travel,marker,sight,note:branch,color:palette[0]};
  routeResources[id]=tier==='pocket'
    ?[['berry',-5,9],['petal',5,8],['wood',-3,-7],['stone',5,-7],['crystal',-4,-12]]
    :[['berry',-5,10],['petal',5,9],['wood',-6,-10],['stone',7,-11],['crystal',-4,-18]];
  neighbors.set(id,[]);
  return id;
}

function connect(a,b){
  if(a===b||neighbors.get(a)?.includes(b))return;
  neighbors.get(a)?.push(b);
  neighbors.get(b)?.push(a);
}

for(const [group,title,gate,branches] of districts){
  const junction=map(group,title,'signal','Trail junction',0,-1);
  connect(junction,group);
  anchorEdges.push([group,...gate,junction]);
  const routes=branches.map(([label,kind,rawNames],branchIndex)=>{
    const stops=rawNames.split('|').map((name,i)=>map(group,name,i%4===2?altKinds[kind]:kind,label,i+1,branchIndex));
    connect(junction,stops[0]);
    for(let i=1;i<stops.length;i++)connect(stops[i-1],stops[i]);
    return {label,stops};
  });
  // Crossings connect the far ends and a second pair of interior routes. These stay within the district.
  connect(routes[0].stops.at(-1),routes[1].stops.at(-1));
  connect(routes[1].stops[2],routes[2].stops[2]);
  if(routes.length===4){
    connect(routes[2].stops.at(-1),routes[3].stops.at(-1));
    connect(routes[0].stops[3],routes[3].stops[2]);
  }
  routeDistricts[group]={junction,routes};
}

// Mainland crossings let players continue between districts without backtracking to every junction.
for(const [a,b] of [
  ['oysterbank','spice-boat-corner'],['spun-rope-corner','warm-cap-steps'],
  ['ambercap-grove','fern-bow'],['south-ore-court','brick-kiln-steps'],
  ['the-night-basin','dark-fern-well'],['emberwash','murkbell-spring']
])connect('trail-'+a,'trail-'+b);

export const isRouteMap=id=>Object.hasOwn(routeMaps,id);

const resolvedGates=new Map();
function gateAt(id,destination){
  const spec=routeMaps[id],links=neighbors.get(id),slot=links.indexOf(destination);
  if(!resolvedGates.has(id)){
    const plots=[[spec.sight.x,spec.sight.z+.9,6.5,7.25]];
    const landmark=southeastLandmarkPlots[id];
    if(landmark) plots.push(landmark.slice(1));
    const bearing=((spec.seed>>>7)%12)*Math.PI/6;
    const ring=links.map((_,i)=>bearing+i*evenAngle/links.length);
    const positions=rotation=>ring.map(angle=>[
      Math.sin(angle+rotation)*spec.rx*.66,Math.cos(angle+rotation)*spec.rz*.66
    ]);
    function clear([x,z]){
      const length=Math.hypot(x,z),dx=x/length,dz=z/length;
      const width=3.8*Math.abs(dx)+2.35*Math.abs(dz);
      const depth=3.8*Math.abs(dz)+2.35*Math.abs(dx);
      return plots.every(([u,v,w,d])=>
        Math.abs(x-2*dx-u)>width+w/2+.18||Math.abs(z-2*dz-v)>depth+d/2+.18);
    }
    // Keep exits evenly spaced while rotating the whole set around fixed scenery.
    let gates=positions(0);
    for(let i=0;i<60&&!gates.every(clear);i++){
      gates=positions((i%2===0?1:-1)*Math.ceil((i+1)/2)*.09);
    }
    resolvedGates.set(id,gates);
  }
  return resolvedGates.get(id)[slot];
}

export function routeRoad(id,x,z){
  const map=routeMaps[id];
  const index=Math.round((Math.atan2(x,z)+Math.PI)*12);
  const bend=(1+(map.seed>>>index%17)%7)*(index%2?-1:1);
  const length=Math.hypot(x,z)||1,arrive=Math.max(.78,1-4/length);
  const elbow=map.contour==='ridge'||map.contour==='terraces';
  return [[0,0],[x*.29+z*bend*(elbow?.057:.039),z*.29-x*bend*(elbow?.057:.039)],
    [x*.59-z*bend*(elbow?.023:.007),z*.59+x*bend*(elbow?.023:.007)],[x*arrive,z*arrive],[x,z]];
}

export const routeLinks=[
  ...anchorEdges.map(([a,x,z,b])=>[a,x,z,b,...gateAt(b,a)]),
  ...slots.flatMap(a=>neighbors.get(a).filter(b=>isRouteMap(b)&&a<b)
    .map(b=>[a,...gateAt(a,b),b,...gateAt(b,a)]))
];

const architecture={
  coast:['awning','sundial','coral','arch'],
  island:['farm','farm','mill','awning'],
  harbor:['quay','awning','beacon','quay'],
  garden:['cap','cap','awning','cap'],
  grove:['pagoda','silkwood','pagoda','standing'],
  ridge:['terrace','standing','observatory','terrace'],
  canal:['shophouse','pasar','shophouse','awning'],
  hollow:['silkwood','standing','pagoda','silkwood']
};
const sizes={awning:[6.5,4.4],sundial:[6,6],coral:[8,5],arch:[8,4.6],farm:[6.8,6],mill:[7,7],
  quay:[7,6],beacon:[7,7],cap:[7,7],pagoda:[7,6.6],silkwood:[7.4,7.4],standing:[7.1,4.4],
  terrace:[6.6,6.2],observatory:[7,7],shophouse:[7,6],pasar:[11.1,7]};

export const routeStructures=Object.fromEntries(slots.map(id=>{
  const {style,seed,sight,rx,rz,tier}=routeMaps[id];
  const named=southeastLandmarkPlots[id];
  const kinds=architecture[style],plots=named?[named]:[];
  const gates=neighbors.get(id).map(other=>gateAt(id,other));
  const lanes=gates.map(([x,z])=>routeRoad(id,x,z));
  const radius=tier==='pocket'?12:tier==='lane'?15:19;
  const limit=tier==='pocket'?2:tier==='lane'?4:tier==='grounds'?8:6;
  for(let i=0;i<100&&plots.length<limit;i++){
    const angle=(seed%311)/38+i*2.399963;
    const r=radius+(i%7)*(tier==='pocket'?.70:1.55)+(seed>>>13)%3*.36;
    const x=Math.round(Math.sin(angle)*r*10)/10,z=Math.round(Math.cos(angle)*r*10)/10;
    const kind=kinds[(i+seed%9)%kinds.length],[w,d]=sizes[kind];
    if(Math.hypot((Math.abs(x)+w/2)/(rx*.85),(Math.abs(z)+d/2)/(rz*.85))>.91)continue;
    if(Math.abs(x-sight.x)<w/2+3.62&&Math.abs(z-sight.z-.9)<d/2+4)continue;
    const clearance=Math.hypot(w/2,d/2);
    if(gates.some(([u,v])=>Math.hypot(x-u*.932,z-v*.932)<5+clearance))continue;
    if(lanes.some(lane=>pathDistance(lane,x,z)<Math.min(w,d)*.38+2.25))continue;
    if(plots.some(([,u,v,a,b])=>Math.abs(x-u)<(w+a)/2+.82&&Math.abs(z-v)<(d+b)/2+.82))continue;
    if(Math.abs(x)<9.2&&z>-22&&z<15)continue;
    plots.push([kind,x,z,w,d]);
  }
  return [id,plots];
}));

export function routeMapAt(x,z){
  if(x<origin-spacing/2||z<origin-spacing/2)return null;
  const col=Math.round((x-origin)/spacing),row=Math.round((z-origin)/spacing);
  if(col<0||col>=columns||row<0)return null;
  const id=slots[row*columns+col],cell=routeMaps[id];
  return cell&&Math.abs(x-cell.x)<=cell.rx&&Math.abs(z-cell.z)<=cell.rz?id:null;
}
