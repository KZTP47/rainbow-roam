import './frontier-ui.css';
import {premiumClothes} from './premium-clothes.js';
import {unlockPremium} from './premium-progress.js';
import './adventure-gear.css';
import {advanceStory,followStory,signalNames,storyIndex,storyPuzzle,storyStep,validPuzzleMove} from './story-trails.js';
import {equipStock,sleepThroughNight,combatGear,protectionAmulet,protectionActive,adventureQuickSlots,ableToCarryRider,fitToRide} from './adventure-gear.js';
import './property-map.css';
import './property-walk.css';
import './property-entry.css';
import './item-tracking.css';
import './map-item-route.css';
import './town-life.css';
import './fieldbook.css';
import './festival-visual.css';
import './combat.css';
import './jewelry.css';
import './controller.css';
import './christmas.css';
import './online.css';
import './online-chat.css';
import {createChatBox} from './online-chat-ui.js';
import {createOnlineWorld,parseRoomCode} from './online.js';
import {createOnlineRequests,createPlayerMenu,onlinePanel} from './online-ui.js';
import {onlineCompanionFrame} from './online-companions.js';
import {bountyTitle,creditSharedBounty} from './combat.js';
import {christmasDate,christmasPetDays,christmasTreats,claimChristmasGift} from './christmas.js';
import {awardJewel,toggleWornJewel} from './jewelry.js';
import {jewelShortcut} from './jewel-ui.js';
import {padButton,watchGamepad} from './gamepad.js';
import {createControllerUI} from './controller-ui.js';
import {createUI} from './ui.js';
import {makeAudio} from './audio.js';
import {items,recipes,species,regions,villagers,restTimes,newGame,canAfford,recipeAvailable,questReady,regionAt} from './content.js';

import {sideConversations} from './dialogue.js';
import {wardrobe,defaultLook,supportsFacialHair,normalizeLook} from './wardrobe.js';
import {atlas,homeland,houses,spells} from './horizons.js';
import {loadGame,saveGame,readSaveFile,downloadSave,normalizeSave,selectSaveSlot,selectedSaveSlot} from './save-files.js';
import {offerCompanion} from './companion-capture.js';
import {currentFriend,evolveFriend,selectFriendAppearance,friendStage,friendForm} from './evolutions.js';
import {breedPet,catchWildPet,playPetTurn,startPetBattle,startWildPetBattle} from './pet-club.js';
import {acceptEpic,availableBuildPieces,epicContacts,epicGather,epicProgress,epicQuests,epicRune,epicSurvey,epicTalk,
  isRouteKeepsake,routeCollections,routeFriendHomes,routeItemDetails} from './route-epics.js';
import {home,currencies,cropFood,extensions,workHomestead,gardenExit,propertyArea,propertyArrival,nearHomestead,wizardTowerPoint} from './homestead.js';
import {makeHomestead} from './homestead-art.js';
import {marketAtPlace,transact} from './market.js';
import {trackingDistance} from './item-tracking.js';
import {canTrackFriend,mapDestination,trackingSelection} from './quest-tracking.js';
import {townServices,townServiceAt} from './town-data.js';
import {caches,kitchen,markTownVisit,takeBlessing,townLifeAction} from './town-life.js';
import {ownsGameWindow,onGameWindowClose} from './game-window.js';
import {spirehavenCitizens} from './silverrun.js';
import {dialFaces,roomPoint,turnStarDial} from './spirehaven-rooms.js';
import {wards,wardPetPoint} from './city-wards.js';
import {createTrailGames,friendHabitats} from './town-trails.js';
import {answerRoomActivity} from './regional-interiors.js';
import {dungeonEntrances,dungeonLayout,enterDungeon} from './dungeons.js';
import {isSoutheast} from './southeast.js';
import {advanceSoutheastActivity,recordSoutheastGame,southeastLife} from './southeast-life.js';
import {southeastGameNames} from './southeast-games.js';
import {vowbellRealm,vowbellPlaces,vowbellLanterns,weddingRing,weddingVenue,normalizeVows} from './vowbell.js';
import {vowbellWeddingPanel,vowbellTrailPanel} from './vowbell-ui.js';
import {playVowbellCeremony} from './vowbell-ceremony.js';
import {kartTracks} from './kart-data.js';
import {toggleWeddingRing} from './vowbell-ring.js';

let saveSlot=selectedSaveSlot(),soloBackup=null,onlineTransition=false,onlineGeometry='',onlineCheckpointAt=0,visitLastPosition=null;
const visitSave=saveSlot==='visit'?loadGame('visit'):null;
if(!visitSave)saveSlot='solo';
const loaded=visitSave??loadGame();
const state=loaded??newGame();
const app=document.querySelector('#app');
const audio=makeAudio(()=>state.sound,()=>({realm:state.realm,dungeon:state.dungeons.active}));
const buildTypes=Object.keys(recipes).filter(id=>recipes[id].build);
const currentRegion={id:'village'};
let season=christmasDate();
const keyPanels={i:'bag',c:'companions',k:'craft',j:'journal',m:'map',o:'wardrobe',
  p:'care',t:'spells',v:'atlas',l:'market',u:'homestead',y:'bounties',n:'activities'};
const motionKeys=new Set(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','shift']);
const travelPoints={village:[0,10],grove:[-24,-10],lake:[14,-6],ridge:[29,-41],fields:[-5,29]};
const propertyView=()=>propertyArea(state.player,state.realm,state.homestead);
let world,createWorld,active=false,building=false,starting=false,importing=false,propertyEntry=propertyView();
let dungeonCleanup=null,dungeonInput=null,dungeonLoading=false,physicalHome=false,autoPropertyView=null;
let puzzleSession=null,puzzleTimer=null;
let saveMode,petBattle=null,wildEncounter=null,wildTurn=false;
let southeastVisit=null;
let vowCeremony=null;
let kartHub=null,kartOpening=false;
let sharedRace=null;
const ui=createUI(app,state,{start,action,mapHeight:(realm,x,z)=>world?.mapHeight(realm,x,z),
  kartPortals:realm=>realm===state.realm?world?.kartPortalPoints()??[]:[],
  drawGarment:(canvas,id,back)=>world?.drawGarment(canvas,id,back),
  drawOutfit:(canvas,framing,preview)=>world?.drawOutfit(canvas,framing,preview),sproutPicture:spec=>world?.sproutPicture(spec),
  walkRenderer:()=>world?.renderer,propertyPreview:view=>world?.propertyPreview(view),
  furniturePicture:gift=>world?.furniturePicture(gift),
  trackingJourney:()=>world?.trackingJourney(),southeastWork:()=>world?.southeastWork(),activityContext,importFile,
  onlineView:detail=>onlinePanel(online.describe(),{items,stock:state.inventory,tradable:onlineTradable,
    initialCode:initialRoom,tradePeer:detail?.tradePeer,marriage:state.vows.marriage}),
  weddingView:venue=>vowbellWeddingPanel(venue,state,online.describe(),online.weddingGuests()),
  weddingTrailView:()=>vowbellTrailPanel(state.vows.trail),
  onlineSubmit},Boolean(loaded));
const controller=createControllerUI(app);
const initialInvite=parseRoomCode(location.hash);
const initialRoom=initialInvite?initialInvite.id+(initialInvite.invite?'.'+initialInvite.invite:''):'';
const worldKeys=['homestead','blocks','harvested','roomActivities','dungeons','spirehaven','trails'];
const profileKeys=['inventory','wallet','look','companions','active','care','petXP','styleSpoils','evolutions','friendAppearances',
  'petClub','combatGear','protectionOn','jewelry','wornJewels','rideHotbar','bonds','christmas','onlineTrade','vows','kart'];
const dungeonIds=new Set(dungeonEntrances.map(entry=>entry.id));
const onlineTradable=id=>typeof id==='string'&&id!==weddingRing&&Object.hasOwn(items,id);
const onlineView=()=>dungeonInput??world;
const hasVisit=()=>saveSlot==='visit';
let onlineProfile;
function profileId(){
  if(onlineProfile)return onlineProfile;
  const key='rainbowRoam.onlineProfile';
  try{
    const stored=localStorage.getItem(key);
    if(stored&&/^[a-zA-Z0-9_-]{1,80}$/.test(stored))return onlineProfile=stored;
  }catch {}
  onlineProfile=crypto.randomUUID();
  try{localStorage.setItem(key,onlineProfile);}catch {}
  return onlineProfile;
}
const scopeKey=frame=>frame?.dungeon?frame.dungeon+'/'+frame.depth+(frame.diving?'/diving':''):frame?.realm;
const captureWorld=()=>({...Object.fromEntries(worldKeys.map(key=>[key,state[key]])),realm:state.realm,time:Math.floor(state.time*4)/4});

function onlineFrame(){
  const frame=onlineView()?.onlineFrame?.();
  if(!frame||dungeonLoading)return null;
  const dungeon=dungeonInput?state.dungeons.active:null;
  return {...frame,realm:state.realm,dungeon,depth:dungeon?frame.depth??0:0,look:state.look,
    pet:onlineCompanionFrame(state,frame.companionPose),bounty:state.bounties.target,
    protected:protectionActive(state),health:frame.health??state.health,belowDeck:state.player.belowDeck};
}

function validOnlinePlace(frame){
  if(typeof frame.realm!=='string'||!Object.hasOwn(atlas,frame.realm))return false;
  if(frame.dungeon===null||frame.dungeon===undefined)return true;
  return dungeonIds.has(frame.dungeon)&&Number.isInteger(frame.depth)&&frame.depth>=0&&frame.depth<=12&&
    Boolean(dungeonLayout(frame.dungeon,frame.depth));
}

function sharedBattleSnapshot(){
  return dungeonInput?dungeonInput.onlineEnemy():world?.onlineEncounters()??null;
}

function savedOnlineEnemy(){
  const frame=onlineFrame(),enemy=sharedBattleSnapshot();
  if(frame&&(hasVisit()||online.role()==='host'||state.onlineEncounter))state.onlineEncounter=enemy?{
    kind:frame.dungeon?'dungeon':'surface',scope:scopeKey(frame),snapshot:enemy
  }:null;
}

function restoreOnlineEnemy(){
  if(state.onlineEncounter?.scope===scopeKey(onlineFrame())){
    onlineView()?.setOnlineEnemy?.(state.onlineEncounter.snapshot);
  }
}

function checkpointVisit(){
  if(!hasVisit()||onlineTransition)return;
  if(!dungeonInput)visitLastPosition={...state.player};
  if(Date.now()-onlineCheckpointAt<1800)return;
  onlineCheckpointAt=Date.now();
  persist(false);
}

async function applyVisitSnapshot(snapshot,arrival,enemy,joining=false){
  if(!validOnlinePlace(arrival))throw new Error('The host sent an unknown map.');
  const current=onlineFrame();
  const relocate=joining||scopeKey(current)!==scopeKey(arrival);
  const sceneGeometry=JSON.stringify([snapshot.homestead,snapshot.blocks]);
  if(!relocate&&sceneGeometry===onlineGeometry){
    if(Number.isFinite(snapshot.time))state.time=Math.min(23.99,Math.max(0,snapshot.time));
    if(enemy!==undefined)onlineView()?.setOnlineEnemy?.(enemy);
    return;
  }
  if(onlineTransition)throw new Error('Another map change is still finishing.');
  onlineTransition=true;
  const previous={...state};
  const previousWorld=world;
  const cameFrom=saveSlot;
  let nextWorld,swapped=false;
  try{
    if(joining&&!hasVisit()){
      persist(false);
      soloBackup=structuredClone(state);
    }
    const patch=Object.fromEntries(worldKeys.filter(key=>Object.hasOwn(snapshot,key)).map(key=>[key,snapshot[key]]));
    const surface=relocate&&!arrival.dungeon;
    const player=surface?{x:arrival.x,z:arrival.z,yaw:arrival.yaw,belowDeck:arrival.belowDeck}:state.player;
    const transit=surface&&arrival.transit?{mode:arrival.transit,y:arrival.y}:surface?null:state.transit;
    const incoming=normalizeSave({...state,...patch,player,transit,
      realm:relocate?arrival.realm:state.realm,time:joining?snapshot.time:state.time});
    if(!relocate)incoming.dungeons=state.dungeons;
    if(relocate&&!arrival.dungeon)incoming.dungeons.active=null;
    if(joining||relocate)incoming.riding=null;
    if(arrival.dungeon&&relocate){
      const expedition=incoming.dungeons.expeditions[arrival.dungeon];
      if(!expedition)throw new Error('The host sent an incomplete dungeon.');
      incoming.dungeons.active=arrival.dungeon;
      expedition.depth=arrival.depth;
      if(arrival.diving)expedition.diving=true;
      const floor=arrival.diving?expedition.reef:arrival.depth?expedition.floors?.[arrival.depth]:expedition;
      if(!floor)throw new Error('The host sent an unknown dungeon floor.');
      floor.position={x:arrival.x,z:arrival.z,yaw:arrival.yaw};
      incoming.dungeons.health=joining?100:state.dungeons.health;
    }
    Object.assign(state,incoming);
    if(!dungeonInput||relocate){
      nextWorld=mountWorld();
      world=nextWorld;
      swapped=true;
      world.setActive(true);world.resetCamera();
    }
    saveSlot='visit';
    if(relocate&&state.dungeons.active){
      await openDungeon(state.dungeons.active,{resume:true});
      if(!dungeonInput?.onlineFrame?.())throw new Error('The shared dungeon could not open.');
    }else if(relocate&&dungeonCleanup){
      dungeonCleanup();dungeonCleanup=null;
      app.classList.remove('dungeon-mode');
    }
    if(swapped)previousWorld?.destroy();
    onlineGeometry=sceneGeometry;
    physicalHome=true;
    propertyEntry=propertyView();
    if(!dungeonInput){
      currentRegion.id=regionAt(state.player.x,state.player.z,state.realm);
      world.setPaused(Boolean(ui.opened&&ui.opened!=='online'));
    }
    if(enemy!==undefined)onlineView()?.setOnlineEnemy?.(enemy);
    selectSaveSlot('visit');
    if(joining)menu(null);
    savedOnlineEnemy();persist(false);
  }catch(error){
    Object.assign(state,previous);
    saveSlot=cameFrom;
    if(swapped){nextWorld.destroy();world=previousWorld;}
    throw error;
  }finally{onlineTransition=false;}
}

async function returnOriginalWorld(){
  if(!hasVisit()||onlineTransition||online.describe().phase!=='offline')return;
  const original=loadGame('solo')??soloBackup;
  if(!original){ui.toast('Original world unavailable','Your local visit is still open.','compass');return;}
  savedOnlineEnemy();persist(false);
  const prior={...state},oldWorld=world;
  const profile=Object.fromEntries(profileKeys.map(key=>[key,state[key]]));
  onlineTransition=true;
  try{
    Object.assign(state,normalizeSave({...original,...profile,onlineEncounter:null}));
    const replacement=mountWorld();
    dungeonCleanup?.();dungeonCleanup=null;
    app.classList.remove('dungeon-mode');
    world=replacement;oldWorld?.destroy();
    saveSlot='solo';selectSaveSlot('solo');onlineGeometry='';
    propertyEntry=propertyView();physicalHome=false;
    currentRegion.id=regionAt(state.player.x,state.player.z,state.realm);
    world.setActive(true);menu(null);
    if(state.dungeons.active)await openDungeon(state.dungeons.active,{resume:true});
    persist();ui.refresh();
  }catch(error){
    Object.assign(state,prior);
    console.error(error);
    ui.toast('Could not open your original world','Your visit was saved.','compass');
  }finally{onlineTransition=false;}
}

function tradeData(){
  return state.onlineTrade??={pending:{},completed:{},decisions:{}};
}

function finishOnlineTrade(id,commit){
  const trade=tradeData();
  const pending=trade.pending[id];
  if(!pending||trade.completed[id])return false;
  if(commit)gain(pending.want,pending.wantCount);
  else gain(pending.give,pending.giveCount);
  trade.completed[id]=commit?'commit':'abort';
  delete trade.pending[id];
  persist();ui.refresh();return true;
}

const online=createOnlineWorld({
  frame:onlineFrame,validPlace:validOnlinePlace,cleanLook:normalizeLook,
  canConnect:()=>active&&!importing&&!dungeonLoading&&!onlineTransition&&!state.transit,
  canInvade:frame=>frame.grounded&&!frame.transit&&frame.realm!==vowbellRealm,
  canFight:(from,to)=>onlineView()?.onlineLineOfSight?.(to,from)??false,
  spawn(frame,role,occupied){
    if(frame.dungeon){
      if(role==='invader'){
        for(const [x,z] of [[5,0],[-5,0],[0,5],[0,-5],[4,4],[-4,-4]]){
          const possible=dungeonInput?.onlineSpawn?.({...frame,x:frame.x+x,z:frame.z+z},role);
          if(possible&&Math.hypot(possible.x-frame.x,possible.z-frame.z)>3&&
            !occupied.some(peer=>Math.hypot(possible.x-peer.x,possible.z-peer.z)<1.25))return possible;
        }
      }
      return dungeonInput?.onlineSpawn?.(frame,role)??null;
    }
    return world?.onlineSpawn?.(frame,role,occupied)??null;
  },
  captureWorld,
  enterWorld:(snapshot,frame,enemy)=>applyVisitSnapshot(snapshot,frame,enemy,true),
  syncSharedWorld:(snapshot,frame,enemy)=>applyVisitSnapshot(snapshot,frame,enemy),
  continueOffline(){
    savedOnlineEnemy();persist();
  },
  enemy:sharedBattleSnapshot,
  setEnemy:enemy=>onlineView()?.setOnlineEnemy?.(enemy),
  remoteAttack:(peer,kind,encounter)=>onlineView()?.onlineAttack?.(peer,kind,encounter),
  takeDamage:(amount,source,encounter)=>onlineView()?.onlineHit?.(amount,source,encounter),
  reward(id,kind,details){
    const rewards={invasion:40,defense:25,'co-op':8};
    const amount=rewards[kind],trade=tradeData();
    if(!amount||Object.hasOwn(trade.completed,id))return;
    trade.completed[id]='reward';
    state.wallet.coins+=amount;
    const bounty=kind==='co-op'?creditSharedBounty(state,details?.bandit,details?.mode):null;
    ui.toast(bounty?.grandPrize?bountyTitle:bounty?'Bounty captured':kind==='co-op'?'Co-op reward':
      kind==='invasion'?'Invasion won':'Invasion repelled',
      bounty?.grandPrize?'All bounties captured':bounty?bounty.name+' · +'+(bounty.coins+amount)+' Suncoins':'+'+amount+' Suncoins','sword');
    persist();ui.refresh();
  },
  tradable:onlineTradable,hasItems:(id,count)=>(state.inventory[id]??0)>=count,profile:profileId,
  pendingTrades:host=>Object.keys(tradeData().pending).filter(id=>tradeData().pending[id].host===host),
  rememberTrade(id,profiles,result){
    const history=tradeData().decisions??={};
    history[id]={profiles,result};
    const ids=Object.keys(history);
    if(ids.length>180)delete history[ids[0]];
    if(persist(false))return true;
    delete history[id];return false;
  },
  tradeDecision(id,profile){
    const decision=tradeData().decisions?.[id];
    return decision?.profiles.includes(profile)?decision.result:null;
  },
  prepareTrade(packet,host){
    const trade=tradeData(),{id,give,giveCount,want,wantCount}=packet;
    if(trade.completed[id]||trade.pending[id]||(state.inventory[give]??0)<giveCount)return false;
    state.inventory[give]-=giveCount;
    trade.pending[id]={give,giveCount,want,wantCount,host};
    if(persist(false))return true;
    delete trade.pending[id];state.inventory[give]+=giveCount;return false;
  },
  finishTrade:finishOnlineTrade,hasVisit,
  racing:{eligible:canEnterOnlineRace,progress:()=>state.kart},
  wedding:{
    eligible:()=>active&&!onlineTransition&&!vowCeremony&&!sharedRace&&!state.vows.marriage&&!state.vows.pending&&state.inventory[weddingRing]>0,
    pending:()=>state.vows.pending,
    reserve(record,host){
      const {pending}=normalizeVows({pending:{...record,host}});
      if(!pending||state.vows.marriage||state.vows.pending||!(state.inventory[weddingRing]>0))return false;
      state.vows.pending=pending;
      state.inventory[weddingRing]--;
      if(persist(false)==='browser')return true;
      state.vows.pending=null;gain(weddingRing,1);persist(false);
      return false;
    },
    saveDecision(id,members){
      const previous=state.vows.decisions;
      state.vows.decisions=normalizeVows({decisions:{...previous,[id]:{members}}}).decisions;
      if(state.vows.decisions[id]&&persist(false)==='browser')return true;
      state.vows.decisions=previous;persist(false);return false;
    },
    findDecision:(id,profile)=>Object.hasOwn(state.vows.decisions,id)
      ?state.vows.decisions[id].members.find(member=>member.profile===profile)?.record:undefined,
    finish(id,record){
      const pending=state.vows.pending;
      if(pending?.id!==id)return false;
      const {marriage}=normalizeVows({marriage:record});
      if(record&&(!marriage||!['id','partner','venue','date','name'].every(key=>pending[key]===marriage[key])))return false;
      const alreadyWearing=state.look.weddingRing===true;
      state.vows.pending=null;
      if(marriage){
        state.vows.marriage=marriage;state.look.weddingRing=true;
      }
      else gain(weddingRing,1);
      if(persist(false)==='browser'){
        if(marriage&&!alreadyWearing)world?.updateOutfit();
        return marriage;
      }
      state.vows.pending=pending;state.vows.marriage=null;
      if(!alreadyWearing)delete state.look.weddingRing;
      if(!record)state.inventory[weddingRing]--;
      persist(false);return false;
    },
    celebrate(record,spouseLook,ownName){
      if(!active)return;
      menu(null);
      world.setPaused(true);
      vowCeremony=playVowbellCeremony(app,{record,ownName,ownLook:state.look,spouseLook:{...(spouseLook??defaultLook),weddingRing:true},
        theme:vowbellPlaces[record.venue].theme,play:kind=>audio.play(kind),onDone(){
          vowCeremony=null;world?.setPaused(Boolean(ui.opened));controller.reset();
          ui.toast('Wedding recorded','You married '+record.name+' on Vowbell Island.','heart');
        }});
    }
  },
  notice:(title,detail)=>ui.toast(title,detail,'compass'),
  arrival:entry=>onlineRequests.arrival(entry),
  chatChanged:()=>worldChat.read(true),
  changed(){
    const room=online.describe();
    onlineRequests.update(room);
    worldChat.update(room);
    if(playerMenu.selected()&&!online.peers().some(peer=>peer.id===playerMenu.selected()))playerMenu.close();
    if(ui.opened==='online'||ui.opened==='wedding')ui.refresh();
    void syncOnlineRace();
  }
});

const playerMenu=createPlayerMenu(app,choosePlayerAction);
const onlineRequests=createOnlineRequests(app,items,action);
const worldChat=createChatBox(app,online.chat,()=>{
  world?.clearKeys();world?.setGamepad(null);dungeonInput?.clearKeys();padGuard(null);
});

function peerNearBattle(peer){
  if(scopeKey(peer)!==scopeKey(onlineFrame()))return false;
  if(!dungeonInput)return Boolean(world?.peerBattle(peer));
  return dungeonInput.onlineEnemy().enemies.some(foe=>foe.hp>0&&Math.hypot(foe.x-peer.x,foe.z-peer.z)<16);
}

function openPlayerMenu(id,event){
  if(!id||ui.opened)return false;
  const room=online.describe();
  const peer=room.peers.find(player=>player.id===id);
  if(!peer)return false;
  const actions=[];
  if(peer.role==='invader'||room.role==='invader'){
    if(peer.role!==room.role)actions.push(['attack','Attack']);
  }else{
    if(peerNearBattle(peer))actions.push(['join-battle','Join battle']);
    if(online.weddingGuests().some(guest=>guest.id===id))actions.push(['wedding','Invite to a wedding']);
    actions.push([room.trade?.from===id?'accept-trade':'trade',room.trade?.from===id?'Review trade offer':'Trade']);
    if(room.duel?.opponent===id)actions.push(['stop','End duel']);
    else if(room.incomingDuel?.from===id)actions.push(['accept','Accept duel'],['decline','Decline duel']);
    else if(!room.duel&&!room.incomingDuel&&!room.challengePending)actions.push(['challenge','Challenge to duel']);
    if(!room.racing?.lobby&&canEnterOnlineRace())actions.push(['race','Challenge to a 1v1 race']);
    actions.push(['follow',room.following===id?'Stop following':'Follow']);
  }
  return playerMenu.open(peer,actions,event.clientX,event.clientY);
}

function choosePlayerAction(command,id){
  switch(command){
    case 'join-battle':{
      const peer=online.peers().find(player=>player.id===id);
      if(!peer||!peerNearBattle(peer)){
        ui.toast('Battle ended','That player is no longer near a battle.','sword');
        return;
      }
      if(!dungeonInput)world.selectBattle(world.peerBattle(peer));
      if(online.following()!==id)online.follow(id);
      ui.toast('Joining battle',dungeonInput?'Close in and use your Blade or Arc bolt.':'Close in and use Strike or Bow.','sword');
      return;
    }
    case 'trade':{
      menu('online',{tradePeer:id});
      const form=document.querySelector('[data-online-form="trade"]');
      form?.scrollIntoView({block:'nearest'});
      form?.querySelector('[name="give"]')?.focus({preventScroll:true});
      return;
    }
    case 'accept-trade':{
      menu('online',{tradePeer:id});
      const offer=document.querySelector('[data-online-incoming-trade]');
      offer?.scrollIntoView({block:'nearest'});
      offer?.querySelector('button')?.focus({preventScroll:true});
      return;
    }
    case 'challenge':online.requestDuel(id);return;
    case 'race':online.race('duel',id);openRaceLobby();return;
    case 'wedding':online.requestWedding(id);return;
    case 'accept':online.respondToDuel(true);return;
    case 'decline':online.respondToDuel(false);return;
    case 'stop':online.stopDuel();return;
    case 'follow':online.follow(id);return;
    case 'attack':
      if(!online.pvpAttack('attack',id))ui.toast('Move closer','Get within reach to attack this player.','sword');
      return;
  }
}

function onlineSubmit(form,fields,verb){
  if(form.dataset.onlineForm==='connect'){
    if(verb==='host')void online.host(fields.get('name'));
    else void online.join(fields.get('code'),fields.get('name'),verb);
  }else if(form.dataset.onlineForm==='trade'){
    online.propose(fields.get('peer'),{give:fields.get('give'),want:fields.get('want'),
      giveCount:Number(fields.get('giveCount')),wantCount:Number(fields.get('wantCount'))});
  }
}

function canEnterOnlineRace(){
  return Boolean(active&&world&&ownsGameWindow()&&!onlineTransition&&!importing&&!dungeonLoading&&!dungeonCleanup&&
    !state.transit&&!building&&!world.inCombat()&&!vowCeremony&&!kartOpening&&!kartHub&&!sharedRace);
}
function openRaceLobby(){
  if(sharedRace)return;
  menu('online');
  const section=document.querySelector('#online-race-title');
  section?.scrollIntoView({block:'nearest'});
  section?.focus({preventScroll:true});
}
function disposeOnlineRace(){
  if(!sharedRace)return;
  const {view,dialog,releaseMusic}=sharedRace;sharedRace=null;
  worldChat.mount();
  view?.destroy();dialog?.close();dialog?.remove();releaseMusic();
  world?.clearKeys();
  world?.setPaused(Boolean(ui.opened)||Boolean(dungeonCleanup)||Boolean(vowCeremony));
  controller.reset();
}
async function syncOnlineRace(){
  const session=online.raceSession();
  if(!session){disposeOnlineRace();return;}
  if(sharedRace?.id===session.id)return;
  if(!canEnterOnlineRace()){online.race('leave');return;}
  const lock=sharedRace={id:session.id,dialog:null,view:null,releaseMusic:audio.holdWorldMusic()};
  menu(null);world.clearKeys();world.setPaused(true);
  try{
    const {mountKartRace}=await import('./kart-view.js');
    if(sharedRace!==lock||online.raceSession()?.id!==session.id)return;
    const dialog=document.createElement('dialog');lock.dialog=dialog;
    dialog.className='kart-shell is-racing';
    dialog.setAttribute('aria-label','Online kart race');
    dialog.addEventListener('cancel',event=>event.preventDefault());
    app.append(dialog);dialog.showModal();
    lock.view=mountKartRace(dialog,kartTracks[session.track],session.client.state.player.design,
      {raceClient:session.client,raceOutput:audio.raceOutput,inputBlocked:worldChat.editing,speechPreview:online.chat.preview,
        onResult(){},onExit:()=>online.race('leave')});
    worldChat.mount(dialog);
    requestAnimationFrame(()=>{if(sharedRace===lock)online.race('ready');});
  }catch(error){
    console.error(error);
    if(sharedRace===lock){
      online.race('leave');
      disposeOnlineRace();
      ui.toast('Race unavailable','The track could not open.','compass');
    }
  }
}

async function copyOnline(value,title){
  if(!value)return;
  try{
    await navigator.clipboard.writeText(value);
    const status=document.querySelector('[data-online-copy-status]');
    const fallback=document.querySelector('[data-online-copy-fallback]');
    if(status)status.textContent=title+'.';
    if(fallback)fallback.hidden=true;
    ui.toast(title,'Ready to share.','compass');
  }
  catch{
    const fallback=document.querySelector('[data-online-copy-fallback]');
    const status=document.querySelector('[data-online-copy-status]');
    if(!fallback)return;
    const input=fallback.querySelector('input');
    fallback.hidden=false;input.value=value;input.focus();input.select();
    if(status)status.textContent='Clipboard unavailable. Copy the selected text.';
  }
}

setInterval(()=>{
  if(!active)return;
  online.tick();
  if(online.isRemote())checkpointVisit();
},95);

const trailGames=createTrailGames(state,{menu,persist,play:kind=>audio.play(kind),inside:()=>world?.insideRoom()});

function persist(show=true) {
  if(!ownsGameWindow()) return null;
  if(!onlineTransition)savedOnlineEnemy();
  const previous=saveMode;
  const wardrobeRewards=unlockPremium(state);
  saveMode=saveGame(state,saveSlot);
  if(show&&wardrobeRewards.length){
    ui.toast(wardrobeRewards.length===1?'Premium garment unlocked':wardrobeRewards.length+' premium garments unlocked',
      wardrobeRewards.length===1?wardrobeRewards[0].name:'See Wardrobe → Premium','shirt');
    if(ui.opened==='wardrobe'||ui.opened==='bag')ui.refresh();
  }
  if(show||previous!==saveMode) ui.saveStatus(saveMode);
  return saveMode;
}
function gain(id,amount) {state.inventory[id]=(state.inventory[id]??0)+amount;}

function regionReached(id) {
  currentRegion.id=id;
  const place=regions[id];
  if(place.discoverWithin&&Math.hypot(state.player.x-place.x,state.player.z-place.z)>place.discoverWithin) return;
  const stamp=markTownVisit(state,id);
  if(stamp){ui.toast(stamp,regions[id].name,'compass');persist();}
  if(!state.discoveries.includes(id)) {
    state.discoveries.push(id);
    state.wallet.coins+=4;
    ui.toast(regions[id].name,'Discovered · +4 Suncoins','pin');
    audio.play('travel');persist();
  }
}
async function start() {
  if(starting||importing) return;
  starting=true;
  const button=document.querySelector('#start');
  button.setAttribute('aria-busy','true');
  audio.unlock();
  if(!world) {
    try {
      ({createWorld}=await import('./world.js'));
      world=mountWorld();
    } catch(error) {
      console.error(error);
      ui.error('Rainbow Roam needs a browser with WebGL 2. Try enabling graphics acceleration and reloading.');
      starting=false;
      button.removeAttribute('aria-busy');
      return;
    }
  }
  active=true;starting=false;
  button.removeAttribute('aria-busy');
  ui.setSaveAvailable();ui.showGame(true); world.setActive(true); world.setPaused(false);
  if(state.dungeons.active) await openDungeon(state.dungeons.active,{resume:true});
  restoreOnlineEnemy();
  persist(); ui.refresh();
  if(initialRoom)menu('online');
}

async function openDungeon(id,{atTower=false,resume=false}={}){
  if(online.isRemote()&&!onlineTransition&&!resume){
    ui.toast('Your host leads the party','Enter dungeons together from the host’s world.','compass');return;
  }
  if(dungeonLoading||!dungeonEntrances.some(entry=>entry.id===id)) return;
  const before=structuredClone(state.dungeons),beforeRiding=state.riding;
  dungeonLoading=true;
  menu(null);world.setPaused(true);
  const host=document.createElement('section');
  host.className='dungeon-host dungeon-loading';
  app.append(host);
  try{
    const {mountDungeon}=await import('./dungeon-view.js');
    state.riding=null;
    if(!resume) enterDungeon(state,id,{atTower});
    if(state.dungeons.active!==id) throw new Error('Dungeon destination is unavailable.');
    const unmount=mountDungeon(host,state,{
      online,onOnline:()=>action('online'),onOnlinePlayer:openPlayerMenu,onlineOpen:()=>ui.opened==='online',
      chatOpen:worldChat.editing,
      save:persist,onBefriend:bond,onStory:(token)=>advanceTrail(token,'dungeon'),
      southeastOpen:()=>Boolean(ui.opened),
      onSoutheast:(life,person)=>person?talkSoutheast(life,person):showSoutheastActivity(life),
      onExit:()=>leaveDungeon(),
      onTravel:target=>{if(target==='home') leaveDungeon(true);else if(state.dungeons.towers[target]) openDungeon(target,{atTower:true});}
    });
    dungeonCleanup?.();
    dungeonInput=unmount;
    dungeonCleanup=()=>{unmount();host.remove();dungeonInput=null;};
    app.classList.add('dungeon-mode');
    host.classList.remove('dungeon-loading');
    host.querySelector('[tabindex="-1"]')?.focus({preventScroll:true});
    if(!resume) audio.play('travel');
    persist();
  }catch(error){
    host.remove();Object.assign(state.dungeons,before);state.riding=beforeRiding;
    if(!dungeonCleanup){
      world.setPaused(false);
      ui.toast('The passage could not open','Your progress on the surface was kept.','compass');
    }
    console.error('Dungeon could not open',error);
  }finally{dungeonLoading=false;}
}

function leaveDungeon(goHome=false){
  if(dungeonLoading||!dungeonCleanup) return;
  if(online.isRemote()&&!onlineTransition){
    ui.toast('Your host leads the party','Use Online to continue offline here.','compass');return;
  }
  const cave=dungeonEntrances.find(entry=>entry.id===state.dungeons.active);
  if(!cave||goHome&&!state.homestead.extensions.wizardTower) return;
  const angle=cave.yaw??0;
  const [x,z]=goHome?wizardTowerPoint:[cave.x+Math.sin(angle)*2.62,cave.z+Math.cos(angle)*2.62];
  const realm=goHome?homeland:cave.realm,yaw=goHome?0:(cave.yaw??0)+Math.PI;
  const before={realm:state.realm,player:state.player,transit:state.transit};
  Object.assign(state,{realm,player:{x,z,yaw},transit:null});
  if(before.realm!==realm){
    let destination;
    try{destination=mountWorld();}
    catch(error){Object.assign(state,before);console.error(error);return;}
    world.destroy();world=destination;
  }
  state.dungeons.active=null;state.dungeons.flare=0;
  dungeonCleanup();dungeonCleanup=null;
  world.updateOutfit();
  app.classList.remove('dungeon-mode');
  physicalHome=goHome;propertyEntry=propertyView();
  regionReached(regionAt(x,z,state.realm));
  world.setActive(true);world.setPaused(false);
  ui.refresh();audio.play('travel');persist();
}
function crossRealm(realm,player,transit,held,view){
  if(online.isRemote()&&!onlineTransition){
    if(visitLastPosition)Object.assign(state.player,visitLastPosition);
    world.clearKeys();
    return;
  }
  const previous=world;
  state.realm=realm;state.player=player;state.transit=transit;
  world=mountWorld();
  previous.destroy();
  building=false;ui.renderBuild(false,false);
  world.setActive(true);world.resume(held,view);
  persist();
}

function inspectProperty(player,realm){
  const entered=propertyArea(player,realm,state.homestead), previous=propertyEntry;
  propertyEntry=entered;
  if(!nearHomestead(state)) physicalHome=false;
  if(!physicalHome&&(entered==='house'||entered==='garden')&&entered!==previous&&state.homestead.owned&&!ui.opened){
    menu('homestead',entered);autoPropertyView=entered;
  }
}

function mountWorld() {
  const mounted=createWorld(ui.view,state,{
    online,onOnlinePlayer:openPlayerMenu,
    region:regionReached,cross:crossRealm,inspectProperty,trackingTrail:ui.trackingTrail,
    cacheAt(player,realm){
      const entry=caches[state.townLife.chart];
      return entry?.realm===realm&&Math.hypot(player.x-entry.x,player.z-entry.z)<2.6
        ?{kind:'treasure',id:state.townLife.chart,label:'Search for the buried cache',hint:entry.name}:null;
    },
    makeHomestead:(scene,realm,height)=>makeHomestead(scene,realm,height,state),
    relayTimeout(){ui.toast('The lanterns dimmed','Return to the market lantern to try again.','sparkles');},
    southeastLanded(){persist();},
    southeastFlight(gate,count){
      audio.play(gate===count?'success':'gather');
      ui.toast(gate===count?'The sail crew waves you in':'Wind hoop '+gate+' of '+count,
        gate===count?'Land on the dune grass and talk to the landing crew.':'Follow the next pennant.','wind');
    },
    combatReport({title,detail,icon}){ui.toast(title,detail,icon);ui.refresh();persist();},
    update(candidate,elapsed,landing,room){
      ui.update(currentRegion.id,candidate,state.time,elapsed,landing,room,world?.storyTarget(),
        state.rideHotbar&&world?.canRide(state.active));
    },
    aim:ui.setReticle,wildEncounter:meetWildPet,
    place:placeBlock,remove:removeBlock,
    lost(value){
      world?.setLost(value);
      document.querySelector('#game-alert').hidden=!value;
      if(value) ui.error('Graphics paused. Waiting for your browser to restore the world.');
    },
    blockError(text){ui.toast(text,'','hammer');}
  });
  mounted.setChristmasActive(christmasDate().active);
  mounted.syncTracking();
  return mounted;
}

function travel(id,allowUndiscovered=false,arrival=null,heading=null) {
  if(online.isRemote()&&!onlineTransition){
    ui.toast('Your host leads the party','The world moves when the host travels.','compass');return;
  }
  const destination=regions[id];
  if(!destination||(!allowUndiscovered&&id!=='vowbellQuay'&&!state.discoveries.includes(id))) return;
  const realm=destination.realm??homeland;
  const [x,z]=arrival??travelPoints[id]??destination.travel;
  const yaw=heading??destination.yaw??0;
  const previousTransit=state.transit;
  const previousRide=state.riding;
  state.transit=null;state.riding=null;
  if(realm===state.realm){
    if(!world.canWalk(x,z)) {state.transit=previousTransit;state.riding=previousRide;return;}
    Object.assign(state.player,{x,z,yaw});
    delete state.player.belowDeck;
  } else {
    const prior=world, previousRealm=state.realm, previousPosition={...state.player};
    Object.assign(state.player,{x,z,yaw});
    delete state.player.belowDeck;
    state.realm=realm;
    try { world=mountWorld(); }
    catch(error) {
      state.realm=previousRealm;state.player=previousPosition;state.transit=previousTransit;state.riding=previousRide;
      console.error(error);
      ui.toast('The voyage could not start','Your current location was kept.','compass');
      return;
    }
    prior.destroy();
    world.setActive(true);
  }
  if(building) { building=false;world.setBuild(false,state.selected);ui.renderBuild(false,false); }
  ui.clearToasts();
  regionReached(id);
  world.resetCamera();menu(null);audio.play('travel');persist();
}

function menu(id, detail) {
  playerMenu.close();
  world?.setPaused(true);
  controller.close();controller.reset();
  if(id!=='homestead') autoPropertyView=null;
  if(id!=='dialog') southeastVisit=null;
  if(id!=='storyGame'){clearTimeout(puzzleTimer);puzzleSession=null;}
  if(id!=='wildEncounter'||!detail?.battle){
    world?.closeWildArena();
    wildTurn=false;
  }
  if(id!=='petArena'&&id!=='wildEncounter') petBattle=null;
  if(id!=='wildEncounter') wildEncounter=null;
  ui.showPanel(id,detail);
  world?.setPaused(Boolean(id)||Boolean(dungeonCleanup));
}
function refresh() {
  const tracked=routeItemDetails[state.trackingItem];
  if(tracked&&tracked.role!=='material'&&state.inventory[state.trackingItem]>0){
    state.trackingItem=null;
    world?.syncTracking();
  }
  ui.refresh();
  if(state.riding!==state.active) state.riding=null;
  if(building) ui.renderBuild(true,false);
  persist();
}
function toggleBuild() {
  if(online.isRemote()){
    ui.toast('Building belongs to the host','Continue offline to build in your own copy.','hammer');return;
  }
  if(!world || !active||world.insideRoom()&&!building) return;
  if(ui.opened) {menu(null);building=true;}
  else building=!building;
  world.setBuild(building,state.selected);
  ui.renderBuild(building,false);
}
function selectPiece(type) {
  if(!buildTypes.includes(type)) return;
  state.selected=type;
  world.setBuild(building,type);
  ui.renderBuild(building,false);
  persist();
}
function placeBlock(data) {
  if(!(state.inventory[data.type]>0)) return;
  if(state.blocks.length>=800) {
    ui.toast('Your valley is full','Remove a piece to make room.','hammer');return;
  }
  gain(data.type,-1);
  state.blocks.push(data);
  state.placed[data.type]=(state.placed[data.type]??0)+1;
  world.placeBlock(data);audio.play('place');refresh();
}
function removeBlock(data) {
  const index=state.blocks.indexOf(data);
  if(index<0) return;
  state.blocks.splice(index,1); gain(data.type,1);
  world.removeBlock(data);audio.play('remove');refresh();
}
function craft(id) {
  const recipe=recipes[id];
  if(!recipe||!recipeAvailable(state,recipe)||!canAfford(state.inventory,recipe.cost)) return;
  for(const [material,count] of Object.entries(recipe.cost)) gain(material,-count);
  gain(id,recipe.count);state.crafted[id]=(state.crafted[id]??0)+recipe.count;
  ui.toast('Crafted '+items[id][0].toLowerCase(),'×'+recipe.count+' added to your satchel',items[id][1]);
  audio.play('craft');refresh();
}
function bond(id,{activate=true}={}) {
  const spec=species[id], result=offerCompanion(state,id);
  if(!result) return null;
  if(result.status==='locked'){
    ui.toast(spec.name+' is wary',!result.invited?'Open their Christmas Calendar door first.':
      'Befriend '+species[result.prerequisite].name+' first.','paw');
    return result;
  }
  if(result.status==='stock'){
    ui.toast('You’re out of '+items[result.item][0].toLowerCase(),'Gather or craft another offering.','paw');
    return result;
  }
  if(result.status==='joined'){
    if(activate) state.active=id;
    rewardRouteFriend(id,'ornament');
    rewardRouteFriend(id,'trophy');
    if(state.trackingFriend===id) clearTracking();
    ui.toast(spec.name+' joined you!','Choose who roams with you in the Field Guide.','paw');
    audio.play('success');
  } else {
    ui.toast(spec.name+' is warming up',result.progress+'/'+result.count+' trust','heart');
    audio.play('gather');
  }
  refresh();
  return result;
}
function rewardRouteFriend(id,role){
  const item=routeCollections[routeFriendHomes[id]]?.[role];
  if(!item||state.inventory[item]>0)return;
  gain(item,1);
  ui.toast(items[item][0],role==='trophy'?'Spoils from a wild battle':'A gift from your new friend',items[item][1]);
}
const nearEpic=()=>world?.nearNpc(epicContacts[state.realm]?.id);
function localSoutheastLife(){
  if(!state.dungeons.active)return southeastLife(state.realm);
  const cave=state.dungeons.active;
  return southeastLife(cave,state.dungeons.expeditions[cave]?.depth??0);
}

function southeastProgress(life){
  return state.southeastLife.activities[life.id]??0;
}

function talkSoutheast(life,npc,guide=null){
  const progress=southeastProgress(life);
  const complete=progress>=life.activity.steps.length;
  const stats=state.southeastLife.games[npc.id];
  const choices=npc.game?[{label:'Play '+southeastGameNames[npc.game],command:'southeast-play:'+npc.id}]:[];
  if(npc.game==='chess')choices.push({label:'Try a chess endgame',command:'southeast-endgame:'+npc.id});
  const questState=guide&&state.quests[guide.id];
  if(guide&&!questState)choices.push({label:guide.quest,command:'accept:'+guide.id});
  if(guide&&questState==='active'&&questReady(guide,state))choices.push({label:'Complete quest',command:'finish:'+guide.id});
  southeastVisit={life,npc};
  audio.play('talk');
  menu('dialog',{npc:guide??npc,text:guide?(questState==='done'?guide.after:guide.intro):complete?(npc.after??npc.intro):npc.intro,
    choices:choices.length?choices:null,
    note:stats?stats.wins+' wins · '+stats.draws+' draws · '+stats.losses+' losses':
      (complete?'Local activity complete':life.activity.title+' · Look for the amber work marker.'),
    button:'See you soon',command:'close'});
}

function playSoutheast(id,endgame=false){
  const visit=southeastVisit;
  if(ui.opened!=='dialog'||!ownsGameWindow()||!visit?.npc?.game||visit.npc.id!==id||
    localSoutheastLife()?.id!==visit.life.id)return;
  const {npc,life}=visit;
  const host=npc.name;
  let seed=0;
  for(const char of id)seed=(Math.imul(seed,31)+char.codePointAt(0))>>>0;
  menu('dialog',{npc,text:'',button:'Finish playing',command:'close',
    table:{game:npc.game,host,seed,difficulty:npc.difficulty,variant:endgame?'endgame':npc.variant,
      onResult(outcome){
        if(!ownsGameWindow()||southeastVisit!==visit||ui.opened!=='dialog'||localSoutheastLife()?.id!==life.id)return;
        const previous=state.southeastLife.games[id]?.wins??0;
        const scores=recordSoutheastGame(state.southeastLife,life,id,outcome);
        if(!scores)return;
        const firstWin=outcome==='win'&&!previous&&scores.wins===1;
        if(firstWin){
          state.wallet.coins+=3;
          audio.play('success');
          ui.toast('First win with '+host,'3 Suncoins','check');
        }
        persist();
      }}});
}

function showSoutheastActivity(life,feedback=null){
  if(localSoutheastLife()?.id!==life.id)return;
  const index=southeastProgress(life);
  const activity=life.activity,step=activity.steps[index];
  const npc={name:step?.label??activity.title,role:life.name,colors:['','#996c49']};
  southeastVisit={life,index};
  if(index===1&&['sunwash','trail-the-red-sail-landing'].includes(life.id)&&!world?.southeastFlightReady()){
    menu('dialog',{npc,text:'Fly through the red, blue, and golden wind hoops. The windsocks mark the climb. Return here after passing all three.',
      note:'Launch with F, the flight button, or the controller flight control.',button:'Back to the dunes',command:'close'});
    return;
  }
  menu('dialog',{npc,text:step?(index===0?activity.intro+' '+step.text:step.text):activity.done,
    note:feedback??(step?activity.title+' · '+(index+1)+' of '+activity.steps.length:null),
    choices:step?.choices.map((choice,i)=>({label:choice.label,command:'southeast-step:'+i})),
    button:'Close',command:'close'});
}

function answerSoutheast(value){
  const visit=southeastVisit;
  if(ui.opened!=='dialog'||!ownsGameWindow()||!visit?.life||!Number.isInteger(visit.index))return;
  const cave=state.dungeons.active;
  const realm=cave??state.realm,depth=cave?state.dungeons.expeditions[cave]?.depth??0:0;
  if(localSoutheastLife()?.id!==visit.life.id)return;
  const result=advanceSoutheastActivity(state.southeastLife,realm,depth,visit.index,Number(value));
  if(!result)return;
  if(result.status==='wrong'){showSoutheastActivity(visit.life,result.feedback);return;}
  const {activity}=visit.life;
  const reward=activity.reward;
  const harborWatch=['trail-dawn-flag-terrace','trail-foamlatch-tower','pearlyharbor'];
  const watchedBoat=result.finished&&harborWatch.includes(visit.life.id)&&harborWatch.every(id=>{
    const station=southeastLife(id);
    return southeastProgress(station)>=station.activity.steps.length;
  });
  if(result.finished){
    if(reward&&Object.hasOwn(items,reward.item))gain(reward.item,reward.count);
    state.wallet.coins+=watchedBoat?13:5;
  }
  persist();
  audio.play(result.fx==='harbor-bell'?'doubleChime':result.fx==='tide-bell'?'bellLow':result.finished?'success':'gather');
  const next=activity.steps[southeastProgress(visit.life)];
  const npc={name:activity.title,role:visit.life.name,colors:['','#996c49']};
  const launchGuide=visit.index===0&&['sunwash','trail-the-red-sail-landing'].includes(visit.life.id);
  const completionText=activity.done+(watchedBoat?' The crew adds your name to the watch ledger for getting the boat all the way from the headland to the quay.':'');
  menu('dialog',{npc,text:result.finished?completionText:result.feedback||'The work is done.',
    note:result.finished?(watchedBoat?'13 Suncoins · Harbor watch completed':reward&&items[reward.item]?
      '5 Suncoins · '+reward.count+' × '+items[reward.item][0]:'5 Suncoins'):
      launchGuide?'Launch with F or the flight control, then fly through the red, blue, and golden hoops.':
      cave?'Next at this table · '+next?.label:'Find the next amber work marker · '+next?.label,
    button:result.finished?'Done':'Continue',command:'close'});
}

function talk(id) {
  const life=southeastLife(state.realm);
  const npc=villagers.find(v=>v.id===id);
  const southeastNpc=life?.residents.find(person=>person.id===id||person.name===npc?.name);
  if(southeastNpc){
    if(world?.nearNpc(id))talkSoutheast(life,southeastNpc,npc);
    return;
  }
  if(!npc) {
    const citizen=spirehavenCitizens.find(person=>person.id===id);
    if(citizen){
      audio.play('talk');menu('dialog',{npc:citizen,text:citizen.intro,button:'See you soon',command:'close'});
    }
    return;
  }
  if(npc.epic){
    if(world?.nearNpc(id)){audio.play('talk');menu('epics',{contact:npc.realm,near:true});}
    return;
  }
  const trail=storyStep(state);
  if(trail?.type==='talk'&&trail.id===id){
    const event=advanceTrail(trail.token,'talk');
    audio.play('talk');
    menu('dialog',{npc,text:event.reward?'You’ve brought this trail all the way home. Thank you.':event.next.detail,
      note:event.reward?event.story.title+' · Completed':event.next.label,button:'Continue',command:'close'});
    return;
  }
  if(npc.id==='mcgonagall'&&!state.magic.house) {menu('sorting');return;}
  if(npc.goal.spell&&!state.magic.house){
    menu('dialog',{npc,text:'You’re looking for a first lesson? McGonagall will want to see you in the Great Hall first. She’ll get your house sorted. Come back afterwards.',
      button:'See you soon',command:'close'});
    return;
  }
  const status=state.quests[id];
  const detail={npc,text:npc.intro,topic:sideConversations[id]?.[0],button:status?'See you soon':'I’ll help',command:status?'close':'accept:'+id};
  if(!status&&npc.goal.spell) detail.button='Learn '+spells[npc.goal.spell].name;
  if(status==='done') detail.text=npc.after;
  else if(status==='active' && questReady(npc,state)) {
    detail.text=npc.done;detail.button='Complete quest';detail.command='finish:'+id;
  }
  audio.play('talk');menu('dialog',detail);
}
function finishQuest(id) {
  const npc=villagers.find(v=>v.id===id);
  if(!npc||state.quests[id]!=='active'||!questReady(npc,state)) return;
  if(npc.goal.item) gain(npc.goal.item,-npc.goal.count);
  Object.entries(npc.reward).forEach(([item,count])=>gain(item,count));
  state.quests[id]='done';state.wallet.coins+=10;
  if(state.trackingQuest===id) clearTracking();
  menu(null);
  ui.toast('Quest complete',npc.quest+' · +10 Suncoins','check');
  audio.play('success');refresh();
}
function meetWildPet(id) {
  if(!active||building||ui.opened||dungeonCleanup||dungeonLoading||state.transit||
    !ownsGameWindow()||state.companions.includes(id)) return;
  wildEncounter=id;
  menu('wildEncounter',{id});
}

function playWildTurn(move) {
  if(wildTurn||!petBattle) return;
  const {hp,rivalHP}=petBattle;
  const playback={hp,rivalHP,step:null};
  const steps=[];
  if(!playPetTurn(state,petBattle,move,steps)) return;
  if(petBattle.result==='won'){
    rewardRouteFriend(petBattle.rival,'trophy');
    persist();
  }
  wildTurn=true;
  world.playWildArenaTurn(steps,step=>{
    playback.step=step;
    ui.updateWildBattle(playback);
  },step=>{
    playback.hp=step.hp;
    playback.rivalHP=step.rivalHP;
    ui.updateWildBattle(playback);
  },()=>{
    wildTurn=false;
    ui.updateWildBattle(null);
    if(petBattle.result==='won'){
      if(petBattle.jewel) ui.jewelFound(petBattle.jewel,'pet');
      audio.play('success');
    }
  });
}

function interact(challenge=false) {
  if(ui.opened) return;
  const target=world?.interaction();
  if(!target) return;
  if(challenge){
    if(target.kind==='wild') meetWildPet(target.id);
    return;
  }
  if(target.kind==='story-object'){
    const step=storyStep(state);
    if(step?.token!==target.id)return;
    if(step.type==='game')openStoryPuzzle(step);
    else advanceTrail(step.token,'field');
  }else if(target.kind==='sleep') sleep();
  else if(target.kind==='kart-portal') launchKartCoast('thimble');
  else if(target.kind==='wedding-venue') menu('wedding',target.id);
  else if(target.kind==='wedding-salon') menu('wardrobe','hair');
  else if(target.kind==='wedding-studio') menu('wardrobe','appearance');
  else if(target.kind==='wedding-trail') menu('weddingTrail');
  else if(target.kind==='wedding-lantern'){
    const point=vowbellLanterns[state.vows.trail];
    if(!point||Math.hypot(state.player.x-point[0],state.player.z-point[1])>=1.9)return;
    state.vows.trail++;
    const finished=state.vows.trail===vowbellLanterns.length;
    if(finished)state.wallet.coins+=20;
    audio.play('bellHigh');persist(false);
    ui.toast(finished?'Lantern trail complete':'Lantern lit',finished?'+20 Suncoins':state.vows.trail+' / '+vowbellLanterns.length,'sparkles');
  }
  else if(target.kind==='npc') talk(target.id);
  else if(target.kind==='southeast-work') showSoutheastActivity(southeastLife(state.realm));
  else if(target.kind==='southeast-ride'&&world.takeLocalRide())audio.play('travel');
  else if(target.kind==='christmas'&&christmasDate().active){audio.play('talk');menu('christmas');}
  else if(target.kind==='trail-landmark') trailGames.visit('landmark');
  else if(target.kind==='dungeon') openDungeon(target.id);
  else if(target.kind==='tower-exit') action('leave-tower');
  else if(target.kind==='homestead-room') action('homestead-service',target.id);
  else if(target.kind==='walk-in-room') useRoomStation(target.room,target.station);
  else if(target.kind==='ward-relay'){world.lightLantern();audio.play('gather');}
  else if(target.kind==='wild') bond(target.id);
  else if(target.kind==='gate') menu('atlas');
  else if(target.kind==='aerie-portal'){
    const {place,x,z}=target.portal.destination;
    travel(place,true,[x,z+1.63]);
  }
  else if(target.kind==='southeast-trail'){
    const {realm,arrival,yaw}=target.trail.destination;
    travel(atlas[realm].entry,true,arrival,yaw);
  }
  else if(target.kind==='loot'){
    const dropped=world.collectLoot(target.id);
    if(!dropped) return;
    const names=Object.entries(dropped.items).map(([item,n])=>n+' '+items[item][0]);
    ui.toast('Loot collected',[dropped.coins?dropped.coins+' Suncoins':null,...names].filter(Boolean).join(' · '),'sparkles');
    const jewel=awardJewel(state,'bandit');
    if(jewel) ui.jewelFound(jewel,'bandit');
    audio.play(jewel?'success':'gather');refresh();
  }
  else if(target.kind==='town'){
    const station=townServices.find(service=>service.id===target.id);
    if(!station) return;
    if(station.kind==='market') menu('market',station.place);
    else if(station.kind==='inn') menu('time');
    else menu('activities',({hall:'errands',post:'courier',garden:'kitchen',workshop:'salvage',lookout:'shrines'})[station.kind]??null);
  }
  else if(target.kind==='treasure') useActivity('dig');
  else if(target.kind==='store') menu('market',target.id);
  else if(target.kind==='tracking-spell') cast(target.id);
  else if(target.kind==='tracked-crop') menu('homestead',{view:'garden',slot:target.id});
  else if(target.kind==='tracking-farm') menu('homestead',target.id);
  else if(target.kind==='tracking-kitchen') menu('activities','kitchen');
  else if(target.kind==='homestead') menu('homestead',propertyView()??'house');
  else if(target.kind==='survey') {
    state.stamp[target.id]=true;
    const dispatched=epicSurvey(state,target.id);
    const place=regions[target.id];
    ui.toast(dispatched?'Epic field note recorded':place.sight?.name??'Field note recorded',place.sight?.note??place.name,'book');
    audio.play('gather');refresh();
  } else {
    if(state.harvested[target.key]>Date.now()) return;
    state.harvested[target.key]=Date.now()+80000;
    const quantity=(target.id==='wood'||target.id==='berry'?3:2)+takeBlessing(state,'forage');
    gain(target.id,quantity);
    epicGather(state,target.id);
    ui.toast('Gathered '+items[target.id][0].toLowerCase(),'×'+quantity+' added to your satchel',items[target.id][1]);
    audio.play('gather');refresh();
  }
}

function roomActivity(room,retry,station){
  const {activity}=room;
  const progress=state.roomActivities[room.id]??0;
  const step=activity.steps[progress];
  if(room.kind==='workshop'&&step&&station?.id!==step.station){
    menu('dialog',{npc:{name:activity.title,role:room.name,colors:['',room.rug]},
      text:activity.directions[progress],button:'Back to the workshop',command:'close'});
    return;
  }
  const npc={name:activity.title,role:room.name,colors:['',room.rug]};
  menu('dialog',{
    npc,
    text:room.kind==='workshop'?(step?.instruction??activity.done):(step?activity.brief:activity.done),
    note:room.kind==='workshop'?(retry??(step?'Commission reward · '+room.reward[1]:'Received · '+room.reward[1])):step?[retry,step.instruction].filter(Boolean).join(' '):null,
    choices:step?.choices.map((label,index)=>({label,command:'room-choice:'+room.id+'/'+progress+'/'+index})),
    button:step?'Come back later':'Done',command:'close'
  });
}

function answerRegionalActivity(id){
  if(ui.opened!=='dialog'||typeof id!=='string') return;
  const room=world?.insideRoom();
  const [roomId,stage,choice]=id.split('/');
  const progress=state.roomActivities[roomId]??0;
  if(!room?.activity||room.id!==roomId||String(progress)!==stage) return;
  const step=room.activity.steps[progress];
  if(!step)return;
  const station=room.stations.find(station=>station.kind==='activity'&&(!step.station||step.station===station.id));
  if(!station)return;
  const [x,z]=roomPoint(room,station.x,station.z);
  if(Math.hypot(x-state.player.x,z-state.player.z)>1.18) return;
  const result=answerRoomActivity(state.roomActivities,room,choice);
  if(!result) return;
  const bell=room.feature==='bells'
    ?result.retry?'bellLow':room.service==='inn'?'doubleChime':progress===0?'bellHigh':'bellMid'
    :null;
  if(result.done){
    const reward=room.reward?.[0]??marketAtPlace(room.realm,room.id).goods[0][0];
    gain(reward,1);
    ui.toast(room.activity.title,'Received '+items[reward][0],items[reward][1]);
    audio.play(bell??'success');
  }else{
    audio.play(bell??'talk');
  }
  if(!result.retry) persist();
  roomActivity(room,result.retry,station);
}

function useRoomStation(room,station){
  if(station.kind==='activity'){roomActivity(room,null,station);return;}
  if(station.kind==='market'){menu('market',room.id);return;}
  if(station.kind==='rest'){menu('time');return;}
  if(station.kind==='read'){
    const chart=room.id==='starMap';
    const title=room.kind==='regional'?(room.service==='inn'?'Guestbook':'Shopkeeper’s note'):
      chart?'The star chart':'The Wayfarer’s Almanac';
    const npc={name:title,role:room.name,colors:['',room.rug??'#927ca6']};
    const text=room.note??(chart
      ?'To wake the armillary, set the west dial to the Star, the north dial to the Sun, and the east dial to the Moon.'
      :'Cross Kingfisher Bridge for the quiet quay. At the foot of the Grand Stair, follow the lanterns up to the Arcanum. The star chart inside explains the three brass dials.');
    menu('dialog',{npc,text,choices:room.kind==='regional'?trailGames.roomChoices(room):null,button:'Put it back',command:'close'});
    return;
  }
  if(station.kind==='dial'&&!state.spirehaven.aligned){
    if(turnStarDial(state.spirehaven,station.id)){
      gain('crystal',3);
      ui.toast('Star map aligned','The armillary lit up · 3 Starglass','sparkles');
      audio.play('success');
    }else{
      ui.toast(dialFaces[state.spirehaven.dials[station.id]],'Dial turned','compass');
      audio.play('talk');
    }
    refresh();
  }
}
function feedCrop(item){
  const id=state.active,pet=currentFriend(state,id);
  if(!pet||state.bounties.abducted?.pet===id||(item!=='softcapBiscuit'&&!cropFood.includes(item)&&!Object.hasOwn(kitchen,item)&&!Object.hasOwn(christmasTreats,item))||!(state.inventory[item]>0)) return;
  const history=state.care[id]??={affinity:0};
  const now=Date.now();
  if(history.resting||now-(history.feedAt??0)<9000){
    ui.toast(pet.name,'Give your friend a moment before the next snack.','paw');return;
  }
  const friendship=item==='softcapBiscuit'?2:kitchen[item]?.bonus??christmasTreats[item]?.bonus??1;
  gain(item,-1);history.affinity=Math.min(12,history.affinity+friendship);history.feedAt=now;
  world.companionAction('feed');menu(null);
  ui.toast(pet.name+' ate '+items[item][0].toLowerCase(),'+'+friendship+' friendship','heart');
  audio.play('gather');refresh();
}

function careAction(kind) {
  const id=state.active, pet=currentFriend(state,id);
  if(!pet||!['pet','feed','play','rest','scout','meet'].includes(kind)) return;
  const history=state.care[id]??={affinity:0};
  if(kind==='rest'){
    history.resting=!history.resting;
    menu(null);
    ui.toast(pet.name,history.resting?'Settled down for a nap.':'Ready to roam again.','paw');
    refresh();return;
  }
  if(history.resting) return;
  if(kind==='meet'){
    const neighbor=world.introduceBuddy();
    if(!neighbor) {ui.toast('No wildlife nearby','Walk closer to a wild creature and try again.','paw');return;}
    menu(null);ui.toast(pet.name+' meets '+neighbor,'Give them a moment to say hello.','heart');
    audio.play('gather');return;
  }
  if(kind==='scout'){
    if(history.affinity<3) return;
    const clue=world.scoutNearby();
    if(!clue) {ui.toast('No materials nearby','Try scouting in another clearing.','compass');return;}
    menu(null);
    const {x,z}=state.player;
    const direction=['north','northeast','east','southeast','south','southwest','west','northwest'][
      Math.round(Math.atan2(clue.x-x,z-clue.z)/(Math.PI/4)+8)%8
    ];
    ui.toast(pet.name+' found a trail',items[clue.item][0]+' · '+direction,'pin');
    return;
  }
  const now=Date.now();
  if(now-(history[kind+'At']??0)<9000) {
    ui.toast('Try another activity',pet.name+' needs a moment between repeats.','paw');return;
  }
  if(kind==='feed'){
    if(!(state.inventory[pet.favorite]>0)) {ui.toast('No favorite treats left',items[pet.favorite][0],'cookie');return;}
    gain(pet.favorite,-1);
  }
  history[kind+'At']=now;
  history.affinity=Math.min(12,history.affinity+1);
  world.companionAction(kind);
  menu(null);
  const response={pet:'Leans into your hand.',feed:'Finishes its favorite snack.',play:'Chases after the ball.'};
  ui.toast(pet.name,response[kind],'heart');
  if(history.affinity===3) ui.toast('Scouting unlocked',pet.name+' can sniff out nearby materials.','compass');
  audio.play('gather');refresh();
}

function cast(id){
  if(!state.magic.known.includes(id)) return;
  const spell=spells[id];
  const [x,z]=spell.target;
  const near=state.realm==='hogwarts'&&Math.hypot(state.player.x-x,state.player.z-z)<4.3;
  if(!near&&id!=='lumos'){
    ui.toast('Find the practice object',spell.label,'sparkles');return;
  }
  if(near&&!state.magic.mastered[id]){
    state.magic.mastered[id]=true;
    ui.toast(spell.name+' mastered','Return to your teacher to finish the lesson.','check');
  } else ui.toast(spell.name,id==='lumos'?'A soft light follows you.':spell.label,'sparkles');
  menu(null);world.castEffect(id);audio.play('success');refresh();
}

async function importFile(file){
  if(importing||starting||online.describe().phase!=='offline') return;
  importing=true;
  try {
    const incoming=await readSaveFile(file);
    const previous={...state};
    const oldWorld=world;
    Object.assign(state,incoming);
    if(oldWorld){
      try {world=mountWorld();}
      catch(error){Object.assign(state,previous);throw error;}
      oldWorld.destroy();world.setActive(active);
      building=false;ui.renderBuild(false,false);
    }
    currentRegion.id=regionAt(state.player.x,state.player.z,state.realm);
    propertyEntry=propertyView();
    state.active=state.bounties.abducted?.pet===state.active?null:state.active;
    showTracking(world?.trackingJourney()?.source);
    ui.setSaveAvailable();
    if(active) menu(null);
    if(active&&state.dungeons.active) await openDungeon(state.dungeons.active,{resume:true});
    persist();
    ui.importStatus('Progress imported.','');
    ui.refresh();
  }catch(error){
    ui.importStatus(error instanceof Error?error.message:'Could not read the save file.','error');
  }finally{importing=false;}
}

function activityContext(){
  const {x,z}=state.player,local=townServiceAt(state.realm,x,z,4.2);
  const place=local?.place??regionAt(x,z,state.realm);
  const homeAccess=state.homestead.owned&&nearHomestead(state);
  return {place,local,regions,species,items,atlas,friendName:id=>currentFriend(state,id)?.name,
    kitchen:place==='village'||homeAccess||['garden','inn','market'].includes(local?.kind),
    post:place==='village'||local?.kind==='post',
    lookout:place==='village'||local?.kind==='lookout',
    workshop:place==='village'||local?.kind==='workshop'||homeAccess&&state.homestead.extensions?.workshop,
    nearby:()=>world?.studyNearby?.(state.townLife.notes),photo:()=>world?.takePostcard?.()};
}

function useActivity(verb,id){
  const feedback=townLifeAction(state,verb,id,activityContext());
  if(feedback){
    ui.toast(feedback.title,feedback.detail,feedback.icon);
    audio.play('success');refresh();
  }
}

function showTracking(source){
  ui.trackingTrail(trackingSelection(state),source,source?.realm&&source.kind!=='craft'?trackingDistance(state,source):0);
}

function clearTracking(){
  state.trackingMap=null;state.trackingItem=null;state.trackingQuest=null;state.trackingFriend=null;
  showTracking(world?.syncTracking());
}

function advanceTrail(token,type){
  const event=advanceStory(state,token,type);
  if(!event) return null;
  if(event.reward){
    const list=Object.entries(event.reward).map(([id,n])=>n+' '+(id==='coins'?'Suncoins':items[id][0]));
    ui.toast(event.story.title,list.join(' · '),'sparkles');
  }else if(type!=='talk'&&type!=='dungeon') ui.toast('Story updated',event.next.label,'book');
  audio.play(event.reward?'success':'gather');
  refresh();
  return event;
}

function openStoryPuzzle(step){
  const puzzle=storyPuzzle(step);
  const session={step,puzzle,answers:[],show:puzzle.mode==='echo',message:''};
  puzzleSession=session;
  menu('storyGame',session);
  clearTimeout(puzzleTimer);
  if(session.show)puzzleTimer=setTimeout(()=>{
    if(puzzleSession!==session)return;
    session.show=false;ui.refresh();
  },4200);
}

function solveStoryPuzzle(id){
  const session=puzzleSession;
  if(ui.opened!=='storyGame'||!session||session.show||session.step.token!==storyStep(state)?.token)return;
  if(id==='replay'){openStoryPuzzle(session.step);return;}
  if(id==='reset'){session.answers=[];session.message='';ui.refresh();return;}
  const number=Number(id);
  const {puzzle,answers,step}=session;
  if(!validPuzzleMove(puzzle,answers,number))return;
  answers.push(number);
  if(puzzle.mode==='route'?number===8:answers.length===puzzle.order.length&&answers.every((n,i)=>n===puzzle.order[i])){
    menu(null);advanceTrail(step.token,'game');return;
  }
  if(puzzle.mode!=='route'&&answers.length===puzzle.order.length){
    session.message=answers.map(n=>signalNames[n]).join(' → ')+' did not match. Try again.';
    session.answers=[];
  }else session.message='';
  ui.refresh();
}

function sleep() {
  if(world?.inCombat()||state.transit) return;
  if(!sleepThroughNight(state)){
    ui.toast('Rest after dusk','Your bed skips the night until sunrise.','moon');return;
  }
  world.syncLighting();menu(null);ui.toast('Good morning','You rested until sunrise.','sun');audio.play('success');refresh();
}

async function launchKartCoast(cup){
  if(!active||!world||kartHub||kartOpening||sharedRace||dungeonLoading||dungeonCleanup||vowCeremony||!ownsGameWindow())return;
  kartOpening=true;
  const releaseMusic=audio.holdWorldMusic();
  menu(null);world.clearKeys();world.setPaused(true);
  try{
    const {openKartCoast}=await import('./kart-hub.js');
    if(!active)return;
    kartHub=openKartCoast(app,cup,{raceOutput:audio.raceOutput,getProgress:()=>state.kart,
      setProgress:progress=>{state.kart=progress;persist(false);},
      onClose:()=>{kartHub=null;releaseMusic();world?.clearKeys();world?.setPaused(false);}
    });
  }catch(error){
    console.error(error);
    ui.toast('The racing portal could not open','You are back in town.','compass');
  }finally{
    kartOpening=false;if(!kartHub){releaseMusic();world?.setPaused(false);}
  }
}

function action(type,id) {
  if(online.isRemote()&&['homestead-expand','homestead-buy','homestead-plant','homestead-water','homestead-harvest','homestead-decorate','homestead-remove'].includes(type)){
    ui.toast('This is the host’s homestead','Continue offline to change your local copy.','house');return;
  }
  switch(type) {
    case 'kart-coast':launchKartCoast(id);return;
    case 'online-race':
      online.race(id);
      if(id==='group'||id==='join')openRaceLobby();
      return;
    case 'online-race-track':
      online.race('track',id);
      [...document.querySelectorAll('[data-action^="online-race-track:"]')]
        .find(node=>node.dataset.action==='online-race-track:'+id)?.focus({preventScroll:true});
      return;
    case 'online':menu(ui.opened==='online'?null:'online');return;
    case 'online-code':void copyOnline(online.describe().id,'World code copied');return;
    case 'online-invite':{
      const code=online.invite();
      const base=location.protocol==='file:'?'https://kztp47.github.io/rainbow-roam/':location.href.split('#')[0];
      if(code)void copyOnline(base+'#room='+code,'Invite link copied');
      return;
    }
    case 'online-accept':online.approve(id);return;
    case 'online-deny':online.deny(id);return;
    case 'online-leave':savedOnlineEnemy();online.leave();menu(null);persist(false);return;
    case 'online-return':void returnOriginalWorld();return;
    case 'online-follow':online.follow(id);menu(null);return;
    case 'online-trade-accept':online.approveTrade(true);return;
    case 'online-trade-decline':online.approveTrade(false);return;
    case 'online-duel-accept':online.respondToDuel(true);if(ui.opened==='online')menu(null);return;
    case 'online-duel-decline':online.respondToDuel(false);return;
    case 'online-duel-stop':online.stopDuel();return;
    case 'online-wedding-accept':online.answerWedding(true);return;
    case 'online-wedding-decline':online.answerWedding(false);return;
    case 'wedding-invite':
      if(ui.opened==='wedding'&&weddingVenue(onlineFrame())){online.requestWedding(id);menu(null);}
      return;
    case 'wedding-recheck':if(ui.opened==='wedding')ui.refresh();return;
    case 'southeast-play':case 'southeast-endgame':playSoutheast(id,type==='southeast-endgame');return;
    case 'southeast-step':answerSoutheast(id);return;
    case 'christmas-door': {
      if(!active||ui.opened!=='christmas'||!ownsGameWindow()) return;
      const result=claimChristmasGift(state,Number(id));
      if(!result) return;
      if(result.status!=='opened'){
        persist();
        audio.play('success');
      }
      ui.showChristmasGift(result);
      return;
    }
    case 'calendar-friend-guide':
      if(active&&ui.opened==='christmas') menu('companions',{filter:'invitations'});
      return;
    case 'stories':
      menu(ui.opened==='stories'?null:'stories');return;
    case 'story-region':
      if(ui.opened==='stories'&&Object.hasOwn(regions,id))menu('stories',id);
      return;
    case 'story-follow':
      if(ui.opened==='stories'&&followStory(state,id)){menu(null);persist();ui.refresh();}
      return;
    case 'story-map': {
      const step=storyStep(state);
      if(step)menu('map',{storyPlace:step.place});
      return;
    }
    case 'story-play':solveStoryPuzzle(id);return;
    case 'petArena':case 'petNursery':
      if(active&&ui.opened==='companions') menu(type);
      return;
    case 'pet-match': {
      if(!active||ui.opened!=='petArena'||!ownsGameWindow()) return;
      if(petBattle&&!petBattle.result) return;
      const [pet,rival]=id.split('/');
      petBattle=startPetBattle(state,pet,rival);
      if(petBattle) menu('petArena',petBattle);
      else ui.toast('That match is locked','Pick an eligible pet and win the preceding bracket.','sword');
      return;
    }
    case 'pet-turn':
      if(!active||!ownsGameWindow()) return;
      if(ui.opened==='wildEncounter'){playWildTurn(id);return;}
      if(ui.opened==='petArena'&&playPetTurn(state,petBattle,id)){
        ui.refresh();
        if(petBattle.result==='won'){
          if(petBattle.jewel) ui.jewelFound(petBattle.jewel,'pet');
          audio.play('success');
          persist();
        }
      }
      return;
    case 'pet-rematch':
      if(ui.opened==='petArena'&&petBattle?.result){petBattle=null;menu('petArena');}
      return;
    case 'wild-match':
      if(active&&ui.opened==='wildEncounter'&&ownsGameWindow()&&!petBattle){
        petBattle=startWildPetBattle(state,species,id,wildEncounter);
        if(petBattle){
          world.openWildArena(petBattle.pet,petBattle.rival);
          menu('wildEncounter',{id:wildEncounter,battle:petBattle});
        }
      }
      return;
    case 'wild-rematch':
      if(ui.opened==='wildEncounter'&&!wildTurn&&petBattle?.result==='lost'){
        petBattle=null;
        menu('wildEncounter',{id:wildEncounter});
      }
      return;
    case 'invite-calendar-friend':
      if(active&&ownsGameWindow()&&ui.opened==='companions'&&Object.hasOwn(christmasPetDays,id)) bond(id,{activate:false});
      return;
    case 'wild-catch':
      if(active&&ui.opened==='wildEncounter'&&!wildTurn&&ownsGameWindow()&&catchWildPet(state,species,petBattle)){
        const {name}=species[petBattle.rival];
        rewardRouteFriend(petBattle.rival,'ornament');
        menu(null);
        world.syncTracking();
        ui.toast(name+' joined your Friends!','Find your new companion in the Field Guide.','paw');
        audio.play('success');
        refresh();
      }
      return;
    case 'epics':
      menu('epics',nearEpic()?{contact:state.realm,near:true}:null);return;
    case 'route-collection':
      menu('routeCollection');return;
    case 'epic-accept':
      if(ui.opened==='epics'&&nearEpic()&&acceptEpic(state,id)){audio.play('talk');refresh();}
      return;
    case 'epic-talk':
      if(ui.opened==='epics'&&nearEpic()){
        const event=epicTalk(state,id);
        if(event==='complete'){ui.toast('Epic Quest complete',epicQuests[id].title,'sparkles');audio.play('success');}
        if(event)refresh();
      }
      return;
    case 'epic-lock':
      if(ui.opened==='epics'&&nearEpic()&&epicQuests[id]){
        const {step}=epicProgress(state,epicQuests[id]);
        if(step?.kind==='puzzle'&&step.realm===state.realm)menu('epicLock',id);
      }
      return;
    case 'epic-rune':{
      if(ui.opened!=='epicLock'||!nearEpic())return;
      const [quest,rune]=id.split('/');
      const result=epicRune(state,quest,rune);
      if(result==='solved'){menu('epics',{contact:state.realm,near:true});audio.play('success');}
      if(result)refresh();
      return;
    }
    case 'pet-pair': {
      if(!active||ui.opened!=='petNursery'||!ownsGameWindow()) return;
      const [first,second]=id.split('/');
      const birth=breedPet(state,species,first,second);
      menu('petNursery',birth);
      if(birth.id){audio.play('success');persist();}
      return;
    }
    case 'quick-slot':
      if(id==='ride'){
        if(building||dungeonCleanup||ui.opened&&ui.opened!=='companions') return;
        const companion=state.riding??state.active;
        if(state.riding||fitToRide(state,companion,species)) action('ride',companion);
        else ui.toast('Choose a rideable companion','In Friends, select Roam on Rudolf or a unicorn.','paw');
      }else if(!building&&!ui.opened&&!dungeonCleanup) world?.combat(id);
      return;
    case 'wizard-travel':
      if(ui.opened==='wizardTower'&&nearHomestead(state)&&state.homestead.extensions.wizardTower&&state.dungeons.towers[id]){
        openDungeon(id,{atTower:true});
      }
      return;
    case 'visit-friend':
      if(active&&ui.opened==='companions'&&(Object.hasOwn(friendHabitats,id)||Object.hasOwn(routeFriendHomes,id))){
        const place=routeFriendHomes[id]??friendHabitats[id],habitat=regions[place];
        if(isSoutheast(habitat.realm)&&!state.discoveries.includes(place))return;
        const arrival=routeFriendHomes[id]?habitat.travel:wards[habitat.realm]?[wardPetPoint[0]+.7,wardPetPoint[1]+1]:
          place==='village'?[-3.5,5.7]:[habitat.x+1,habitat.z+1];
        travel(place,true,arrival);
      }
      return;
    case 'town-trail':trailGames.act(id);return;
    case 'room-choice':answerRegionalActivity(id);return;
    case 'room-zoom':world?.zoomRoom(id==='in'?-.16:.16);return;
    case 'leave-tower':
      if(!active||ui.opened||dungeonCleanup)return;
      if(world?.leaveWizardTower()){
        physicalHome=true;propertyEntry=null;persist();
      }else ui.toast('The yard is blocked','Clear some ground outside the tower.','house');
      return;
    case 'sound':
      state.sound=!state.sound;audio.unlock();audio.sync();ui.refresh();
      if(active||loaded) persist();
      return;
    case 'craft':
      if(id) {craft(id);return;}
      menu(ui.opened===type?null:type);return;
    case 'region-progress':menu('map',{progress:true});return;
    case 'jewelry':case 'bag':case 'map':case 'companions':case 'journal':case 'settings':case 'wardrobe':case 'atlas':case 'care':case 'spells':case 'time':case 'market':case 'homestead':case 'bounties':case 'activities':
      menu(ui.opened===type?null:type,type==='homestead'?propertyView():null);return;
    case 'wear': {
      if(ui.opened!=='wardrobe') return;
      const [slot,gear]=id.split('/');
      if(equipStock(state,slot,gear)){world.updateOutfit();refresh();}
      return;
    }
    case 'wardrobe-stock':
      menu('wardrobe',Object.hasOwn(premiumClothes,id)?{premium:id}:'collection');return;
    case 'ride-current':
      if(state.riding) action('ride',state.riding);
      return;
    case 'ride-hotbar':
      if(ui.opened==='companions'&&state.companions.includes(id)&&ableToCarryRider(id,species)){
        state.rideHotbar=!state.rideHotbar;
        if(state.rideHotbar) ui.toast('Ride added to Adventure hotbar','Press 5 or D-pad Right to ride your active companion.','paw');
        refresh();
      }
      return;
    case 'ride':
      if(!active||dungeonCleanup||!id) return;
      if(world.ride(id)){
        menu(null);
        ui.toast(state.riding?'In the saddle':'Back on the trail',currentFriend(state,id).name,'paw');
        refresh();
      }else ui.toast('Find open ground','Move outside and clear of water or combat to mount.','paw');
      return;
    case 'wear-jewel':{
      if(id===weddingRing){
        if(toggleWeddingRing(state)){world.updateOutfit();refresh();}
      }else if(toggleWornJewel(state,id)){world.updateOutfit();persist();}
      return;
    }
    case 'equip-combat':{
      const gear=Object.hasOwn(combatGear,id)?combatGear[id]:null;
      if(!gear||!(state.inventory[id]>0)) return;
      if(state.combatGear[gear.slot]===id) delete state.combatGear[gear.slot];
      else state.combatGear[gear.slot]=id;
      world.updateOutfit();refresh();return;
    }
    case 'toggle-protection':
      if(state.inventory[protectionAmulet]>0){
        state.protectionOn=!protectionActive(state);
        state.bounties.raidClock=0;
        refresh();
      }
      return;
    case 'place-stock':
      if(ui.opened==='bag'&&recipes[id]?.build&&state.inventory[id]>0&&!world?.inCombat()){
        if(!building) toggleBuild();
        else menu(null);
        if(building) selectPiece(id);
      }
      return;
    case 'use-potion':
      if(ui.opened==='bag'&&state.inventory.hpPotion>0&&!state.transit&&state.health<5){
        menu(null);
        world.combat('potion');
      }
      return;
    case 'sleep-home': {
      const room=id??'house';
      const furniture=room==='house'?state.homestead.decor:state.homestead.extensions[room]?.decor;
      if(state.homestead.owned&&nearHomestead(state)&&furniture?.some(item=>item==='trailBed'||item==='cloudBed')) sleep();
      return;
    }
    case 'look':{
      const [part,value]=id.split('-');
      const choice=Number(value);
      if(!wardrobe[part]?.choices[choice]||(part==='beard'&&!supportsFacialHair(state.look.morph))) return;
      state.look[part]=choice;
      if(part==='morph'){
        if(choice===0) Object.assign(state.look,{style:4,outfit:2,accessory:3,beard:0});
        if(choice===1) Object.assign(state.look,{style:7,outfit:1,accessory:1,beard:0});
        if(choice===5) Object.assign(state.look,{style:7,accessory:2,beard:0});
        if(choice===2) Object.assign(state.look,{outfit:3,accessory:3,beard:0});
      }
      world.updateOutfit();refresh();
      return;
    }
    case 'reset-look':
      state.look={...defaultLook,...(state.look.weddingRing===true?{weddingRing:true}:{})};world.updateOutfit();refresh();return;
    case 'track-map':
      if(!world||!mapDestination(id)) return;
      clearTracking();
      state.trackingMap=id;
      showTracking(world.syncTracking());
      menu(null);persist();return;
    case 'track-item':{
      if(!Object.hasOwn(items,id)||!world) return;
      if(routeItemDetails[id]&&routeItemDetails[id].role!=='material'&&state.inventory[id]>0)return;
      if(building) toggleBuild();
      state.trackingMap=null;state.trackingItem=id;state.trackingQuest=null;state.trackingFriend=null;
      const source=world.syncTracking();
      if(source?.kind==='bounty'&&state.bounties.target!==source.id) world.combat('track',source.id);
      showTracking(source);
      menu(null);persist();return;
    }
    case 'track-quest':{
      if(!world||!villagers.some(v=>v.id===id)||state.quests[id]==='done') return;
      if(building) toggleBuild();
      state.trackingMap=null;state.trackingQuest=id;state.trackingItem=null;state.trackingFriend=null;
      showTracking(world.syncTracking());
      menu(null);ui.refresh();persist();return;
    }
    case 'track-friend':
      if(!world||!canTrackFriend(state,id)) return;
      if(building) toggleBuild();
      state.trackingMap=null;state.trackingFriend=id;state.trackingItem=null;state.trackingQuest=null;
      showTracking(world.syncTracking());
      menu(null);persist();return;
    case 'open-tracked-recipe':
      if(Object.hasOwn(recipes,id)) menu('craft',id);
      return;
    case 'prepare-quest-build':
      if(world?.trackingJourney()?.source?.kind==='build'&&recipes[id]?.build){
        selectPiece(id);if(!building) toggleBuild();
      }
      return;
    case 'clear-item-track':case 'clear-quest-track':case 'clear-friend-track':case 'clear-map-track':
      clearTracking();ui.refresh();persist();return;
    case 'close':{
      const view=ui.opened==='homestead'&&autoPropertyView;
      if(view&&state.homestead.owned){
        const [x,z]=view==='garden'?gardenExit:home.arrival;
        Object.assign(state.player,{x,z});propertyEntry=null;world.resetCamera();persist();
      }
      menu(null);return;
    }
    case 'property-3d':{
      if(ui.opened!=='homestead'||!state.homestead.owned||!nearHomestead(state)) return;
      const view=id==='garden'||Object.hasOwn(extensions,id)&&state.homestead.extensions[id]?id:'house';
      if(propertyView()!==view){
        const [x,z]=propertyArrival(view,state.homestead);
        Object.assign(state.player,{x,z,yaw:0});world.resetCamera();
      }
      physicalHome=true;propertyEntry=view;menu(null);persist();return;
    }
    case 'npc-talk':talk(id);return;
    case 'npc-topic':{
      const npc=villagers.find(person=>person.id===id),topic=sideConversations[id];
      if(npc&&topic) menu('dialog',{npc,text:topic[1],button:'Back to our conversation',command:'npc-talk:'+id});
      return;
    }
    case 'sort':
      if(state.realm!=='hogwarts'||state.magic.house||!houses[id]) return;
      state.magic.house=id;state.quests.mcgonagall='done';
      if(state.trackingQuest==='mcgonagall') clearTracking();
      Object.assign(state.look,{outfit:4,coat:({gryffindor:7,hufflepuff:4,ravenclaw:0,slytherin:9})[id]});
      world.updateOutfit();menu(null);
      ui.toast('Welcome to '+houses[id][0],'Find Harry, Hermione or Ron to begin a lesson.','sparkles');
      audio.play('success');refresh();
      return;
    case 'rest-until':
      if(Object.hasOwn(restTimes,id)){
        state.time=restTimes[id];world.syncLighting();menu(null);persist();
      }
      return;
    case 'cast':cast(id);return;
    case 'pet-care':careAction(id);return;
    case 'show-friend-form': {
      if(!active||!ownsGameWindow()||ui.opened!=='companions') return;
      const [friendId,form]=id.split('/');
      if(selectFriendAppearance(state,friendId,Number(form))) refresh();
      return;
    }
    case 'evolve-friend': {
      if(!active||!ownsGameWindow()||ui.opened!=='companions') return;
      const [friendId,next]=id.split('/');
      const previous=friendForm(friendId,friendStage(state,friendId));
      const form=evolveFriend(state,friendId,Number(next));
      if(form){
        ui.toast(previous.name+' evolved',form.name,'sparkles');
        audio.play('success');
        refresh();
      }
      return;
    }
    case 'voyage':
      if(ui.opened==='atlas'&&Object.hasOwn(atlas,id)&&!isSoutheast(id)) travel(atlas[id].entry,true);
      return;
    case 'ferry':
      if(ui.opened==='atlas'&&state.realm==='sky'&&regions[id]?.realm==='sky') travel(id,true);
      return;
    case 'title':
      persist();ui.clearJewelReveal();menu(null);active=false;world.setActive(false);building=false;world.setBuild(false,state.selected);
      ui.renderBuild(false,false);ui.showGame(false);
      return;
    case 'export-save':
      downloadSave(state);
      if(active) ui.toast('Save file exported','Keep the JSON to move your progress to another browser.','cloud-check');
      return;
    case 'import-save':ui.pickSaveFile();return;
    case 'buy-stock':case 'sell-stock':{
      if(type==='sell-stock'&&isRouteKeepsake(id))return;
      const buying=type==='buy-stock',trade=transact(state,buying?'buy':'sell',id,ui.marketPlace());
      if(!trade) return;
      ui.toast(buying?'Purchased '+trade.name:'Sold '+trade.name,trade.price+' '+currencies[trade.currency].name,'bag');
      audio.play('success');refresh();return;
    }
    case 'visit-home':{
      if(state.realm!==homeland) travel('village',true);
      if(state.realm!==homeland) return;
      const [x,z]=home.arrival;
      if(!world?.canWalk(x,z)) return;
      state.transit=null;Object.assign(state.player,{x,z,yaw:0});
      world.resetCamera();propertyEntry=null;currentRegion.id=regionAt(x,z,homeland);menu(null);persist();
      ui.toast(home.name,'Walk through the front door or into the garden to choose a view.','house');return;
    }
    case 'activity-run':{
      const [verb,value]=(id??'').split('.');
      useActivity(verb,value);return;
    }
    case 'download-postcard':{
      const card=state.townLife.photos[Number(id)];
      if(!card) return;
      const link=document.createElement('a');
      link.download='Rainbow-Roam-'+card.place+'.jpg';link.href=card.image;link.click();return;
    }
    case 'homestead-expand':case 'homestead-service':{
      if(type==='homestead-service'&&id==='wizardTower'){
        if(nearHomestead(state)&&state.homestead.owned&&state.homestead.extensions.wizardTower) menu('wizardTower');
        return;
      }
      const event=workHomestead(state,type.slice(10),0,id);
      if(event){world.refreshHomestead();world.syncLighting();ui.toast(event.title,event.detail,'house');audio.play('success');refresh();}
      return;
    }
    case 'homestead-buy':case 'homestead-plant':case 'homestead-water':case 'homestead-harvest':case 'homestead-decorate':case 'homestead-remove':{
      const [number,item]=(id??'').split('.');
      const event=workHomestead(state,type.slice(10),Number(number),item);
      if(!event) return;
      world.refreshHomestead();ui.toast(event.title,event.detail,'sprout');audio.play('success');refresh();return;
    }
    case 'feed-crop':feedCrop(id);return;
    case 'track-bounty':
      if(world.combat('track',id)){clearTracking();menu(null);persist();}
      return;
    case 'clear-bounty':case 'clear-bounty-track':
      world.combat('untrack');showTracking(world.syncTracking());ui.refresh();persist();return;
    case 'save': {
      const saved=persist();
      if(saved==='browser') ui.toast('Progress saved','You can come back anytime.','cloud-check');
      if(saved==='tab') ui.toast('Checkpoint saved','Reload this tab to continue. Export progress before closing it.','cloud-check');
      return;
    }
    case 'build':
      if(!world?.inCombat?.()||building) toggleBuild();
      return;
    case 'piece':selectPiece(id);return;
    case 'touch-place':world?.tryBlock(false);return;
    case 'touch-remove':world?.tryBlock(true);return;
    case 'touch-rotate':world?.rotate();return;
    case 'jump':world?.jump();return;
    case 'flight':world?.toggleFlight();return;
    case 'interact':interact();return;
    case 'care-for':
      if(state.companions.includes(id)&&state.bounties.abducted?.pet!==id&&state.townLife.trip?.pet!==id) {state.active=id;menu('care');persist();}
      return;
    case 'buddy':
      if(state.companions.includes(id)&&state.bounties.abducted?.pet!==id&&state.townLife.trip?.pet!==id) {state.active=state.active===id?null:id;refresh();}return;
    case 'accept':{
      const npc=villagers.find(v=>v.id===id);
      if(!npc||state.quests[id]) return;
      if(npc.goal.spell){
        if(!state.magic.house) return;
        if(!state.magic.known.includes(npc.goal.spell)) state.magic.known.push(npc.goal.spell);
        ui.toast('Learned '+spells[npc.goal.spell].name,'Open the spellbook with T to cast.','sparkles');
      }
      state.quests[id]='active';menu(null);ui.toast('Quest added',npc.quest,'book');refresh();return;
    }
    case 'finish':finishQuest(id);return;
    case 'travel':
      if(ui.opened==='map') travel(id);
      return;
  }
}

let controllerMode=false,guardWorld=null;
const controllerTools=[
  ['Bag','bag'],['Jewel Box','jewelry'],['Friends','companions'],['Online','online'],['Craft','craft'],['Journal','journal'],
  ['World atlas','map'],['Voyage atlas','atlas'],['Build','build'],['Wardrobe','wardrobe'],
  ['Story trails','stories'],['Companion care','care'],['Spellbook','spells'],['Change time','time'],['Market','market'],
  ['Homestead','homestead'],['Bounties','bounties'],['Town life','activities'],['Settings','settings']
];

function padGuard(target) {
  if(guardWorld===target) return;
  guardWorld?.combat('guard-off');
  guardWorld=target;
  guardWorld?.combat('guard-on');
}

function useOtherInput() {
  if(!controllerMode) return;
  padGuard(null);
  controller.close();controller.reset();
  world?.setGamepad(null);dungeonInput?.drive(null);ui.driveProperty(null);
  ui.setControllerMode(false);
  controllerMode=false;
}

function openControllerTools() {
  padGuard(null);
  const requests=onlineRequests.element;
  const incoming=requests.hidden?[]:[['Incoming online request',()=>requests.querySelector('button')?.focus()]];
  if(dungeonInput) {
    const dungeon=dungeonInput;
    dungeon.drive(null,true);
    controller.openTools([...incoming,...dungeon.tools()],()=>dungeon.drive(null));
    return;
  }
  const tools=[...incoming,...controllerTools.filter(([,id])=>id!=='build'||!world.inCombat())
    .map(([label,id])=>[label,()=>action(id)])];
  for(const button of document.querySelectorAll('#item-trail-status button,#build-tip .item-track')) {
    if(button.getClientRects().length) tools.push([button.getAttribute('aria-label')||button.textContent,()=>button.click()]);
  }
  if(state.riding) tools.push(['Dismount',()=>action('ride-current')]);
  if(!document.querySelector('#leave-tower').hidden) tools.push(['Leave tower',()=>action('leave-tower')]);
  world.setPaused(true);
  controller.openTools(tools,()=>world.setPaused(Boolean(ui.opened)));
}

watchGamepad(input=>{
  if(kartHub||kartOpening||sharedRace||worldChat.editing())return;
  if(!input) {useOtherInput();return;}
  const {held,pressed,move,look,used}=input;
  if(used&&!controllerMode) {
    controllerMode=true;
    ui.setControllerMode(true);
  }
  if(!controllerMode||starting||importing||dungeonLoading) return;
  if(vowCeremony){
    if(pressed(padButton.circle))vowCeremony.finish();
    else controller.navigate(vowCeremony.element,input);
    return;
  }

  if(controller.layer) {
    ui.driveProperty(null);
    if(pressed(padButton.circle)||controller.toolsOpen&&pressed(padButton.triangle)) controller.close();
    else controller.navigate(controller.layer,input);
    return;
  }
  if(!active) {
    if(pressed(padButton.circle)&&ui.closeTitleNews())return;
    controller.navigate(document.querySelector('#welcome'),input);return;
  }

  const requests=onlineRequests.element;
  if(requests.contains(document.activeElement)){
    world.setGamepad(null);dungeonInput?.drive(null);ui.driveProperty(null);padGuard(null);
    if(pressed(padButton.circle))document.activeElement.blur();
    else controller.navigate(requests,input);
    return;
  }

  if(dungeonInput) {
    if(ui.opened){
      if(pressed(padButton.circle)) action('close');
      else controller.navigate(document.querySelector('#overlay'),input);
      return;
    }
    const panel=dungeonInput.panel();
    if(panel) {
      if(pressed(padButton.circle)) dungeonInput.closePanel();
      else controller.navigate(panel,input);
    }else if(pressed(padButton.triangle)) openControllerTools();
    else {controller.reset();dungeonInput.drive(input);}
    return;
  }

  const flying=state.transit?.mode==='fly', fighting=world.inCombat()&&!building&&!flying;
  if(pressed(padButton.options)) {padGuard(null);action('settings');return;}
  if(ui.opened){
    padGuard(null);
    if(pressed(padButton.circle)) {action('close');return;}
    const walking=ui.driveProperty(move,pressed(padButton.square));
    controller.navigate(document.querySelector('#overlay'),input,!walking);
    return;
  }
  controller.reset();
  if(pressed(padButton.triangle)) {openControllerTools();return;}

  padGuard(fighting&&held[padButton.l2]?world:null);
  world.setGamepad({move,look,sprint:held[padButton.l3],climb:flying&&held[padButton.cross],descend:flying&&held[padButton.circle],
    zoom:fighting||building?0:Number(Boolean(held[padButton.l1]))-Number(Boolean(held[padButton.r1]))});

  if(building){
    if(pressed(padButton.circle)) {toggleBuild();return;}
    const step=Number(Boolean(pressed(padButton.right)))-Number(Boolean(pressed(padButton.left)));
    if(step){
      const options=availableBuildPieces(state,buildTypes);
      selectPiece(options[(options.indexOf(state.selected)+step+options.length)%options.length]);
    }
    if(pressed(padButton.r1)) world.rotate();
    if(pressed(padButton.r2)) world.tryBlock(false);
    if(pressed(padButton.l2)) world.tryBlock(true);
  }else if(fighting){
    if(pressed(padButton.r2)) world.combat('attack');
    if(pressed(padButton.r1)) world.combat('bow');
    if(pressed(padButton.r3)) world.combat('lock');
    if(pressed(padButton.circle)) world.combat('dodge');
  }else{
    if(pressed(padButton.up)) world.toggleFlight();
    if(!flying&&pressed(padButton.square)) interact(Boolean(held[padButton.l1]));
  }
  if(!flying&&pressed(padButton.cross)) world.jump();
  if(!building&&pressed(padButton.down)) action('quick-slot','potion');
  if(!building&&pressed(padButton.right)) action('quick-slot','ride');
});

const adventureSlotSelector='#adventure-hotbar [data-quick]';
window.addEventListener('pointerdown',event=>{
  if(!event.target.closest('.controller-layer,'+adventureSlotSelector)) useOtherInput();
},true);
window.addEventListener('click',event=>{
  // Keep the controller hotbar in place until the pointer completes its click.
  if(event.target.closest(adventureSlotSelector)) useOtherInput();
});
window.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&!event.defaultPrevented&&!event.repeat&&worldChat.visible()&&!worldChat.contains(event.target)&&
    !ui.opened&&!building&&!vowCeremony&&!kartHub&&!kartOpening&&!dungeonInput?.panel()&&!controller.layer&&
    !event.ctrlKey&&!event.altKey&&!event.metaKey&&!event.target.closest?.('button,a,input,textarea,select,[contenteditable]')&&
    !event.target.closest?.('.online-request,.kart-race-modal')){
    event.preventDefault();event.stopImmediatePropagation();worldChat.focus();return;
  }
  if(!event.ctrlKey&&!event.altKey&&!event.metaKey&&!worldChat.contains(event.target)) useOtherInput();
},true);
ui.view.addEventListener('pointermove',event=>{if(event.movementX||event.movementY) useOtherInput();});

window.addEventListener('keydown',e=>{
  if(vowCeremony||kartHub||kartOpening||sharedRace)return;
  if(!active||dungeonLoading||e.ctrlKey||e.altKey||e.metaKey) return;
  const requests=onlineRequests.element;
  if(requests.contains(e.target)){
    if(e.key==='Escape'){e.preventDefault();document.activeElement.blur();}
    return;
  }
  if(e.shiftKey&&e.code==='KeyN'&&!requests.hidden&&!e.target.closest?.('input,textarea,select,[contenteditable]')){
    e.preventDefault();world.clearKeys();requests.querySelector('button')?.focus();
    return;
  }
  if(dungeonCleanup&&!ui.opened)return;
  const key=e.key.toLowerCase();
  if(key==='escape') {
    e.preventDefault();
    if(ui.opened) action('close'); else if(building)toggleBuild(); else menu('settings');
    return;
  }
  if(jewelShortcut.matches(e)&&(!ui.opened||ui.opened==='jewelry')&&!e.target.closest?.('select')){
    e.preventDefault();
    if(!e.repeat) action('jewelry');
    return;
  }
  if(!building&&!dungeonCleanup&&(!ui.opened||ui.opened==='companions')&&
      (key==='5'||e.code==='Numpad5')&&!e.target.closest?.('input,textarea,select,[contenteditable]')){
    e.preventDefault();
    if(!e.repeat) action('quick-slot','ride');
    return;
  }
  if(ui.opened) return;
  if(state.transit?.mode==='fly'&&(key===' '||key==='x')){
    e.preventDefault();world.setKey(key,true);return;
  }
  if(key===' '&&e.target.closest?.('button')) return;
  if(motionKeys.has(key)) {
    e.preventDefault();world.setKey(key,true);return;
  }
  if(e.repeat) return;
  if(keyPanels[key]) {e.preventDefault();action(keyPanels[key]);return;}
  if(key==='e') interact(e.shiftKey);
  else if(key==='f'){e.preventDefault();action('flight');}
  else if(key==='b') action('build');
  else if(key==='r'&&building) world.rotate();
  else if(key==='r'&&state.riding) action('ride-current');
  else if(key===' '){e.preventDefault();world.jump();}
  else if(building&&/^[1-9]$/.test(key)) selectPiece(availableBuildPieces(state,buildTypes)[Number(key)-1]);
  else if(!building&&/^[1-4]$/.test(key)) action('quick-slot',adventureQuickSlots[Number(key)-1][0]);
});
window.addEventListener('keyup',e=>{
  const key=e.key.toLowerCase();
  world?.setKey(key,false);
  if(active&&saveMode==='tab'&&(motionKeys.has(key)||key===' '||key==='x')) persist(false);
});
window.addEventListener('blur',()=>world?.clearKeys());
window.addEventListener('contextmenu',event=>{
  if(active) event.preventDefault();
},{capture:true});
onGameWindowClose(()=>{if(active){savedOnlineEnemy();persist(false);online.shutdown();}});
function syncChristmas(){
  const date=christmasDate();
  if(date.active===season.active&&(!date.active||date.day===season.day&&date.year===season.year)) return;
  const previous=season;
  season=date;
  world?.setChristmasActive(date.active);
  if(ui.opened!=='christmas') return;
  if(!date.active) menu(null);
  else if(date.year!==previous.year||date.day<previous.day) ui.showChristmasGift(null);
  else ui.refresh();
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&active) persist(false);
  else if(!document.hidden) syncChristmas();
});
setInterval(syncChristmas,1000);
setInterval(()=>{if(active)persist();},3400);
setInterval(()=>{if(active&&saveMode==='tab')persist(false);},900);
document.querySelectorAll('[data-move]').forEach(button=>{
  button.addEventListener('pointerdown',event=>{
    event.preventDefault();button.setPointerCapture(event.pointerId);
    world?.setKey(button.dataset.move,true);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(name,()=>{
    world?.setKey(button.dataset.move,false);
    if(active&&saveMode==='tab'&&name!=='lostpointercapture') persist(false);
  });
});




