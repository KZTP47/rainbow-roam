import {seeded} from './map-data.js';
import {routeMaps,routeResources} from './southeast-routes.js';
import {epicContacts} from './route-epics.js';

// Each trail gets its own primary landmark, related work sites, understory and ground tones.
const themes={
  sunwash:[
    ['sailYard','rack','dune','#f9c550','#b66c36','#20a892'],
    ['tidepool','shellBank','dune','#ffd08b','#d18752','#13aba5'],
    ['coral','sailYard','shells','#ffd390','#ac5d45','#3eb6a7']
  ],
  coralsteps:[
    ['coral','tidepool','shells','#ffbd8a','#bb5e79','#00a6a4'],
    ['tidepool','shellBank','reef','#ffad8b','#c26366','#25bdb0'],
    ['beacon','rack','reef','#f6ae8f','#914873','#169c9b']
  ],
  tideglass:[
    ['saltworks','rack','salts','#eee7ab','#a98055','#06adbc'],
    ['tidepool','saltworks','rushes','#fae09c','#8b8254','#09afa9'],
    ['beacon','shellBank','rushes','#f4e3a8','#8a7355','#1a9fc1']
  ],
  sunseedisle:[
    ['orchard','bed','meadow','#c2d752','#519332','#fa8b23'],
    ['press','orchard','meadow','#d1d653','#628332','#e7632c'],
    ['spring','bed','wet','#98cd61','#377851','#27bad1'],
    ['sailYard','orchard','meadow','#c7d347','#668e29','#e39325']
  ],
  pearlyharbor:[
    ['boatyard','rack','dune','#f0c58d','#9c6647','#14aeb7'],
    ['beacon','boatyard','shells','#ffcf8a','#ad7352','#ed522d'],
    ['tidepool','boatyard','rushes','#e5c597','#8b7651','#27b8b2'],
    ['sailYard','rack','shells','#ffd38d','#a76b4b','#139bb3']
  ],
  mushytown:[
    ['cookshop','toadstools','spores','#9bce3d','#398b24','#f04a4f'],
    ['toadstools','bed','spores','#bcd83f','#4e972b','#cf3d9b'],
    ['bed','toadstools','meadow','#accc43','#408a33','#e36a4e'],
    ['oldTree','toadstools','spores','#8fc74d','#2c7929','#ec602d']
  ],
  fairycity:[
    ['ribbon','oldTree','lilac','#70bc61','#0e745e','#bf59f0'],
    ['bower','bed','lilac','#9bc34d','#278063','#f36ed7'],
    ['oldTree','ribbon','ferns','#66b55f','#1b7357','#a790ff'],
    ['spring','bower','wet','#6cbc81','#287667','#48d9df']
  ],
  rockymountains:[
    ['stoneworks','oreCart','scrub','#f1a355','#9d453c','#46a69a'],
    ['oreCart','stoneworks','ores','#e79652','#9f4e46','#41c1b2'],
    ['beacon','stoneworks','scrub','#f49d48','#9c4a49','#99c85c'],
    ['spring','stoneworks','ores','#eea566','#ab5144','#57c8bc']
  ],
  jakartacity:[
    ['pasar','cookshop','street','#738ddb','#354d85','#57eaff'],
    ['kiln','pasar','street','#8291e8','#4d4882','#f073ec'],
    ['cargo','pasar','street','#61abd2','#2d598b','#50e8da'],
    ['banyan','pasar','meadow','#5e98ad','#315762','#9c98ff']
  ],
  darkdungeonforest:[
    ['watch','oldTree','embers','#579668','#1c5456','#b58aff'],
    ['oldTree','watch','ferns','#669663','#20585b','#a687ed'],
    ['resin','oldTree','embers','#648d67','#225560','#ff9748'],
    ['spring','watch','wet','#63956d','#1b5764','#46cfcf']
  ]
};

const siteWidths={
  sailYard:3.3,rack:1.75,tidepool:3.05,shellBank:2.25,coral:2.7,beacon:2,
  saltworks:3.1,orchard:2.5,bed:2.55,press:2.65,spring:3,boatyard:3.3,
  cookshop:2.75,toadstools:2.6,oldTree:3.65,ribbon:2.95,bower:3.05,
  stoneworks:2.95,oreCart:2.5,pasar:3.05,kiln:2.6,cargo:2.8,banyan:3.5,watch:2.45,resin:2.55
};

const habitat={
  sunwash:'palm',coralsteps:'coralShrub',tideglass:'saltReed',sunseedisle:'fruitTree',
  pearlyharbor:'palm',mushytown:'capGrove',fairycity:'canopy',rockymountains:'scree',
  jakartacity:'planting',darkdungeonforest:'darkCanopy'
};
const canopyWidth={palm:2.1,coralShrub:1.5,saltReed:1.25,fruitTree:2.35,
  capGrove:2.3,canopy:3.3,scree:1.9,planting:1.6,darkCanopy:3.05};
const palettes=(pair)=>[pair[3],pair[4],pair[5]];
export const routeGroundTone=({group,branchIndex})=>palettes(themes[group][Math.max(0,branchIndex)]);
const forageTypes={
  dune:['wood','stone'],shells:['stone','petal'],reef:['petal','crystal'],salts:['stone','crystal'],
  rushes:['wood','petal'],meadow:['berry','petal'],wet:['petal','berry'],spores:['berry','wood'],
  lilac:['petal','berry'],ferns:['wood','petal'],scrub:['wood','stone'],ores:['stone','crystal'],
  street:['wood','stone'],embers:['crystal','petal']
};
const residentShifts={
  sunwash:['Nera Sailmaker','Rigger','Patch the sun sail','wood','A night gust tore the sail above the dunes. I’ve got cloth for it. Could you spare wood for the frame?'],
  coralsteps:['Lino Fan','Reef tender','A change of tide','petal','I use bright petals to mark the pools that empty first. The pink ones stay visible longest.'],
  tideglass:['Vela Salt','Salt keeper','Salt under glass','crystal','A grain of clear crystal helps me see when the brine is ready. Could you collect a little along the shore?'],
  sunseedisle:['Sera Pippin','Cider maker','The next pressing','berry','The last batch is cooling. Pick some ripe sunberries if you’d like to help with the next pressing.'],
  pearlyharbor:['Tomas Keel','Boatwright','A new cleat','wood','The little boats queue up here when the wind changes. Can you help me replace a cleat before the next tide?'],
  mushytown:['Bea Bracket','Market cook','Berries for breakfast','berry','I’m making berry buns for the early shift. Follow your nose back here when you have a handful of fruit.'],
  fairycity:['Asha Threadfern','Canopy dyer','Color for the ribbons','petal','Look at the colors in those flower beds. A few petals will dye a whole length of silk.'],
  rockymountains:['Remy Flint','Stone cutter','Set the cairn','stone','The last storm scattered the survey cairn. Bring stone from the lower track and I’ll set it back up.'],
  jakartacity:['Dewi Pranata','Canal stallholder','Set out the spice trays','wood','The spice boats came in early. I need wood for one more tray before the produce goes out.'],
  darkdungeonforest:['Perrin Wick','Lantern keeper','The dim lantern','crystal','One of the watch lanterns is low. If you see a bright crystal on the trail, I can put it to good use.']
};
export const routeResidents=Object.values(routeMaps).filter(map=>map.branchIndex<0).map(map=>{
  const [name,role,quest,item,intro]=residentShifts[map.group];
  return {id:map.id+'-worker',name,role,quest,realm:map.id,region:map.id,x:3.2,z:2.1,
    colors:['#ae795b',routeGroundTone(map)[2],'#403236'],shifts:['Tending plants','Taking a break','Reading'],
    intro,find:'Bring 2 '+({wood:'pieces of wood',petal:'petals',berry:'berries',crystal:'crystals',stone:'stones'}[item]),
    goal:{item,count:2},done:'That’s exactly what I needed. Take a little food for the road.',
    after:'Check the local map at each fork. There’s usually another way back.',reward:{treat:2}};
});

const namedSites=[
  [/quay|mooring|landing|pier/i,'cargo'],[/kettle|cook|fry|bun|stove|ladle/i,'cookshop'],
  [/spring|brook|well|bath|weir|pool|basin|wash|fernwater/i,'spring'],[/bell|beacon|lookout|watch|lamp/i,'beacon'],
  [/orchard|apple|quince|lemon|plum/i,'orchard'],[/kiln|glaze|potter|terracotta/i,'kiln'],
  [/spire|gill|spore|cap/i,'toadstools'],[/ribbon|silk|loom|briar|tailor/i,'ribbon'],
  [/hoist|ore |copper|pulley|trestle/i,'oreCart']
];

export function routeScenePlan(map,land,clearScenery,blockers){
  const {group,id,branchIndex,seed,side,outline,sight,rx,rz,tier,contour}=map;
  const branch=themes[group][Math.max(0,branchIndex)];
  const [signature,secondary,cover]=branch;
  const named=namedSites.find(([rule])=>rule.test(map.name))?.[1];
  const primary=branchIndex<0?'ribbon':named??signature;
  const related=branchIndex<0?signature:secondary;
  const sites=[],plants=[],occupied=[];
  const rand=seeded(seed);
  const compact=tier==='pocket',wide=tier==='grounds';
  const scale=()=>(compact?.58:.76)+rand()*(wide?.63:.45);
  const contact=epicContacts[id];
  const preserve=[...routeResources[id].map(([,x,z])=>[x,z,1.30]),
    [-9,10,2.4],[9,13,2.4],[0,5,1.8],[5.9,-2.5,2.2],[contact.x,contact.z,1.75],
    [0,2,7.4],[0,-7.2,3.8]];
  const apart=(x,z,r)=>[...blockers,...preserve,...occupied].every(([px,pz,w,d])=>
    d?Math.abs(x-px)>w+r||Math.abs(z-pz)>d+r:Math.hypot(x-px,z-pz)>w+r);
  const free=(x,z,r)=>land.walkable(x,z)&&land.road(x,z)>r+1.55&&
    clearScenery(x,z,r+.23)&&apart(x,z,r);
  function place(kind,x,z,s,base,requireEven){
    const r=base*s;
    if(!free(x,z,r))return false;
    const y=land.height(x,z);
    if(requireEven&&[[r,0],[-r,0],[0,r],[0,-r]].some(([u,v])=>
      !land.walkable(x+u,z+v)||Math.abs(y-land.height(x+u,z+v))>1.17)) return false;
    const yaw=Math.atan2(-x,-z)+(rand()-.5)*.51;
    sites.push({kind,x,y,z,yaw,s,r,phase:rand()*Math.PI*2});
    occupied.push([x,z,r+.22]);
    return true;
  }
  // Place visible groups near the field note before filling the wider district plot.
  const front=compact?[primary,related]:[primary,related,related,primary,named??related];
  for(let n=0;n<front.length;n++){
    const kind=front[n];
    for(let i=0;i<60;i++){
      const a=i*2.399963+(n-2)*.74+side*.44;
      const r=(compact?5.8:6.9)+i*.19+(n%2)*2.1;
      const x=sight.x+Math.sin(a)*r,z=sight.z-Math.cos(a)*r*.77;
      if(place(kind,x,z,scale(),siteWidths[kind],true))break;
    }
  }
  if(!sites.some(site=>site.kind===primary&&Math.hypot(site.x-sight.x,site.z-sight.z)<20)){
    for(let i=0;i<120;i++){
      const a=i*2.399963+side*.24,r=6+i*.11;
      const x=sight.x+Math.sin(a)*r,z=sight.z-Math.cos(a)*r;
      if(place(primary,x,z,.64,siteWidths[primary],true))break;
    }
  }
  // Offset rings, courts, alternating banks, and diagonals produce different sightlines.
  for(let i=0;i<230&&sites.length<(compact?6:15);i++){
    const a=rand()*Math.PI*2;
    const r=.32+rand()*.49;
    const x=Math.sin(a)*r*rx+(outline===2?side*5:0);
    const z=Math.cos(a)*r*rz*(contour==='inlet'?.76:1)+(outline===1?5:0);
    const kind=[primary,related,related,named??primary,habitat[group]][i%5];
    place(kind,x,z,scale(),siteWidths[kind]??canopyWidth[kind],Boolean(siteWidths[kind]));
  }
  const native=habitat[group];
  for(let i=0;i<300&&sites.length<(compact?12:wide?39:28);i++){
    const a=rand()*Math.PI*2,r=.35+rand()*.53;
    const x=Math.sin(a)*r*rx,z=Math.cos(a)*r*rz;
    place(native,x,z,.64+rand()*.57,canopyWidth[native],false);
  }
  // Low foreground cover is deliberately finer and near the path, outside its walking lane.
  for(let i=0;i<480&&plants.length<(compact?59:wide?122:92);i++){
    const a=rand()*Math.PI*2,r=.16+rand()*.74,x=Math.sin(a)*r*rx,z=Math.cos(a)*r*rz;
    const near=land.road(x,z);
    if(near>15&&i%3!==0||!free(x,z,.80))continue;
    plants.push({x,y:land.height(x,z),z,yaw:a,s:.60+rand()*.77,phase:rand()*Math.PI*2});
  }
  const forage=[];
  const items=forageTypes[cover];
  for(const {x,z} of plants){
    if(land.road(x,z)>9.7||forage.some(([,u,v])=>Math.hypot(x-u,z-v)<(compact?3.4:5.2)))continue;
    forage.push([items[forage.length%items.length],x,z]);
    if(forage.length===5)break;
  }
  const supplies=[];
  for(const {x,z} of plants){
    if(land.road(x,z)>13||forage.some(([,u,v])=>Math.hypot(x-u,z-v)<2.8)||
      supplies.some(([u,v])=>Math.hypot(x-u,z-v)<4.4))continue;
    supplies.push([x,z]);
    if(supplies.length===3)break;
  }
  return {sites,plants,forage,supplies,cover,colors:palettes(branch),primary,related};
}
