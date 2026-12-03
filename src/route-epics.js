import {routeDistricts,routeLinks,routeMaps} from './southeast-routes.js';
import {routeFauna} from './route-fauna.js';
import {southeast} from './southeast.js';

// The three or four habitats in a district share materials and a visual language.
const districts={
  sunwash:{craft:'Sailwright',work:'rigging and tide',palette:['#f29048','#ffe1a0','#45c4ce','#9d3e64'],
    kinds:['crab','gull','snail','moth'],motifs:['fan','sun','pearl','ribbon'],
    items:['Sailglass','Copper cleat','Kite pennant','Rigger’s mantle','Wind clasp','Canvas bench'],symbols:['Sail','Gull','Sun','Shell','Knot'],
    stories:['The Sun Sails','A Wind Worth Keeping','The Unmoored Line','The First Tide Gauge']},
  coralsteps:{craft:'Reef Keeper',work:'coral nurseries and reef channels',palette:['#df597d','#ffd6ab','#4cd2b9','#5876b4'],
    kinds:['snail','axolotl','crab','silkskip'],motifs:['coral','bubble','pearl','fan'],
    items:['Reef resin','Rose coral plate','Nursery charm','Reef coat','Pearl clasp','Coral display'],symbols:['Fan','Anemone','Whorl','Fin','Tide'],
    stories:['The Reef Nursery','Channels in the Rose Tide','Where the Little Fans Go','The Hushed Breakwater']},
  tideglass:{craft:'Tide Reader',work:'salt pans and tide locks',palette:['#3bb9cc','#eff4db','#8c76d0','#72d59b'],
    kinds:['belljelly','axolotl','gull','crab'],motifs:['bell','wave','prism','salt'],
    items:['Saltglass','Lock fragment','Tide dial','Brine coat','Glass pin','Salt lamp'],symbols:['Bell','Drop','Glass','Reed','Foam'],
    stories:['The White Tide Schedule','The Last Lamp Before Fog','Ledger of Brine','The Work of Low Water']},
  sunseedisle:{craft:'Orchard Steward',work:'orchard presses and spring paths',palette:['#94a843','#f8c857','#e77955','#b9db77'],
    kinds:['hedgehog','hare','fox','berry'],motifs:['leaf','sun','bloom','seed'],
    items:['Orchard amber','Quince husk','Pressed blossom','Orchard wrap','Pipwheel clasp','Harvest stool'],symbols:['Seed','Cup','Leaf','Bee','Apple'],
    stories:['The Pressing Feast','Orchard Under the Wind','The Missing Seed Ledger','A Spring Through the Roots']},
  pearlyharbor:{craft:'Harbor Courier',work:'the docks and pilots’ signals',palette:['#219eaa','#f9d890','#849dec','#e5745a'],
    kinds:['gull','crab','silkskip','belljelly'],motifs:['coin','fan','pearl','lantern'],
    items:['Harbor enamel','Bronze scale','Captain’s keepsake','Dockhand jacket','Signal brooch','Chart cabinet'],symbols:['Anchor','Pilot','Bell','Hull','Flag'],
    stories:['The Empty Berth','Sails Before Sunrise','The Pilot’s Lost Chart','The Brass Bell Muster']},
  mushytown:{craft:'Cap Market Keeper',work:'mushroom gardens and cookstalls',palette:['#dc4f54','#ffce83','#9ccb60','#be6bc6'],
    kinds:['berry','sprite','hedgehog','snail'],motifs:['cap','petals','seed','leaf'],
    items:['Spore silk','Velvet gill','Cook’s medal','Market apron','Spore pin','Cap stool'],symbols:['Cap','Basket','Bun','Gill','Dew'],
    stories:['The Night of the Great Bake','The Spore Choir','A Basket for the Rain','The Last Market Oven']},
  fairycity:{craft:'Canopy Archivist',work:'silk dyes and canopy lamps',palette:['#905ad3','#f0b5f1','#38bc88','#a9e3df'],
    kinds:['moth','sprite','unicorn','axolotl'],motifs:['ribbon','bloom','prism','fern'],
    items:['Dew silk','Loom spindle','Canopy jewel','Silkwood cape','Moonmoth brooch','Fern lantern'],symbols:['Bough','Moth','Ribbon','Bloom','Veil'],
    stories:['The Bower Lights','Colors of the High Canopy','Silk for the Evening','The Loom Below the Spring']},
  rockymountains:{craft:'Cairn Surveyor',work:'high passes and the ore hoists',palette:['#b56559','#edb570','#6acbc5','#8787b6'],
    kinds:['dragon','fox','hedgehog','hare'],motifs:['crystal','flare','moon','prism'],
    items:['Copperglass','Slate shard','Surveyors’ token','Ridge jacket','Cairn clasp','Slate table'],symbols:['Ore','Peak','Wheel','Cairn','Spring'],
    stories:['The Cairn That Went Dark','What the Hoist Carried','The High Water Mark','When Three Peaks Align']},
  jakartacity:{craft:'Night Market Engineer',work:'the canals, light rails and night markets of '+southeast.jakartacity.name,
    palette:['#288af2','#8cddff','#b95fef','#40eee1'],kinds:['mouse','moth','dragon','belljelly'],motifs:['neon','lightning','wire','orbit'],
    items:['Circuit glass','Glow coil','Night-market badge','Canal runner coat','Pulse clasp','Neon display'],symbols:['Pulse','Rail','Bridge','Lantern','Wave'],
    stories:['Call Signs After Dark','The Canal Circuit','Light for the Night Market','Signals Beneath the Bridge']},
  darkdungeonforest:{craft:'Burrow Warden',work:'the old roots and resin galleries',palette:['#387f77','#e6a650','#a67ae8','#92db8c'],
    kinds:['moth','crab','sprite','hedgehog'],motifs:['lantern','resin','moon','thorn'],
    items:['Amber resin','Tunnel flake','Warden’s seal','Root cloak','Resin clasp','Warren cabinet'],symbols:['Root','Ember','Antler','Moon','Resin'],
    stories:['The Lantern Signal','Echoes in Amber','Warden of the Low Roots','The Sluice in the Dark']}
};

const worlds=Object.values(routeMaps);
const ordinal=Object.fromEntries(worlds.map((map,i)=>[map.id,i]));
const roles=['material','trophy','ornament','clothing','gear','furniture'];
const icons=['gem','shield','sparkles','shirt','badge','armchair'];
const furnitureCuts=['cabinet','stool','lantern','table','display'];
const wearableCuts=['wraptop','liner','cape'];
const pinCuts=['pearl','star','bells','crest'];
const garmentNames={wraptop:'wrap',liner:'jacket',cape:'mantle'};
const stem=map=>map.name.replace(/^The /i,'');
const key=(map,role)=>'supply-'+map.id.slice(6)+'-'+role;
const friendlyId=id=>'friend-'+id.slice(6);
const npcId=id=>'epic-'+id.slice(6);
const indexFor=(map,profile)=>map.branchIndex<0?map.seed%profile.kinds.length:
  (map.branchIndex+(map.order%5===0?1:0))%profile.kinds.length;

export const routeCollections=Object.fromEntries(worlds.map(map=>[map.id,Object.fromEntries(roles.map(role=>[role,key(map,role)]))]));
export const routeItemDetails=Object.fromEntries(worlds.flatMap(map=>{
  const district=districts[map.group],k=indexFor(map,district);
  const color=district.palette[k],trim=district.palette[(k+1)%4];
  return roles.map((role,i)=>{
    const cut=role==='clothing'?wearableCuts[(k+map.order)%wearableCuts.length]:
      role==='gear'?pinCuts[(k+map.order)%pinCuts.length]:furnitureCuts[(k+map.order)%furnitureCuts.length];
    const item=district.items[i];
    const label=role==='clothing'||role==='furniture'?item.replace(/\s\S+$/,
      ' '+(garmentNames[cut]??cut)):item;
    return [key(map,role),{
      name:stem(map)+' '+label,label,icon:icons[i],role,realm:map.id,group:map.group,color,trim,
      silhouette:(map.outline+k+i)%5,mark:map.seed,cut
    }];
  });
}));
export const routeItems=Object.fromEntries(Object.entries(routeItemDetails).map(([id,item])=>[id,[item.name,item.icon]]));
export const routeWearables=Object.fromEntries(Object.entries(routeItemDetails).flatMap(([id,item])=>
  item.role==='clothing'||item.role==='gear'?[[id,{...item,slot:item.role==='gear'?'pin':'clothing',
    detail:['stitch','lace','check','argyle','waves'][item.silhouette],signature:['star','waves','leaf','sun','feathers'][item.silhouette]}]]:[]));
export const isRouteKeepsake=id=>['ornament','trophy'].includes(routeItemDetails[id]?.role);
export const availableBuildPieces=(state,ids)=>ids.filter(id=>!routeItemDetails[id]||state.inventory[id]>0||state.selected===id);
export const routeFurniture=Object.fromEntries(Object.entries(routeCollections).map(([,entry])=>[entry.furniture,
  {cost:{[entry.material]:2,wood:3},count:1,build:true}]));

export const routeFriends={};
export const routeEvolutionDesigns={};
export const routeCurves={};
export const routeFriendHomes={};
for(const map of worlds){
  const district=districts[map.group],index=ordinal[map.id],k=indexFor(map,district),id=friendlyId(map.id);
  const {name,family,color,accent,behavior,design}=routeFauna[map.id];
  const favorite=['berry','petal','treat','crystal'][k];
  const variant=district.motifs[k];
  routeFriends[id]={name,family,kind:district.kinds[k],color,accent,favorite,trust:2+k%2,place:map.name,
    lore:'Around '+map.name+', it '+behavior+'.',route:design};
  routeEvolutionDesigns[id]=[routeCollections[map.id].material,
    [name+' '+['Trailguard','Brightcrest','Pathfinder','Wayguide'][k],variant,design.cream,
      'Its markings brighten as it learns the trails around '+map.name+'.'],
    [name+' '+['Waykeeper','Storm Regent','Moonwarden','Sunkeeper'][k],variant,accent,
      'This mature '+family.toLowerCase()+' can pick its way home to '+map.name+' after dark.']];
  const initial=10+index%19,rate=1+Math.floor(index/19)*.10,curve=[0];
  for(let level=1;level<100;level++){
    curve.push(curve.at(-1)+initial+Math.round(rate*level+level*level/(38+index%23))+(level%(3+index%7)===0?3:0));
  }
  routeCurves[id]={curve,levels:[12+k*2+index%3,31+k*4+index%5]};
  routeFriendHomes[id]=map.id;
}
export const routeFriendFor=realm=>routeMaps[realm]?friendlyId(realm):null;

const neighbors=new Map(worlds.map(map=>[map.id,[]]));
for(const [a,,,b] of routeLinks){
  if(neighbors.has(a)&&neighbors.has(b)){neighbors.get(a).push(b);neighbors.get(b).push(a);}
}
function expedition(map,salt){
  const seen=new Set([map.id]),queue=[map.id];
  for(const id of queue){
    for(const next of neighbors.get(id)){
      if(seen.has(next))continue;
      seen.add(next);queue.push(next);
    }
    if(queue.length>=9)break;
  }
  const field=queue[3+salt%Math.min(3,queue.length-3)];
  const archive=queue.slice(1).reverse().find(id=>id!==field);
  return [queue[1+salt%2],field,archive];
}

const firstNames=['Amaya','Bela','Cai','Dara','Etta','Faris','Gita','Hana','Idris','Jora','Kavi','Lina','Mira','Nico','Oren','Paz','Quin','Rani','Sula','Taro','Una','Vela','Wren','Yara','Zora','Nella','Soren','Tessa'];
const surnames=['Mercer','Reed','Tiller','Keel','Bough','Pike','Pippin','Bell','Weft','Tile','Fen','Cairn','Flint','Vane','Spindle','Glass','Coral','Drift','Cove','Salt','Wick','Lantern'];
export const epicContacts=Object.fromEntries(worlds.map(map=>{
  const n=ordinal[map.id],district=districts[map.group],name=firstNames[n%firstNames.length]+' '+surnames[Math.floor(n/firstNames.length)];
  const role=district.craft;
  return [map.id,{id:npcId(map.id),epic:true,realm:map.id,region:map.id,name,role,
    x:map.branchIndex<0?-3.7:2.4,z:3.75,
    colors:[['#c98e6f','#aa6e4d','#e2ab83','#855c50'][n%4],district.palette[indexFor(map,district)],'#3f394f'],
    intro:'I keep the expedition records for '+map.name+'.',
    shifts:['Reading','Tending plants','Reading'],goal:{},quest:'Epic dispatches',reward:{}}];
}));
export const epicVillagers=Object.values(epicContacts);

function runePattern(seed,size,pool){
  const choices=[...pool],order=[];
  for(let i=0;i<size;i++){
    const position=(seed>>>i*5)%choices.length;
    order.push(choices.splice(position,1)[0]);
  }
  return order;
}
export const epicQuests=Object.create(null);
const sources=[...worlds.map(map=>[map,0])];
for(const district of Object.values(routeDistricts)){
  sources.push([routeMaps[district.junction],1],[routeMaps[district.junction],2]);
}
sources.push([routeMaps[routeDistricts.jakartacity.junction],3],[routeMaps[routeDistricts.darkdungeonforest.junction],3]);
for(const [map,chapter] of sources){
  const district=districts[map.group],n=ordinal[map.id],seed=(map.seed+45821*chapter)>>>0;
  const [lead,site,review]=expedition(map,seed),id=map.id+'-epic-'+chapter;
  const pattern=runePattern(seed,3+(n+chapter)%3,district.symbols);
  const quantity=2+(n+chapter)%2;
  const style=(n+chapter)%3;
  const lengthClass=(n+chapter*3)%4;
  const route=style===0?[lead,site,review]:style===1?[review,site,lead]:[lead,review,site];
  const collection=routeCollections[map.id],material=routeCollections[site].material;
  const [contact,check]=style===1?[review,lead]:[lead,review];
  const secondMaterial=routeCollections[check].material;
  const surveys=[
    'Verify the old approach before following the new route.',
    'Check the landmark for marks left by the previous shift.',
    'Record the local landmark that matches the field report.',
    'Compare the landmark inscription with the lost log.'
  ];
  const steps=[
    {kind:'talk',realm:contact,label:'Get the field report',text:epicContacts[contact].name+' is holding the latest notes on '+district.work+'.'},
    ...(lengthClass>=1?[{kind:'survey',realm:contact,label:'Check the first landmark',
      text:surveys[(n+chapter)%surveys.length]+' Read the field note at '+routeMaps[contact].sight.name+' in '+routeMaps[contact].name+'.'}]:[]),
    ...(style===2?[{kind:'talk',realm:check,label:'Check the second witness',text:'Compare observations with '+epicContacts[check].name+' before taking samples.'}]:[]),
    {kind:'gather',realm:site,item:material,count:quantity,label:'Collect field samples',
      text:'Gather '+quantity+' fresh '+routeItemDetails[material].name+' at '+routeMaps[site].name+'. Look for the expedition supply nodes near the local trails.'},
    {kind:'puzzle',realm:site,label:'Decode the field lock',text:'Ask '+epicContacts[site].name+' to open the '+district.craft.toLowerCase()+' field lock.'},
    ...(style!==2?[{kind:'talk',realm:check,label:'Get a second reading',text:'Bring the decoded field record to '+epicContacts[check].name+' for a second reading.'}]:[]),
    ...(lengthClass>=2?[{kind:'gather',realm:check,item:secondMaterial,count:2,label:'Gather a comparison sample',
      text:'Collect two new deposits of '+routeItemDetails[secondMaterial].name+' at '+routeMaps[check].name+' to compare with the first site.'}]:[]),
    ...(lengthClass===3?[{kind:'survey',realm:check,label:'Confirm the closing landmark',
      text:'Before turning in the record, read the field note at '+routeMaps[check].sight.name+' in '+routeMaps[check].name+'.'}]:[]),
    {kind:'return',realm:map.id,label:'Close the expedition',text:'Report to '+epicContacts[map.id].name+' at '+map.name+' with the completed record.'}
  ];
  epicQuests[id]={id,origin:map.id,route,title:district.stories[(n+chapter)%district.stories.length]+' · '+map.name+(chapter?' '+['','II','III','IV'][chapter]:''),
    intro:[
      'The route log disagrees with the crew’s marks on the supply crates. Start with the people who last worked among '+district.work+'.',
      'A delivery went to the wrong station during the shift change. Track the missing report through '+district.work+' and get a second reading.',
      'Two field crews left different stories about the same fault in '+district.work+'. Collect samples and bring both accounts back.',
      'The late shift found an old lock beneath '+map.name+'. Its records reach across '+district.work+'. I want to know whose work it preserved.'
    ][(n+chapter)%4],
    steps,pattern,puzzleStyle:(seed>>>7)%3,symbols:district.symbols,
    reward:chapter?{[collection.ornament]:1,[collection.gear]:1}:{[collection.clothing]:1,[collection.gear]:1}};
}
export const localEpics=Object.fromEntries(worlds.map(map=>[map.id,[]]));
for(const quest of Object.values(epicQuests))localEpics[quest.origin].push(quest);

export function epicClues(quest){
  const {pattern,symbols,puzzleStyle}=quest,extra=symbols.filter(symbol=>!pattern.includes(symbol));
  if(puzzleStyle===1){
    const row=symbols.map(symbol=>pattern.includes(symbol)?5-pattern.indexOf(symbol):0);
    return ['Press the lit lamps from brightest to dimmest. Skip lamps with no light.',
      ...symbols.map((symbol,i)=>symbol+' · '+(row[i]?'✦'.repeat(row[i]):'unlit'))];
  }
  if(puzzleStyle===2){
    const weights=symbols.map(symbol=>pattern.includes(symbol)?4+pattern.indexOf(symbol)*3:0);
    return ['Stack the weights from lightest to heaviest. Blank weights stay off the scale.',
      ...symbols.map((symbol,i)=>symbol+' · '+(weights[i]?weights[i]+' grams':'blank'))];
  }
  return [extra.length?'Leave '+extra.join(' and ')+' off the dial.':'Every symbol belongs on the dial.',
    ...pattern.slice(1).reverse().map(symbol=>symbol+' sits immediately after '+pattern[pattern.indexOf(symbol)-1]+'.')];
}

export function epicProgress(state,quest){
  const record=state.epics?.[quest.id];
  return {record,step:record?quest.steps[record.step]:null,completed:record?.step===quest.steps.length};
}

export function acceptEpic(state,id){
  const quest=epicQuests[id];
  if(!quest||quest.origin!==state.realm||state.epics?.[id])return false;
  (state.epics??={})[id]={step:0,gathered:0,run:0,attempts:0};
  return true;
}

function advance(record){
  record.step++;
  record.gathered=0;
  record.run=0;
  record.attempts=0;
}

export function epicTalk(state,id){
  const quest=epicQuests[id];
  if(!quest)return null;
  const {record,step}=epicProgress(state,quest);
  if(!step||step.realm!==state.realm||!['talk','return'].includes(step.kind))return null;
  advance(record);
  if(record.step===quest.steps.length){
    for(const [item,count] of Object.entries(quest.reward))state.inventory[item]=(state.inventory[item]??0)+count;
    state.wallet.coins+=28;
    return 'complete';
  }
  return 'advanced';
}

export function epicGather(state,item,count=1){
  for(const id of Object.keys(state.epics??{})){
    const quest=epicQuests[id];
    if(!quest)continue;
    const {record,step}=epicProgress(state,quest);
    if(step?.kind!=='gather'||step.item!==item||step.realm!==state.realm)continue;
    record.gathered+=count;
    if(record.gathered>=step.count)advance(record);
  }
}
export function epicSurvey(state,realm){
  if(state.realm!==realm)return false;
  let changed=false;
  for(const id of Object.keys(state.epics??{})){
    const quest=epicQuests[id];
    if(!quest)continue;
    const {record,step}=epicProgress(state,quest);
    if(step?.kind!=='survey'||step.realm!==realm)continue;
    advance(record);
    changed=true;
  }
  return changed;
}

export function epicRune(state,id,rune){
  const quest=epicQuests[id];
  if(!quest)return '';
  const {record,step}=epicProgress(state,quest);
  if(step?.kind!=='puzzle'||step.realm!==state.realm||!quest.symbols.includes(rune))return '';
  if(quest.pattern[record.run]!==rune){
    record.run=0;
    record.attempts++;
    return 'reset';
  }
  record.run++;
  if(record.run===quest.pattern.length){advance(record);return 'solved';}
  return 'lit';
}

export function normalizeEpics(raw){
  if(!raw||typeof raw!=='object')return {};
  const integer=(value,limit)=>Number.isInteger(value)?Math.max(0,Math.min(limit,value)):0;
  return Object.fromEntries(Object.entries(raw).flatMap(([id,record])=>{
    const quest=epicQuests[id];
    if(!quest||!record||!Number.isInteger(record.step)||record.step<0||record.step>quest.steps.length)return [];
    const step=quest.steps[record.step];
    return [[id,{
      step:record.step,gathered:step?.kind==='gather'?integer(record.gathered,step.count-1):0,
      run:step?.kind==='puzzle'?integer(record.run,quest.pattern.length-1):0,
      attempts:step?.kind==='puzzle'?integer(record.attempts,10000):0
    }]];
  }));
}
