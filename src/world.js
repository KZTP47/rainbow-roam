import {garmentDisplay,paintGarmentArt} from './garment-gallery.js';
import {findBanditCamp,footprint,mapPlacements,overlapsFootprint,reserveKartPads} from './map-placement.js';
import {mountAeriePortalArt} from './aerie-portal-art.js';
import {installKartPortals} from './kart-portals.js';
import {kartPadFootprint,kartPortalSites} from './kart-portal-layout.js';
import * as T from 'three';
import {createSpeechBubbles} from './online-chat-ui.js';
import {animate,buildPiece,creature,person,part,material} from './models.js';
import {populate,resourceModel,homes,batchStatic,terrainHeight as valleyHeight,walkable as valleyWalkable,lakeValue} from './landscape.js';
import {horizonResource,horizonTerrain,populateHorizon,travelArch,voyageGate} from './horizon-land.js';
import {wards,relayPosts} from './city-wards.js';
import {atlas,homeland,horizonResources,realmRegions} from './horizons.js';
import {skyLight,sunDirection} from './daylight.js';
import {storySpot,storyStep} from './story-trails.js';
import {advanceClock,fitToRide,isNight} from './adventure-gear.js';
import {human,disposeHuman} from './human.js';
import {dailyActivity,residentRoutine,workTools,workPose,playStyle,playPosition} from './residents.js';
import {blackLake,campusSigns} from './castle.js';
import {streamLandscape} from './world-stream.js';
import {canFly,geography,worldPoint,regionPoint,groundRealmAt,nearestGround,worldBounds,oceanLevel,surfaceRoute} from './overworld.js';
import {traveler} from './traveler.js';
import {normalizeLook} from './wardrobe.js';
import {makePlayerPicker,onlineWalking,stepOnlinePose} from './online-motion.js';
import {createRideModel,poseRide,removePeerCompanion,syncPeerCompanion} from './online-companions.js';
import {marketStalls} from './market.js';

import {home as cloverCottage,extensions,homesteadDoorHalfWidth,homesteadLayout,homesteadServicePoint,propertyArea,propertyArrival,propertyDoors,towerDoorZ,wizardTowerPoint} from './homestead.js';
import {makeBountyTitle,createCombat} from './combat.js';
import {nearbyLoot,pickUpLoot} from './loot.js';
import {landmarkPoint,newRegions} from './new-regions.js';
import {createLootArt} from './loot-art.js';
import {findItemTarget,trackingDistance} from './item-tracking.js';
import {findBountyTarget,findFriendTarget,findQuestTarget,trackingSelection,mapDestination} from './quest-tracking.js';
import {connectTrail,createItemTrail,trailPath} from './item-trail.js';
import {regionalRoomById,regionalRoomsFor,townServiceAt,townWater} from './town-data.js';
import {populateTown} from './towns.js';
import {icon} from './icons.js';
import {items,species,wildlife,villagers,resourceSpots,regionAt,regions} from './content.js';
import {companionRequirement} from './companion-capture.js';
import {currentFriend,displayedFriendStage} from './evolutions.js';
import {inRiver,riverLevel,silverrunWalls,spirehavenCitizens} from './silverrun.js';
import {coastRiverY,inCoastRiver,pierAt,seaHeight} from './silvercoast.js';
import {atStairs,canMoveOnShip,gangplank,inHold,marigold,onMarigold,onShip,stairs,switchDeck} from './marigold.js';
import {dialFaces,inRoom,roomFloorOffset,roomPoint,rooms} from './spirehaven-rooms.js';
import {caveObstructs,cavePoints,createDoorSignals,drawCave,roomDoorSignal} from './adventure-doors.js';
import {dungeonEntrances} from './dungeons.js';
import {createWildArena} from './wild-arena.js';
import {christmasDate} from './christmas.js';
import {christmasGiftDisplay,decorateSanta} from './christmas-art.js';
import {homesteadItem} from './homestead-art.js';
import {santaPosition,santaStops} from './christmas-stops.js';
import {isSoutheast,southeastRegion,southeastTrails} from './southeast.js';
import {southeastLife} from './southeast-life.js';
import {southeastActivityWildlife,southeastFlightCourse,southeastStandingPoints} from './southeast-visit.js';
import {southeastGameNames} from './southeast-games.js';
import {isRouteMap,routeMaps} from './southeast-routes.js';
import {routeCollections,routeFriendFor} from './route-epics.js';
import {drawSoutheastSign} from './southeast-art.js';
import {vowbellRealm,vowbellPlaces,vowbellLanterns,weddingVenue,insideVowbellChurch} from './vowbell.js';
import {vowbellPerformance,vowbellRoutine} from './vowbell-residents.js';

const GRID=1.2;
const wildEncounterRange=13;
const TAU=Math.PI*2;
const SCALE_MAX=1.5;
const v=new T.Vector3();
const scratch=new T.Vector3();
const up=new T.Vector3(0,1,0);
const deltaAngle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

export function createWorld(container,state,callback) {
  const online=callback.online;
  const realm=state.realm;
  const valley=realm===homeland;
  const southeastRealm=isSoutheast(realm);
  const routeMap=routeMaps[realm];
  const localLife=southeastLife(realm);
  const land=valley?null:horizonTerrain(realm);
  const terrainHeight=land?.height??valleyHeight;
  const walkable=land?.walkable??valleyWalkable;
  const walkInRooms=realm==='silverrun'?rooms:regionalRoomsFor(realm);
  const roomAt=(x,z)=>walkInRooms.find(room=>inRoom(room,x,z))??null;
  const insideRoom=()=>state.transit?null:roomAt(state.player.x,state.player.z);
  const events=new AbortController();
  const options={signal:events.signal};
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,SCALE_MAX));
  renderer.outputColorSpace=T.SRGBColorSpace;
  const brightCoast=southeastRealm||realm===vowbellRealm;
  renderer.toneMapping=brightCoast?T.NeutralToneMapping:T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=realm===vowbellRealm?.78:southeastRealm?.89:1.06;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  container.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-label','3D view. Drag to look around.');
  renderer.domElement.addEventListener('webglcontextlost',event=>{
    event.preventDefault();callback.lost(true);
  },options);
  renderer.domElement.addEventListener('webglcontextrestored',()=>callback.lost(false),options);

  const scene=new T.Scene();
  scene.fog=new T.FogExp2('#c5dce1',southeastRealm ? .0078 : .0108);
  const camera=new T.PerspectiveCamera(56,1,.12,670);
  if(realm===vowbellRealm)scene.userData.vowbellCamera=camera;
  const hemi=new T.HemisphereLight('#fff3dc','#b0b0bc',2.1);
  scene.add(hemi);
  const sun=new T.DirectionalLight('#ffe6bd',2.23);
  sun.position.set(-17,30,11);
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.camera.left=sun.shadow.camera.bottom=-30;
  sun.shadow.camera.right=sun.shadow.camera.top=30;
  sun.shadow.camera.far=82;
  sun.shadow.normalBias=.038;
  sun.shadow.bias=-.00016;
  sun.castShadow=true;
  scene.add(sun,sun.target);
  const fill=new T.DirectionalLight('#d7e1ff',.55);fill.position.set(10,9,-18);scene.add(fill);
  const roomBackdrop=new T.Color('#bcb0c1');
  function indoorLayers(group){
    if(walkInRooms.length||valley){
      const count=valley?1+Object.keys(extensions).length:walkInRooms.length;
      group.traverse(node=>{for(let layer=1;layer<=count;layer++) node.layers.enable(layer);});
    }
  }
  if(walkInRooms.length||valley){
    const ambientRoom=new T.HemisphereLight('#ffecd6','#ae98b8',2.95);
    const windowLight=new T.DirectionalLight('#ffe4bb',1.55);
    windowLight.position.set(-3,9,6);
    for(const light of [ambientRoom,windowLight]){
      light.layers.disable(0);indoorLayers(light);scene.add(light);
    }
  }
  const mapPlacement=mapPlacements(realm);
  const savedConstruction=state.blocks.filter(block=>(block.realm??homeland)===realm).map(({x,z})=>
    footprint({x:x*GRID,z:z*GRID,width:GRID,depth:GRID}));
  const basePlacement={...mapPlacement,clearPortalSite:area=>mapPlacement.clearPortalSite(area)&&
    savedConstruction.every(block=>!overlapsFootprint(area,block,.5))};
  const kartSites=kartPortalSites(realm,(x,z)=>walkable(x,z)&&basePlacement.clearSights(x,z),terrainHeight,basePlacement,land?.road);
  const placements=reserveKartPads(basePlacement,kartSites.map(gate=>kartPadFootprint(gate,0.5)));
  const landscape=valley?populate(scene,placements):populateHorizon(scene,realm,land,state,false,land.places,placements);
  const doorSignals=createDoorSignals(scene);
  const ward=wards[realm];
  let relayIndex=0,relayDeadline=0,lastRelayText='';
  const relayNames=['Market lantern','Survey lane','North corner','East arcade'];
  const relayCourse=realm==='cooperward'?[0,3,2,1,0]:realm==='starward'?[0,2,3,1,0]:[0,1,2,3,0];
  const relayHud=ward?document.createElement('div'):null;
  if(ward){
    relayHud.className='lantern-race';relayHud.hidden=true;container.append(relayHud);
    relayPosts.forEach(([x,z],i)=>doorSignals.add({x,z,y:terrainHeight(x,z)+3.14,radius:90,enabled:()=>relayCourse[relayIndex]===i}));
  }
  function lightLantern(){
    if(!ward||state.transit)return;
    const [x,z]=relayPosts[relayCourse[relayIndex]];
    if(Math.hypot(state.player.x-x,state.player.z-z)>=3)return;
    if(relayIndex===0)relayDeadline=elapsed+65;
    relayIndex++;
    if(relayIndex===relayCourse.length){
      relayIndex=0;relayHud.hidden=true;
      state.wallet.coins+=10;const food=ward.pet[5];state.inventory[food]=(state.inventory[food]??0)+2;
      callback.combatReport({title:'Lantern circuit complete',detail:'10 Suncoins and 2 '+items[food][0],icon:'sparkles'});
    }
  }
  function updateRelay(){
    if(!relayIndex)return;
    if(elapsed>=relayDeadline){
      relayIndex=0;relayHud.hidden=true;callback.relayTimeout();return;
    }
    const target=relayCourse[relayIndex],[x,z]=relayPosts[target];
    const meters=Math.round(Math.hypot(state.player.x-x,state.player.z-z));
    const text=relayNames[target]+' · '+meters+' m · '+Math.ceil(relayDeadline-elapsed)+' s';
    if(lastRelayText!==text){relayHud.textContent=text;lastRelayText=text;}
    relayHud.hidden=false;
  }
  const caves=dungeonEntrances.filter(entry=>entry.realm===realm);
  const trailMarker=new T.Group();
  const trailGem=part(trailMarker,'diamond',material('#ffca68',{emissive:'#ffb83d',emissiveIntensity:.70}),0,1.14,0,.24,.34,.24);
  part(trailMarker,'cyl','#875e75',0,.22,0,.32,.40,.32);
  part(trailMarker,'cyl','#edd2a1',0,.47,0,.35,.10,.35);
  trailMarker.visible=false;scene.add(trailMarker);
  let storyToken,trailSpot=null;
  function storyTarget(){
    const step=storyStep(state);
    if(step?.type==='talk')return agents.find(a=>a.data.id===step.id);
    if(step?.type==='dungeon'){
      const cave=caves.find(item=>item.id===step.cave);
      if(cave){const [x,z]=cavePoints(cave,0,1.74);return {x,z};}
    }
    if(step?.token!==storyToken){
      storyToken=step?.token;
      trailSpot=storySpot(state,realm,(x,z)=>clearPath(x,z,playerFloor(x,z))&&(realm==='sky'||waterSurface(x,z)===null));
    }
    return trailSpot;
  }
  function updateStoryMark(time){
    const target=storyTarget();
    trailMarker.visible=Boolean(target?.step&&Math.hypot(target.x-state.player.x,target.z-state.player.z)<45);
    if(!trailMarker.visible)return;
    trailMarker.position.set(target.x,terrainHeight(target.x,target.z),target.z);
    trailGem.position.y=.99+Math.sin(time*2.7)*.13;
    trailGem.rotation.y=time*1.35;
  }
  for(const cave of caves){
    drawCave(scene,cave,terrainHeight);
    const [x,z]=cavePoints(cave,0,1.42);
    doorSignals.add({x,z,y:terrainHeight(cave.x,cave.z)+3.00});
  }
  for(const room of walkInRooms)doorSignals.add(roomDoorSignal(room,terrainHeight));
  if(realm==='silverrun'){
    doorSignals.add({x:12,z:7.15,y:terrainHeight(12,7.15)+2.65,radius:23});
  }
  if(realm==='hogwarts'){
    for(const sign of campusSigns(terrainHeight)){
      if(sign.door) doorSignals.add({x:sign.x+Math.sin(sign.yaw)*1.24,z:sign.z+Math.cos(sign.yaw)*1.24,y:sign.y+1.05,radius:21});
    }
  }
  if(realm==='silvercoast'){
    doorSignals.add({x:gangplank.to,z:gangplank.z,y:marigold.deck+2.17,enabled:()=>!state.player.belowDeck});
    doorSignals.add({x:marigold.x,z:stairs.top+.44,y:marigold.deck+2.02,enabled:()=>!state.player.belowDeck});
  }
  if(valley){
    for(const [id,x,z] of propertyDoors({owned:true,extensions})){
      const side=homesteadLayout[id]?.door.side??'south';
      const approach={east:[1,0],west:[-1,0],south:[0,1],north:[0,-1]}[side];
      doorSignals.add({x:x+approach[0]*1.10,z:z+approach[1]*1.10,y:terrainHeight(x,z)+2.30,enabled:()=>state.homestead.owned&&
        (id==='house'||Boolean(state.homestead.extensions[id]))});
    }
  }
  const town=valley?populateTown(scene,'village',terrainHeight):null;
  if(town){batchStatic(scene,town.root);town.root.removeFromParent();}
  const stream=streamLandscape(scene,realm,state);
  const homestead=callback.makeHomestead?.(scene,realm,terrainHeight);
  const altitude=geography[realm].altitude??0;
  let flightMount=null,mountId=null,mountStage=0,mountFlying=false,landing=false;
  const kite=new T.Group();
  scene.add(kite);kite.visible=false;
  for(const side of [-1,1]){
    const wing=part(kite,'cone',side<0?'#dda3be':'#a7bee3',side*1.05,.32,0,1.02,2.21,.15,0,0,side*1.42);
    wing.castShadow=false;
  }
  part(kite,'cyl','#947377',0,-.12,0,.054,1.53,.057,Math.PI*.5).castShadow=false;
  const wakeMesh=new T.Mesh(new T.RingGeometry(.81,1,35).rotateX(-Math.PI*.5),
    new T.MeshBasicMaterial({color:'#d8f4ef',transparent:true,depthWrite:false,opacity:.37}));
  scene.add(wakeMesh);wakeMesh.visible=false;
  if(valley) travelArch(scene,terrainHeight,...voyageGate(realm,atlas[realm].entry));
  const regionsHere=valley?[]:realmRegions(realm);
  const gates=southeastRealm?[]:(valley||realm===vowbellRealm?[[atlas[realm].entry]]:regionsHere).map(([id])=>voyageGate(realm,id));
  for(const trail of placements.trails){
    drawSoutheastSign(scene,terrainHeight,trail,atlas[trail.destination.realm].name);
    doorSignals.add({x:trail.x,z:trail.z,y:terrainHeight(trail.x,trail.z)+3.71,radius:36});
  }
  const aeriePortals=placements.portals;
  const portalArt=mountAeriePortalArt(scene,aeriePortals,terrainHeight);
  const stores=marketStalls(realm);
  const landmarks=regionsHere.flatMap(([id,r])=>r.marker?[{id,name:r.name,point:r.marker,sight:r.sight}]:[]);

  let player=traveler(state.look,state.wornJewels);
  player.group.scale.setScalar(1.13);
  indoorLayers(player.group);
  scene.add(player.group);
  const shadowTexture=makeShadow();
  const titleMark=makeBountyTitle(state,scene);
  indoorLayers(titleMark.sprite);
  const playerShadow=addShadow(scene,shadowTexture,.84);
  indoorLayers(playerShadow);
  let cameraRoom=null,roomZoom=1;
  const coastal=realm==='silvercoast';
  let y=playerFloor(state.player.x,state.player.z),speedY=0,grounded=true;
  const inSpirehaven=({x,z})=>realm==='silverrun'&&x>silverrunWalls.west&&x<silverrunWalls.east&&z>silverrunWalls.north&&z<silverrunWalls.south;
  let pitch=inSpirehaven(state.player)?.08:.24, distance=9.6;
  let active=false, paused=false, contextLost=false, needsRender=true;
  let wildArena=null;
  let buddy=null,buddyId=null,buddyStage=0,followTarget=null;
  let building=false,selected=null,rotation=0,preview=null,previewType=null;
  let elapsed=0,lastFrame=0,prevUi=0,prevSun=0,freeLookUntil=0;
  const onlineActors=new Map();
  let onlineMoving=false;
  let keys=new Set(),gesture=null, mouseAim=false,wildTap=null,gamepad=null;
  const target=new T.Vector3(),ideal=new T.Vector3();
  const ray=new T.Raycaster(),screen=new T.Vector2(0,0),pointer=new T.Vector2(0,0);
  const wildRay=new T.Raycaster();
  const wildBounds=new T.Box3(),wildCenter=new T.Vector3(),wildAim=new T.Vector2();
  const wildHits=[];
  const blockMap=new Map();
  const parcelGeometry=new T.BoxGeometry(1.195,1.2,1.195);
  const proxyMat=new T.MeshBasicMaterial({visible:false});
  const ghostGood=new T.MeshStandardMaterial({color:'#c9ed9f',transparent:true,opacity:.42,depthWrite:false,emissive:'#9ac98a',emissiveIntensity:.32});
  const ghostBad=new T.MeshStandardMaterial({color:'#ef9bc1',transparent:true,opacity:.44,depthWrite:false,emissive:'#bf7994',emissiveIntensity:.25});
  const edgeLines=new T.LineSegments(new T.EdgesGeometry(parcelGeometry),new T.LineBasicMaterial({color:'#fff2ca',transparent:true,opacity:.8,depthWrite:false}));
  edgeLines.visible=false;scene.add(edgeLines);
  const labels=document.querySelector('#world-labels');
  const speech=online?.chat?createSpeechBubbles(labels,online.chat.preview):null;
  let kartGates;
  const safeGround=(x,z)=>walkable(x,z)&&landscape.isClear(x,z)&&!town?.blocks(x,z)&&!caves.some(cave=>caveObstructs(cave,x,z))&&!kartGates?.blocks(x,z);
  kartGates=installKartPortals(scene,realm,(x,z)=>safeGround(x,z)&&!homestead?.blocks?.(x,z),terrainHeight,basePlacement,kartSites,land?.road);
  if(!state.transit&&((southeastRealm&&!safeGround(state.player.x,state.player.z))||
    (walkInRooms.length&&!landscape.isClear(state.player.x,state.player.z))||
    !placements.clearSights(state.player.x,state.player.z)||
    caves.some(cave=>caveObstructs(cave,state.player.x,state.player.z))||
    homestead?.blocks?.(state.player.x,state.player.z))){
    const p=state.player,origin={x:p.x,z:p.z};
    let recovered=false;
    search: for(let radius=.6;radius<9;radius+=.6){
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8,x=origin.x+Math.cos(angle)*radius,z=origin.z+Math.sin(angle)*radius;
        if(safeGround(x,z)&&!homestead?.blocks?.(x,z)){
          Object.assign(p,{x,z});recovered=true;break search;
        }
      }
    }
    if(!recovered&&southeastRealm){
      const entry=regions[southeastRegion(realm).entry]?.travel??[0,5];
      const fallback=[entry,...southeastTrails(realm).map(trail=>trail.arrival)].find(([x,z])=>safeGround(x,z));
      if(fallback) [p.x,p.z]=fallback;
    }
    y=playerFloor(p.x,p.z);
  }
  const combat=createCombat({scene,container,state,realm,terrainHeight,
    walkable:(x,z)=>placements.clearBuildings(x,z,.58)&&clearPath(x,z,terrainHeight(x,z))&&
      (realm==='sky'||waterSurface(x,z)===null),
    clearShot:(x,z)=>placements.clearBuildings(x,z)&&clearPath(x,z,terrainHeight(x,z)),
    report:callback.combatReport,online});
  combat.setActive(false);
  const residents=villagers.filter(v=>(v.realm??homeland)===realm).map(guide=>{
    const gameHost=localLife?.residents.find(person=>person.name===guide.name&&person.game);
    return gameHost?{...guide,game:gameHost.game}:guide;
  });
  const localEntry=localLife?(regions[southeastRegion(realm).entry]?.travel??[0,5]):null;
  const localTracks=localLife?southeastStandingPoints({...localLife,residents:localLife.residents.filter(person=>
      !residents.some(guide=>guide.name===person.name))},localEntry,
    (x,z,inside)=>safeGround(x,z)&&
      ((inside&&realm==='trail-windfall-shed'&&Math.abs(x)<5&&z>=-18&&z<=-8)||placements.clearScenery(x,z,.58))&&
      residents.every(person=>Math.hypot(person.x-x,person.z-z)>2.1),southeastTrails(realm)):null;
  if(localTracks)residents.push(...localTracks.residents);
  if(realm==='silverrun') residents.push(...spirehavenCitizens);
  const workSign=localTracks?new T.Group():null;
  const workLabel=workSign?makeLabel(labels,localLife.activity.title,'◆'):null;
  const workGem=workSign?part(workSign,'diamond',
    material('#ffd080',{emissive:'#ffaf43',emissiveIntensity:.75}),0,1.30,0,.24,.31,.24):null;
  if(workSign){
    part(workSign,'cyl','#72492f',0,.39,0,.16,.78,.16);
    part(workSign,'cube','#b96b35',0,.78,0,.43,.22,.33);
    workSign.visible=false;scene.add(workSign);
  }
  function workHere(){
    const index=localLife?state.southeastLife.activities[localLife.id]??0:0;
    const point=localTracks?.steps[index];
    return point?{point,step:localLife.activity.steps[index]}:null;
  }
  const course=localTracks?southeastFlightCourse(realm,localTracks.steps,terrainHeight):null;
  let localRide=null;
  function localRideStop(){
    const stages=localTracks?.steps;
    if(!stages||state.transit||!grounded||localRide)return null;
    const progress=state.southeastLife.activities[localLife.id]??0;
    const gap=point=>point?Math.hypot(state.player.x-point[0],state.player.z-point[1]):Infinity;
    if(realm==='trail-the-steep-hoist'&&progress===1&&gap(stages[0])<2.8&&stages[1]){
      return {point:stages[1],label:'Ride the ore hoist',duration:2.9,lift:3.3,
        yaw:Math.atan2(stages[1][0],stages[1][1]+17)};
    }
    if(realm==='rockymountains'&&progress>=2&&gap(stages[1])<2.8&&stages[0]){
      return {point:stages[0],label:'Take the survey stair shortcut',duration:1.55,lift:.30};
    }
    return null;
  }
  function takeLocalRide(){
    const stop=localRideStop();
    if(!stop||!clearPath(...stop.point,terrainHeight(...stop.point)))return false;
    state.riding=null;keys.clear();gamepad=null;grounded=false;
    const {x,z}=state.player;
    localRide={...stop,start:[x,z,y],elapsed:0};
    return true;
  }
  function advanceLocalRide(dt){
    const p=state.player,{point:[x,z],start:[x0,z0,y0]}=localRide;
    localRide.elapsed=Math.min(localRide.duration,localRide.elapsed+dt);
    const t=localRide.elapsed/localRide.duration;
    const glide=t*t*(3-2*t);
    p.x=T.MathUtils.lerp(x0,x,glide);
    p.z=T.MathUtils.lerp(z0,z,glide);
    const ground=terrainHeight(p.x,p.z);
    y=Math.max(ground,T.MathUtils.lerp(y0,terrainHeight(x,z),glide)+Math.sin(Math.PI*t)*localRide.lift);
    player.group.position.set(p.x,y,p.z);
    animate(player,elapsed,false);
    if(t===1){
      if(localRide.yaw!==undefined)p.yaw=localRide.yaw;
      localRide=null;keys.clear();grounded=true;
      callback.southeastLanded?.();
    }
  }
  let flightGate=0;
  const courseRings=course?.gates.map(({x,y,z},index)=>{
    const ring=new T.Group();
    const color=['#f77750','#62d9f1','#ffd388'][index];
    const shape=new T.Mesh(new T.TorusGeometry(2.42,.105,7,28),
      material(color,{emissive:color,emissiveIntensity:.75}));
    const ribbon=part(ring,'cube',color,0,2.52,0,.62,.18,.11);
    shape.userData.ribbon=ribbon;
    ring.add(shape);ring.position.set(x,y,z);ring.rotation.y=course.yaw;ring.visible=false;scene.add(ring);
    return {ring,shape};
  })??[];
  function updateSoutheastFlight(time){
    if(!course)return;
    const running=state.southeastLife.activities[localLife.id]===1;
    const flying=state.transit?.mode==='fly';
    if(running&&flying&&flightGate<course.gates.length){
      const gate=course.gates[flightGate],p=state.player;
      if(Math.hypot(gate.x-p.x,gate.z-p.z,gate.y-y)<2.65){
        flightGate++;
        callback.southeastFlight?.(flightGate,course.gates.length);
      }
    }
    const p=state.player;
    courseRings.forEach(({ring,shape},index)=>{
      ring.visible=running&&index>=flightGate;
      shape.material.emissiveIntensity=(index===flightGate?1.18:.43)+.13*Math.sin(time*4);
      shape.userData.ribbon.rotation.z=Math.sin(time*4+index)*.25;
      ring.rotation.y=index===flightGate&&flying?Math.atan2(ring.position.x-p.x,ring.position.z-p.z):course.yaw;
    });
  }
  const outingWildlife=localTracks?southeastActivityWildlife(realm).map(([id,stage,radius],i)=>{
    const look=creature(species[id]);
    look.group.visible=false;scene.add(look.group);
    return {look,stage,radius,phase:i*2.39,moth:species[id].kind==='moth'};
  }):[];
  function updateOutingWildlife(time){
    if(!outingWildlife.length)return;
    const step=state.southeastLife.activities[localLife.id]??0;
    const anchor=localTracks.steps.at(-1);
    if(!anchor)return;
    for(const {look,stage,radius,phase,moth} of outingWildlife){
      look.group.visible=step>=stage&&Math.hypot(state.player.x-anchor[0],state.player.z-anchor[1])<35;
      if(!look.group.visible)continue;
      const t=time*.98+phase,dx=Math.sin(t)*radius,dz=Math.cos(t)*radius;
      const [x,z]=[anchor[0]+dx,anchor[1]+dz];
      const lift=moth?1.38+Math.sin(t*2)*.38:Math.max(0,Math.sin(t*4))*.35;
      look.group.position.set(x,terrainHeight(x,z)+lift,z);
      look.group.rotation.y=Math.atan2(Math.cos(t),-Math.sin(t));
      animate(look,time+phase,true);
    }
  }
  function updateWorkMarker(time){
    if(!workSign)return;
    const site=workHere();
    workSign.visible=Boolean(site&&!state.transit);
    if(!workSign.visible)return;
    const [x,z]=site.point;
    workSign.position.set(x,terrainHeight(x,z),z);
    workGem.rotation.y=time*1.1;
    workGem.position.y=1.28+Math.sin(time*2.35)*.12;
  }
  const agents=residents.map((data,i)=>{
    const look=data.portrait?human(data.colors,data.portrait):person(data.colors,false,i);
    const name=makeLabel(labels,data.name,data.weddingStops?'✦':i===0?'!':'·');
    scene.add(look.group);
    look.group.scale.setScalar(data.id==='hagrid'?1.47:1.01+(i%3)*.05);
    // A table host stays with their game while neighbors use the existing daily schedules.
    const stops=data.game?Array.from({length:4},()=>({x:data.x,z:data.z,activity:'Hosting '+southeastGameNames[data.game]})):
      data.weddingStops?vowbellRoutine(data):residentRoutine(data,realm,i,safeGround);
    const start=stops[dailyActivity(state.time)];
    const localWorker=localTracks?.residents.includes(data)&&!data.game;
    const performance=data.weddingStops?vowbellPerformance(look,data):null;
    return {data,look,name,stops,tools:workTools(look),x:start.x,z:start.z,activity:start.activity,seed:i*1.35,localWorker,performance};
  });
  const santaActors=[];
  let christmasActive=false;
  function setChristmasActive(value){
    if(christmasActive===value) return;
    christmasActive=value;
    if(value&&santaActors.length===0){
      const inTown=(x,z)=>safeGround(x,z)&&placements.clearScenery(x,z,1.20)&&!roomAt(x,z)&&!homestead?.blocks?.(x,z)&&
        (realm==='sky'||waterSurface(x,z)===null);
      for(const stop of santaStops){
        if(stop.realm!==realm) continue;
        const spot=santaPosition(stop,inTown);
        if(!spot) continue;
        const [x,z]=spot,y=terrainHeight(x,z);
        const look=person(['#e4a181','#b23043','#f2e7d8'],false,0,{style:0,accessory:3});
        decorateSanta(look);
        look.group.scale.setScalar(1.17);
        look.group.position.set(x,y,z);
        const parcels=new T.Group();
        christmasGiftDisplay(parcels);
        parcels.position.set(x-.87,terrainHeight(x-.87,z+.21),z+.21);
        const name=makeLabel(labels,'Santa','✦');
        name.classList.add('santa-name');
        scene.add(look.group,parcels);
        santaActors.push({stopId:stop.id,look,parcels,name,x,z});
      }
    }
    updateSantas(elapsed,0);
    for(const actor of santaActors) if(!value) actor.name.hidden=true;
    needsRender=true;
  }
  function updateSantas(t,dt){
    const p=state.player;
    for(const {look,parcels,x,z} of santaActors){
      const distance=Math.hypot(p.x-x,p.z-z);
      look.group.visible=parcels.visible=christmasActive&&distance<46;
      if(!look.group.visible) continue;
      const orientation=distance<7?Math.atan2(p.x-x,p.z-z):.2;
      look.group.rotation.y+=deltaAngle(look.group.rotation.y,orientation)*Math.min(dt*5,1);
      animate(look,t,false);
    }
  }
  const localWildlife=routeMap?[[routeMap.forage,-9,10,1.35],[routeMap.familiar,9,13,1.55],
    [routeFriendFor(realm),5.9,-2.5,1.10]]:
    wildlife.filter(entry=>(entry[4]??homeland)===realm);
  const wild=localWildlife.map(([id,x,z,radius],i)=>{
    const data=species[id],look=creature(data);
    const name=makeLabel(labels,data.name,null);
    const shadow=addShadow(scene,shadowTexture,data.kind==='unicorn'?.72:.51);
    scene.add(look.group);
    look.group.scale.setScalar(data.kind==='unicorn'?1.18:1);
    return {id,data,look,name,shadow,x,z,homeX:x,homeZ:z,radius,seed:i*1.71};
  });
  const locals=wild.flatMap((animal,i)=>{
    const {id,data,homeX:x,homeZ:z}=animal;
    if(id==='pearly'||id==='peach') return [];
    for(let j=0;j<8;j++){
      const angle=(i+j+1)*2.39996;
      const dx=Math.cos(angle),dz=Math.sin(angle);
      if(!safeGround(x+dx*3.2,z+dz*3.2)||!safeGround(x+dx,z+dz)) continue;
      const look=creature({...data,color:new T.Color(data.color)
        .lerp(new T.Color(data.accent),.26).getStyle()});
      look.group.scale.setScalar(data.kind==='unicorn'?.78:.82);
      scene.add(look.group);
      const shadow=addShadow(scene,shadowTexture,.38);
      const center={x:x+dx*.93,z:z+dz*.93,angle};
      animal.playmate={center,slot:0,seed:i*.29};
      return [{look,shadow,data,x:x+dx*2.12,z:z+dz*2.12,homeX:x+dx*2.12,homeZ:z+dz*2.12,
        radius:1.1,seed:i*.68,playmate:{center,slot:1,seed:i*.29},ambient:true,host:id}];
    }
    return [];
  });
  const baseResources=valley?resourceSpots:horizonResources[realm];
  const routeForage=landscape.routeForage??[];
  const fieldSupplies=(landscape.routeSupplies??[]).map(([x,z])=>[routeCollections[realm].material,x,z]);
  const resources=[...baseResources,...routeForage,...fieldSupplies].flatMap(([id,x,z],i)=>{
    if(!safeGround(x,z)||!placements.clearScenery(x,z,.45)||(valley&&Math.hypot(x,z-10)<2.9)||residents.some(v=>Math.hypot(x-v.x,z-v.z)<1.25)) return [];
    const model=(valley?null:horizonResource(realm,id,i*.4))??resourceModel(id,i*.4);
    model.position.set(x,terrainHeight(x,z)-.01,z);
    model.rotation.y=i*2.399;
    scene.add(model);
    return [{id,x,z,key:valley?'r'+i:realm+'-r'+i,model}];
  });

  const lootArt=createLootArt(scene,state,realm,terrainHeight,resources);
  const trail=createItemTrail(scene);
  let tracking=null,trackedSource=null,trailRoute=null,trailChecked=-1;
  const livePosition=actor=>actor?{x:actor.x,z:actor.z}:null;

  const creaturePosition=id=>livePosition(wild.find(a=>a.id===id));
  const remoteCamps=new WeakMap();
  function campPosition(location){
    if(location.realm===realm) return combat.campAt(location);
    if(!remoteCamps.has(location)){
      const terrain=stream.terrain[location.realm];
      const foundations=mapPlacements(location.realm);
      const walk=terrain?.walkable??valleyWalkable;
      remoteCamps.set(location,findBanditCamp(location.realm,location,(x,z)=>walk(x,z)&&foundations.clearBuildings(x,z,.58)));
    }
    return remoteCamps.get(location);
  }
  function trackingTarget(){
    if(tracking?.kind==='map'){
      const destination=mapDestination(tracking.id);
      if(!destination.floor&&destination.realm===realm&&Object.hasOwn(atlas,tracking.id))
        return {...destination,x:state.player.x,z:state.player.z,arrived:true};
      return destination;
    }
    if(tracking?.kind==='quest') return findQuestTarget(state,tracking.id,{resources,
      resident:id=>livePosition(agents.find(a=>a.data.id===id)),creature:creaturePosition
    });
    if(tracking?.kind==='friend') return findFriendTarget(state,tracking.id,{
      creature:creaturePosition,santa:id=>livePosition(santaActors.find(a=>a.stopId===id)),camp:campPosition
    });
    if(tracking?.kind==='bounty') return findBountyTarget(tracking.id,campPosition);
    const itemTarget=tracking?findItemTarget(state,tracking.id,resources):null;
    const moving=itemTarget?.realm===realm&&(itemTarget.kind==='creature'?creaturePosition(itemTarget.id):
      itemTarget.kind==='quest-npc'?livePosition(agents.find(actor=>actor.data.id===itemTarget.id)):null);
    const target=moving?{...itemTarget,...moving}:itemTarget;
    return target?.kind==='bounty'?findBountyTarget(target.id,campPosition):target;
  }

  function syncTracking(){
    tracking=trackingSelection(state);
    trailRoute=null;trailChecked=-1;
    trackedSource=trackingTarget();
    trail.draw([]);
    return trackedSource;
  }

  function trackingLegs(source){
    if(source.kind!=='map'||source.realm===realm||source.realm!=='sky'&&realm!=='sky')
      return surfaceRoute(realm,source.realm);
    const skyPoint=realm==='sky'?state.player:source;
    const portals=mapPlacements('sky').portals;
    let best=null,score=Infinity;
    for(const portal of portals){
      const ground=portal.destination;
      const from=realm==='sky'?ground.realm:realm,to=realm==='sky'?source.realm:ground.realm;
      const roads=surfaceRoute(from,to);
      if(from!==to&&!roads.length) continue;
      const distance=Math.hypot(skyPoint.x-portal.x,skyPoint.z-portal.z)+roads.length*22;
      if(distance>=score) continue;
      score=distance;
      best=realm==='sky'?[{from:portal,to:ground,trail:true},...roads]:[...roads,{from:ground,to:portal,trail:true}];
    }
    return best??[];
  }

  function guideTo(source,flight,legs=trackingLegs(source)){
    const end=worldPoint(source.realm,source.x,source.z);
    const crossing=legs[0];
    const waypoint=crossing?worldPoint(crossing.to.realm,crossing.to.x,crossing.to.z):end;
    const target=crossing?.trail?crossing.from:regionPoint(realm,waypoint.x,waypoint.z);
    const dry=Boolean(crossing)&&!flight&&waterSurface(state.player.x,state.player.z)===null;
    const traversable=(x,z)=>{
      if(!tryDirection(x,z,flight)||dry&&waterSurface(x,z)!==null)return false;
      if(!crossing||realm==='sky')return true;
      const point=worldPoint(realm,x,z),owner=groundRealmAt(point.x,point.z);
      return owner===realm||!crossing.trail&&owner===crossing.to.realm||!dry&&!owner;
    };
    return {end,traversable,route:trailPath(state.player,target,traversable)};
  }

  function trackingJourney(){
    if(!tracking) return null;
    const source=trackingTarget();
    if(!source?.realm||source.kind==='craft') return {source};
    const legs=trackingLegs(source);
    const {end,route}=guideTo(source,state.transit?.mode==='fly',legs);
    return {source,end,origin:realm,legs,points:route.map(p=>worldPoint(realm,p.x,p.z))};
  }

  function updateItemTrail(t){
    const selection=trackingSelection(state);
    if(selection?.id!==tracking?.id||selection?.kind!==tracking?.kind){
      const source=syncTracking();
      callback.trackingTrail(tracking,source,source?.realm?trackingDistance(state,source):0);
    }
    if(!tracking) return;
    trail.tick(t);
    const p=state.player,flight=state.transit?.mode==='fly';
    if(t-trailChecked>=.4||trailRoute&&trailRoute.flight!==flight){
      trailChecked=t;
      const next=trackingTarget();
      const changed=next?.kind!==trackedSource?.kind||next?.id!==trackedSource?.id||next?.x!==trackedSource?.x||next?.z!==trackedSource?.z||next?.realm!==trackedSource?.realm;
      trackedSource=next;
      const routed=next?.realm&&next.kind!=='craft'&&!next.arrived;
      const requiresFlight=routed&&(realm==='sky'||next.realm==='sky')&&
        (realm!==next.realm||regionAt(p.x,p.z,realm)!==regionAt(next.x,next.z,next.realm));
      const legs=routed?trackingLegs(next):[];
      const crossing=legs[0];
      const display=crossing?{...next,note:['Trail to '+atlas[crossing.to.realm].name,next.note].filter(Boolean).join(' · ')}:next;
      if(!routed) trailRoute=null;
      else if(changed||!trailRoute||trailRoute.flight!==flight||Math.hypot(p.x-trailRoute.x,p.z-trailRoute.z)>=1.45){
        const groundAtTarget=next.realm===homeland?valleyHeight:stream.terrain[next.realm].height;
        const goalHeight=groundAtTarget(next.x,next.z)+(geography[next.realm].altitude??0)-altitude;
        trailRoute={...guideTo(next,flight,legs),x:p.x,z:p.z,flight,goalHeight,rises:requiresFlight||next.realm==='sky'};
      }
      const step=trailRoute?.route[1];
      callback.trackingTrail(tracking,display,routed?trackingDistance(state,crossing?.from??next):0,
        requiresFlight&&!flight&&!crossing,step?{realm,x:step.x,z:step.z}:crossing?.from);
    }
    if(!trailRoute){trail.draw([]);return;}
    const {route,traversable,goalHeight,rises}=trailRoute;
    const connected=connectTrail(p,route,traversable);
    if(!connected.length&&route.length>1) trailRoute=null;
    trail.draw(connected,(x,z,distance)=>{
      const surface=motionFloor(x,z);
      const guideY=flight?Math.max(surface+2.6,rises?y+T.MathUtils.clamp(goalHeight+3-y,-distance*.26,distance*.42):y)
        :waterSurface(x,z)??surface;
      return T.MathUtils.lerp(y,guideY,T.MathUtils.smoothstep(distance,0,1.5));
    });
  }
  function collectLoot(id){
    if(!active||paused||building||combat.isFighting()) return null;
    return pickUpLoot(state,realm,id);
  }

  function studyNearby(seen={}){
    if(!active||state.transit) return null;
    let nearest=null,distance=6;
    for(const a of wild){
      if(seen[a.id]||state.companions.includes(a.id)||!a.look.group.visible) continue;
      const d=Math.hypot(a.x-state.player.x,a.z-state.player.z);
      if(d<distance){nearest=a.id;distance=d;}
    }
    return nearest;
  }

  function propertyPreview(view){
    if(!valley) return '';
    const garden=view==='garden',x=garden?19.2:cloverCottage.x,z=garden?23.2:cloverCottage.z;
    const y=terrainHeight(x,z),previewCamera=new T.PerspectiveCamera(43,16/9,.1,camera.far);
    previewCamera.position.set(x+(garden?5:4.9),y+(garden?5.4:3.55),z+(garden?7:8.2));
    previewCamera.lookAt(x,y+(garden?.2:1.9),z);
    return takePostcard(previewCamera);
  }

  function takePostcard(view=camera){
    if(!active||contextLost||!renderer.domElement.width) return null;
    const input=renderer.domElement,output=document.createElement('canvas');
    const ctx=output.getContext('2d');
    if(!ctx) return null;
    output.width=384;output.height=216;
    const width=Math.min(input.width,input.height*16/9),height=width*9/16;
    const formerAspect=view.aspect;
    if(view!==camera){
      view.aspect=input.width/input.height;
      view.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(view.fov/2))*input.height/height));
      view.updateProjectionMatrix();
    }
    renderer.render(scene,view);
    view.aspect=formerAspect;
    ctx.drawImage(input,(input.width-width)/2,(input.height-height)/2,width,height,0,0,384,216);
    return output.toDataURL('image/jpeg',.78);
  }

  function blockKey(x,z,level) {return x+','+z+','+level;}
  const indoorFurniture=new Set(['lantern','planter','stool','stoolpet','mushroomlamp','windchime','shellmosaic','honeybox','pennant','springpot','moonjar','trailBed']);
  function blockBase(x,z,level) {return (homestead?.floor(x*GRID,z*GRID)??terrainHeight(x*GRID,z*GRID))+level*GRID;}
  function placeBlock(data) {
    storyToken=null;
    const {type,x,z,level,turn}=data;
    const display=buildPiece(type);
    display.position.set(x*GRID,blockBase(x,z,level),z*GRID);
    display.rotation.y=turn*Math.PI/2;
    scene.add(display);
    const room=homestead?.cameraRoom(x*GRID,z*GRID);
    if(room) roomLayersForBuild(display,room.layer);
    const proxy=new T.Mesh(parcelGeometry,proxyMat);
    proxy.position.copy(display.position).addScaledVector(up,GRID*.5);
    proxy.userData.block=data;
    scene.add(proxy);
    proxy.updateMatrixWorld(true);
    blockMap.set(blockKey(x,z,level),{data,display,proxy});
  }
  function removeBlock(data) {
    storyToken=null;
    const key=blockKey(data.x,data.z,data.level), object=blockMap.get(key);
    if(object) {
      scene.remove(object.display,object.proxy);
      blockMap.delete(key);
    }
  }
  for(const block of state.blocks) if((block.realm??homeland)===realm) placeBlock(block);

  function updateOutfit() {
    const next=traveler(state.look,state.wornJewels);
    next.group.position.copy(player.group.position);
    next.group.rotation.copy(player.group.rotation);
    next.group.scale.copy(player.group.scale);
    indoorLayers(next.group);
    scene.remove(player.group);
    disposeHuman(player.group);
    scene.add(next.group);
    player=next;
    needsRender=true;
  }

  let portraitTarget;
  function drawPortrait(canvas,studio,lens){
    const {width,height}=canvas;
    portraitTarget??=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace,samples:4});
    portraitTarget.setSize(width,height);
    const lastTarget=renderer.getRenderTarget();
    const pixels=new Uint8Array(width*height*4);
    renderer.setRenderTarget(portraitTarget);
    try{
      renderer.render(studio,lens);
      renderer.readRenderTargetPixels(portraitTarget,0,0,width,height,pixels);
    }finally{
      renderer.setRenderTarget(lastTarget);
    }
    const context=canvas.getContext('2d');
    const image=context.createImageData(width,height);
    for(let y=0;y<height;y++){
      const start=(height-1-y)*width*4;
      image.data.set(pixels.subarray(start,start+width*4),y*width*4);
    }
    context.putImageData(image,0,0);
  }

  function portraitStudio(background){
    const studio=new T.Scene();
    studio.background=background;
    studio.add(new T.HemisphereLight('#fff2e6','#a6a6ca',1.8));
    const key=new T.DirectionalLight('#fff0d2',2.65);
    key.position.set(-2,3,2);
    studio.add(key);
    return studio;
  }

  function drawOutfit(canvas,framing,preview) {
    if(contextLost || !canvas) return;
    const studio=portraitStudio(new T.Color('#e9e0ec'));
    const look=preview?{...state.look,clothing:preview}:state.look;
    const avatar=traveler(look,state.wornJewels);
    avatar.garmentEffect?.(3.70);
    avatar.group.rotation.y=-.22;
    studio.add(avatar.group);
    const lens=new T.PerspectiveCamera(32,canvas.width/canvas.height,.1,30);
    if(framing==='face'){
      const center=state.look.morph===3?1.50:1.91;
      lens.position.set(.12,center+.04,state.look.morph===3?2.15:1.74);
      lens.lookAt(0,center,.02);
    }else if(framing==='garment'){
      const center=[1.20,1.22,1.20,.91,.80,1.25][look.morph];
      lens.position.set(.12,center+.02,2.50);
      lens.lookAt(0,center,.02);
    }else{
      lens.position.set(.08,1.34,4.77);
      lens.lookAt(0,1.21,0);
    }
    try{
      drawPortrait(canvas,studio,lens);
    }finally{
      disposeHuman(avatar.group);
    }
  }

  const garmentPictures=new Map();
  function drawGarment(canvas,id,back=false){
    if(contextLost||!canvas)return;
    const key=id+'/'+canvas.width+(back?'/back':'');
    let art=garmentPictures.get(key);
    if(!art){
      const display=garmentDisplay(id,back);
      if(!display)return;
      const {model,item}=display;
      const studio=new T.Scene();
      const ambient=new T.HemisphereLight('#fff0df','#b7a4d5',1.22);studio.add(ambient,model);
      const keyLight=new T.DirectionalLight('#fff0dd',2.45);keyLight.position.set(-2,3,3);studio.add(keyLight);
      const rim=new T.DirectionalLight('#dfc7ff',1.55);rim.position.set(1,2,-2);studio.add(rim);
      const fill=new T.DirectionalLight('#d9efff',.75);fill.position.set(4,-1,3);studio.add(fill);
      const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
      const layer=document.createElement('canvas');
      layer.width=canvas.width;layer.height=canvas.height;
      const ratio=layer.width/layer.height;
      const span=Math.max(size.y,size.x/ratio)*.64+.023;
      const lens=new T.OrthographicCamera(-span*ratio,span*ratio,span,-span,.1,20);
      lens.position.copy(center).add(new T.Vector3(.05,.46,4.7));
      lens.lookAt(center);
      const alpha=renderer.getClearAlpha();
      renderer.setClearAlpha(0);
      try{drawPortrait(layer,studio,lens);}
      finally{renderer.setClearAlpha(alpha);disposeHuman(model);}
      art=document.createElement('canvas');
      art.width=layer.width;art.height=layer.height;
      paintGarmentArt(art,layer,item,id);
    }
    garmentPictures.delete(key);garmentPictures.set(key,art);
    if(garmentPictures.size>51)garmentPictures.delete(garmentPictures.keys().next().value);
    canvas.getContext('2d').drawImage(art,0,0);
    canvas.dataset.garmentPainted='true';
  }

  function figurePicture(group,color){
    if(contextLost) return;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=128;
    const studio=portraitStudio(new T.Color('#f4e8d8').lerp(new T.Color(color),.18));
    studio.add(group);
    const bounds=new T.Box3().setFromObject(group);
    const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
    const span=Math.max(size.x,size.y,size.z)*.72+.065;
    const lens=new T.OrthographicCamera(-span,span,span,-span,.1,30);
    lens.position.copy(center).add(new T.Vector3(4.15,2.35,7.4));
    lens.lookAt(center);
    drawPortrait(canvas,studio,lens);
    return canvas.toDataURL('image/webp',.92);
  }

  function resize() {
    const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight);
    renderer.setSize(w,h,false);
    needsRender=true;
    camera.aspect=w/h;
    camera.fov=w/h<.8?72:54;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',resize,options);
  resize();

  function syncBuddy() {
    const stage=displayedFriendStage(state,state.active);
    if(buddyId===state.active&&buddyStage===stage) return;
    const prior=buddyId===state.active?buddy:null;
    if(buddy) scene.remove(buddy.look.group,buddy.shadow);
    buddy=null;petAction=null;
    buddyId=state.active;buddyStage=stage;
    if(!buddyId) return;
    const data=currentFriend(state,buddyId),look=creature(data);
    if(state.petClub?.offspring[buddyId]) look.group.scale.multiplyScalar(.76);
    const shadow=addShadow(scene,shadowTexture,(data.kind==='unicorn'?.69:.51)*look.group.scale.x);
    scene.add(look.group);
    indoorLayers(look.group);indoorLayers(shadow);
    buddy={look,shadow,x:prior?.x??state.player.x+1.3,z:prior?.z??state.player.z+1.7,seed:103};
    if(prior) look.group.rotation.copy(prior.look.group.rotation);
  }

  const ball=part(scene,'fine','#eec888',0,0,0,.104,.104,.104);
  ball.visible=false;
  const spark=new T.Mesh(new T.SphereGeometry(.096,18,12),new T.MeshBasicMaterial({color:'#fff6ba'}));
  spark.visible=false;scene.add(spark);
  const glow=new T.PointLight('#fff0b6',0,11,1.35);
  scene.add(glow);
  let petAction=null,spellAction=null,scout=null;
  const scoutLabel=makeLabel(labels,'',null);
  scoutLabel.hidden=true;

  function companionAction(kind) {
    syncBuddy();
    if(!buddy) return false;
    const p=state.player;
    const tx=p.x-Math.sin(p.yaw)*3.85,tz=p.z-Math.cos(p.yaw)*3.85;
    petAction={kind,at:elapsed,x:p.x,z:p.z};
    if(kind==='play'&&safeGround(tx,tz)) Object.assign(petAction,{tx,tz});
    return true;
  }

  function introduceBuddy(){
    syncBuddy();
    if(!buddy) return null;
    const p=state.player;
    const nearby=wild.filter(animal=>!state.companions.includes(animal.id)&&Math.hypot(p.x-animal.x,p.z-animal.z)<9)
      .sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
    if(!nearby) return null;
    petAction={kind:'meet',at:elapsed,animal:nearby};
    return nearby.data.name;
  }

  function scoutNearby() {
    const p=state.player;
    const candidate=resources.filter(r=>r.model.visible&&Math.hypot(r.x-p.x,r.z-p.z)>2.2)
      .sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
    if(!candidate) return null;
    scout={target:candidate,until:elapsed+35};
    scoutLabel.lastElementChild.textContent=items[candidate.id][0];
    companionAction('scout');
    return {item:candidate.id,x:candidate.x,z:candidate.z};
  }

  function castEffect(kind) {
    spellAction={kind,at:elapsed};
  }

  function updateEffects(t) {
    const action=spellAction, p=state.player;
    const phase=action?t-action.at:0;
    const age=action?.kind==='lumos'?48:2.15;
    spark.visible=Boolean(action&&phase<age);
    glow.intensity=spark.visible?(action.kind==='lumos'?9:4)*Math.min(1,(age-phase)*2):0;
    if(spark.visible){
      spark.position.set(p.x+.42+Math.sin(t*1.9)*.14,y+1.98+Math.sin(t*2.6)*.13,p.z+.26);
      glow.position.copy(spark.position);
    }
    scoutLabel.hidden=true;
    if(scout&&t<scout.until&&scout.target.model.visible){
      const {target}=scout;
      v.set(target.x,terrainHeight(target.x,target.z)+1.12,target.z).project(camera);
      if(Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<1&&v.z>-1) {
        scoutLabel.hidden=false;scoutLabel.style.left=(v.x*.5+.5)*100+'%';
        scoutLabel.style.top=(.5-v.y*.5)*100+'%';
      }
    }
  }

  function playerFloor(x,z){
    const room=roomAt(x,z);
    if(room) return terrainHeight(room.x,room.z)+roomFloorOffset;
    const cottage=homestead?.floor(x,z);
    if(cottage!=null) return cottage;
    if(coastal&&state.player.belowDeck&&inHold(x,z)&&!atStairs(x,z)) return marigold.hold;
    return terrainHeight(x,z);
  }

  function floor(x,z) {
    let ground=playerFloor(x,z);
    for(let level=0;level<7;level++){
      const block=blockMap.get(blockKey(Math.round(x/GRID),Math.round(z/GRID),level));
      if(!block||!['plank','brick'].includes(block.data.type)) continue;
      const top=blockBase(block.data.x,block.data.z,level)+GRID;
      if(y>=top-.23) ground=top;
    }
    return ground;
  }

  function clearPath(x,z,feet=y) {
    if(!safeGround(x,z)||homestead?.blocks?.(x,z)) return false;
    const gx=Math.round(x/GRID),gz=Math.round(z/GRID);
    for(let level=0;level<7;level++) {
      const block=blockMap.get(blockKey(gx,gz,level));
      if(!block || !['plank','brick','fence'].includes(block.data.type)) continue;
      const bottom=blockBase(gx,gz,level), top=bottom+GRID;
      if(feet<top-.21&&feet+1.48>bottom+.1) return false;
    }
    return true;
  }

  function waterSurface(x,z){
    const p=worldPoint(realm,x,z), owner=groundRealmAt(p.x,p.z);
    if(!owner) return oceanLevel-altitude;
    if(isSoutheast(owner)&&stream.groundHeight(x,z)+altitude<oceanLevel) return oceanLevel-altitude;
    if(owner===vowbellRealm&&stream.groundHeight(x,z)+altitude<oceanLevel) return oceanLevel-altitude;
    if(owner==='valley'&&lakeValue(p.x,p.z)<.91) return -.43-altitude;
    const local=regionPoint(owner,p.x,p.z);
    if(owner==='silverrun'&&inRiver(local.x,local.z)) return riverLevel-altitude;
    if(owner==='silvercoast'){
      if(inCoastRiver(local.x,local.z)) return coastRiverY(local.z)-altitude;
      if(stream.groundHeight(x,z)+altitude<=seaHeight+.14) return seaHeight-altitude;
    }
    const basin=townWater(owner);
    if(basin&&Math.hypot((local.x-basin.x)/basin.rx,(local.z-basin.z)/basin.rz)<.95&&
      stream.groundHeight(x,z)+altitude<basin.level-.24) return basin.level-altitude;
    if(owner==='coast'&&local.x<-47&&stream.groundHeight(x,z)<oceanLevel) return oceanLevel-altitude;
    if(owner==='hogwarts'&&Math.hypot((local.x-blackLake.x)/blackLake.rx,(local.z-blackLake.z)/blackLake.rz)<1&&
      stream.groundHeight(x,z)+altitude<blackLake.level-.30) return blackLake.level-altitude;
    if(owner==='coast'||owner==='delta'){
      const region=stream.terrain[owner];
      for(const [i,r] of region.places.entries()){
        const distance=owner==='coast'
          ? Math.hypot(local.x-r.x-3,local.z-r.z+8)/(4.8+i)
          : Math.hypot((local.x-r.x-1)/6.3,(local.z-r.z+8)/4.7);
        if(distance<.96&&stream.groundHeight(x,z)<region.waterLine-.26) return region.waterLine-altitude;
      }
    }
    return null;
  }

  function skyFloor(x,z){
    if(routeMap)return null;
    const p=worldPoint(realm,x,z),s=regionPoint('sky',p.x,p.z);
    const island=stream.terrain.sky;
    return island.walkable(s.x,s.z)?island.height(s.x,s.z)+geography.sky.altitude-altitude:null;
  }

  function motionFloor(x,z){
    if(realm==='sky'&&walkable(x,z)) return floor(x,z);
    const p=worldPoint(realm,x,z);
    if(groundRealmAt(p.x,p.z)===realm) return floor(x,z);
    return stream.groundHeight(x,z);
  }

  function tryDirection(x,z,flight){
    const p=worldPoint(realm,x,z);
    if(!routeMap&&(Math.abs(p.x)>worldBounds||Math.abs(p.z)>worldBounds)) return false;
    const owner=groundRealmAt(p.x,p.z);
    if(southeastRealm?owner!==realm:isSoutheast(owner)) return false;
    if(flight) return true;
    if(coastal&&!canMoveOnShip(state.player,x,z,Boolean(pierAt(x,z)))) return false;
    if(realm==='sky') return clearPath(x,z);
    if(owner==='valley'&&lakeValue(p.x,p.z)<1.01) return true;
    if(waterSurface(x,z)!==null||owner!==realm) return true;
    const bounds=geography[realm];
    if(Math.abs(x)>bounds.rx-4||Math.abs(z)>bounds.rz-4) return true;
    if(walkInRooms.length){
      // Keep fast movement from skipping over a thin doorway jamb.
      const start=state.player;
      const steps=Math.ceil(Math.hypot(x-start.x,z-start.z)/.20);
      for(let i=1;i<steps;i++){
        const t=i/steps;
        if(!clearPath(T.MathUtils.lerp(start.x,x,t),T.MathUtils.lerp(start.z,z,t))) return false;
      }
    }
    return clearPath(x,z);
  }

  function peerRoom(x,z) {
    return roomAt(x,z)??homestead?.cameraRoom?.(x,z)??null;
  }

  function surfacePeers(){
    return (online?.peers?.()??[]).filter(peer=>peer.realm===realm&&!peer.dungeon&&typeof peer.id==='string'&&
      Number.isFinite(peer.x)&&Number.isFinite(peer.z)&&Math.abs(peer.x)<=1000&&Math.abs(peer.z)<=1000);
  }

  function disposePeer(actor){
    scene.remove(actor.avatar.group);
    disposeHuman(actor.avatar.group);
    removePeerCompanion(actor);
    actor.label.remove();
  }

  function updatePeers(dt,peers=surfacePeers()){
    const live=new Set(peers.map(peer=>peer.id));
    for(const [id,actor] of onlineActors){
      if(!live.has(id)){disposePeer(actor);onlineActors.delete(id);}
    }
    for(const peer of peers){
      let actor=onlineActors.get(peer.id);
      const look=actor&&actor.rawLook===peer.look?actor.look:normalizeLook(peer.look);
      const appearance=actor?.look===look?actor.appearance:JSON.stringify(look);
      if(!actor||actor.appearance!==appearance){
        if(actor) disposePeer(actor);
        const avatar=traveler(look),label=makeLabel(labels,'','·');
        avatar.group.name='online-avatar';
        indoorLayers(avatar.group);
        avatar.group.position.set(peer.x,Number.isFinite(peer.y)?peer.y:playerFloor(peer.x,peer.z),peer.z);
        avatar.group.rotation.y=peer.facing??peer.yaw;
        label.dataset.onlinePeer=peer.id;
        scene.add(avatar.group);
        const anchor=new T.Object3D();
        anchor.position.copy(avatar.group.position);anchor.rotation.copy(avatar.group.rotation);
        actor={avatar,label,appearance,anchor,clock:elapsed};
        onlineActors.set(peer.id,actor);
      }
      actor.look=look;actor.rawLook=peer.look;
      if(actor.label.dataset.role!==peer.role){
        actor.label.dataset.role=peer.role;
        actor.label.firstElementChild.textContent=peer.role==='invader'?'⚔':'●';
        actor.label.firstElementChild.style.background=peer.role==='invader'?'#a04451':'#436b62';
      }
      const name=typeof peer.name==='string'?peer.name.slice(0,40):'Traveler';
      const tag=peer.role==='invader'?'Invader · '+name:name;
      if(actor.label.lastElementChild.textContent!==tag) actor.label.lastElementChild.textContent=tag;
      actor.peer=peer;
      const match=peer.transit?null:peerRoom(peer.x,peer.z);
      const {anchor,avatar}=actor;
      const travel=stepOnlinePose(anchor,{
        x:peer.x,z:peer.z,y:Number.isFinite(peer.y)?peer.y:playerFloor(peer.x,peer.z),facing:peer.facing??peer.yaw
      },dt,{snap:actor.room!==match});
      actor.room=match;
      avatar.group.position.copy(anchor.position);
      avatar.group.rotation.copy(anchor.rotation);
      avatar.group.visible=match===cameraRoom&&
        Math.hypot(peer.x-state.player.x,peer.z-state.player.z)<64&&
        (!coastal||Boolean(peer.belowDeck)===Boolean(state.player.belowDeck));
      actor.clock+=dt;
      const walking=onlineWalking(actor,travel,peer.moving,dt);
      animate(avatar,actor.clock,walking&&!peer.riding);
      for(const leg of avatar.legs)leg.rotation.z=0;
      avatar.model.rotation.y=0;
      if(avatar.tailRig&&!peer.riding)avatar.tailRig.rotation.z=0;
      const petPoint=peer.pet?.pose;
      const petInRoom=petPoint&&peerRoom(petPoint.x,petPoint.z)===cameraRoom&&Math.hypot(petPoint.x-peer.x,petPoint.z-peer.z)<22;
      syncPeerCompanion(actor,peer,scene,actor.clock,dt,{rider:avatar,travel,walking,
        show:avatar.group.visible&&Boolean(peer.riding||petInRoom),regionLayers:indoorLayers});
      if(peer.swing!=null)avatar.arms[0].rotation.x=.58-2*Math.sin(Math.PI*peer.swing);
      if(peer.guard||peer.bowing)avatar.arms[1].rotation.x=-1.05;
    }
  }

  function followMove(p){
    const selected=online?.following?.();
    if(!selected||!grounded||state.transit||building||combat.isFighting()) return null;
    const peer=surfacePeers().find(person=>person.id===selected&&person.role!=='invader');
    if(!peer||peer.transit||peer.grounded===false) return null;
    const dx=peer.x-p.x,dz=peer.z-p.z,gap=Math.hypot(dx,dz);
    if(gap<2.2)return null;
    const aim=Math.atan2(dx,dz);
    for(const offset of [0,.5,-.5,.9,-.9,1.3,-1.3]){
      const heading=aim+offset;
      const step=.58,x=p.x+Math.sin(heading)*step,z=p.z+Math.cos(heading)*step;
      if((realm!=='sky'&&waterSurface(x,z)!==null)||!tryDirection(x,z,false))continue;
      const strength=T.MathUtils.clamp((gap-2.02)/1.8,.26,1);
      return {x:Math.sin(heading-p.yaw)*strength,z:Math.cos(heading-p.yaw)*strength,run:gap>7};
    }
    return null;
  }

  function onlineSpawn(origin=state.player,role='guest',occupied=[]){
    if(!Number.isFinite(origin.x)||!Number.isFinite(origin.z))return null;
    const yaw=Number.isFinite(origin.yaw)?origin.yaw:state.player.yaw;
    const invading=role==='invader',room=invading?null:peerRoom(origin.x,origin.z);
    for(const radius of invading?[5.2,6.1,7.2,8]:[2.2,1.55,3,3.8,1,5,6.6,8.2]){
      for(const offset of [0,.78,-.78,1.57,-1.57,2.25,-2.25,Math.PI]){
        const heading=yaw+offset,x=origin.x+Math.sin(heading)*radius,z=origin.z+Math.cos(heading)*radius;
        const y=playerFloor(x,z);
        if(occupied.some(peer=>Math.hypot(peer.x-x,peer.z-z)<1.55)||
          (realm!=='sky'&&waterSurface(x,z)!==null)||peerRoom(x,z)!==room||
          !clearPath(x,z,y)||!tryDirection(x,z,false))continue;
        return {x,z,y,yaw,belowDeck:coastal&&state.player.belowDeck===true};
      }
    }
    return null;
  }

  function onlineClearShot(from,to){
    if(![from?.x,from?.z,to?.x,to?.z].every(Number.isFinite))return false;
    const steps=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.33));
    if(steps>150)return false;
    for(let i=1;i<=steps;i++){
      const step=i/steps,x=T.MathUtils.lerp(from.x,to.x,step),z=T.MathUtils.lerp(from.z,to.z,step);
      if(!placements.clearBuildings(x,z)||!clearPath(x,z,playerFloor(x,z)))return false;
    }
    return true;
  }

  function atTowerDoor(){
    const {x,z}=state.player;
    return valley&&!state.transit&&state.homestead.owned&&state.homestead.extensions.wizardTower&&
      Math.abs(x-wizardTowerPoint[0])<1.06&&z>=towerDoorZ-.84&&z<=towerDoorZ+.19;
  }

  function leaveWizardTower(){
    if(!active||paused||building||state.transit||!valley||
      (propertyArea(state.player,realm,state.homestead)!=='wizardTower'&&!atTowerDoor()))return false;
    // A returning player's construction can occupy the porch. Find clear ground on the yard side.
    for(let depth=1.8;depth<=10;depth+=.6){
      for(const side of [0,-.7,.7,-1.4,1.4,-2.1,2.1]){
        const x=wizardTowerPoint[0]+side,z=towerDoorZ+depth;
        if(!clearPath(x,z,playerFloor(x,z))||waterSurface(x,z)!==null||propertyArea({x,z},realm,state.homestead))continue;
        // Frame the doorway from the yard so the tower wall cannot hide the player.
        Object.assign(state.player,{x,z,yaw:0});keys.clear();resetCamera();
        return true;
      }
    }
    return false;
  }

  function ridingAllowed() {
    return !localRide&&!state.transit&&!insideRoom()&&!cameraRoom&&!homestead?.inside?.(state.player.x,state.player.z)&&
      !combat.isFighting()&&(realm==='sky'||waterSurface(state.player.x,state.player.z)===null)&&!building;
  }

  function canRide(id) {
    return Boolean(id&&(state.riding===id||grounded&&fitToRide(state,id,species)&&ridingAllowed()));
  }

  function ride(id) {
    if(!canRide(id)) return false;
    if(state.riding===id){state.riding=null;return true;}
    state.active=id;state.riding=id;
    return true;
  }

  function toggleFlight(){
    if(!active||paused||building||insideRoom()||homestead?.inside?.(state.player.x,state.player.z)) return;
    if(coastal&&state.player.belowDeck&&!state.transit) return;
    if(state.transit?.mode==='fly'){landing=!landing;return;}
    state.riding=null;
    const owned=state.companions.includes(state.active)&&canFly(currentFriend(state,state.active));
    state.transit={mode:'fly',y:y+1.2,mount:owned?state.active:null};
    landing=false;
    y=state.transit.y;grounded=false;
  }

  function movePlayer(dt,t) {
    const p=state.player;
    const {x:xBefore,z:zBefore}=p;
    if(state.riding&&(state.riding!==state.active||!fitToRide(state,state.riding,species)||!ridingAllowed())) state.riding=null;
    const flight=state.transit?.mode==='fly',swim=state.transit?.mode==='swim';
    let x=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
    let z=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
    if(gamepad&&(gamepad.move[0]||gamepad.move[1])) [x,z]=gamepad.move;
    const follow=x||z?null:followMove(p);
    if(follow){x=follow.x;z=follow.z;}
    const moving=Boolean(x||z);
    const yaw=p.yaw;
    const cx=Math.cos(yaw),sx=Math.sin(yaw);
    combat.direction(moving?Math.atan2(x*cx+z*sx,-x*sx+z*cx):null);
    if(moving) {
      const length=Math.max(1,Math.hypot(x,z));
      const boost=keys.has('shift')||gamepad?.sprint||follow?.run;
      const speed=(flight?(state.transit.mount?(boost?29:20):(boost?24:16)):swim?(boost?7:5):state.riding?(boost?11:8):insideRoom()?3.55:boost?8.1:5.2)*dt*(state.transit?1:combat.moveMultiplier());
      x=x/length*speed;z=z/length*speed;
      const dx=x*cx+z*sx,dz=-x*sx+z*cx;
      if(tryDirection(p.x+dx,p.z,flight)) p.x+=dx;
      if(tryDirection(p.x,p.z+dz,flight)) p.z+=dz;
      else if(dz>0&&atTowerDoor()&&Math.abs(dx)<dz*.65){
        // Slide past the jamb when approaching the opening slightly off-centre.
        const offset=wizardTowerPoint[0]-p.x;
        if(Math.abs(offset)>=homesteadDoorHalfWidth){
          const toward=p.x+Math.sign(offset)*Math.min(Math.abs(offset),dz);
          if(tryDirection(toward,p.z,false))p.x=toward;
        }
      }
      if(!combat.target){
        const aim=Math.atan2(dx,dz);
        player.group.rotation.y+=deltaAngle(player.group.rotation.y,aim)*Math.min(dt*12,1);
      }
    }
    if(!flight&&!swim)combat.movementImpulse(dt,(x,z)=>tryDirection(x,z,false));
    onlineMoving=Math.hypot(p.x-xBefore,p.z-zBefore)>.008;
    if(coastal&&!flight&&!swim) switchDeck(p,zBefore);
    const point=worldPoint(realm,p.x,p.z),owner=groundRealmAt(point.x,point.z);
    const surface=waterSurface(p.x,p.z), f=motionFloor(p.x,p.z);
    const island=skyFloor(p.x,p.z);
    let arrived=null;
    if(flight){
      const before=y;
      const up=keys.has(' ')||gamepad?.climb,down=keys.has('x')||gamepad?.descend||landing;
      if(up) landing=false;
      const gust=course&&state.southeastLife.activities[localLife.id]===1&&course.gates[flightGate];
      const lift=gust&&y<gust.y+.3&&Math.hypot(p.x-gust.x,p.z-gust.z)<4.0&&!down?2.8:0;
      y+=((up?10.8:0)-(down?9.2:0)+lift)*dt;
      const base=surface===null?f:Math.max(surface,f);
      const buildingBelow=roomAt(p.x,p.z);
      const rooftop=buildingBelow&&(buildingBelow.kind==='regional'?base+8.6:buildingBelow.stories
        ?base+2.17+(buildingBelow.stories-1)*2.03+buildingBelow.width*.48+.55:base+22.5);
      if(!southeastRealm&&island!==null&&before>=island-.16&&y<=island+.06&&down){
        y=island;grounded=true;landing=false;state.transit=null;
        if(realm!=='sky') arrived='sky';
      } else if(buildingBelow&&down&&y<rooftop){
        y=before;landing=false;state.transit.y=y;
      } else if(y<base+.42){
        y=base+(surface===null?0:-1.24);
        grounded=surface===null;landing=false;
        state.transit=surface===null?null:{mode:'swim',y};
      } else {
        y=Math.min(y,96-altitude);
        state.transit.y=y;
      }
      if(!arrived&&realm==='sky'&&
          (y+altitude<40 || Math.abs(p.x)>geography.sky.rx||Math.abs(p.z)>geography.sky.rz)) arrived=
            owner&&!isSoutheast(owner)?owner:nearestGround(point.x,point.z,id=>!isSoutheast(id));
      if(!arrived&&realm!=='sky'&&owner&&owner!==realm) arrived=owner;
    } else if(realm!=='sky'&&surface!==null) {
      y=surface-1.24+Math.sin(t*5)*.045;
      state.riding=null;state.transit={mode:'swim',y};
      grounded=false;speedY=0;
    } else {
      state.transit=null;
      if(swim){y=f;grounded=true;speedY=0;}
      if(grounded&&f>y-.27)y=f;
      else {
        speedY-=19*dt;y+=speedY*dt;grounded=false;
        if(y<=f){y=f;speedY=0;grounded=true;}
      }
    }
    if(!arrived&&!flight&&realm!=='sky'&&owner&&owner!==realm) arrived=owner;
    if(arrived){
      const local=regionPoint(arrived,point.x,point.z),nextAltitude=geography[arrived].altitude??0;
      const transit=state.transit?.mode==='fly'||state.transit?.mode==='swim'
        ? {...state.transit,y:y+altitude-nextAltitude}:null;
      callback.cross(arrived,{...p,...local},transit,[...keys],{pitch,distance});
      return true;
    }

    const inFlight=state.transit?.mode==='fly';
    const swimming=state.transit?.mode==='swim';
    wakeMesh.visible=swimming;
    if(swimming){
      wakeMesh.position.set(p.x,surface+.019,p.z);
      wakeMesh.scale.setScalar(.69+.13*Math.sin(t*5));
    }
    player.group.position.set(p.x,y,p.z);
    playerShadow.position.set(p.x,f+.022,p.z);
    playerShadow.material.opacity=inFlight||swimming?0:grounded?.28:.17;
    animate(player,t,moving&&grounded);
    for(const leg of player.legs) leg.rotation.z=0;
    if(swimming){
      player.arms.forEach((arm,index)=>{arm.rotation.x=-.75+Math.sin(t*5.5+index*Math.PI)*.65;});
    }
    if(player.tailRig&&!state.riding&&!state.transit?.mount){player.model.rotation.y=0;player.tailRig.rotation.z=0;}
    const riding=inFlight?state.transit.mount:state.riding;
    if(riding&&(riding!==mountId||inFlight!==mountFlying||displayedFriendStage(state,riding)!==mountStage)){
      if(flightMount) {scene.remove(flightMount.group);disposeHuman(flightMount.group);}
      mountId=riding;mountStage=displayedFriendStage(state,riding);mountFlying=inFlight;
      flightMount=createRideModel(currentFriend(state,mountId),mountId,inFlight);
      scene.add(flightMount.group);
    }
    if(flightMount) flightMount.group.visible=Boolean(riding);
    if(flightMount?.group.visible){
      poseRide(flightMount,player,riding,mountStage,inFlight,state.look.morph,{x:p.x,y,z:p.z},
        t,moving,dt,grounded?Math.hypot(p.x-xBefore,p.z-zBefore):0);
    }
    player.angelWings?.forEach((wing,i)=>{
      const side=i===0?-1:1;
      wing.rotation.y=side*(inFlight?Math.sin(t*10)*.56:.27+Math.sin(t*1.9)*.10);
      wing.rotation.z=side*(inFlight?Math.cos(t*10)*.13:.20);
    });
    kite.visible=inFlight&&!state.transit.mount&&state.look.morph!==2;
    if(kite.visible){
      kite.position.set(p.x,y+2.32,p.z);
      kite.rotation.set(0,player.group.rotation.y,Math.sin(t*2.3)*.10);
      for(const arm of player.arms) arm.rotation.x=-1.85;
    }
    return false;
  }

  function cameraUpdate(dt,snap=false) {
    const p=state.player;
    const aspect=camera.aspect;
    const room=insideRoom()??(!state.transit?homestead?.cameraRoom?.(p.x,p.z):null)??null;
    if(room!==cameraRoom){
      cameraRoom=room;
      camera.layers.set(room?.layer??0);
      scene.background=room?roomBackdrop:null;
      renderer.domElement.setAttribute('aria-label',room
        ?'Cutaway room view. Drag sideways to rotate and vertically to tilt. Scroll to zoom.'
        :'3D view. Drag to look around.');
      roomZoom=aspect<.76?.86:1;
      snap=true;
    }
    if(room){
      const delta=p.yaw-room.yaw,c=Math.abs(Math.cos(delta)),s=Math.abs(Math.sin(delta));
      const projectedWidth=room.width*c+room.depth*s;
      const projectedDepth=room.width*s+room.depth*c;
      const fit=Math.max(projectedWidth/Math.max(.38,aspect),projectedDepth*.88,room.kind==='homestead'?5.2:0);
      const distance=(fit*1.06+1.4)*(room.kind==='regional'?1.13:1)*roomZoom;
      const ground=homestead?.floor(room.x,room.z)??terrainHeight(room.x,room.z);
      const tx=T.MathUtils.lerp(room.x,p.x,.13),tz=T.MathUtils.lerp(room.z,p.z,.13);
      const angle=T.MathUtils.clamp(1.02+pitch*.58,.70,1.46);
      const horizontal=Math.cos(angle)*distance;
      ideal.set(tx+Math.sin(p.yaw)*horizontal,ground+Math.sin(angle)*distance,tz+Math.cos(p.yaw)*horizontal);
      camera.position.lerp(ideal,snap?1:1-Math.exp(-dt*12));
      camera.lookAt(tx,ground+.37,tz);camera.updateMatrixWorld();
      player.group.visible=true;
      if(buddy){
        const gap=Math.hypot(buddy.x-p.x,buddy.z-p.z);
        buddy.roomHidden=gap<(buddy.roomHidden?1.23:.96);
        const visible=inRoom(room,buddy.x,buddy.z)&&!buddy.roomHidden;
        buddy.look.group.visible=visible;buddy.shadow.visible=visible;
      }
      return;
    }
    const inFlight=state.transit?.mode==='fly';
    const shipInterior=coastal&&(p.belowDeck||atStairs(p.x,p.z))&&y<marigold.deck-.48;
    const interior=!inFlight&&(homestead?.inside?.(p.x,p.z)||shipInterior);
    const churchInterior=realm===vowbellRealm&&!inFlight&&insideVowbellChurch(p.x,p.z);
    const shipDeck=!inFlight&&coastal&&onMarigold(p.x,p.z);
    const fighting=combat.isFighting();
    const opponent=!inFlight&&!building&&elapsed>=freeLookUntil&&!gesture?combat.target:null;
    const meleeCamera=opponent?1-T.MathUtils.smoothstep(Math.hypot(opponent.x-p.x,opponent.z-p.z),1.8,4.4):0;
    if(opponent){
      const heading=Math.atan2(p.x-opponent.x,p.z-opponent.z);
      p.yaw+=deltaAngle(p.yaw,heading)*Math.min(1,dt*3.85);
    }
    const camDist=(shipInterior?2.45:interior?1.75:churchInterior?Math.min(distance*.49,5.65):shipDeck?Math.min(distance,5.9):inFlight?distance*1.45:fighting?distance*.88:distance)*(aspect<.83?1.10:1);
    const angle=interior||shipDeck||churchInterior?Math.min(pitch,.22):building?Math.max(pitch,.37):inFlight?Math.max(pitch,.42):fighting?Math.max(pitch,.34+.13*meleeCamera):pitch;
    const horizontal=Math.cos(angle)*camDist;
    const sx=Math.sin(p.yaw),sz=Math.cos(p.yaw);
    const shoulder=shipInterior?.29:interior?0:building?(aspect<.85?1.05:1.93):fighting?.76+2.15*meleeCamera:state.riding?(aspect<.85?2.45:3.74):0;
    const cityCamera=inSpirehaven(p)&&!building;
    const structureCamera=(southeastRealm||realm===vowbellRealm||realm==='silvercoast'||cityCamera||
      walkInRooms.some(room=>Math.hypot(p.x-room.x,p.z-room.z)<22))&&!building;
    let fraction=1;
    if(!inFlight&&(fighting||interior||valley&&!building||structureCamera)){
      for(let i=0;i<=(cityCamera?17:9);i++){
        const sample=cityCamera?.06+i*.055:.19+i*.09;
        const x=p.x+sx*horizontal*sample+sz*shoulder,z=p.z+sz*horizontal*sample-sx*shoulder;
        const cameraY=y+1.37+Math.sin(angle)*camDist*sample;
        const cottage=valley&&homes.some(([px,pz,,,,scale])=>
          Math.abs(x-px)<2.82*scale&&Math.abs(z-pz)<2.56*scale&&cameraY<terrainHeight(px,pz)+3.9*scale);
        const structure=structureCamera&&!landscape.isClear(x,z)&&cameraY<terrainHeight(x,z)+(cityCamera?7.4:6.25);
        if(cottage||structure||shipInterior&&!inHold(x,z)||homestead?.blocks?.(x,z)||fighting&&!interior&&!safeGround(x,z)){
          fraction=cityCamera?Math.max(.026,sample-.10):Math.max(.18,sample-.13);
          break;
        }
      }
    }
    const height=y+1.37+Math.sin(angle)*camDist*Math.max(.56,fraction);
    const camX=p.x+sx*horizontal*fraction+sz*shoulder,camZ=p.z+sz*horizontal*fraction-sx*shoulder;
    ideal.set(camX,shipInterior?Math.min(height,marigold.deck-.30):Math.max(height,terrainHeight(camX,camZ)+1.65),camZ);
    const lookAhead=interior?1.35:building?2.35:state.riding?1.45:aspect<.85?1.75:3.25;
    const lookUp=interior||building||fighting?0:Math.max(0,-pitch)*(churchInterior?8:18);
    const lookHeight=(inFlight?-1.5:interior?1.43:building?.68:fighting?1.64:2.08)+lookUp+
      (cityCamera&&!inFlight?1.62*Math.min(1,fraction*2.4):0);
    const leadShoulder=state.riding?shoulder*.18:shoulder;
    target.set(p.x-sx*lookAhead+sz*leadShoulder,y+lookHeight+(state.riding?.35:0),p.z-sz*lookAhead-sx*leadShoulder);
    if(opponent){
      const gap=Math.hypot(opponent.x-p.x,opponent.z-p.z);
      const reach=Math.min(gap*.34,3.7);
      const toward=Math.atan2(opponent.x-p.x,opponent.z-p.z);
      const bias=shoulder*(1-.9*meleeCamera);
      target.set(p.x+Math.sin(toward)*reach+sz*bias,y+lookHeight,p.z+Math.cos(toward)*reach-sx*bias);
    }
    camera.position.lerp(ideal,snap?1:1-Math.exp(-dt*11));
    player.group.visible=!cityCamera||inFlight||Math.hypot(camera.position.x-p.x,camera.position.z-p.z)>1.7;
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }

  function stepActor(actor,x,z,speed,dt,threshold=.13){
    const dx=x-actor.x,dz=z-actor.z,d=Math.hypot(dx,dz);
    if(d<threshold) return false;
    const step=Math.min(speed*dt,d);
    const nx=actor.x+dx*step/d,nz=actor.z+dz*step/d;
    if(!clearPath(nx,nz,terrainHeight(actor.x,actor.z))) return false;
    actor.x=nx;actor.z=nz;
    return true;
  }

  function updateActors(t,dt) {
    const p=state.player;
    for(const actor of agents) {
      const {look,seed,data,stops}=actor;
      const stop=stops[dailyActivity(state.time)];
      const distance=Math.hypot(p.x-actor.x,p.z-actor.z);
      const near=distance<4.3;
      look.group.visible=Math.min(distance,Math.hypot(p.x-stop.x,p.z-stop.z))<41;
      if(!look.group.visible) continue;
      const moving=!near&&stepActor(actor,stop.x,stop.z,1.42,dt);
      const orientation=near?Math.atan2(p.x-actor.x,p.z-actor.z):
        moving?Math.atan2(stop.x-actor.x,stop.z-actor.z):Math.sin(t*.45+seed)*.5;
      look.group.rotation.y+=deltaAngle(look.group.rotation.y,orientation)*Math.min(dt*6,1);
      look.group.position.set(actor.x,terrainHeight(actor.x,actor.z),actor.z);
      actor.activity=moving?'Walking to the next stop':stop.activity;
      if(!moving&&state.time<10.5&&realm==='valley'&&data.id==='poppy') actor.activity='Greeting travelers';
      animate(look,t+seed,moving);
      look.head.rotation.x=0;
      workPose(actor,moving,t+seed);
      actor.performance?.(t+seed,moving,near);
    }
    for(const animal of [...wild,...locals]) {
      const {id,look,shadow,seed,radius,homeX,homeZ,playmate,ambient}=animal;
      const visible=(ambient||!state.companions.includes(id))&&Math.hypot(p.x-homeX,p.z-homeZ)<39;
      look.group.visible=visible; shadow.visible=visible;
      if(!visible) continue;
      const meet=petAction?.kind==='meet'&&petAction.animal===animal&&t-petAction.at<5.2&&buddy;
      const close=meet||!ambient&&Math.hypot(p.x-animal.x,p.z-animal.z)<2.78;
      const partnerAvailable=playmate&&!(ambient&&state.companions.includes(animal.host));
      const style=partnerAvailable?playStyle(t,playmate.seed):null;
      const rest=!close&&style?.kind==='Resting together';
      let sx=homeX+Math.sin(t*.46+seed)*radius,sz=homeZ+Math.sin(t*.33+seed*.7)*radius*.68;
      if(style) [sx,sz]=playPosition(style,playmate.slot,playmate.center);
      const beforeX=animal.x,beforeZ=animal.z;
      const speed=style?.kind==='Playing chase'?3.15:1.55;
      const moving=!close&&stepActor(animal,sx,sz,speed,dt,look.poseWalk?.012:.13);
      animal.activity=meet?'Greeting your companion':close?'Watching you':style?.kind??'Exploring';
      let aim=meet?Math.atan2(buddy.x-animal.x,buddy.z-animal.z):close?Math.atan2(p.x-animal.x,p.z-animal.z):Math.atan2(sx-animal.x,sz-animal.z);
      if(!close&&style?.kind==='Greeting'&&!moving) aim=Math.atan2(playmate.center.x-animal.x,playmate.center.z-animal.z);
      if(look.poseWalk&&moving) aim=Math.atan2(animal.x-beforeX,animal.z-beforeZ);
      if(id==='pearly'&&t<8&&!close) aim=-.51;
      if(!look.poseWalk||moving||close)
        look.group.rotation.y+=deltaAngle(look.group.rotation.y,aim)*Math.min(dt*7,1);
      sitActor(animal,t,moving,dt);
      look.model.scale.y=rest?.79:1;
      look.head.rotation.x=rest?.21:style?.kind==='Greeting'&&!moving?Math.sin(t*4+seed)*.12:0;
      if(meet&&t-petAction.at>2) look.model.position.y+=Math.max(0,Math.sin(t*5))*.26;
      if(!close&&style?.kind==='Playing chase'&&moving)
        look.model.position.y+=Math.max(0,Math.sin(t*6+seed))*.23;
    }
    ball.visible=false;
    if(buddy){
      buddy.look.group.visible=state.riding!==buddyId&&(!state.transit||state.transit.mount!==buddyId);
      buddy.shadow.visible=buddy.look.group.visible;
      const history=state.care[buddyId];
      const resting=history?.resting;
      const dx=buddy.x-p.x,dz=buddy.z-p.z,range=Math.hypot(dx,dz);
      if(range>15) {buddy.x=p.x+1.3;buddy.z=p.z+1.7;}
      const side=building?-1.63:1.41;
      followTarget={x:p.x+Math.cos(p.yaw)*side+Math.sin(p.yaw)*1.65,z:p.z-Math.sin(p.yaw)*side+Math.cos(p.yaw)*1.65};
      if(!safeGround(followTarget.x,followTarget.z)){
        followTarget={x:p.x-Math.cos(p.yaw)*1.32,z:p.z+Math.sin(p.yaw)*1.32};
        if(!walkable(followTarget.x,followTarget.z)) followTarget={x:p.x,z:p.z};
      }
      const since=petAction?t-petAction.at:0;
      const fetch=petAction?.kind==='play'&&petAction.tx!==undefined&&since<2.35;
      if(resting) followTarget={x:buddy.x,z:buddy.z};
      else if(fetch) {
        const {x,z,tx,tz}=petAction;
        const fly=Math.min(1,since/.54);
        followTarget={x:tx,z:tz};
        ball.visible=true;
        ball.position.set(x+(tx-x)*fly,terrainHeight(tx,tz)+.15+Math.sin(fly*Math.PI)*1.28,z+(tz-z)*fly);
      }else if(petAction?.kind==='meet'&&since<5.2&&!state.companions.includes(petAction.animal.id)){
        const friend=petAction.animal;
        const distance=Math.max(.001,Math.hypot(p.x-friend.x,p.z-friend.z));
        const x=friend.x+(p.x-friend.x)/distance*1.08,z=friend.z+(p.z-friend.z)/distance*1.08;
        if(safeGround(x,z)) followTarget={x,z};
      }else if(petAction&&since<1.8&&['pet','feed'].includes(petAction.kind)){
        followTarget={x:p.x+.87,z:p.z+.72};
      }
      const gap=Math.hypot(followTarget.x-buddy.x,followTarget.z-buddy.z);
      const reindeer=Boolean(buddy.look.poseWalk);
      const step=Math.min(dt*(reindeer?7.5*T.MathUtils.smoothstep(gap,.09,.92):7.5),gap);
      if(gap>(reindeer?.10:.23)){
        const angle=Math.atan2(followTarget.x-buddy.x,followTarget.z-buddy.z);
        buddy.x+=Math.sin(angle)*step;buddy.z+=Math.cos(angle)*step;
        buddy.look.group.rotation.y+=deltaAngle(buddy.look.group.rotation.y,angle)*Math.min(dt*8,1);
      }else buddy.look.group.rotation.y+=deltaAngle(buddy.look.group.rotation.y,player.group.rotation.y)*Math.min(dt*3,1);
      sitActor(buddy,t,gap>.46,dt);
      if(resting){
        buddy.look.model.position.y*=.44;
        buddy.look.model.scale.y=.76;
        buddy.look.head.rotation.x=.17;
      } else {
        buddy.look.model.scale.y=1;
        buddy.look.head.rotation.x=petAction&&since<1.8?Math.sin(since*5)*.20:0;
        if(petAction?.kind==='meet'&&since<5.2&&since>2&&gap<.62){
          const friend=petAction.animal;
          buddy.look.group.rotation.y+=deltaAngle(buddy.look.group.rotation.y,Math.atan2(friend.x-buddy.x,friend.z-buddy.z))*Math.min(dt*8,1);
          buddy.look.model.position.y+=Math.max(0,Math.sin(t*5+1.8))*.28;
        }
        if(petAction&&since<1.15&&['pet','play'].includes(petAction.kind))
          buddy.look.model.position.y+=Math.abs(Math.sin(since*5))*Math.max(0,.31-since*.12);
      }
    }
  }

  function sitActor(actor,t,moving,dt) {
    const {look,x,z}=actor;
    const y=terrainHeight(x,z);
    const previous=actor.gaitPosition;
    const distance=previous?Math.hypot(x-previous.x,z-previous.z):0;
    if(look.poseWalk){
      actor.gaitPosition??={x,z};
      actor.gaitPosition.x=x;actor.gaitPosition.z=z;
    }
    look.group.position.set(x,y,z);
    actor.shadow.position.set(x,y+.035,z);
    actor.moving=moving;
    animate(look,t+actor.seed,moving,{dt,distance:distance/look.group.scale.z});
  }

  function interaction() {
    if(!active || paused || building || localRide || combat.isFighting() || state.transit?.mode==='fly') return null;
    const p=state.player;
    const distance=(x,z)=>Math.hypot(x-p.x,z-p.z);
    const room=insideRoom();
    if(room){
      const candidates=room.stations.flatMap(station=>{
        const d=distance(...roomPoint(room,station.x,station.z));
        if(d>1.18||(station.kind==='dial'&&state.spirehaven.aligned)) return [];
        const hint=station.kind==='dial'?'Set to '+dialFaces[state.spirehaven.dials[station.id]??0]:station.hint;
        const completed=station.kind==='activity'&&(state.roomActivities[room.id]??0)===room.activity.steps.length;
        return [{d,kind:'walk-in-room',room,station,label:station.label,hint:completed?'Completed':hint}];
      });
      return candidates.sort((a,b)=>a.d-b.d)[0]??null;
    }
    const candidates=[];
    if(grounded&&!state.transit&&!state.riding&&kartGates.near(p.x,p.z))
      candidates.push({d:.25,kind:'kart-portal',label:'Enter the Kart Coast portal',hint:'Island tournaments and racing garage'});
    if(realm===vowbellRealm&&grounded&&!state.transit){
      const venue=weddingVenue({...p,realm,grounded:true});
      if(venue&&distance(vowbellPlaces[venue].x,vowbellPlaces[venue].z)<2.95)
        candidates.push({d:-3,kind:'wedding-venue',id:venue,label:'Speak with the officiant',hint:vowbellPlaces[venue].name});
      if(distance(-15,-.1)<2.05)candidates.push({d:-2,kind:'wedding-salon',label:'Open The Ribbon Mirror',hint:'Change your look'});
      if(distance(-10,5.9)<2.05)candidates.push({d:-2,kind:'wedding-studio',label:'Open Opal Color Studio',hint:'Customize traveler features'});
      const next=vowbellLanterns[state.vows.trail];
      if(next&&distance(...next)<1.9)candidates.push({d:-2,kind:'wedding-lantern',label:'Light the trail lantern',
        hint:`Maypole Green · ${state.vows.trail}/${vowbellLanterns.length} lit`});
      if(distance(0,-35)<2.3)candidates.push({d:-1,kind:'wedding-trail',label:'Read the lantern trail sign',hint:'Maypole Green'});
    }
    const lift=localRideStop();
    if(lift)candidates.push({d:.26,kind:'southeast-ride',label:lift.label,hint:'Local route'});
    const work=workHere();
    if(work&&!state.transit){
      const [x,z]=work.point,d=distance(x,z);
      if(d<2.1&&Math.abs(y-terrainHeight(x,z))<1.6){
        candidates.push({d:d*.14-.08,kind:'southeast-work',label:work.step.label,hint:localLife.activity.title});
      }
    }
    const trail=storyTarget();
    if(trail?.step&&distance(trail.x,trail.z)<2.35)candidates.push({d:-2.7,kind:'story-object',
      id:trail.step.token,label:trail.step.label,hint:'Story trail'});
    const homeArea=valley&&propertyArea(p,realm,state.homestead);
    const homeDecor=homeArea==='house'?state.homestead.decor:state.homestead.extensions[homeArea]?.decor;
    if(homeDecor?.some(item=>item==='trailBed'||item==='cloudBed')&&distance(...propertyArrival(homeArea,state.homestead))<3.1)
      candidates.push({d:-.96,kind:'sleep',label:'Rest at home',hint:isNight(state.time)?'Sleep until sunrise':'Come back at night'});
    for(const {data,display} of blockMap.values()){
      if(data.type!=='trailBed') continue;
      const d=distance(display.position.x,display.position.z);
      if(d<2.1&&Math.abs(display.position.y-y)<1.25) candidates.push({d:-1.6,kind:'sleep',label:'Rest in trail bed',
        hint:isNight(state.time)?'Sleep until sunrise':'Come back at night'});
    }
    if(ward){
      const target=relayCourse[relayIndex],[x,z]=relayPosts[target];
      if(distance(x,z)<3)candidates.push({d:-2,kind:'ward-relay',label:relayIndex?'Light the '+relayNames[target].toLowerCase():'Start the lantern run',
        hint:relayIndex?ward.title:'Light four lanterns in 65 seconds · 10 Suncoins'});
    }
    if(state.trails[realm]===2&&newRegions[realm]){
      const region=newRegions[realm];
      if(distance(...landmarkPoint(region))<5.4) candidates.push({d:-.9,kind:'trail-landmark',label:'Examine the carvings',hint:region.landmark});
    }
    for(const cave of caves){
      const d=distance(...cavePoints(cave,0,.8));
      if(d<2) candidates.push({d:d*.24,kind:'dungeon',id:cave.id,label:'Enter '+cave.name,hint:'Explore the underground passages'});
    }
    const homeRoom=valley&&propertyArea(p,realm,state.homestead);
    if(atTowerDoor())return {kind:'tower-exit',label:'Leave tower',hint:'Cottage yard'};
    if(homeRoom&&Object.hasOwn(extensions,homeRoom)){
      const room=extensions[homeRoom];
      const d=distance(...homesteadServicePoint(homeRoom));
      if(d<1.6) candidates.push({d:d*.21,kind:'homestead-room',id:homeRoom,label:room.service,hint:room.name});
    }
    const loot=nearbyLoot(state,realm);
    if(loot) candidates.push({d:-2,kind:'loot',id:loot.id,label:'Pick up bandit loot',
      hint:[loot.coins?loot.coins+' Suncoins':'',...Object.entries(loot.items).map(([item,count])=>count+'× '+items[item]?.[0])].filter(Boolean).join(' · ')});
    const source=trackedSource?.realm===realm?trackedSource:null;
    const stock=source?.stock??source?.ingredient??(tracking?.kind==='item'?tracking.id:null);
    if(source?.kind==='spell'&&distance(source.x,source.z)<4.3&&state.magic.known.includes(source.id)){
      candidates.push({d:-3,kind:'tracking-spell',id:source.id,label:'Cast '+source.label,hint:'Practice the tracked spell'});
    }
    if(source?.kind==='harvest'&&distance(source.x,source.z)<1.9){
      candidates.push({d:-.8,kind:'tracked-crop',id:source.id,label:'Tend this garden bed',hint:items[stock][0]});
    }
    if(source?.kind==='shop'&&distance(source.x,source.z)<1.8){
      candidates.push({d:-.8,kind:'store',id:source.id,label:'Browse '+source.label,hint:'Stocks '+items[stock][0].toLowerCase()});
    }
    if(source&&['farm','kitchen'].includes(source.kind)&&distance(source.x,source.z)<2.2){
      candidates.push({d:-.8,kind:'tracking-'+source.kind,id:source.id,label:source.kind==='kitchen'?'Open the kitchen':'Open the homestead',hint:source.label});
    }
    const cache=callback.cacheAt?.(p,realm);
    if(cache) candidates.push({d:-1,...cache});
    const station=townServiceAt(realm,p.x,p.z,2.25);
    if(station&&!regionalRoomById(station.id)) candidates.push({d:.24+distance(station.x,station.z)*.24,
      kind:'town',id:station.id,label:'Enter '+station.name,hint:'Use this town service'});
    for(const a of agents) {
      const d=distance(a.x,a.z);
      if(d<3.48){
        const tracked=trail?.data?.id===a.data.id||source?.kind==='quest-npc'&&source.id===a.data.id;
        candidates.push({d:tracked?-3:d<1.62?d*.12:d,kind:'npc',id:a.data.id,label:'Talk to '+a.data.name,
          hint:trail?.data?.id===a.data.id?'Story witness':tracked&&source?.phase==='turn-in'?'Ready to turn in · '+tracking.title:a.activity+' · '+a.data.role});
      }
    }
    if(christmasActive&&christmasDate().active&&!state.transit) for(const santa of santaActors){
      const d=distance(santa.x,santa.z);
      if(d<3.15) candidates.push({d:d<1.6?d*.12:d*.75,kind:'christmas',label:'Talk to Santa',hint:'Christmas Calendar'});
    }
    for(const a of wild) {
      if(state.companions.includes(a.id)) continue;
      const d=distance(a.x,a.z);
      if(d<3.15){
        const {ready,prerequisite,item,progress,count}=companionRequirement(state,a.id);
        const label=ready?'Offer '+items[item][0].toLowerCase():'Meet '+a.data.name;
        const hint=ready?a.data.name+' · '+progress+'/'+count+' trust · Click or tap to challenge':
          'Befriend '+species[prerequisite].name+' first';
        candidates.push({d:source?.kind==='creature'&&source.id===a.id?-3:d,kind:'wild',id:a.id,label,hint});
      }
    }
    if(!state.transit&&grounded)for(const portal of aeriePortals){
      const d=distance(portal.x,portal.z),name=regions[portal.destination.place].name;
      if(d<2.45)candidates.push({d:d*.14-.35,kind:'aerie-portal',portal,
        label:'Enter portal to '+name,hint:'Aerie portal'});
    }
    if(!state.transit&&grounded)for(const trail of placements.trails){
      const d=distance(trail.x,trail.z);
      if(d<2.8)candidates.push({d:d*.14-.45,kind:'southeast-trail',trail,
        label:'Follow the trail to '+atlas[trail.destination.realm].name,
        hint:isRouteMap(trail.destination.realm)||routeMap?'Southeast route':'Coastal trail'});
    }
    for(const [x,z] of gates){
      const d=distance(x,z);
      if(d<2.75) candidates.push({d,kind:'gate',label:realm==='sky'?'Board the wind ferry':'Open voyage atlas',hint:'Travel to another destination'});
    }
    for(const {x,z,name,place:id} of stores){
      const d=distance(x,z);
      if(d<1.85) candidates.push({d:d*.30,kind:'store',id,label:'Browse '+name,hint:'Buy supplies or sell stock'});
    }
    if(valley){
      const d=distance(...cloverCottage.sign);
      if(d<2.25) candidates.push({d:d*.45,kind:'homestead',label:'Open '+cloverCottage.name,hint:'Furnish your home and tend your garden'});
    }
    for(const {id,name,point,sight} of landmarks){
      const d=distance(...point);
      if(d<2.4&&(sight||!state.stamp[id])) candidates.push({d:source?.kind==='survey'&&source.id===id?-3:sight?d*.18-.12:d,kind:'survey',id,
        label:sight?'Read the field note':'Survey trail marker',hint:sight?.name??name});
    }
    for(const a of resources) {
      const d=distance(a.x,a.z);
      if(d<2.15 && a.model.visible) candidates.push({d:source?.key===a.key?-.8:d+.21,kind:'resource',id:a.id,key:a.key,label:'Gather '+items[a.id][0].toLowerCase(),hint:'Add to your satchel'});
    }
    return candidates.sort((a,b)=>a.d-b.d)[0]??null;
  }

  function drawLabels() {
    const p=state.player;
    for(const {avatar,label,peer} of onlineActors.values()){
      label.hidden=true;
      if(paused||building||!avatar.group.visible||Math.hypot(peer.x-p.x,peer.z-p.z)>43)continue;
      v.copy(avatar.group.position);v.y+=peer.look?.morph===3?1.95:2.48;
      camera.getWorldDirection(upDirection);
      if(scratch.copy(v).sub(camera.position).dot(upDirection)<=0)continue;
      v.project(camera);
      label.hidden=Math.abs(v.x)>1.05||Math.abs(v.y)>1.05||v.z>1;
      if(!label.hidden){
        label.style.left=(v.x*.5+.5)*100+'%';
        label.style.top=(.5-v.y*.5)*100+'%';
      }
    }
    if(workLabel){
      workLabel.hidden=true;
      if(!paused&&!building&&workSign.visible&&Math.hypot(workSign.position.x-p.x,workSign.position.z-p.z)<22){
        v.copy(workSign.position);v.y+=1.86;
        camera.getWorldDirection(upDirection);
        if(scratch.copy(v).sub(camera.position).dot(upDirection)>0){
          v.project(camera);
          workLabel.hidden=Math.abs(v.x)>1.05||Math.abs(v.y)>1.05||v.z>1;
          if(!workLabel.hidden){
            workLabel.lastElementChild.textContent=workHere().step.label;
            workLabel.style.left=(v.x*.5+.5)*100+'%';
            workLabel.style.top=(.5-v.y*.5)*100+'%';
          }
        }
      }
    }
    for(const actor of [...agents,...wild,...santaActors]) {
      const wildActor=Boolean(actor.id);
      const d=Math.hypot(actor.x-p.x,actor.z-p.z);
      if(paused||building||cameraRoom||!actor.look.group.visible||d>(wildActor?wildEncounterRange:actor.localWorker?8.3:19)){
        actor.name.hidden=true;continue;
      }
      v.copy(actor.look.group.position);
      const wildHeight=actor.look.labelHeight?actor.look.labelHeight*actor.look.group.scale.y:
        actor.data?.kind==='unicorn'?2.63:actor.data?.kind==='sprite'?1.61:1.4;
      v.y+=wildActor?wildHeight:(actor.data?2.41:2.61)*actor.look.group.scale.y;
      scratch.copy(v).sub(camera.position);
      camera.getWorldDirection(upDirection);
      if(scratch.dot(upDirection)<=0){actor.name.hidden=true;continue;}
      v.project(camera);
      actor.name.hidden=Math.abs(v.x)>1.1||Math.abs(v.y)>1.1||v.z>1;
      if(!actor.name.hidden) {
        actor.name.dataset.activity=actor.activity??'';
        actor.name.title=actor.activity??'';
        actor.name.style.left=(v.x*.5+.5)*100+'%';
        actor.name.style.top=(.5-v.y*.5)*100+'%';
        if(actor.data&&!wildActor) {
          const status=state.quests[actor.data.id];
          const mark=actor.name.firstElementChild;
          mark.textContent=actor.data.game?'♟':status==='done'?'✓':status?'!':'·';
        }
      }
    }
  }
  const upDirection=new T.Vector3();

  const keyDirection=new T.Vector3();
  const dayBlue=new T.Color('#eaf1ff'),nightBlue=new T.Color('#abb8fa'),sunsetPeach=new T.Color('#ffc6a3');
  const warmDay=new T.Color('#ffe9c9'),moonBlue=new T.Color('#c2cdff'),goldenHour=new T.Color('#ffbd87');
  const fogDay=new T.Color('#c5dce1'),fogNight=new T.Color('#586283'),fogDusk=new T.Color('#cc9da8');
  function updateLighting() {
    const {time:t,player:p}=state;
    const {day,night,twilight}=skyLight(t);
    landscape.setDay(day,t);town?.update(t);
    hemi.intensity=.88+day*.63+twilight*.11;
    hemi.color.copy(nightBlue).lerp(dayBlue,day).lerp(sunsetPeach,twilight*.46);
    sun.intensity=.47+day*2.46+twilight*.31;
    sun.color.copy(moonBlue).lerp(warmDay,day).lerp(goldenHour,twilight*.77);
    sun.target.position.set(Math.round(p.x/4)*4,Math.round(y/4)*4,Math.round(p.z/4)*4);
    sunDirection(t,keyDirection);
    keyDirection.y=Math.max(.28,keyDirection.y);
    keyDirection.lerp(v.set(-.35,.62,-.72),night*.94).normalize();
    sun.position.copy(sun.target.position).addScaledVector(keyDirection,39);
    scene.fog.color.copy(fogNight).lerp(fogDay,day).lerp(fogDusk,twilight*.57);
  }

  function roomLayersForBuild(group,layer){
    group.traverse(object=>object.layers.enable(layer));
  }

  function findPlacement(aim=screen) {
    ray.setFromCamera(aim,camera);
    const colliders=Array.from(blockMap.values()).filter(({data})=>
      !cameraRoom||homestead?.cameraRoom(data.x*GRID,data.z*GRID)===cameraRoom);
    const hits=ray.intersectObjects(colliders.map(block=>block.proxy),false);
    const origin=ray.ray.origin,direction=ray.ray.direction;
    let prior=0, groundHit=null;
    for(let step=.35;step<28;step+=.35){
      const x=origin.x+direction.x*step,z=origin.z+direction.z*step;
      if(origin.y+direction.y*step<=(homestead?.floor(x,z)??terrainHeight(x,z))){
        let lo=prior,hi=step;
        for(let i=0;i<7;i++){
          const mid=(lo+hi)*.5;
          ray.ray.at(mid,scratch);
          if(scratch.y>(homestead?.floor(scratch.x,scratch.z)??terrainHeight(scratch.x,scratch.z))) lo=mid; else hi=mid;
        }
        groundHit={distance:hi,point:ray.ray.at(hi,new T.Vector3()),object:landscape.ground};
        break;
      }
      prior=step;
    }
    if(groundHit) {
      hits.push(groundHit);
      hits.sort((a,b)=>a.distance-b.distance);
    }
    const p=state.player;
    const hit=hits.find(h=>Math.hypot(h.point.x-p.x,h.point.z-p.z)<8.25 && h.point.y<y+7.3);
    if(!hit) return {place:null,block:null,valid:false};
    const block=hit.object.userData.block??null;
    let place;
    if(block) {
      const normal=hit.face.normal;
      place={x:block.x+Math.round(normal.x),z:block.z+Math.round(normal.z),level:block.level+Math.round(normal.y)};
    }else {
      place={x:Math.round(hit.point.x/GRID),z:Math.round(hit.point.z/GRID),level:0};
    }
    const xx=place.x*GRID,zz=place.z*GRID;
    const below=place.level>0&&blockMap.get(blockKey(place.x,place.z,place.level-1));
    const room=homestead?.cameraRoom(xx,zz);
    const floorClear=room&&room===cameraRoom&&place.level===0&&indoorFurniture.has(selected)&&
      [[-.53,-.53],[-.53,.53],[.53,-.53],[.53,.53]].every(([dx,dz])=>
        homestead.cameraRoom(xx+dx,zz+dz)===room&&!homestead.blocks(xx+dx,zz+dz));
    const valid=place.level>=0&&place.level<=6&&safeGround(xx,zz)&&
      (floorClear||!cameraRoom&&placements.clearConstruction(xx,zz,GRID))&&!roomAt(xx,zz)&&!(coastal&&onShip(xx,zz))
      &&(place.level===0||below&&['plank','brick'].includes(below.data.type))
      &&!blockMap.has(blockKey(place.x,place.z,place.level))
      &&Math.hypot(xx-p.x,zz-p.z)>.94
      &&(state.inventory[selected]??0)>0;
    return {place,block,valid:Boolean(valid)};
  }

  function buildPreview() {
    if(!building||paused){
      if(preview) preview.visible=false;
      edgeLines.visible=false;return;
    }
    if(previewType!==selected) {
      if(preview) scene.remove(preview);
      preview=buildPiece(selected);
      preview.traverse(o=>{if(o.isMesh) {o.material=ghostGood;o.castShadow=false;o.receiveShadow=false;}});
      scene.add(preview);previewType=selected;
    }
    const aim=mouseAim?pointer:screen;
    const {place,valid}=findPlacement(aim);
    preview.visible=Boolean(place&&place.level>=0);
    if(cameraRoom){
      roomLayersForBuild(preview,cameraRoom.layer);
      edgeLines.layers.enable(cameraRoom.layer);
    }
    edgeLines.visible=preview.visible;
    if(preview.visible){
      preview.rotation.y=rotation*Math.PI/2;
      preview.position.set(place.x*GRID,blockBase(place.x,place.z,place.level),place.z*GRID);
      edgeLines.position.copy(preview.position).addScaledVector(up,.6);
      preview.traverse(o=>{if(o.isMesh) o.material=valid?ghostGood:ghostBad;});
      edgeLines.material.color.set(valid?'#f8ffbf':'#f2bbcd');
    }
    callback.aim(valid,50+aim.x*50,50-aim.y*50);
  }

  function tryBlock(remove,aim=screen) {
    if(!building||paused) return;
    const {place,block,valid}=findPlacement(aim);
    if(remove) {
      if(!block||cameraRoom&&homestead?.cameraRoom(block.x*GRID,block.z*GRID)!==cameraRoom) return;
      const above=blockMap.has(blockKey(block.x,block.z,block.level+1));
      if(above) callback.blockError('Remove the piece above it first.');
      else callback.remove(block);
    } else if(valid) callback.place({...place,type:selected,turn:rotation,...(valley?{}:{realm})});
    else if(!(state.inventory[selected]>0)) callback.blockError('Craft more at your bench first.');
  }

  function wildSurface(animal) {
    let depth=Infinity;
    animal.look.group.traverseVisible(mesh=>{
      if(!mesh.isMesh||!mesh.layers.test(camera.layers)) return;
      wildHits.length=0;
      wildRay.intersectObject(mesh,false,wildHits);
      if(wildHits.length) depth=Math.min(depth,wildHits[0].distance);
    });
    return depth;
  }

  function wildPick(aim,event) {
    if(!active||paused||building||contextLost||cameraRoom||state.transit||!grounded||combat.isFighting()) return null;
    const p=state.player;
    wildRay.near=camera.near;
    wildRay.far=Infinity;
    const padding=event.pointerType==='touch'?10:5;
    const worldPaddingPerUnit=2*Math.tan(T.MathUtils.degToRad(camera.fov*.5))*padding/canvas.clientHeight;
    let closest=null,depth=Infinity,fallback=null;
    for(const animal of wild){
      const group=animal.look.group;
      if(!group.visible||state.companions.includes(animal.id)||Math.hypot(animal.x-p.x,animal.z-p.z)>wildEncounterRange) continue;
      wildRay.setFromCamera(aim,camera);
      const hit=wildSurface(animal);
      if(hit<depth){closest=animal.id;depth=hit;}
      if(closest) continue;

      const name=animal.name.hidden?null:animal.name.getBoundingClientRect();
      const onName=Boolean(name&&event.clientX>=name.left&&event.clientX<=name.right&&
        event.clientY>=name.top&&event.clientY<=name.bottom);
      wildBounds.setFromObject(group).getCenter(wildCenter);
      const worldPadding=camera.position.distanceTo(wildCenter)*worldPaddingPerUnit;
      if(!onName&&!wildRay.ray.intersectsBox(wildBounds.expandByScalar(worldPadding))) continue;
      // Check the model itself for occlusion even when the player clicked its label or outline.
      wildCenter.project(camera);
      wildAim.set(wildCenter.x,wildCenter.y);
      wildRay.setFromCamera(wildAim,camera);
      const surface=wildSurface(animal);
      if(surface<Infinity&&(!fallback||(onName===fallback.onName?surface<fallback.depth:onName))){
        fallback={id:animal.id,depth:surface,x:wildAim.x,y:wildAim.y,onName};
      }
    }
    if(!closest&&!fallback) return null;
    if(closest) wildRay.setFromCamera(aim,camera);
    else{
      closest=fallback.id;depth=fallback.depth;
      wildRay.setFromCamera(wildAim.set(fallback.x,fallback.y),camera);
    }

    // The creature must be in front of terrain and opaque scenery or actors.
    wildRay.far=depth-.001;
    let blocked=false;
    scene.traverseVisible(mesh=>{
      if(blocked||!mesh.isMesh||!mesh.layers.test(camera.layers)) return;
      if(mesh!==landscape.ground&&(!mesh.castShadow||!mesh.material.visible||mesh.material.transparent)) return;
      wildHits.length=0;
      wildRay.intersectObject(mesh,false,wildHits);
      blocked=wildHits.length>0;
    });
    return blocked?null:closest;
  }

  let frameId;
  function frame(ms) {
    frameId=requestAnimationFrame(frame);
    if(!active||contextLost) {lastFrame=ms;return;}
    const pausedPeers=paused?surfacePeers():null;
    const sharedWhilePaused=paused&&!online?.isRemote?.()&&pausedPeers.some(peer=>peer.role==='guest');
    if(ms-lastFrame<13||paused&&!needsRender&&!wildArena&&!pausedPeers.length&&!onlineActors.size)return;
    const dt=Math.min((ms-lastFrame)/1000,.11)||.016;
    lastFrame=ms;
    if(wildArena){
      if(sharedWhilePaused)combat.update(dt,{actor:player,buddy,camera,eligible:false,sharedWhilePaused});
      wildArena.frame(renderer,dt,canvas.width,canvas.height);
      return;
    }
    if(!paused){
      elapsed+=dt;updateRelay();
      state.time=advanceClock(state.time,dt);
      if(gamepad){
        const [lookX,lookY]=gamepad.look;
        if(lookX||lookY){
          state.player.yaw=(state.player.yaw-lookX*2.35*dt)%TAU;
          pitch=T.MathUtils.clamp(pitch+lookY*1.35*dt,-.54,1.09);
          freeLookUntil=elapsed+.72;
        }
        if(gamepad.zoom){
          if(cameraRoom) zoomRoom(gamepad.zoom*.78*dt);
          else distance=T.MathUtils.clamp(distance+gamepad.zoom*6*dt,5.8,17);
        }
      }
      if(localRide){advanceLocalRide(dt);onlineMoving=true;}
      else if(movePlayer(dt,elapsed)) return;
      if(!building&&!state.transit&&grounded&&!combat.isFighting()){
        callback.inspectProperty?.(state.player,realm);
        if(paused) return;
      }
      syncBuddy();
      updateActors(elapsed,dt);
      if(christmasActive) updateSantas(elapsed,dt);
      const now=Date.now();
      const p=state.player;
      for(const a of resources) {
        a.model.visible=!(state.harvested[a.key]>now)&&Math.hypot(p.x-a.x,p.z-a.z)<32;
      }
      cameraUpdate(dt);
      if(online) updatePeers(dt);
      titleMark.update(player.group);
      doorSignals.update(elapsed,p,camera);
      updateStoryMark(elapsed);
      updateWorkMarker(elapsed);
      updateSoutheastFlight(elapsed);
      updateOutingWildlife(elapsed);
      homestead?.update?.();
      combat.update(dt,{actor:player,buddy,camera,eligible:!building&&grounded&&!cameraRoom&&!(realm==='silvercoast'&&onMarigold(p.x,p.z))});
      lootArt.update(elapsed,p,camera,combat.isFighting());
      updateItemTrail(elapsed);
      landscape.update(elapsed,p,state.time);
      kartGates.update(elapsed);
      portalArt.update(elapsed);
      stream.update(state.time,elapsed);
      updateEffects(elapsed);
      const region=regionAt(p.x,p.z,realm);
      callback.region(region);
    }else{
      if(online) updatePeers(dt,pausedPeers);
      if(sharedWhilePaused)combat.update(dt,{actor:player,buddy,camera,eligible:false,sharedWhilePaused});
    }
    if(elapsed-prevSun>.42){prevSun=elapsed;updateLighting();}
    if(elapsed-prevUi>.085||paused){
      prevUi=elapsed;drawLabels();
      callback.update(interaction(),elapsed,landing,cameraRoom);
    }
    buildPreview();
    renderer.render(scene,camera);
    if(speech){
      speech.begin();
      if(!paused&&!building){
        if(player.group.visible)speech.pin(online.chat.self(),camera,player.group.position,state.look.morph===3?2.12:2.66);
        for(const {avatar,peer} of onlineActors.values())if(avatar.group.visible&&Math.hypot(peer.x-state.player.x,peer.z-state.player.z)<32)
          speech.pin(peer.id,camera,avatar.group.position,peer.look?.morph===3?2.25:2.80);
      }
      speech.end();
    }
    needsRender=false;
  }

  function resetCamera() {
    const p=state.player;
    y=state.transit?.y??playerFloor(p.x,p.z); grounded=!state.transit;speedY=0;
    player.group.position.set(p.x,y,p.z);
    player.group.rotation.y=p.yaw+Math.PI;
    cameraUpdate(.016,true); updateLighting();
  }
  resetCamera();
  frameId=requestAnimationFrame(frame);
  const canvas=renderer.domElement;
  const pickPlayer=makePlayerPicker(canvas,camera);
  function closeWildArena(){
    if(!wildArena) return;
    wildArena.dispose();
    wildArena=null;
    delete canvas.dataset.scene;
    canvas.setAttribute('aria-label','3D view. Drag to look around.');
    needsRender=true;
  }
  const fightKeys={z:'attack',h:'bow',q:'lock',g:'guard-on',x:'dodge'};
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.closest?.('input,textarea,select,[contenteditable]')||building) return;
    const action=fightKeys[e.key.toLowerCase()];
    if(action&&combat.action(action))e.preventDefault();
  },options);
  window.addEventListener('keyup',e=>{if(e.key.toLowerCase()==='g') combat.action('guard-off');},options);
  window.addEventListener('blur',()=>combat.action('guard-off'),options);
  canvas.addEventListener('pointerdown',e=>{
    if(!active||paused||gesture||e.button>2) return;
    wildTap=null;
    const tapSlop=!building&&!combat.isFighting()&&e.button===0?(e.pointerType==='touch'?10:6):0;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0,button:e.button,tapSlop,dragging:false};
    canvas.setPointerCapture(e.pointerId);
  },options);
  function readPointer(e) {
    const rect=canvas.getBoundingClientRect();
    pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
  }
  canvas.addEventListener('pointermove',e=>{
    if(!paused&&e.pointerType==='mouse'&&(building||combat.isFighting())){
      readPointer(e);
      if(building) mouseAim=true;
      else{
        ray.setFromCamera(pointer,camera);
        combat.aim(Math.atan2(ray.ray.direction.x,ray.ray.direction.z));
      }
    }
    if(!gesture||e.pointerId!==gesture.id||paused) return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(gesture.tapSlop&&!gesture.dragging){
      if(Math.hypot(dx,dy)<gesture.tapSlop) return;
      gesture.dragging=true;
    }
    gesture.x=e.clientX;gesture.y=e.clientY;gesture.travel+=Math.abs(dx)+Math.abs(dy);
    if(gesture.button===2||gesture.travel>3){
      state.player.yaw=(state.player.yaw-dx*.006)%TAU;
      freeLookUntil=elapsed+.72;
      pitch=T.MathUtils.clamp(pitch+dy*.005,-.54,1.09);
    }
  },options);
  canvas.addEventListener('pointerup',e=>{
    if(!gesture||e.pointerId!==gesture.id) return;
    const {button,travel,tapSlop,dragging,x,y}=gesture;
    gesture=null;
    readPointer(e);
    if(travel>=6) return;
    if(building) tryBlock(button===2,pointer);
    else if(button===2&&callback.onOnlinePlayer?.(pickPlayer(e,onlineActors,actor=>actor.avatar.group),e))return;
    else if(button===2&&online?.role?.()&&combat.pickBattle(pickPlayer,e))return;
    else if(combat.isFighting()&&e.pointerType==='mouse'){
      if(button===0) combat.action('attack');
      if(button===2) combat.action('lock');
    } else if(tapSlop>0&&!dragging&&Math.hypot(e.clientX-x,e.clientY-y)<tapSlop&&Math.abs(pointer.x)<=1&&Math.abs(pointer.y)<=1){
      wildTap=e;
    }
  },options);
  canvas.addEventListener('click',e=>{
    if(!wildTap||e.button!==0) return;
    const tap=wildTap;
    wildTap=null;
    readPointer(tap);
    // Opening on pointerup makes touch browsers send the follow-up click to the new overlay.
    const id=wildPick(pointer,tap);
    if(id) callback.wildEncounter(id);
  },options);
  function cancelGesture(e){
    if(gesture?.id!==e.pointerId) return;
    gesture=null;mouseAim=false;
  }
  canvas.addEventListener('pointercancel',cancelGesture,options);
  canvas.addEventListener('lostpointercapture',cancelGesture,options);
  canvas.addEventListener('pointerleave',()=>{mouseAim=false;combat.aim(null);},options);
  function zoomRoom(delta){
    if(cameraRoom) roomZoom=T.MathUtils.clamp(roomZoom+delta,.65,1.35);
  }
  canvas.addEventListener('wheel',e=>{
    if(active&&!paused){
      e.preventDefault();
      if(cameraRoom) zoomRoom(e.deltaY*.001);
      else distance=T.MathUtils.clamp(distance+e.deltaY*.009,5.8,17);
    }
  },{...options,passive:false});
  return {
    get renderer(){return renderer;},
    insideRoom,
    zoomRoom,leaveWizardTower,
    toggleFlight,lightLantern,
    combat:combat.action,
    inCombat:combat.isFighting,
    onlineFrame(){
      const {x,z,yaw,belowDeck}=state.player;
      const riding=state.transit?.mount?'fly':state.riding?'ground':null;
      const companionPose=buddy?.look.group.visible?{x:buddy.x,y:buddy.look.group.position.y,z:buddy.z,
        facing:buddy.look.group.rotation.y,moving:buddy.moving}:null;
      return {x,z,y,yaw,facing:player.group.rotation.y,moving:onlineMoving,grounded,belowDeck:Boolean(belowDeck),
        transit:state.transit?.mode??null,room:cameraRoom?.id??null,riding,companionPose,
        walkingTrail:onlineMoving&&!paused&&!building&&!cameraRoom&&grounded&&!state.transit,
        pvpReady:!state.transit&&!cameraRoom&&grounded&&!building,...combat.onlineDefense()};
    },
    onlineEnemy:combat.onlineEnemy,
    onlineEncounters:combat.onlineEncounters,
    peerBattle:combat.peerBattle,
    selectBattle:combat.selectBattle,
    setOnlineEnemy(snapshot){
      const applied=combat.setOnlineEnemy(snapshot);
      if(applied) needsRender=true;
      return applied;
    },
    onlineAttack:combat.onlineAttack,
    onlineHit:combat.onlineHit,
    onlineSpawn,
    onlineLineOfSight(other,from=state.player){return onlineClearShot(from,other);},
    syncTracking,trackingJourney,
    refreshHomestead(){homestead?.refresh?.();},
    mapHeight:(id,x,z)=>id==='valley'?valleyHeight(x,z):stream.terrain[id].height(x,z),
    resume(keysHeld,view){
      pitch=view.pitch;distance=view.distance;
      keys=new Set(keysHeld);resetCamera();
    },
    companionAction,introduceBuddy,scoutNearby,castEffect,collectLoot,studyNearby,takePostcard,propertyPreview,
    openWildArena(pet,rival){
      closeWildArena();
      wildArena=createWildArena(currentFriend(state,pet),species[rival],{
        sprout:Object.hasOwn(state.petClub.offspring,pet),
        reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches
      });
      canvas.dataset.scene='wild-arena';
      canvas.setAttribute('aria-label','3D wild battle arena');
    },
    playWildArenaTurn(steps,onStep,onImpact,onComplete){wildArena.play(steps,onStep,onImpact,onComplete);},
    closeWildArena,
    destroy(){
      closeWildArena();
      titleMark.dispose();
      relayHud?.remove();cancelAnimationFrame(frameId);events.abort();
      for(const actor of [...agents,...wild,...santaActors]) actor.name.remove();
      for(const actor of onlineActors.values())disposePeer(actor);
      onlineActors.clear();
      scoutLabel.remove();workLabel?.remove();speech?.destroy();
      combat.destroy();lootArt.destroy();trail.destroy();portalArt.destroy();
      disposeHuman(scene);
      portraitTarget?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
    setActive(value) {active=value;combat.setActive(value);if(value) resetCamera();else {keys.clear();gamepad=null;}},
    setPaused(value) {paused=value;combat.setPaused(value);needsRender=true;keys.clear();gesture=null;wildTap=null;gamepad=null;if(value)onlineMoving=false;},
    setLost(value) {contextLost=value;needsRender=true;},
    setKey(key,on){if(on) keys.add(key);else keys.delete(key);},
    setGamepad(input){gamepad=input;if(input){mouseAim=false;combat.aim(null);}},
    clearKeys(){keys.clear();combat.action('guard-off');},
    jump(){if(active&&!paused&&grounded){grounded=false;speedY=7.0;}},
    drawGarment,ride,canRide,storyTarget,resetCamera,interaction,placeBlock,removeBlock,updateOutfit,drawOutfit,
    sproutPicture:spec=>figurePicture(creature(spec).group,spec.color),
    furniturePicture:gift=>figurePicture(homesteadItem(gift.id),gift.color),
    syncLighting(){updateLighting();needsRender=true;},
    canWalk:safeGround,setChristmasActive,
    kartPortalPoints:()=>kartGates.gates.map(({id,x,z})=>({id,x,z})),
    southeastFlightReady:()=>!course||flightGate===course.gates.length,
    southeastWork:workHere,takeLocalRide,
    nearNpc(id){return !state.transit&&agents.some(actor=>actor.data.id===id&&Math.hypot(actor.x-state.player.x,actor.z-state.player.z)<3.15);},
    setBuild(value,type) {if(value!==building) mouseAim=false;building=value;selected=type;},
    rotate(){rotation=(rotation+1)%4;},
    tryBlock
  };
}

function makeLabel(parent,name,mark) {
  const tag=document.createElement('div');tag.className='world-name'+(mark?'':' wild');
  tag.innerHTML=mark?`<span class="npc-dot">${mark}</span><span>${name}</span>`:`${icon('paw',12)}<span>${name}</span>`;
  tag.hidden=true;parent.append(tag);
  return tag;
}

function makeShadow() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=40;
  const ctx=canvas.getContext('2d'), g=ctx.createRadialGradient(20,20,2,20,20,20);
  g.addColorStop(0,'#292b3bcc');g.addColorStop(.45,'#292b3b96');g.addColorStop(1,'#292b3b00');
  ctx.fillStyle=g;ctx.fillRect(0,0,40,40);
  return new T.CanvasTexture(canvas);
}
function addShadow(scene,texture,size) {
  const mesh=new T.Mesh(new T.PlaneGeometry(size*2,size*2),new T.MeshBasicMaterial({map:texture,transparent:true,opacity:.28,depthWrite:false}));
  mesh.rotation.x=-Math.PI/2;scene.add(mesh);return mesh;
}











