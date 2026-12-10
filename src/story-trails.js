import {regions,regionAt,villagers} from './content.js';
import {dungeonEntrances} from './dungeons.js';
import {dungeonHabitat} from './dungeon-habitats.js';
import {receiveStock} from './adventure-gear.js';
import {isSoutheast} from './southeast.js';
import {vowbellRealm} from './vowbell.js';

const motifs={
  tide:['tide slate','moorings','storm flag','a drowned causeway'],
  ice:['rimeglass lens','snow fence','sleigh bell','a path buried by a slide'],
  grove:['bark rubbing','root bridge','moth lantern','a hollow the trees have grown over'],
  kiln:['fireglass tile','vent gate','heat gauge','an old channel carrying furnace ash'],
  fen:['reed-paper map','boardwalk','water gauge','a flooded boardwalk'],
  harvest:['wax seal','orchard gate','pruning ribbon','a lane used by the first growers'],
  sky:['wind chart','ferry mast','wind ribbon','an updraft used by the old ferries'],
  forge:['maker’s plate','bell gantry','brass key','a service passage behind the works'],
  stars:['star plate','observatory steps','silver pointer','a sightline erased from the star charts'],
  silk:['pattern card','dye line','shuttle charm','a dyers’ route hidden by overgrowth'],
  moor:['peat rubbing','cairn path','rain flag','a lane vanishing into the heather'],
  prism:['prism plate','survey plinth','shard lamp','a path that only appears in reflected light'],
  holly:['sleigh docket','parcel ramp','brass gift bell','a shortcut through the old sleigh sheds']
};

const chapterTitles={
  tide:['The Post at Low Water','Lanterns Across the Inlet','The Soundings in the Margin','The Names Salt Took','A Broken Harbor Seal','The Waystone Under Spray','The Gate Under the Shoal','A Gangway for the Night Boat','A Refrain for Two Harbors','The Last Light on the Water'],
  ice:['The Post in the Drift','Bells Through the Whiteout','The Line Under the Snow','The Crew Under the Ice','The Courier’s Broken Bell','Warnings in the Snow Fence','A Seal in the Blue Ice','The Late Sledge Route','The Borrowed Snow Dance','The Watch Above the Drift'],
  grove:['The Post Under the Roots','Signals Through the Canopy','A Path Older Than the Trees','The Names Under the Bark','The Letter in the Root Bridge','Marks on the Shelter Trees','The Gate Beneath the Roots','A Bridge the Moss Forgot','The Lantern Moths’ Refrain','The Light Between the Trees'],
  kiln:['The Tile Turned Sideways','Signals Above the Furnaces','The Old Ventway Line','Names on the Kiln Wall','A Seal Melted in Transit','Warnings on the Heat Gauge','Beyond the Furnace Gate','The Ash-Runner’s Crossing','The First Heat of the Fair','The Light Along the Kilns'],
  fen:['The Boardwalk Post','Signals Between the Reeds','The Trail Under the Waterline','The Names in the Silt','The Letter Above the Flood','The Old Water Mark','The Last Gate in the Mire','The Boardwalk After Dusk','A Refrain at High Water','The Lamps on the Floodline'],
  harvest:['The Empty Orchard Post','Signals Across the Rows','The Orchard Before the Lane','The Names Behind the Store','The Wax Seal in the Hedge','Warnings at the Orchard Gate','The Gate Under the Rows','The Gleaners’ Way Home','The Other Orchard Dance','The Last Lamp in the Rows'],
  sky:['The Missing Mooring Mark','Lights Across the Clouds','The Ferry Route That Vanished','Names Before the First Lift','The Dispatch in the Rigging','Warnings on the Wind Ribbon','The Gate Under the Updraft','A Mooring for the Last Ferry','The Borrowed Wind Dance','The Light Above the Cloudline'],
  forge:['The Post at the Works','Signals Over the Gantry','The Route Behind the Blowers','The Names on the Maker’s Plate','The Broken Foundry Seal','A Mark for the Night Shift','The Gate Beneath the Works','A Crossing for the Last Crew','The First Bell of the Fair','The Watch Under the Gantry'],
  stars:['The Marker Without a Star','Lights from the Far Tower','An Erased Sightline','Names Before the First Chart','The Observatory Dispatch','The Warning on the Star Plate','The Gate on the Dark Stair','A Route by Starlight','The Refrain of the First Star','The Watch Between Stars'],
  silk:['The Post by the Dye Line','Signals from the Drying Yard','The Dyers’ Unmarked Way','Names Sewn into the Lining','The Pattern Card That Split','Warnings on the Shuttle','The Gate Under the Dye House','The Night Dyers’ Passage','The Pattern Two Towns Share','The Lamp Over the Last Bolt'],
  moor:['The Post in the Heather','Signals Over the Moor','The Line Between the Cairns','The Names Cut into Peat','The Dispatch in the Rain Gauge','The Rain Flag’s Warning','The Gate Behind the Cairns','A Crossing for the Lately Lost','A Dance for a Dry Evening','The Last Light on the Moor'],
  prism:['The Post with No Reflection','Signals in the Broken Light','The Path in the Second Reflection','Names on the Crystal Wall','The Dispatch Behind the Prism','Warnings in the Shard Light','The Last Gate of Facets','The Crossing in the Reflections','A Refrain in Six Colors','The Light Through the Ridge'],
  holly:['The Missing Sleigh-Ramp Sign','A Signal for the Last Sleigh','The Map Behind the Sleigh Shed','The Names Under the Toy Room','The Parcel with the Broken Seal','Warnings on the Gift Bell','The Last Gate Under Hearthbell','A Ramp for Midnight Deliveries','The Giftmakers’ Borrowed Refrain','The Light on the Last Sleigh']
};

const caveByPlace=Object.fromEntries(dungeonEntrances.filter(entry=>entry.place).map(entry=>[entry.place,entry]));
caveByPlace.grove=dungeonEntrances.find(entry=>entry.id==='mossvault');
caveByPlace.lake=dungeonEntrances.find(entry=>entry.id==='prismfault');
caveByPlace.windmereDowns=dungeonEntrances.find(entry=>entry.id==='bellhollow');
const realmOf=place=>place.realm??'valley';
const districts=Object.entries(regions).filter(([,place])=>!isSoutheast(realmOf(place))&&realmOf(place)!==vowbellRealm);
const people=Object.groupBy(villagers,v=>v.region??regionAt(v.x,v.z,v.realm));
const regionalPeople=(id,except)=> (people[id]??[]).find(v=>v.id!==except);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const chapterRewards={
  tide:'tideSash',ice:'frostWrap',grove:'trailCape',kiln:'sunMantle',fen:'tideSash',harvest:'velvetCoat',
  sky:'trailCape',forge:'nightVest',stars:'nightVest',silk:'velvetCoat',moor:'trailCape',prism:'sunMantle',holly:'frostWrap'
};

const chapter = (place, index) => {
  const local=regions[place];
  const realm=realmOf(local);
  // Stay within an expedition where possible. One-district expeditions share leads with a neighboring expedition.
  const neighbors=districts.filter(([id,p])=>id!==place&&realmOf(p)===realm).sort((a,b)=>dist(local,a[1])-dist(local,b[1]));
  const paths=neighbors.length?neighbors:districts.filter(([,p])=>realmOf(p)==='valley'||realmOf(p)==='frost');
  const away=paths[index%paths.length][0];
  const far=paths.length>1?paths[(index+1)%paths.length][0]:away;
  const foreign=villagers.find(v=>(v.realm??'valley')!==realm);
  const guide=regionalPeople(place)??villagers.find(v=>(v.realm??'valley')===realm);
  const witness=regionalPeople(away,guide.id)??regionalPeople(far,guide.id)??foreign;
  const keeper=regionalPeople(far,witness.id)??guide;
  const cave=caveByPlace[place];
  const family=realm==='holly'?'holly':dungeonHabitat(cave).family;
  const [record, landmark, tool, rumor]=motifs[family];
  const town=local.name, other=regions[away].name, third=regions[far].name;
  const talk=(npc,label)=>({type:'talk',id:npc.id,label:'Talk to '+npc.name,place:npc.region??regionAt(npc.x,npc.z,npc.realm),detail:label});
  const field=(where,label,detail)=>({type:'field',place:where,label,detail});
  const game=(where,label,detail,mode)=>({type:'game',place:where,label,detail,mode});
  const delve=(section,label,detail)=>({type:'dungeon',place,section,cave:cave.id,label,detail});
  return [
    ['The Missing Waymark','Someone moved the '+landmark+' marker. People keep turning up on the wrong trail.',null,{coins:9,caveLight:1},[
      talk(guide,'Ask where the marker used to stand.'),
      field(place,'Read the bare marker post','A shallow scratch on the post matches the edge of a '+record+'.'),
      talk(witness,'Ask who last signed out the '+record+'.'),
      field(away,'Recover the folded '+record,'The old route is still legible under the newer lines.'),
      talk(guide,'Show '+guide.name+' the original route.')]],
    ['Signals Across the Valley','The night shift at '+other+' has a signal the newcomers keep misreading.',null,{coins:11,bellBrooch:1},[
      talk(witness,'Learn how the night shift passes a message.'),
      field(away,'Test the spare '+tool,'The keeper hands you a fresh signal order to practice.'),
      game(place,'Repeat the watch signal','Watch the lamps, then send the same signal back.','echo'),
      talk(guide,'Pass on the corrected night signal.')]],
    ['The Mapmaker’s Margin','Two hand-drawn maps disagree about '+rumor+'. The marks can still be checked in person.',0,{coins:13,crystal:2},[
      talk(guide,'Compare the two maps with '+guide.name+'.'),
      field(far,'Trace the boundary chisel marks','The cuts on this side run downhill. One map has its compass reversed.'),
      field(place,'Check the survey point','The site line leads right past the '+landmark+'.'),
      game(place,'Route the survey party','Keep the route out of the three blocked squares.','route'),
      talk(keeper,'Hand over the corrected route.')]],
    ['Names Beneath the Floor','A worker’s name has been scratched out of the town ledger. The old crew left an inscription inside '+cave.name+'.',null,{coins:13,caveLight:2},[
      talk(guide,'Ask what survived when the crew packed up.'),
      delve('middle','Copy the crew’s inscription','Use the slate near the Wizard Tower chamber in '+cave.name+'.'),
      talk(witness,'Let the witness identify the initials.'),
      field(place,'Rehang the workers’ roll','Leave space for the names the crew still remembers.'),
      talk(guide,'Show that the last name has been restored.')]],
    ['The Broken Dispatch','A delivery from '+other+' arrived with its seal split. The packet never made it to the person it was meant for.',1,{coins:16,pearlBrooch:1},[
      talk(witness,'Find out where the runner stopped.'),
      field(away,'Pick up the wax fragment','The seal’s broken edge matches a scrap tucked into a wire holder.'),
      field(far,'Find the hidden dispatch','The original note was put here to keep it out of the rain.'),
      game(place,'Reorder the dispatch tags','Rebuild the order of the dispatch before delivering it.','logic'),
      talk(guide,'Deliver the recovered packet.')]],
    ['A Warning in the Waystones','The older path marks around '+town+' hide a warning the new sign never mentions.',2,{coins:14,cometBrooch:1},[
      field(place,'Read the white waystone','The marks distinguish shelter from fast passage.'),
      talk(keeper,'Ask which marks were used before the '+landmark+' opened.'),
      field(away,'Inspect the weathered '+tool,'The same signs appear in pairs on the casing.'),
      game(place,'Decode the old trail marks','Match the keeper’s clues to the three trail symbols.','logic'),
      talk(guide,'Agree on a new sign everyone can read.')]],
    ['The Last Gate Below','There is still a usable seal at the back of '+cave.name+'. The guardian will have to be dealt with before it can be reached safely.',3,{coins:24,[chapterRewards[family]]:1},[
      talk(guide,'Learn why the lower gate was shut.'),
      field(place,'Recover the gate sketch','Use the sketch to recognize the seal in the final chamber.'),
      delve('vault','Study the final seal','Defeat the guardian of '+cave.name+' and read the seal beside its hoard.'),
      game(place,'Set the warning lamps','Practice the emergency signal while the caves are still quiet.','echo'),
      talk(witness,'Tell the neighboring crew what is safe to reopen.')]],
    ['A Crossing for Latecomers','The last travelers have been walking home around '+rumor+'. Help find a route they can follow after the light goes.',4,{coins:18,trailBed:1},[
      talk(witness,'Ask which part of the old crossing fails after dark.'),
      field(away,'Check the crossing anchor','There is still a strong anchor on the near side.'),
      game(far,'Route the night crossing','Connect the access points without cutting through the closed squares.','route'),
      field(place,'Plant a return marker','Mark the turn toward '+town+' so the route works from both ends.'),
      talk(guide,'Tell the late shift where to cross.')]],
    ['The Borrowed Festival','The last festival in '+town+' borrowed its opening from '+other+'. Both towns remember it differently.',5,{coins:19,[realm==='holly'?'hollyBrooch':'bellBrooch']:1},[
      talk(keeper,'Ask which part of the old opening the children used to lead.'),
      game(away,'Play the borrowed refrain','Play back the lights in the order the keeper demonstrated.','echo'),
      field(place,'Open the festival trunk','The original score wraps around a spare '+tool+'.'),
      game(place,'Set the festival pieces','Follow the hand-written notes on the back of the score.','logic'),
      talk(guide,'Share the version both towns can play.')]],
    ['The Light We Carry','The paths are open and both towns have a signal. There is still one test before the route can stay open year-round.',6,{coins:30,[realm==='holly'?'hollySkin':'auroraSkin']:1},[
      talk(guide,'Plan the first full watch with '+guide.name+'.'),
      field(far,'Relight the roadside '+tool,'This closes the gap between the routes on the new chart.'),
      game(away,'Complete the watch circuit','Lead the watch from the staging point to the last lamp.','route'),
      field(place,'Set the final light above the '+landmark,'Travelers can see the new light from the last turn.'),
      talk(witness,'Record both crews on the same watch list.')],8]
  ].map(([title,summary,previous,reward,steps,also],n)=>({
    id:place+'-'+n, place, title:(chapterTitles[family]?.[n]??title)+' · '+town, summary, reward,
    requires:[previous,also].filter(Number.isInteger).map(i=>place+'-'+i),
    steps:steps.map((step,i)=>({...step,token:place+'-'+n+'-'+i,offset:n*2+i+index}))
  }));
};

export const storyChapters=Object.fromEntries(districts.map(([place],index)=>[place,chapter(place,index)]));
export const storyIndex=Object.fromEntries(Object.values(storyChapters).flat().map(story=>[story.id,story]));
const complete=(p,story)=>p[story.id]===story.steps.length;
export const storyLocked=(state,story)=>story.requires.some(id=>!complete(state.stories,storyIndex[id]));

export function normalizeStories(raw,selected){
  const progress={};
  // Every dependency is earlier in the chapter.
  for(const story of Object.values(storyIndex)){
    const value=raw?.[story.id];
    if(Number.isInteger(value)&&value>=0&&value<=story.steps.length&&!storyLocked({stories:progress},story))progress[story.id]=value;
  }
  return {stories:progress,storyTrack:Object.hasOwn(progress,selected)&&!complete(progress,storyIndex[selected])?selected:null};
}

export function followStory(state,id){
  if(!Object.hasOwn(storyIndex,id))return false;
  const story=storyIndex[id];
  if(storyLocked(state,story)||complete(state.stories,story))return false;
  state.stories[id]??=0;
  state.storyTrack=id;
  return true;
}

export function storyStep(state){
  if(!Object.hasOwn(storyIndex,state.storyTrack))return null;
  const story=storyIndex[state.storyTrack];
  return story.steps[state.stories[story.id]]??null;
}

export function advanceStory(state,token,type){
  const step=storyStep(state);
  if(!step||step.token!==token||step.type!==type) return null;
  const story=storyIndex[state.storyTrack];
  if(++state.stories[story.id]===story.steps.length){
    const {coins,...stock}=story.reward;
    state.wallet.coins+=coins;
    receiveStock(state,stock);
    state.storyTrack=null;
    return {story,reward:story.reward};
  }
  return {story,next:storyStep(state)};
}

export function storySpot(state,realm,isClear){
  const step=storyStep(state);
  if(!step||!['field','game'].includes(step.type))return null;
  const place=regions[step.place];
  if(realmOf(place)!==realm)return null;
  const seed=(step.offset*.381966)%1;
  for(let i=0;i<75;i++){
    const angle=(seed+i*.381966)*Math.PI*2;
    const r=6+(i%14)*.79;
    const x=place.x+Math.sin(angle)*r,z=place.z+Math.cos(angle)*r;
    if(regionAt(x,z,realm)===step.place&&isClear(x,z))return {step,x,z};
  }
  return null;
}

export const signalNames=['Sun','Moon','Star','Leaf','Bell','Wave'];

export function storyPuzzle(step){
  const seed=[...step.token].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
  const order=signalNames.map((_,n)=>n).sort((a,b)=>((Math.imul(seed^(a*13273),48271)>>>12)%997)-((Math.imul(seed^(b*13273),48271)>>>12)%997));
  if(step.mode==='echo')return {mode:'echo',order:order.slice(0,4)};
  if(step.mode==='logic'){
    const [first,second,third,fourth]=order;
    return {mode:'logic',order:[first,second,third],choices:[first,second,third,fourth].sort(),
      clues:[signalNames[first]+' comes before '+signalNames[second]+'.',
        signalNames[third]+' closes the sequence.',signalNames[fourth]+' belongs to the rest signal. Leave it out.']};
  }
  const walls=[[2,3,7],[1,4,5],[2,4,5],[3,4,7]][seed%4];
  return {mode:'route',walls};
}

export function validPuzzleMove(puzzle,answers,choice){
  if(puzzle.mode!=='route') return puzzle.choices?.includes(choice)??signalNames[choice]!==undefined;
  const at=answers.at(-1)??0;
  return Number.isInteger(choice)&&choice>=0&&choice<9&&!puzzle.walls.includes(choice)&&choice!==0&&!answers.includes(choice)&&
    Math.abs(at%3-choice%3)+Math.abs(Math.floor(at/3)-Math.floor(choice/3))===1;
}
