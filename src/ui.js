import {hollyPets} from './holly-content.js';
import {burrows,isSoutheast,southeastSpecies,southeastTrails} from './southeast.js';
import {routeDistricts} from './southeast-routes.js';
import {aeriePortals} from './aerie-portals.js';
import {mapPlacements} from './map-placement.js';
import {regionProgressPanel} from './region-progress-ui.js';
import {regionalProgress} from './region-progress.js';
import {fashionReferenceCard} from './fashion-reference.js';
import {premiumClothes,premiumCollections} from './premium-clothes.js';
import {premiumProgress,premiumRoutes} from './premium-progress.js';
import {signalNames,storyChapters,storyIndex,storyLocked,storyStep,validPuzzleMove} from './story-trails.js';
import {ableToCarryRider,adventureQuickSlots,fitToRide,petProgress,wardrobeSlots,wardrobeStock} from './adventure-gear.js';
import {wardWorkshops} from './ward-workshops.js';
import {movableHotbar} from './hotbar-layout.js';
import {icon} from './icons.js';
import {createJewelBox,createJewelReveal,jewelDialog,jewelShortcut,jewelParticles} from './jewel-ui.js';
import {paintJewels} from './jewel-art.js';
import {createWeddingRingPreview,weddingRingCard,ownsWeddingRing} from './vowbell-ring.js';
import './vowbell-ring.css';
import {christmasCalendar} from './christmas-ui.js';
import {christmasPets,christmasPetDays,christmasTreats} from './christmas.js';
import {items, recipes, species, villagers, regions, regionAt, canAfford, recipeAvailable, questReady} from './content.js';
import {wardrobe,supportsFacialHair} from './wardrobe.js';
import {chartHandoff,chartPins,kartAtlasPins,isWorldChartRealm,localPlaces,mapPinStyle,paintRegion,mapFeatures,paintWorldChart} from './cartography.js';
import {geography,groundRealmAt,surfaceGeography,worldPoint} from './overworld.js';
import {mapItemRoute,mapTrackingCard} from './map-item-route.js';
import {atlas,homeland,houses,spells,realmRegions} from './horizons.js';
import {cropFood,furnishings,nearHomestead,propertyArea} from './homestead.js';
import {BANDITS} from './combat.js';
import {frontierPanels} from './frontier-panels.js';
import {createTownPanel} from './town-life-ui.js';
import {mountPropertyWalk,resetPropertyWalk} from './property-walk.js';
import {trackingText,trackingRegion} from './item-tracking.js';
import {canTrackFriend,trackingSelection} from './quest-tracking.js';
import {kitchen} from './town-life.js';
import {portraitIds} from './portrait-ids.js';
import {dungeonEntrances} from './dungeons.js';
import {availablePets,breedingParents,petMoves,petRivals,rivalCues,rivalMove} from './pet-club.js';
import './pet-club.css';
import {companionRequirement} from './companion-capture.js';
import {currentFriend,evolutionColumns,evolutionIds,evolutionRequirement,friendForm,friendStage,displayedFriendStage} from './evolutions.js';
import {epicPanel,epicLockPanel,collectionIcon,routeCollectionPanel} from './route-epic-ui.js';
import {availableBuildPieces,routeFriends,routeFriendHomes,routeItemDetails} from './route-epics.js';
import {paintRouteArtwork} from './route-collection-art.js';
import {routeFriendTile} from './route-fauna.js';
import {paintTidesCharts,tidesAtlasPanel,tidesMapCount,tidesMaps,tidesName,tidesNewsPage,tidesSearchResults,tidesTitleCard} from './tides-atlas.js';
import './route-epics.css';
import './tides-atlas.css';
import {vowbellTitleCard,vowbellNewsPage} from './vowbell-ui.js';
import {vowbellRealm} from './vowbell.js';
import './vowbell.css';
import {kartTitleCard,kartNewsPage} from './kart-news.js';
import {kartCups,isKartCupOpen} from './kart-data.js';
import './kart.css';

const panels={
  online:['compass','Online worlds'],
  wedding:['heart','Wedding venue'],
  weddingTrail:['sparkles','Lantern trail'],
  storyGame:['sparkles','Story challenge'],
  stories:['book','Story trails','Follow local stories across the world'],
  journal:['book','Quest journal','Find leads and track active quests'],
  epics:['compass','Epic dispatches'],
  epicLock:['sparkles','Field lock'],
  routeCollection:['gem','Regional collection'],
  companions:['paw','Field guide','Offerings and friendship'],
  petArena:['sword','Pet Arena','Friendly turn-based matches'],
  petNursery:['heart','Pet Nursery','Breed a new companion'],
  craft:['hammer','Crafting bench','Ingredients from your satchel'],
  bag:['bag','Satchel','Everything you’ve gathered and made'],
  jewelry:['gem','Jewel Box'],
  map:['map','World atlas',Object.values(regions).filter(place=>isWorldChartRealm(place.realm??homeland)).length+
    ' places across '+Object.keys(chartPins).length+' expeditions'],
  wardrobe:['shirt','Wardrobe','Change your look anytime'],
  atlas:['compass','Voyage atlas','Choose a destination'],
  care:['paw','Companion care','Spend time with your traveling companion'],
  sorting:['sparkles','The Sorting Ceremony','Join a Hogwarts house'],
  spells:['sparkles','Spellbook','Lessons and charms'],
  time:['moon','Time of day','Rest to a different time'],
  settings:['settings','Settings','Make yourself at home'],
  market:['bag','Market','Buy supplies or sell your harvest'],
  homestead:['house','Clover Cottage','Your cottage and kitchen garden'],
  wizardTower:['sparkles','Wizard Tower','Travel to a tower you’ve built underground'],
  activities:['house','Town life','Services, discoveries and traveling tools'],
  bounties:['compass','Ranger bounty board','Keep the trails safe for your friends']
};
const stageMoves={
  strike:'uses Strike.', counter:'guards and counters!', guard:'takes a defensive stance.',
  focus:'gathers energy.', jab:'dashes in!', heavy:'charges!', brace:'braces.'
};
const nav=[['bag','Bag','I'],['jewelry','Jewel Box',jewelShortcut.label,jewelShortcut.badge],
  ['companions','Friends','C'],['craft','Craft','K'],['journal','Journal','J'],['map','Map','M']];
const itemIcon=(id)=>icon(items[id][1]);
const pictureSets={...portraitIds,wanted:BANDITS.map(b=>b.id)};
const newFriendIds=['dewbutton','pet-frostfern','pet-emberbells','pet-starcups','silkskip','rollbud','pealfoot'];
const friendPictures=typeof __ROAM_NEW_FRIENDS__==='string'
  ?__ROAM_NEW_FRIENDS__:new URL(import.meta.env.BASE_URL+'new-friends.webp',document.baseURI).href;
const fieldPictures=typeof __ROAM_FIELD_PICTURES__==='string'
  ?__ROAM_FIELD_PICTURES__:new URL(import.meta.env.BASE_URL+'field-portraits.webp',document.baseURI).href;
const itemPictures=typeof __ROAM_ITEM_PICTURES__==='string'
  ?__ROAM_ITEM_PICTURES__:new URL(import.meta.env.BASE_URL+'item-portraits.webp',document.baseURI).href;

const evolutionPictures=typeof __ROAM_EVOLUTION_PICTURES__==='string'
  ?__ROAM_EVOLUTION_PICTURES__:new URL(import.meta.env.BASE_URL+'evolution-portraits.webp',document.baseURI).href;
const christmasPictures=typeof __ROAM_CHRISTMAS_PICTURES__==='string'
  ?__ROAM_CHRISTMAS_PICTURES__:new URL(import.meta.env.BASE_URL+'christmas-portraits.webp',document.baseURI).href;
const christmasPortraitIds=Object.keys(christmasPets);
const evolutionPortraitIds=evolutionIds.filter(id=>!Object.hasOwn(christmasPets,id)&&!Object.hasOwn(routeFriends,id));
const wantedPictures=typeof __ROAM_WANTED_PICTURES__==='string'
  ?__ROAM_WANTED_PICTURES__:new URL(import.meta.env.BASE_URL+'wanted-portraits.webp',document.baseURI).href;

function galleryParticles(total=22){
  return `<span class="garment-particles" aria-hidden="true">${Array.from({length:total},(_,i)=>{
    const angle=i*2.39996,spread=38+(i*19)%57;
    const left=50+Math.cos(angle)*spread*.48,top=49+Math.sin(angle)*spread*.47;
    return `<i class="${i%4===0?'star':''}" style="--x:${left.toFixed(2)}%;--y:${top.toFixed(2)}%;--glint:${i%4===0?8+i%6:2+i%4}px;--delay:${(i*.41%4).toFixed(2)}s"></i>`;
  }).join('')}</span>`;
}

const clothingCanvas=(id,large=false,back=false)=>`<canvas width="${large?680:250}" height="${large?548:182}"
  data-garment-art="${id}" data-garment-side="${back?'back':'front'}" role="img" aria-label="${wardrobeStock[id].name} illustration${back?', back view':''}"></canvas>`;

function evolutionPortrait(id,stage,extra=''){
  if(routeFriends[id])return `<canvas class="art-tile epic-art ${extra}" width="${routeFriendTile}" height="${routeFriendTile}" data-route-friend="${id}" data-form="${stage}" aria-hidden="true"></canvas>`;
  const christmas=Object.hasOwn(christmasPets,id);
  const ids=christmas?christmasPortraitIds:evolutionPortraitIds;
  const at=ids.indexOf(id);
  if(at<0)return `<span class="art-tile art-icon ${extra}" aria-hidden="true">${icon('paw',24)}</span>`;
  const index=at*3+stage;
  const rows=Math.ceil(ids.length*3/evolutionColumns);
  const x=index%evolutionColumns/(evolutionColumns-1)*100;
  const y=Math.floor(index/evolutionColumns)/(rows-1)*100;
  return `<span class="art-tile evolution-art ${extra}" aria-hidden="true"
    style="${christmas?'background-image:var(--christmas-pictures);':''}--art-x:${x}%;--art-y:${y}%;--art-c:${evolutionColumns*100}%;--art-r:${rows*100}%"></span>`;
}

function portrait(id,set,extra=''){
  if(set==='item'&&routeItemDetails[id])return collectionIcon(id,'art-tile '+extra);
  const friendIndex=set==='field'?newFriendIds.indexOf(id):-1;
  if(friendIndex>=0) return `<span class="art-tile field-art ${extra}" aria-hidden="true" style="background-image:var(--new-friends);--art-c:${newFriendIds.length*100}%;--art-r:100%;--art-x:${friendIndex/(newFriendIds.length-1)*100}%;--art-y:0%"></span>`;
  const index=pictureSets[set].indexOf(id), columns=8;
  if(index<0){
    if(set==='field'&&evolutionIds.includes(id)) return evolutionPortrait(id,0,extra);
    const symbol=set==='item'?items[id]?.[1]??'bag':'paw';
    return `<span class="art-tile art-icon ${extra}" aria-hidden="true">${icon(symbol,24)}</span>`;
  }
  const rows=Math.ceil(pictureSets[set].length/columns);
  const x=index%columns/(columns-1)*100,y=Math.floor(index/columns)/(rows-1)*100;
  return `<span class="art-tile ${set}-art ${extra}" aria-hidden="true"
    style="--art-x:${x}%;--art-y:${y}%;--art-c:${columns*100}%;--art-r:${rows*100}%"></span>`;
}

const cover = typeof __ROAM_OFFLINE_COVER__ === 'string'
  ? __ROAM_OFFLINE_COVER__
  : import.meta.env.BASE_URL + 'roam-cover.webp';

import {trails,friendHabitats} from './town-trails.js';
import {southeastLife} from './southeast-life.js';
import {southeastGameNames} from './southeast-games.js';

function logo() {
  return `<span class="brand-mark"><i></i><i></i><i></i>${icon('sparkle',13)}</span>`;
}

function itemBadge(id){return portrait(id,'item','item-icon');}
function action(label, action, symbol, extra='', klass='primary') {
  return `<button class="${klass}" data-action="${action}" ${extra}>${symbol?icon(symbol,17):''}<span>${label}</span></button>`;
}

function trackItemButton(id){
  return Object.hasOwn(items,id)?action('Track','track-item:'+id,'sparkles','aria-label="Track '+items[id][0]+'"','item-track-button'):'';
}

export function createUI(root, state, actions, hasSave) {
  const trackItem=id=>routeItemDetails[id]&&routeItemDetails[id].role!=='material'&&state.inventory[id]>0
    ?'':trackItemButton(id);
  root.style.setProperty('--new-friends','url("'+friendPictures+'")');
  root.style.setProperty('--field-pictures','url("'+fieldPictures+'")');
  root.style.setProperty('--item-pictures','url("'+itemPictures+'")');
  root.style.setProperty('--wanted-pictures','url("'+wantedPictures+'")');
  root.style.setProperty('--evolution-pictures','url("'+evolutionPictures+'")');
  root.style.setProperty('--christmas-pictures','url("'+christmasPictures+'")');
  const sproutPictures=new Map(),furniturePictures=new Map();
  const picturedForm=(id,stage,extra='')=>{
    if(!Object.hasOwn(hollyPets,id))return evolutionPortrait(id,stage,extra);
    const key=id+'/'+stage;
    const picture=sproutPictures.get(key)??actions.sproutPicture(friendForm(id,stage));
    if(!picture)return evolutionPortrait(id,stage,extra);
    sproutPictures.set(key,picture);
    return `<img class="art-tile pet-sprout ${extra}" src="${picture}" alt="" draggable="false">`;
  };
  const friendPortrait=(id,extra='')=>{
    const parents=state.petClub.offspring[id];
    if(parents){
      const picture=sproutPictures.get(id)??actions.sproutPicture(currentFriend(state,id));
      if(!picture) return portrait(parents[0],'field',extra);
      sproutPictures.set(id,picture);
      return `<img class="art-tile pet-sprout ${extra}" src="${picture}" alt="" draggable="false">`;
    }
    const stage=displayedFriendStage(state,id);
    return stage||Object.hasOwn(hollyPets,id)||Object.hasOwn(southeastSpecies,id)?picturedForm(id,stage,extra):portrait(id,'field',extra);
  };
  function furniturePortrait(gift){
    const picture=furniturePictures.get(gift.id)??actions.furniturePicture(gift);
    if(!picture) return icon(gift.icon,35);
    furniturePictures.set(gift.id,picture);
    return `<img class="christmas-furniture-art" src="${picture}" alt="" draggable="false">`;
  }
  root.innerHTML=`
    <div id="view" aria-label="Rainbow Roam game world"></div>
    <main id="welcome">
      <img id="cover-art" src="${cover}" alt="" fetchpriority="high" draggable="false">
      <div class="cover-top"><span class="cover-brand">${logo()}<span>RAINBOW ROAM</span></span><button class="cover-audio" id="cover-audio" aria-label="Toggle sound"></button></div>
      <div class="cover-copy">
        <div class="dedication">${icon('heart',15)} <span>A LITTLE OPEN-WORLD ADVENTURE</span></div>
        <h1>Rainbow<br><em>Roam</em><span class="title-star">${icon('sparkles',39)}</span></h1>
        <p>Follow the rainbow into Blossom Valley.<br>Set out for far shores and islands in the clouds.</p>
        <button class="start" id="start"><span>${hasSave?'Continue roaming':'Begin adventure'}</span>${icon('arrow-right',21)}</button>
        <div class="cover-save">${action('Import progress','import-save','cloud-check','','small-action')}
          <p id="title-import-status" role="status"></p></div>
        <div class="cover-controls"><span class="keyboard-label">Keyboard, touch or PS5 controller</span><span class="controller-label"><kbd>×</kbd> Select <kbd>D-pad</kbd> Move selection</span></div>
        <div class="cover-expansions">${kartTitleCard()}${vowbellTitleCard()}${tidesTitleCard()}</div>
      </div>
      <div class="cover-bottom"><span>${icon('pin',16)} BLOSSOM VALLEY</span><span class="cover-note">FAR HORIZONS ${icon('sparkles',12)}</span></div>
      ${tidesNewsPage()}
      ${vowbellNewsPage()}
      ${kartNewsPage()}
    </main>
    <div id="hud" hidden>
      <div id="location"><span class="location-mark">${logo()}</span><div><small id="region-note"></small><strong id="region"></strong></div></div>
      <button id="clock" data-action="time" class="clock" aria-label="Time of day"></button>
      <div class="header-actions">
        <span id="save-status" title="Progress saves automatically"></span>
        <button data-action="sound" id="sound" class="round" aria-label="Toggle sound"></button>
        <button data-action="wardrobe" class="round" aria-label="Wardrobe" title="Wardrobe (O)">${icon('shirt',20)}</button>
        <button data-action="settings" class="round" aria-label="Settings">${icon('settings',21)}</button>
      </div>
      <button data-action="ride-current" class="small-action dismount" title="Dismount (R)" hidden>Dismount</button>
      <button id="objective" data-action="journal" aria-label="Open quest journal"></button>
      <div id="intro-hint"><div class="keyboard-label"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</span><span>${icon('mouse',17)} Drag to look</span><span><kbd>E</kbd> Interact</span><span><kbd>M</kbd> World atlas</span></div><div class="controller-label"><span><kbd>Left stick</kbd> Move</span><span><kbd>Right stick</kbd> Look</span><span><kbd>□</kbd> Interact</span></div></div>
      <nav id="field-links" aria-label="Frontier tools">
        ${[['market','Market','L','bag'],['homestead','Homestead','U','house'],['bounties','Bounties','Y','compass'],['activities','Town life','N','book'],['online','Online','','compass']].map(([id,label,key,symbol])=>
          action(label,id,symbol,'title="'+label+(key?' ('+key+')':'')+'"','field-tool')).join('')}
      </nav>
      <div id="world-labels" aria-hidden="true"></div>
      <div id="toast-stack" aria-live="polite"></div>
      <button id="interact" data-action="interact" hidden></button>
      <div id="adventure-hotbar" role="group" aria-label="Adventure hotbar">
        ${adventureQuickSlots.map(([id,label,symbol,controllerKey],index)=>`<button type="button" data-action="quick-slot:${id}" data-quick="${id}"
          aria-label="${label}" aria-keyshortcuts="${index+1}" title="${label} (${index+1})"${id==='ride'?' hidden':''}><kbd class="keyboard-label">${index+1}</kbd><kbd class="controller-label">${controllerKey}</kbd>${icon(symbol,17)}${id==='potion'?'<span data-quick-count></span>':''}</button>`).join('')}
      </div>
      <div id="flight-status" hidden></div>
      <div id="item-trail-status" hidden></div>
      <button id="flight-button" data-action="flight" class="round" aria-label="Take flight" title="Take flight (F)">${icon('rainbow',20)}</button>
      <div id="room-camera" role="group" aria-label="Room controls" hidden>
        <button id="leave-tower" class="pill" data-action="leave-tower" hidden>${icon('arrow-right',17)} Leave tower</button>
        <button class="round" data-action="room-zoom:in" aria-label="Zoom room in" title="Zoom in">${icon('plus',17)}</button>
        <button class="round" data-action="room-zoom:out" aria-label="Zoom room out" title="Zoom out"><span aria-hidden="true">−</span></button>
      </div>
      <div id="build-tip" hidden></div><div id="reticle" hidden></div>
      <div class="touch-controls" id="touch-controls">
        <div class="dpad" aria-label="Movement">
          ${['up','left','down','right'].map((dir,i)=>`<button aria-label="Move ${dir}" data-move="${['w','a','s','d'][i]}" class="dir-${dir}">${icon('chevron-'+dir,22)}</button>`).join('')}
        </div>
        <div class="touch-actions">
          <button class="round" data-action="touch-rotate" aria-label="Rotate piece" hidden>${icon('rotate')}</button>
          <button class="round" data-action="touch-remove" aria-label="Remove piece" hidden>${icon('x')}</button>
          <button class="round" data-action="touch-place" aria-label="Place piece" hidden>${icon('plus')}</button>
          <button class="round" data-move=" " data-flight aria-label="Climb" hidden>${icon('chevron-up')}</button>
          <button class="round" data-move="x" data-flight aria-label="Descend" hidden>${icon('chevron-down')}</button>
          <button class="round" data-action="jump" aria-label="Jump">${icon('chevron-up')}</button>
        </div>
      </div>
      <nav id="toolbar" aria-label="Game tools">
        <span class="controller-label controller-toolbar"><kbd>△</kbd> Tools <kbd>Options</kbd> Settings</span>
        ${nav.map(([id,label,key,badge])=>`<button data-action="${id}" class="tool" title="${label} (${key})"${badge?` aria-label="${label}" aria-keyshortcuts="${key}"`:''}>${icon(panels[id][0],22)}<span>${label}</span><kbd>${badge??key}</kbd></button>`).join('')}
        <i></i><button data-action="build" class="tool build" title="Build (B)">${icon('hammer',22)}<span>Build</span><kbd>B</kbd></button>
      </nav>
      <button id="spellbook-link" class="round" data-action="spells" title="Spellbook (T)" aria-label="Spellbook" hidden>${icon('sparkles',20)}</button>
      <button id="buddy" data-action="care" aria-label="Companion care" title="Companion care (P)" hidden></button>
    </div>
    <div id="overlay" hidden></div>
    <div id="jewel-reveal" class="jewel-reveal-host" role="status" aria-live="polite"></div>
    <input id="save-file-picker" type="file" accept=".json,application/json" hidden>
    <div id="game-alert" class="game-alert" hidden role="alert"></div>`;

  const el=(id)=>root.querySelector('#'+id);
  const overlay=el('overlay'), hud=el('hud');
  let southeastTable=null,closeSoutheastTable=null;
  function clearSoutheastTable(){
    closeSoutheastTable?.();
    closeSoutheastTable=null;southeastTable=null;
  }
  const welcome=el('welcome'),newsPages=['vowbell-news','tides-news','kart-news'];
  let titleNews=null;
  function showTitleNews(id,focus=true){
    if(!id&&!titleNews)return false;
    const previous=titleNews;
    titleNews=id;
    welcome.querySelector('.cover-copy').hidden=Boolean(id);
    welcome.querySelector('.cover-bottom').hidden=Boolean(id);
    welcome.classList.toggle('show-tides-news',Boolean(id));
    for(const page of newsPages)el(page).hidden=page!==id;
    if(id){
      el(id).scrollTop=0;
      if(id==='tides-news')paintTidesCharts(el(id));
      if(focus)el(id+'-title').focus({preventScroll:true});
    }else if(focus)welcome.querySelector('[data-action="'+previous+'"]').focus({preventScroll:true});
    return true;
  }
  const jewelBox=createJewelBox(state,id=>actions.action('wear-jewel',id));
  const jewelReveal=createJewelReveal(el('jewel-reveal'));
  const weddingPreview=createWeddingRingPreview(overlay,{paint:paintJewels,particles:jewelParticles});
  let opened=null, detail=null, returnFocus=null,wildPlayback=null;
  let saveMessage='',saveMessageKind='',propertyCleanup=null,entryPreviews={};
  const frontier=frontierPanels(state,{action,itemBadge,trackItem,propertyPreview:view=>entryPreviews[view]??=(actions.propertyPreview?.(view)??''),wantedBadge:id=>portrait(id,'wanted')});
  const town=createTownPanel(state,{action,itemBadge,trackItem,fieldBadge:id=>portrait(id,'field'),friendPortrait,activityContext:actions.activityContext});
  let mini=null, prompt=null, promptHint='', dateText=null, regionKey=null, lastMap=0;
  let trackedMapSource=null;
  let progressRealm=state.realm;
  let mapTab='world',mapRealm=state.realm,mapPlace=null,craftTab='all',wardrobeTab='appearance',portraitView='full';
  let premiumCollection='tailoring',premiumPreview=null,premiumTryOn=false;
  let garmentPaint=0,garmentBack=false;
  const outfitSections={appearance:['morph','skin','eyes'],hair:['style','hair'],clothes:['outfit','coat','accessory']};
  movableHotbar(el('toolbar'),'tools');
  movableHotbar(el('adventure-hotbar'),'adventure');
  const controls=[['W A S D','Move'],['Drag mouse','Look around'],['Shift','Run'],['Space','Jump'],['E','Talk, gather or offer a treat'],['Left click / Tap','Challenge a nearby wild friend'],['Shift + E','Challenge the wild friend at the interaction prompt'],['B','Toggle build mode'],['Left click','Place in build mode or strike in combat'],['Right click','Retrieve a building piece or lock on in combat'],['R','Rotate a building piece or dismount'],['1–9','Select a building piece'],['I / C / K / J / M','Bag / Friends / Craft / Journal and story trails / Map'],[jewelShortcut.label,'Open or close Jewel Box'],['V / P / T','Voyage atlas / Companion care / Spellbook'],['L / U / Y / N','Market / Homestead / Bounties / Town life'],['Z / H / Q','Strike / Bow / Lock target'],['Hold G / X','Guard / Dodge on land'],['Esc','Close the current panel']];
  const padControls=[['Left / right stick','Move / look'],['L3 (hold)','Run'],['× / □','Jump / interact'],['L1 + □','Challenge a wild friend at the prompt'],['△ / Options','Tools / Settings'],['△ → Jewel Box','Open your jewelry collection'],['D-pad / left stick','Move selection in menus'],['× / ○','Select / back'],['Right stick','Scroll a panel'],['D-pad ↑','Take off or land'],['× / ○ (hold)','Climb / descend in flight'],['R1 / L1','Zoom in / out while roaming'],['R2 / R1','Strike / bow in combat'],['L2 (hold) / ○ / R3','Guard / dodge / lock on in combat'],['D-pad ↓','Use HP potion'],['D-pad ← →','Choose a building piece'],['R2 / L2 / R1','Place / remove / rotate in Build mode']];

  function sound() {
    for(const id of ['sound','cover-audio']) {
      el(id).innerHTML=icon(state.sound?'volume':'mute',20);
      el(id).setAttribute('aria-pressed',String(!state.sound));
    }
  }

  function showPromptHint() {
    const hint=el('interact').querySelector('small');
    if(hint) hint.textContent=root.classList.contains('controller-mode')
      ?promptHint.replace(/Click or tap to challenge$/,'L1 + □ to challenge') :promptHint;
  }

  function toast(title,body='',symbol='sparkles') {
    const target=el('toast-stack');
    if(target.children.length>2) target.firstElementChild.remove();
    const card=document.createElement('div');
    card.className='toast';
    card.innerHTML=`<span>${icon(symbol,20)}</span><div><strong></strong><small></small></div>`;
    card.querySelector('strong').textContent=title; card.querySelector('small').textContent=body;
    target.append(card);
    setTimeout(()=>{card.classList.add('fading');setTimeout(()=>card.remove(),300);},3400);
  }

  function objective() {
    const next=storyStep(state);
    el('objective').dataset.action=next?'stories':'journal';
    el('objective').setAttribute('aria-label',next?'Open story trails':'Open quest journal');
    if(next){
      const quest=storyIndex[state.storyTrack];
      el('objective').innerHTML=`<span class="quest-icon">${icon('book',18)}</span><span><small>STORY TRAIL</small><strong>${quest.title.split(' · ')[0]}</strong><em>${next.label} · <span class="story-bearing">${regions[next.place].name}</span></em></span>`;
      return;
    }
    const here=state.realm??homeland;
    const found=villagers.find(v=>v.id===state.trackingQuest&&state.quests[v.id]!=='done') ??
      villagers.find(v=>(v.realm??homeland)===here&&state.quests[v.id]==='active');
    if(!found&&here!==homeland){
      const local=villagers.find(v=>v.region===regionKey&&!state.quests[v.id])??
        (isSoutheast(here)?villagers.find(v=>v.realm===here&&!state.quests[v.id]):null);
      const label=here==='hogwarts'&&!state.magic.house?'Join a Hogwarts house':local?'Meet '+local.name:'Explore '+atlas[here].name;
      const hint=here===vowbellRealm?'Explore the shops or follow the Maypole lantern trail':
        here==='hogwarts'&&!state.magic.house?'Talk to McGonagall in the Great Hall':
        local?.quest??(isSoutheast(here)?'Check the local map for trail signs':'Open the journal to follow a local story');
      el('objective').innerHTML=`<span class="quest-icon">${icon('compass',18)}</span><span><small>${atlas[here].name}</small><strong>${label}</strong><em>${hint}</em></span>`;
      return;
    }
    if(!found && state.quests.poppy==='done' && !state.quests.fern) {
      el('objective').innerHTML=`<span class="quest-icon">${icon('hammer',18)}</span><span><small>PETALWICK</small><strong>Meet the carpenter</strong><em>Talk to Fern near the violet cottage</em></span>`;
      return;
    }
    if(!found) {
      el('objective').innerHTML=`<span class="quest-icon">${icon('compass',18)}</span><span><small>FREE ROAM</small><strong>Wander the valley</strong><em>Meet friends and discover new places</em></span>`;
      return;
    }
    const accepted=state.quests[found.id]==='active';
    const ready=accepted&&questReady(found,state);
    el('objective').innerHTML=`<span class="quest-icon">${icon(ready?'check':'sparkle',18)}</span><span><small>${ready?'READY TO TURN IN':found.id===state.trackingQuest?'TRACKED QUEST':'CURRENT QUEST'}</small><strong>${found.quest}</strong><em>${ready?'Return to '+found.name:accepted?found.find:'Meet '+found.name}</em></span>`;
  }

  function activeBuddy() {
    const id=state.active, buddy=el('buddy');
    buddy.hidden=!id;
    el('spellbook-link').hidden=!state.magic.known.length&&state.realm!=='hogwarts';
    const form=currentFriend(state,id);
    buddy.innerHTML=form?`<span style="--buddy:${form.accent}">${icon('paw',20)}</span><div><small>COMPANION</small><strong>${form.name}</strong></div>`:'';
  }

  function crafting() {
    const tabs=[['all','All recipes'],['ready','Ready to craft'],['food','Treats'],['build','Building'],['decor','Furniture']];
    const category=(id,r)=>Object.hasOwn(furnishings,id)||routeItemDetails[id]?.role==='furniture'?'decor':r.build?'build':'food';
    const ready=Object.values(recipes).filter(r=>recipeAvailable(state,r)&&canAfford(state.inventory,r.cost)).length;
    const stock=Object.entries(recipes).filter(([id,r])=>recipeAvailable(state,r)&&(!routeItemDetails[id]||routeItemDetails[id].realm===state.realm||
      state.inventory[id]>0||Object.keys(r.cost).some(part=>routeItemDetails[part]&&state.inventory[part]>0))&&
      (craftTab==='all'||(craftTab==='ready'?canAfford(state.inventory,r.cost):craftTab===category(id,r))));
    return `<div class="folio-feature workbench-feature"><span class="feature-art" aria-hidden="true">${itemBadge('lantern')}${itemBadge('wood')}${itemBadge('treat')}</span>
      <div><strong>${ready} recipes ready</strong><p>Make treats for wildlife, build outdoors, or craft furniture for Clover Cottage.</p></div>
      ${action('Enter build mode','build','hammer','','small-action')}</div>
      <div class="tab-row folio-tabs">${tabs.map(([id,label])=>`<button data-action="craft-tab:${id}" aria-pressed="${craftTab===id}">${label}</button>`).join('')}</div>
      <div class="recipe-list folio-grid">${stock.map(([id,r])=>{
      const ok=canAfford(state.inventory,r.cost);
      return `<article class="recipe folio-recipe">
        ${itemBadge(id)}<div class="recipe-name"><strong>${items[id][0]} <small>×${r.count}</small></strong>
        <div class="cost" aria-label="Ingredients">${Object.entries(r.cost).map(([item,n])=>`<span class="ingredient-entry ${(state.inventory[item]??0)<n?'low':''}"
          title="${items[item][0]}" aria-label="${items[item][0]}, ${state.inventory[item]??0} of ${n}">
          ${portrait(item,'item','ingredient-art')} ${state.inventory[item]??0}/${n} ${trackItem(item)}</span>`).join('')}</div></div>
        <div class="item-recipe-actions">${trackItem(id)}<button class="small-action" data-action="craft:${id}" ${ok?'':'disabled'}>Craft</button></div>
      </article>`;
    }).join('')||'<p class="folio-empty">Gather ingredients or choose another recipe category.</p>'}</div>`;
  }

  const chapterIcon={holly:'gift',valley:'flower-2',coast:'compass',woods:'trees',frost:'mountain',mesa:'sun',
    delta:'sprout',sky:'rainbow',hogwarts:'sparkles',heath:'flower-2',cinder:'lamp',reef:'gem',
    verdigris:'mountain',orchards:'cherry'};
  let journalScope='current';
  function stories(){
    const stage=storyStep(state);
    const selected=storyChapters[detail]?detail:stage?storyIndex[state.storyTrack].place:regionKey;
    const place=storyChapters[selected]?selected:'village';
    const stories=storyChapters[place];
    const done=stories.filter(story=>state.stories[story.id]===story.steps.length).length;
    const related=[...new Set([regionKey,...Object.keys(state.stories).filter(id=>state.stories[id]<storyIndex[id].steps.length).map(id=>storyIndex[id].place)])];
    const picks=Object.keys(storyChapters).sort((a,b)=>regions[a].name.localeCompare(regions[b].name));
    return `<div class="folio-feature story-cover" style="--story-tint:${regions[place].color}"><span class="chapter-illustration">${icon('book',34)}</span>
      <div><h3>${regions[place].name}</h3><p>${done} / ${stories.length} trails completed</p></div>
      <label class="story-select">Choose a region<select id="story-region-select">${picks.map(id=>`<option value="${id}" ${place===id?'selected':''}>${regions[id].name}</option>`).join('')}</select></label></div>
      ${related.some(id=>id!==place)?`<div class="story-shortcuts">${related.filter(id=>id!==place).map(id=>action(regions[id].name,'story-region:'+id,'pin','','small-action')).join('')}</div>`:''}
      <div class="story-list">${stories.map(story=>{
        const progress=state.stories[story.id], locked=storyLocked(state,story), next=story.steps[progress], finished=progress===story.steps.length;
        const following=state.storyTrack===story.id;
        const caption=finished?'Completed':locked?'Prerequisite':following?'Following':next?'In progress':'Available';
        return `<article class="story-card"><header><span>${caption}</span><strong>${story.title.split(' · ')[0]}</strong></header>
          <p>${next?next.detail:story.summary}</p>
          ${next?`<p class="story-next">${icon('pin',15)} ${next.label} · ${regions[next.place].name} · ${progress+1} / ${story.steps.length}</p>`:''}
          ${locked?`<p class="story-next">Finish ${story.requires.map(id=>storyIndex[id].title.split(' · ')[0]).join(' and ')} first.</p>`:''}
          <footer><small>${Object.entries(story.reward).map(([id,n])=>n+' '+(id==='coins'?'Suncoins':items[id][0])).join(' · ')}</small>
           ${locked||finished?'':action(following?'Resume trail':next?'Follow trail':'Begin trail','story-follow:'+story.id,'compass','','small-action')}
           ${following?action('See destination','story-map','map','','small-action'):''}</footer></article>`;
      }).join('')}</div>`;
  }

  function storyGame(){
    if(!detail)return '';
    const {step,puzzle,answers,show,message}=detail;
    const glyphs=['sun','moon','sparkles','sprout','gift','droplet'];
    let sheet;
    if(puzzle.mode==='route'){
      const cells=['Northwest','North','Northeast','West','Center','East','Southwest','South','Southeast'];
      sheet=`<p>Step to adjacent open squares. Start at the post and reach the lamp.</p>
        <div class="story-board">${cells.map((name,i)=>{
          const visited=i===0||answers.includes(i), blocked=puzzle.walls.includes(i);
          const tone=blocked?'wall':visited?'route':i===8?'goal':'plain';
          const symbol=blocked?'lock':i===8?'lamp':visited?'pin':'circle';
          return `<button data-action="story-play:${i}" data-cell="${tone}" aria-label="${name}${i===0?', start':i===8?', goal':blocked?', blocked':''}"
            ${validPuzzleMove(puzzle,answers,i)?'':'disabled'}>${icon(symbol,21)}${i===0?'<span>Start</span>':i===8?'<span>Lamp</span>':''}</button>`;
        }).join('')}</div>`;
    }else{
      const names=ids=>ids.map(i=>signalNames[i]).join(' → ');
      sheet=(puzzle.mode==='logic'?`<ul class="story-clues">${puzzle.clues.map(clue=>`<li>${clue}</li>`).join('')}</ul>`:
        `<p>${show?'Memorize the signal in order.':'Send the signal back in the same order.'}</p>`)+
        (show?`<div class="story-signal">${puzzle.order.map(i=>`<span>${icon(glyphs[i],23)}${signalNames[i]}</span>`).join('')}</div>`:
        `<div class="story-signal">${(puzzle.choices??signalNames.map((_,i)=>i)).map(i=>action(signalNames[i],'story-play:'+i,glyphs[i],'','small-action')).join('')}</div>
          <p class="story-progress" role="status">${message||(answers.length?names(answers):'Choose the first signal.')}</p>`);
    }
    return `<section class="story-game"><h3>${step.label}</h3>${sheet}
      <div class="story-shortcuts">${!show?action('Start over','story-play:reset','rotate','','small-action'):''}
      ${!show&&puzzle.mode==='echo'?action('Show signal again','story-play:replay','eye','','small-action'):''}</div></section>`;
  }


  function journal() {
    const visible=villagers.filter(v=>!v.epic&&(journalScope==='all'||(journalScope==='active'?
      state.quests[v.id]==='active':(v.realm??homeland)===state.realm)));
    const {quests:{done,total}}=regionalProgress(state,state.realm);
    const commissions=Object.values(wardWorkshops).filter(room=>{
      const n=state.roomActivities[room.id]??0;
      return journalScope==='all'||(journalScope==='active'?n>0&&n<room.activity.steps.length:room.realm===state.realm);
    }).map(room=>{
      const n=state.roomActivities[room.id]??0;
      return `<article class="journal-entry folio-story"><span class="story-mark">${room.name} · ${n}/${room.activity.steps.length}</span><div><strong>${room.activity.title}</strong><p>${room.activity.directions[n]??'Completed · '+room.reward[1]}</p></div></article>`;
    }).join('');
    const chapter=atlas[state.realm],color=chapter.colors?.[0]??'#a9bb8e';
    return `<div class="folio-feature journal-cover" style="--chapter:${color}">
      <span class="chapter-illustration" aria-hidden="true">${icon(chapterIcon[state.realm],40)}</span>
      <div><strong>${chapter.name}</strong><p>${done} of ${total} local quests complete</p><progress max="${total}" value="${done}" aria-label="Local quests completed"></progress></div>
      ${action('Story trails','stories','book','','small-action')} ${action('View map','map','map','','small-action')} ${action('Region progress','region-progress','rainbow','','small-action')}</div>
      <div class="tab-row folio-tabs">${[['active','Active quests'],['current','This expedition'],['all','All stories']].map(([id,label])=>
      `<button data-action="journal-scope:${id}" aria-pressed="${journalScope===id}">${label}</button>`).join('')}
      ${action('Epic dispatches','epics','compass','','small-action')}</div>
      <div class="journal-list folio-grid">${commissions}${Object.entries(trails).filter(([realm])=>journalScope==='all'||(journalScope==='active'?state.trails[realm]>0&&state.trails[realm]<5:realm===state.realm)).map(([realm,trail])=>{
        const stage=state.trails[realm]??0;
        return `<article class="journal-entry folio-story"><span class="story-mark">${atlas[realm].name} · ${stage}/5</span><div><strong>${trail.title}</strong><p>${trail.directions[stage]??'Completed · '+trail.reward}</p></div></article>`;
      }).join('')}${visible.map(v=>{
      const status=state.quests[v.id],ready=status==='active'&&questReady(v,state);
      const realm=v.realm??homeland,place=regions[v.region??regionAt(v.x,v.z,realm)];
      const rewards=Object.keys(v.reward).filter(id=>Object.hasOwn(items,id));
      const goalItem=v.goal.item??v.goal.craft??v.goal.place;
      const selected=state.trackingQuest===v.id;
      const kind=v.goal.bond?'paw':v.goal.spell||v.goal.house?'sparkles':v.goal.stamp?'map':v.goal.place||v.goal.craft?'hammer':'book';
      const label=status==='done'?'Completed':ready?'Return to '+v.name:status?v.find:'Meet '+v.name+' in '+place.name;
      return `<article class="journal-entry folio-story ${status==='done'?'quest-done':''}" style="--chapter:${atlas[realm].colors?.[0]??'#abc091'}">
       <span class="story-mark" title="${place.name}">${icon(status==='done'||ready?'check':kind,20)} ${place.name}</span>
       <div><strong>${v.quest}</strong><p>${label}</p></div>
       <div class="story-bottom">${rewards.map(id=>`<span class="item-story-reward" title="Reward: ${items[id][0]}">${itemBadge(id)}${trackItem(id)}</span>`).join('')}
       ${status==='active'&&goalItem?`<span class="item-story-reward" title="Required: ${items[goalItem]?.[0]}">${itemBadge(goalItem)}${trackItem(goalItem)}</span>`:''}
       ${status!=='done'?`<button data-action="${selected?'clear-quest-track':'track-quest:'+v.id}" class="track" aria-label="${selected?'Stop tracking ':'Track '}${v.quest}" aria-pressed="${selected}">${icon(selected?'x':'sparkles',16)} <span>${selected?'Stop tracking':'Track'}</span></button>`:''}</div>
      </article>`;
    }).join('')||(!commissions?'<p class="folio-empty">No active quests. Check this expedition for someone to meet.</p>':'')}</div>`;
  }

  let friendFilter=null, evolutionId=null, evolutionQuery='';
  const friendTabs=[
    ['new','New friends'],['local','Nearby'],['bonded','Befriended'],['all','All creatures'],['evolutions','Evolution chart']
  ];
  const calendarInvitations=()=>Object.keys(christmasPetDays).filter(id=>
    !state.companions.includes(id)&&companionRequirement(state,id).invited);
  const renderFriendTabs=()=>`<div class="tab-row folio-tabs">${[...friendTabs,
    ...(calendarInvitations().length||friendFilter==='invitations'?[['invitations','Calendar invitations']]:[])].map(([id,label])=>
    `<button data-action="friend-filter:${id}" aria-pressed="${friendFilter===id}">${label}</button>`).join('')}</div>`;
  const orderedLineages=evolutionIds.toSorted((a,b)=>species[a].name.localeCompare(species[b].name));

  function evolutionChart(){
    const id=evolutionId??[state.active,...state.companions].find(id=>evolutionIds.includes(id))??'pearly';
    const forms=[0,1,2].map(stage=>friendForm(id,stage));
    const stage=friendStage(state,id), shown=displayedFriendStage(state,id), owned=state.companions.includes(id);
    const capture=companionRequirement(state,id);
    const careAvailable=owned&&state.bounties.abducted?.pet!==id&&state.townLife.trip?.pet!==id;
    const rows=orderedLineages.map(baseId=>{
      const base=species[baseId], middle=friendForm(baseId,1), final=friendForm(baseId,2);
      return `<li data-evolution-row data-search="${[base.name,middle.name,final.name,base.family,base.place].join(' ').toLowerCase()}">
        <button data-action="show-lineage:${baseId}" aria-current="${id===baseId?'true':'false'}">
          <strong>${base.name}</strong><span>${middle.name}</span><span>${final.name}</span>
        </button></li>`;
    }).join('');
    return `${renderFriendTabs()}
      <div class="evolution-search">
        <label for="evolution-search">Find an evolution line</label>
        <input id="evolution-search" type="search" placeholder="Search by name, family, or habitat" autocomplete="off">
        <p class="evolution-results" aria-live="polite"></p>
      </div>
      <section class="evolution-lineage" aria-labelledby="lineage-title" data-lineage="${id}">
        <div class="lineage-header"><div><h3 id="lineage-title" tabindex="-1">${forms[0].name}’s evolution line</h3>
          <p>${forms[0].family} · ${forms[0].place}${owned?' · Level '+petProgress(state,id).level:''}</p></div>
          ${careAvailable&&stage<2?action('Companion care','care-for:'+id,'heart','','small-action'):''}</div>
        <ol class="evolution-stages">
        ${forms.map((form,index)=>{
          const req=evolutionRequirement(state,id,index);
          const obtained=owned&&index<=stage;
          const current=owned&&index===shown;
          const status=current?'Displayed form':obtained?'Unlocked':index===0?(christmasPetDays[id]?'Calendar gift':'Wild form'):req.ready?'Ready to evolve':'Locked';
          const offering=req&&items[req.item][0];
          return `<li class="evolution-stage" data-stage="${index+1}" ${current?'aria-current="step"':''} style="--form-accent:${form.accent}">
            ${index?`<span class="evolution-arrow" aria-hidden="true">${icon('arrow-right',17)}</span>`:''}
            ${picturedForm(id,index,'evolution-stage-art')}
            <div class="evolution-stage-copy"><small>Stage ${index+1} · ${status}</small>
              <h4${current?' tabindex="-1"':''}>${form.name}</h4><p>${form.lore}</p></div>
            <div class="evolution-requirements">
              ${obtained?'':req?`<strong>From ${forms[index-1].name}</strong>
                <span>${icon('sparkles',14)} Level ${req.level}${owned&&!obtained?' · '+req.petLevel+' now':''}</span>
                <span>${icon('heart',14)} ${req.affinity} friendship${owned&&!obtained?` · ${Math.min(req.friendship,req.affinity)}/${req.affinity}`:''}</span>
                <span>${icon(items[req.item][1],14)} Offer ${req.count} × ${offering}${owned&&!obtained?` · ${req.stock} in bag`:''}</span>
                ${req.away&&!obtained?'<span>Wait for your friend to return.</span>':''}
                ${owned&&index===stage+1?action('Evolve','evolve-friend:'+id+'/'+index,'sparkles',`aria-label="Evolve into ${form.name}" ${req.ready?'':'disabled'}`,'small-action evolution-button'):''}`
                :`<strong>${capture.starter?'Starter companion':'Befriend in '+form.place}</strong>${captureInstructions(capture)}`}
              ${obtained&&stage>0?action(current?'Displaying':'Display this form','show-friend-form:'+id+'/'+index,'eye',
                'aria-label="Display '+form.name+'" aria-pressed="'+current+'"','small-action evolution-button'):''}
            </div>
          </li>`;
        }).join('')}
        </ol>
        <p class="evolution-hint">${owned&&stage>0?'Switching between unlocked appearances is free.':'Win battles to gain XP. Pet, feed, or play with your friend to raise friendship. Evolving uses the listed offering.'}</p>
      </section>
      <section class="evolution-browser" aria-label="Browse evolution lines">
        <ul class="evolution-index">${rows}</ul>
      </section>`;
  }

  function filterEvolutions(search){
    const query=evolutionQuery.trim().toLowerCase();
    let hits=0;
    for(const row of overlay.querySelectorAll('[data-evolution-row]')){
      row.hidden=!row.dataset.search.includes(query);
      if(!row.hidden) hits++;
    }
    const results=search.parentElement.querySelector('.evolution-results');
    results.textContent=hits===0?'No matching evolution lines':`${hits} ${hits===1?'line':'lines'}`;
    const lineage=overlay.querySelector('.evolution-lineage');
    const browser=overlay.querySelector('.evolution-browser');
    browser.hidden=hits===0;
    if(query&&lineage.previousElementSibling!==browser) lineage.before(browser);
    if(!query&&lineage.nextElementSibling!==browser) lineage.after(browser);
  }

  function captureInstructions(rule,{includeProgress=false}={}){
    const showProgress=includeProgress&&rule.progress>0;
    return `${rule.day&&!rule.invited?`<span>Open Santa’s December ${rule.day} door.</span>`:''}
      <span>${rule.count} × ${items[rule.item][0]}${showProgress?' · '+rule.progress+'/'+rule.count+' trust':''}</span>
      ${rule.prerequisite?`<span>${rule.ready?'Befriended':'Befriend first'} · ${species[rule.prerequisite].name}</span>`:''}`;
  }

  function companions() {
    friendFilter??=state.companions.length?'bonded':'new';
    if(friendFilter==='evolutions') return evolutionChart();
    const entries=Object.entries(species);
    if(friendFilter==='all'||friendFilter==='bonded'){
      for(const id of Object.keys(state.petClub.offspring)) entries.push([id,currentFriend(state,id)]);
    }
    const roster=entries.filter(([id,spec])=>friendFilter==='invitations'?
      Object.hasOwn(christmasPetDays,id)&&!state.companions.includes(id)&&companionRequirement(state,id).invited:
      friendFilter==='all'||(friendFilter==='new'?spec.reefIcon||Object.hasOwn(friendHabitats,id)||Object.hasOwn(routeFriendHomes,id):
        friendFilter==='local'?spec.place===regions[regionKey]?.name:state.companions.includes(id))
    );
    const active=currentFriend(state,state.active);
    return `<div class="folio-feature field-guide-feature">
      ${active?friendPortrait(state.active,'feature-specimen'):`<span class="chapter-illustration">${icon('paw',34)}</span>`}
      <div><strong>${active?active.name+' is roaming with you':'Friends of Far Horizons'}</strong>
      <p>${state.companions.filter(id=>Object.hasOwn(species,id)).length} of ${Object.keys(species).length} befriended · Check a creature’s favorite offering before approaching.</p></div>
      ${active?action('Companion care','care','heart','','small-action'):''}</div>
      <div class="pet-club-links">${action('Pet battles','petArena','sword','','small-action')}${action('Breed pets','petNursery','heart','','small-action')}</div>
      ${renderFriendTabs()}
      <div class="companion-list folio-grid">${roster.map(([id])=>{
      const spec=currentFriend(state,id);
      const befriended=state.companions.includes(id),missing=state.bounties.abducted?.pet===id;
      const away=state.townLife.trip?.pet===id;
      const trailHome=routeFriendHomes[id];
      const level=befriended?petProgress(state,id):null;
      const capture=befriended?null:companionRequirement(state,id);
      const rideControls=befriended&&ableToCarryRider(id,species)?`<div class="companion-actions">
        ${fitToRide(state,id,species)?action(state.riding===id?'Dismount':'Ride','ride:'+id,'paw','','small-action'):''}
        ${action(state.rideHotbar?'Remove Ride from hotbar':'Add Ride to hotbar','ride-hotbar:'+id,
          state.rideHotbar?'x':'plus','title="Adventure hotbar · Slot 5"','small-action')}</div>`:'';
      return `<article class="companion-card folio-friend" style="--fur:${spec.color};--accent:${spec.accent}">
        <div class="friend-plate">${friendPortrait(id,'specimen')}${befriended?`<span class="friend-attached">${icon(missing?'pin':'heart',14)}</span>`:''}</div>
        <div class="friend-description"><strong>${spec.name}</strong><small>${spec.family} · ${spec.place}</small>
        ${befriended?`<p>${spec.lore}</p>`:`<div class="offering friend-capture">
          ${capture.starter?'<strong>Petalwick starter</strong>':''}
          ${captureInstructions(capture,{includeProgress:true})}
          ${trackItem(capture.item)}
          ${capture.day&&capture.invited?action('Offer '+items[capture.item][0],
            'invite-calendar-friend:'+id,'paw',capture.ready&&capture.stock>=Math.min(1,capture.remaining)?'':'disabled','small-action'):''}</div>`}
        <div class="friend-location-actions">${canTrackFriend(state,id)?action(state.trackingFriend===id?'Stop tracking':missing?'Track rescue':'Track habitat',
          state.trackingFriend===id?'clear-friend-track':'track-friend:'+id,missing?'heart':'pin',
          'aria-label="'+(state.trackingFriend===id?'Stop tracking ':missing?'Track rescue for ':'Track habitat for ')+spec.name+'" aria-pressed="'+(state.trackingFriend===id)+'"','friend-habitat-button'):''}
        ${!befriended&&(trailHome||Object.hasOwn(friendHabitats,id))?action('Visit '+spec.place,'visit-friend:'+id,'map',
          trailHome&&!state.discoveries.includes(trailHome)?'disabled title="Discover this map to unlock fast travel"':'','small-action'):''}</div>
        ${level?`<div class="friend-xp"><span>Level ${level.level}</span>${level.next?
          `<progress value="${level.current}" max="${level.next}" aria-label="XP to next level"></progress><small>${level.current}/${level.next} XP</small>`:'<small>Max level</small>'}</div>`:''}
        ${friendStage(state,id)>0?`<small>Showing stage ${displayedFriendStage(state,id)+1} · Stage ${friendStage(state,id)+1} unlocked</small>`:''}
        ${evolutionIds.includes(id)?action('Evolution line','show-lineage:'+id,'sparkles','','small-action friend-line-button'):''}
        ${missing?'<strong class="missing-friend">Missing · See the bounty board</strong>':away?'<strong>Out foraging · Check expeditions</strong>':befriended?`<div class="companion-actions"><button data-action="buddy:${id}" class="small-action companion-button" aria-label="${state.active===id?'Send to rest':'Roam together'}">${icon(state.active===id?'moon':'paw',14)} ${state.active===id?'Rest':'Roam'}</button>
          <button data-action="care-for:${id}" class="small-action" aria-label="Care for ${spec.name}">${icon('heart',14)} Care</button></div>`:''}${rideControls}</div></article>`;
    }).join('')||'<p class="folio-empty">No creatures are listed here. Try a different tab or explore another place.</p>'}</div>`;
  }

  function mapTravel(id,label=regions[id].name,style='atlas-place'){
    const unlocked=id==='vowbellQuay'||state.discoveries.includes(id);
    return action(label,'travel:'+id,unlocked?'pin':'lock',
      unlocked?'':'disabled title="Visit this place to unlock fast travel"',style);
  }

  function worldChart(journey,routeKey,tracking){
    const points=chartPins;
    const stamp={valley:'pin',coast:'compass',woods:'trees',frost:'mountain',
      mesa:'sun',delta:'sprout',sky:'rainbow',hogwarts:'sparkles'};
    const ordered=Object.keys(surfaceGeography).filter(isWorldChartRealm);
    const placeEntries=id=>Object.entries(regions).filter(([,r])=>(r.realm??homeland)===id);
    return `<div class="world-chart" aria-label="World chart">
      <canvas id="worldchart" width="1040" height="620" aria-hidden="true"></canvas>
      ${mapItemRoute(journey,tracking)}
      ${Object.entries(points).map(([id,[x,y]])=>`<button data-action="inspect-map:${id}" aria-label="View map of ${atlas[id].name}"
        ${isSoutheast(id)?'class="southeast-chart-pin"':''}
        ${state.realm===id?'aria-current="location"':''} style="--wx:${x}%;--wy:${y}%;--realm:${atlas[id].colors?.[0]??'#c8bf94'}">
        ${icon(stamp[id]??'compass',16)}<span>${atlas[id].name}</span></button>`).join('')}
      ${kartCups.map(cup=>{
        const [x,y]=kartAtlasPins[cup.id],open=isKartCupOpen(state.kart,cup.id);
        return `<button type="button" class="kart-chart-pin" data-action="kart-coast:${cup.id}" aria-label="${cup.name}${open?' racing portal':' tournament locked'}"
          ${open?'':'aria-disabled="true"'} style="--wx:${x}%;--wy:${y}%">
          ${icon(open?'compass':'lock',13)}<span>${cup.name}</span></button>`;
      }).join('')}
      <button type="button" class="tides-map-handoff" data-action="open-tides-atlas" aria-label="Open ${tidesName} atlas"
        title="${tidesName} atlas" style="--wx:${chartHandoff[0]}%;--wy:${chartHandoff[1]}%">
        <span>Island atlas</span>${icon('arrow-right',18)}</button>
      </div>${routeKey}
      <p class="map-travel-note">Visit a place to unlock fast travel on the map.</p>
      <div class="atlas-quick-links">${action('Race at Kart Coast','kart-coast:thimble','compass','','small-action')}
        ${mapTravel('vowbellQuay','Teleport to Vowbell Island','small-action')}
        ${mapTravel(atlas.hogwarts.entry,'Visit Hogwarts','small-action')}
        ${mapTravel(atlas.sky.entry,'Visit the floating islands','small-action')}</div>
      <div class="atlas-index"><h3>World regions</h3>
        ${ordered.map(id=>{
          const entries=placeEntries(id);
          return `<details><summary><strong>${atlas[id].name}</strong><span>${entries.length} ${entries.length===1?'place':'places'}</span></summary>
            <p>${atlas[id].tagline}</p><div class="map-regions">${entries.map(([place])=>mapTravel(place)).join('')}</div></details>`;
        }).join('')}</div>`;
  }

  let routeDistrict=null,routeFocus=null;
  function showTidesDistrict(district,focus=null){
    routeDistrict=district;routeFocus=focus;
    overlay.querySelector('.panel-body').scrollTop=0;
    drawPanel();
    const node=focus&&overlay.querySelector(`[data-tides-node="${focus}"]`);
    if(node){
      node.scrollIntoView({block:'nearest',inline:'center'});
      node.focus({preventScroll:true});
    }else overlay.querySelector('.tides-atlas-tools button')?.focus({preventScroll:true});
  }

  function map() {
    const tabs=`<div class="tab-row map-tabs">${[['world','World atlas'],['local','Local map'],['southeast',tidesName],['progress','Region progress']].map(([id,label])=>
      `<button data-action="map-tab:${id}" aria-pressed="${mapTab===id}">${label}</button>`).join('')}</div>`;
    if(mapTab==='progress') return tabs+regionProgressPanel(state,progressRealm,regionKey);
    const tracking=trackingSelection(state);
    const journey=tracking?actions.trackingJourney():null;
    const tools=mapTrackingCard(tracking,journey);
    if(mapTab==='southeast') return tabs+tools+tidesAtlasPanel(state,routeDistrict,routeFocus,journey?.legs);
    const routeKey=journey?.points?`<span class="map-route-key">${icon('sparkles',14)} Rainbow trail nearby · Dotted route onward</span>`:'';
    if(mapTab==='world') return tabs+tools+worldChart(journey,routeKey,tracking);
    const local=localPlaces(mapRealm);
    const focus=regions[mapPlace];
    const title=focus?.name??atlas[mapRealm].name;
    const featured=mapRealm===state.realm?null:mapPlace??atlas[mapRealm].entry;
    const safePortals=mapPlacements(mapRealm).portals;
    const portals=safePortals.filter(portal=>!mapPlace||portal.place===mapPlace);
    const destination=mapPlace??mapRealm;
    const life=southeastLife(mapRealm);
    const hosts=life?.residents.filter(npc=>npc.game)??[];
    const localWork=life?.activity.steps[state.southeastLife.activities[life.id]??0];
    const workSite=mapRealm===state.realm&&actions.southeastWork?.();
    const workPin=workSite&&mapPinStyle(mapRealm,{x:workSite.point[0],z:workSite.point[1]},mapPlace);
    return tabs+tools+`<div class="atlas-actions">
       ${action(state.trackingMap===destination?'Stop tracking':'Track this map',state.trackingMap===destination?'clear-map-track':'track-map:'+destination,'pin','','small-action')}
       ${mapPlace?action('Full regional map','inspect-map:'+mapRealm,'map','','small-action'):''}
       ${featured?mapTravel(featured,'Travel to '+regions[featured].name,'small-action'):''}
       ${mapRealm==='hogwarts'||state.magic.known.length?action('Spellbook','spells','sparkles','','small-action'):''}</div>
      <h3 class="regional-map-title">${title}</h3>
      ${life?`<p class="southeast-host-note">${icon('message-circle',14)} ${hosts.map(npc=>`${southeastGameNames[npc.game]} with ${npc.name}`).join(' · ')}<br>
        ${localWork?life.activity.title+' · '+localWork.label:life.activity.title+' · Complete'}</p>`:''}
      ${mapRealm==='sky'?`<details class="aerie-directory"><summary>Aerie portal locations</summary>
        <p>Find a ground portal to reach an island and unlock fast travel.</p><div class="map-regions">${aeriePortals.filter(({id})=>safePortals.some(portal=>portal.id===id)).map(({id,ground})=>
          action(regions[id].name+' · '+regions[ground.place].name,'inspect-portal:'+id,'rainbow','','atlas-place')).join('')}</div></details>`:''}
      ${mapRealm==='sky'?'':`<div class="map-sky-adjacent">${realmRegions('sky').filter(([,p])=>{
        const below=worldPoint('sky',p.x,p.z);
        return groundRealmAt(below.x,below.z)===mapRealm;
      }).map(([id,p])=>action(p.name+' above','inspect-island:'+id,'rainbow','aria-label="View map of '+p.name+'"','small-action')).join('')}</div>`}
      <div class="regional-map">
        <canvas id="bigmap" width="1050" height="660" aria-label="Map of ${title}"></canvas>
        ${mapItemRoute(journey,tracking,mapRealm,mapPlace)}
        ${actions.kartPortals?.(mapRealm).map(portal=>{
          const pin=mapPinStyle(mapRealm,portal,mapPlace);
          if(pin.x<3||pin.x>97||pin.y<3||pin.y>97)return '';
          return `<span class="aerie-map-pin kart-local-pin" role="img" aria-label="Kart Coast racing portal" title="Kart Coast racing portal"
            style="--mx:${pin.x}%;--my:${pin.y}%">${icon('compass',16)}</span>`;
        }).join('')??''}
        ${workPin?`<span class="cave-map-pin southeast-work-pin" style="--mx:${workPin.x}%;--my:${workPin.y}%"
          title="${workSite.step.label}">${icon('sparkles',15)}<span>${workSite.step.label}</span></span>`:''}
        ${portals.map(portal=>{
          const pin=mapPinStyle(mapRealm,portal,mapPlace);
          const tip='Aerie portal to '+regions[portal.destination.place].name;
          return `<span class="aerie-map-pin" role="img" aria-label="${tip}" title="${tip}" style="--mx:${pin.x}%;--my:${pin.y}%">${icon('rainbow',17)}</span>`;
        }).join('')}
        ${dungeonEntrances.filter(cave=>cave.realm===mapRealm&&(!mapPlace||regionAt(cave.x,cave.z,mapRealm)===mapPlace)).map(cave=>{
          const pin=mapPinStyle(mapRealm,cave,mapPlace);
          return `<span class="cave-map-pin" style="--mx:${pin.x}%;--my:${pin.y}%" title="${cave.name}">${icon('mountain',15)}<span>${cave.name}</span></span>`;
        }).join('')}
        ${!mapPlace&&mapRealm!=='hogwarts'?local.map(([id,r])=>{
          const pin=mapPinStyle(mapRealm,r,null);
          return `<button class="regional-pin" data-action="inspect-place:${id}" title="View map of ${r.name}" aria-label="View map of ${r.name}"
             style="--mx:${pin.x}%;--my:${pin.y}%;--map-pin:${r.color}">${icon('pin',14)}<span>${r.name}</span></button>`;
        }).join(''):''}
      </div>
      <div class="map-legend"><i></i> You <i></i> Quest giver <span>${journey?.points?routeKey:'Dashed lines mark trails'}</span></div>
      ${mapPlace||mapRealm==='hogwarts'||isSoutheast(mapRealm)?`<ul class="map-features">${mapFeatures(mapRealm,mapPlace).map(label=>`<li>${label}</li>`).join('')}</ul>`:''}
      ${southeastTrails(mapRealm).length?`<div class="map-regions">${southeastTrails(mapRealm).map(({destination})=>
        action('Map of '+atlas[destination.realm].name,'inspect-map:'+destination.realm,'compass','','small-action')).join('')}</div>`:''}
      ${portals.length?`<ul class="map-features aerie-map-key">${portals.map(portal=>
        `<li>${icon('rainbow',15)} Portal to ${regions[portal.destination.place].name}</li>`).join('')}</ul>`:''}
      <p class="map-travel-note">Visit a place to unlock fast travel on the map.</p>
      <div class="map-regions">${local.filter(([id])=>id!==featured).map(([id])=>mapTravel(id)).join('')}</div>`;
  }

  function voyageAtlas(){
    const skyStops=state.realm==='sky'?realmRegions('sky'):[];
    return `${skyStops.length?`<h3>Wind ferry stops</h3><div class="atlas-list">
      ${skyStops.map(([id,r])=>`<button data-action="ferry:${id}" style="--realm:${r.color}">
        <span>${icon('pin',19)}</span><div><strong>${r.name}</strong><small>${r.note}</small></div>${icon('arrow-right',17)}</button>`).join('')}
      </div><h3>Expeditions</h3>`:''}<div class="atlas-list voyage-cards">
      ${Object.entries(atlas).filter(([id])=>!isSoutheast(id)).sort(([first],[second])=>Number(second===vowbellRealm)-Number(first===vowbellRealm)).map(([id,r])=>{
        const visited=state.discoveries.filter(place=>(regions[place]?.realm??homeland)===id).length;
        const count=Object.values(regions).filter(place=>(place.realm??homeland)===id).length;
        return `<button data-action="voyage:${id}" style="--realm:${r.colors?.[0]??'#a5bb8e'}">
          <span>${icon(chapterIcon[id]??'compass',26)}</span>
          <div><strong>${r.name}</strong><small>${r.tagline}</small></div><em>${visited}/${count}</em>
        </button>`;
      }).join('')}</div>${action('Open world atlas','map','map','','panel-link')}`;
  }

  function companionCare(){
    const id=state.active,spec=currentFriend(state,id);
    if(!spec) return `<p class="muted">Choose a befriended creature to roam with you.</p>${action('Open field guide','companions','paw','','panel-link')}`;
    const history=state.care[id]??{affinity:0};
    const food=[...cropFood,...Object.keys(kitchen),...Object.keys(christmasTreats),'softcapBiscuit'].filter(id=>state.inventory[id]>0).map(id=>
      `<div class="item-inline-actions">${action('Feed '+items[id][0].toLowerCase(),'feed-crop:'+id,'sprout',history.resting?'disabled':'','small-action')}${trackItem(id)}</div>`).join('');
    const affinity=history.affinity,label=history.resting?'Taking a nap':affinity>=8?'Inseparable':affinity>=3?'Trusting you':'Getting to know you';
    return `<div class="care-profile" style="--pet:${spec.accent}">
      ${friendPortrait(id,'care-art')}<div><strong>${spec.name}</strong><small>${label}</small></div>
      </div><div class="affinity"><label for="affinity-meter">Friendship</label><meter id="affinity-meter" min="0" max="12" value="${affinity}"></meter><span>${affinity} / 12</span></div>
      <div class="care-buttons">
        ${action('Pet','pet-care:pet','heart',history.resting?'disabled':'','small-action')}
        <div class="item-inline-actions">${action('Give '+items[spec.favorite][0].toLowerCase(),'pet-care:feed','cookie',history.resting||!state.inventory[spec.favorite]?'disabled':'','small-action')}${trackItem(spec.favorite)}</div>
        ${action('Play fetch','pet-care:play','sparkles',history.resting?'disabled':'','small-action')}
        ${action(history.resting?'Wake up':'Take a nap','pet-care:rest','moon','','small-action')}
        ${action('Scout for materials','pet-care:scout','compass',history.resting||affinity<3?'disabled':'','small-action')}
        ${action('Meet local wildlife','pet-care:meet','paw',history.resting?'disabled':'','small-action')}
        ${food}
      </div>${evolutionIds.includes(id)?action('Evolution line','show-lineage:'+id,'sparkles','','panel-link'):''}${affinity<3?'<p class="muted">Reach 3 friendship to scout for nearby materials together.</p>':''}`;
  }

  function petOptions(ids,selected){
    return ids.map(id=>`<option value="${id}" ${id===selected?'selected':''}>${currentFriend(state,id).name}</option>`).join('');
  }

  function rivalOptions(pet){
    const {level}=petProgress(state,pet);
    return Object.entries(petRivals).map(([id,rival])=>{
      const locked=rival.previous&&!state.petClub.wins[rival.previous]||level<(rival.level??1);
      return `<option value="${id}" ${locked?'disabled':''}>${rival.bracket} · ${rival.name}${rival.level?' · Lv. '+rival.level:''}${state.petClub.wins[id]?' ✓':''}</option>`;
    }).join('');
  }

  function petArena(){
    const back=action('Field guide','companions','arrow-right','','small-action');
    const battle=detail;
    if(!battle){
      const eligible=availablePets(state);
      if(!eligible.length) return `<p class="pet-message">Befriend a creature and bring them back for a match.</p>${back}`;
      const pet=eligible.includes(state.active)?state.active:eligible[0];
      return `<form class="pet-form" data-pet-form="pet-match">
        <label>Your companion <select name="pet" required>${petOptions(eligible,pet)}</select></label>
        <label>Rival <select name="rival" required>${rivalOptions(pet)}</select></label>
        <p>Win a bracket to unlock the next. Advanced brackets require level 25, 50, or 75 and earn more XP.</p>
        <div><button class="primary" type="submit">Start battle</button>${back}</div>
      </form>`;
    }
    const result=action('Choose a match','pet-rematch','sword')+back;
    return battleView(battle,result);
  }

  function wildEncounter(){
    const {id}=detail;
    const leave=action('Leave','close',null,'','small-action');
    const spec=species[id],eligible=availablePets(state),capture=companionRequirement(state,id);
    const offer=`<div class="friend-capture">${captureInstructions(capture,{includeProgress:true})}</div>`;
    const introduction=`<div class="wild-intro">${friendPortrait(id)}<div><strong>${spec.family}</strong><p>${spec.place}</p></div></div>`;
    if(!eligible.length){
      const hint=state.companions.length?'Bring an available companion to battle.':
        'Offer a treat to a wild friend first so you have a companion to battle with.';
      return `${introduction}${offer}<p class="pet-message">${hint}</p>${leave}`;
    }
    return `${introduction}${offer}<form class="pet-form" data-pet-form="wild-match">
      <label>Your companion <select name="pet" required>${petOptions(eligible,state.active)}</select></label>
      <p>${capture.starter?'Win to catch '+spec.name+'.':'Win the battle to offer the remaining items together.'}</p>
      <div><button class="primary" type="submit">Start battle</button>${leave}</div>
    </form>`;
  }

  function battleView(battle,resultActions){
    const rival=battle.opponent,pet=currentFriend(state,battle.pet);
    const fighter=(name,art,hp,max)=>`<div class="pet-fighter">${art}<strong>${name}</strong>
      <progress aria-label="${name} health" value="${hp}" max="${max}"></progress><small>${hp} / ${max} HP</small></div>`;
    return `<div class="pet-matchup">${fighter(pet.name,friendPortrait(battle.pet),battle.hp,battle.maxHP)}
      ${fighter(rival.name,portrait(rival.portrait,'field'),battle.rivalHP,rival.hp)}</div>
      <div class="pet-turn" role="status"><strong>${battle.result==='won'?'Victory!':battle.result==='lost'?'Your companion is ready to rest':'Turn '+(battle.turn+1)+' · '+rivalCues[rivalMove(battle)]}</strong>
      ${battle.log?`<p>${battle.log}</p>`:''}</div>
      ${battle.result?`<div class="pet-club-links">${resultActions}</div>`:
        battleMoves()}`;
  }

  function battleMoves(){
    return `<div class="pet-moves">${Object.entries(petMoves).map(([id,[name,symbol,description]])=>
      `<div>${action(name,'pet-turn:'+id,symbol,'aria-describedby="move-'+id+'"','small-action')}<small id="move-${id}">${description}</small></div>`).join('')}</div>`;
  }

  function drawWildArena(){
    const battle=detail.battle;
    const pet=currentFriend(state,battle.pet);
    const rival=battle.opponent;
    const health=(name,role,max,heading='')=>`<div class="wild-health">
      <span>${role}</span><h2 ${heading}>${name}</h2>
      <div><progress aria-label="${name} health" max="${max}"></progress><small></small></div>
      </div>`;
    overlay.className='wild-arena-overlay';
    overlay.innerHTML=`<section class="wild-arena-interface" data-panel="wildEncounter" role="dialog" aria-modal="true" aria-labelledby="panel-title">
      <header class="wild-arena-head">
        ${health(pet.name,'Your companion',battle.maxHP)}
        ${health(rival.name,'Wild companion',rival.hp,'id="panel-title"')}
        <button class="round close" data-action="close" aria-label="Leave battle">${icon('x',21)}</button>
      </header>
      <footer class="wild-arena-controls">
        <div class="wild-arena-status" role="status" aria-atomic="true"><strong></strong><p></p></div>
        <div class="wild-arena-actions">${battleMoves()}</div>
      </footer>
      </section>`;
    updateWildBattle();
  }

  function updateWildBattle(playback=wildPlayback){
    wildPlayback=playback;
    const {battle}=detail;
    const bars=overlay.querySelectorAll('.wild-health progress');
    const values=[playback?.hp??battle.hp,playback?.rivalHP??battle.rivalHP];
    bars.forEach((bar,i)=>{
      bar.value=values[i];
      bar.nextElementSibling.textContent=bar.value+' / '+bar.max+' HP';
    });
    const status=overlay.querySelector('.wild-arena-status'), step=playback?.step;
    const result=playback?null:battle.result;
    const name=step?.actor==='player'?currentFriend(state,battle.pet).name:battle.opponent.name;
    const message=step?name+' '+stageMoves[step.move]:
      result==='won'?'Victory!':result==='lost'?'Your companion is ready to rest':'Turn '+(battle.turn+1)+' · '+rivalCues[rivalMove(battle)];
    if(status.firstElementChild.textContent!==message) status.firstElementChild.textContent=message;
    status.lastElementChild.textContent=playback?'':battle.log;
    const controls=overlay.querySelector('.wild-arena-actions');
    if(result&&controls.dataset.result!==result){
      const restoreFocus=controls.contains(document.activeElement);
      controls.dataset.result=result;
      const capture=companionRequirement(state,battle.rival);
      const cost=capture.starter?0:capture.remaining;
      const canCatch=capture.ready&&capture.invited&&capture.stock>=cost;
      const requirement=!capture.ready?'Befriend '+species[capture.prerequisite].name+' first.':
        cost?'Offer '+cost+' × '+items[capture.item][0]+' · '+capture.stock+' in bag.':'';
      controls.innerHTML=(result==='won'?
        (requirement?`<small class="wild-catch-cost">${requirement}</small>`:'')+
        action('Catch '+battle.opponent.name,'wild-catch','paw',canCatch?'':'disabled'):
        action('Try again','wild-rematch','sword'))+action('Leave','close',null,'','small-action');
      if(restoreFocus) controls.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
    }
    for(const button of controls.querySelectorAll('[data-action^="pet-turn:"]')){
      button.setAttribute('aria-disabled',String(Boolean(playback)));
    }
  }

  function petNursery(){
    const eligible=breedingParents(state,species);
    const back=action('Field guide','companions','arrow-right','','small-action');
    const child=detail?.id&&currentFriend(state,detail.id);
    return `${child?`<div class="pet-birth" role="status">${friendPortrait(detail.id)}<div><strong>${child.name} joined your Friends!</strong><p>${child.lore}</p></div>
      ${state.active!==detail.id?action('Roam together','buddy:'+detail.id,'paw','','small-action'):''}</div>`:''}
      ${detail?.error?`<p class="pet-message" role="alert">${detail.error}</p>`:''}
      ${eligible.length<2?`<p class="pet-message">Bring two available creatures you befriended in the wild.</p>${back}`:
        `<form class="pet-form" data-pet-form="pet-pair">
          <p>A Sprout inherits the first parent’s creature type and original coat, and the second parent’s original accent color. Each pair can have one Sprout.</p>
          <label>First parent <select name="first" required>${petOptions(eligible,eligible[0])}</select></label>
          <label>Second parent <select name="second" required>${petOptions(eligible,eligible[1])}</select></label>
          <p>Cost · 2 Meadow biscuits · ${state.inventory.treat??0} in your satchel ${trackItem('treat')}</p>
          <div><button class="primary" type="submit" ${(state.inventory.treat??0)<2?'disabled':''}>Breed pair</button>${back}</div>
        </form>`}`;
  }

  function sorting(){
    return `<p class="house-intro">“You must be the traveler from the valley. Please step away from the end of the table. The Hat can hear you from the stool. If you have a preference, I suggest you tell it.”</p>
      <div class="atlas-list">${Object.entries(houses).map(([id,[name,color,trait]])=>`
        <button data-action="sort:${id}" style="--realm:${color}"><span>${icon('sparkles',20)}</span>
        <div><strong>${name}</strong><small>${trait}</small></div>${icon('arrow-right',17)}</button>
      `).join('')}</div>`;
  }

  function spellbook(){
    const house=houses[state.magic.house];
    return `<div class="progress-text">${house?house[0]+' · ':''}${Object.keys(state.magic.mastered).length} / 3 charms mastered</div>
      ${house?'':'<p class="muted">Speak to Professor McGonagall in the Great Hall to join a house and begin lessons.</p>'}
      <div class="spell-list">${Object.entries(spells).map(([id,spell])=>{
        const known=state.magic.known.includes(id);
        const teacher=villagers.find(v=>v.id===spell.teacher).name;
        return `<article><div><strong>${spell.name}</strong><small>${known?(state.magic.mastered[id]?'Mastered':'Practice with '+teacher):'Learn from '+teacher}</small><p>${spell.description}</p></div>
          ${action('Cast '+spell.name,'cast:'+id,'sparkles',known?'':'disabled','small-action')}</article>`;
      }).join('')}</div>`;
  }

  function dressingRoom() {
    const {morph}=state.look;
    let sections=outfitSections;
    if(morph===5) sections={...outfitSections,appearance:['morph','skin','eyes','scales'],clothes:['coat','accessory']};
    if(morph===4) sections={appearance:['morph','glowSkin','eyes'],clothes:['coat']};
    if(morph===3) sections={appearance:['morph','fur','ears'],clothes:['toy','coat']};
    if(morph===2) sections={...outfitSections,appearance:['morph','skin','eyes','wingShape'],clothes:['outfit','coat','feather','halo']};
    if(supportsFacialHair(morph)) sections={...outfitSections,appearance:[...outfitSections.appearance,'beard']};
    const premium=wardrobeTab==='premium';
    const tabs=[['appearance','Features'],...(sections.hair?[['hair','Hair']]:[]),['clothes','Outfit'],['collection','Collection'],['premium','Premium']];
    const activeTab=premium||wardrobeTab==='collection'||sections[wardrobeTab]?wardrobeTab:'appearance';
    const hairShortcut=activeTab==='appearance'&&sections.hair;
    const gallery=premium||activeTab==='collection';
    return `<div class="wardrobe-layout ${gallery?'premium-layout':''}">
    ${gallery?'':`<div class="outfit-preview">
      <canvas id="outfit-preview" width="284" height="328" aria-label="Preview of your traveler"></canvas>
      <div class="portrait-controls">
        <button class="small-action" data-action="portrait-view" aria-label="${portraitView==='full'?'Show face close-up':'Show full body'}">${portraitView==='full'?'View face':'Full body'}</button>
        <button class="small-action" data-action="reset-look">${icon('rotate',15)} Reset look</button>
      </div></div>`}
    <div class="wardrobe-options"><div class="tab-row wardrobe-tabs">${tabs.map(([id,name])=>`<button data-action="wardrobe-tab:${id}" aria-pressed="${id===activeTab}">${name}</button>`).join('')}</div>
    <div class="outfit-choices">${premium?premiumWardrobe():activeTab==='collection'?gearCollection():sections[activeTab].map(id=>[id,wardrobe[id]]).map(([id,{label,choices}])=>`
      <fieldset><legend>${label}</legend><div class="outfit-options ${choices[0][1]?'swatches':''}">
      ${choices.map(([name,color],i)=>`<button data-action="look:${id}-${i}" aria-pressed="${(state.look[id]??0)===i}"
        aria-label="${name}" title="${name}" ${color?`style="--swatch:${color}"`:''}>${color?`<span>${icon('check',15)}</span>`:name}</button>`).join('')}
      </div></fieldset>`).join('')}
      ${hairShortcut?`<div>${action('Edit hairstyle and color','wardrobe-tab:hair',null,'','small-action')}</div>`:''}</div></div></div>`;
  }

  function gearCollection(){
    const labels={clothing:'Clothing',pin:'Accessories',finish:'Premium skins'};
    const collection=Object.entries(wardrobeStock).filter(([id,item])=>!item.premium&&(!routeItemDetails[id]||state.inventory[id]>0));
    return wardrobeSlots.map(slot=>{
      const choices=collection.filter(([id,item])=>item.slot===slot&&(slot==='clothing'||state.inventory[id]>0));
      if(!choices.length)return '';
      return `<fieldset class="gear-group"><legend>${labels[slot]}</legend>
        <button class="small-action classic-remove" data-action="wear:${slot}/" aria-pressed="${!state.look[slot]}">None</button>
        <div class="gear-grid ${slot==='clothing'?'classic-garments':''}">
        ${choices.map(([id,item])=>{
          const owned=state.inventory[id]>0;
          const isClothing=slot==='clothing';
          return `${isClothing?'<article class="classic-garment-card">':''}<button data-action="wear:${slot}/${id}" aria-pressed="${state.look[slot]===id}" ${owned?'':'disabled'}>
            ${slot==='clothing'?`<span class="garment-thumb">${clothingCanvas(id)}</span>`:
              `<span class="gear-sample" style="--cloth:${item.color};--trim:${item.trim}"></span>`}
            <strong>${item.name}</strong>${owned?'':`<small>${icon('lock',13)} Collect to wear</small>`}</button>${isClothing?fashionReferenceCard(id,item,true)+'</article>':''}`;
        }).join('')}</div></fieldset>`;
    }).join('')+(ownsWeddingRing(state)?weddingRingCard(state,jewelParticles):'');
  }

  function premiumWardrobe(){
    const collection=premiumCollections[premiumCollection], progress=premiumProgress(state);
    const entries=Object.entries(premiumClothes);
    const collected=entries.filter(([id])=>state.inventory[id]>0).length;
    const visible=entries.filter(([,item])=>item.collection===premiumCollection);
    if(!visible.some(([id])=>id===premiumPreview))premiumPreview=visible[0][0];
    const [verb,instruction]=premiumRoutes[collection.route];
    const current=progress[collection.route],featured=premiumClothes[premiumPreview];
    const ownsFeatured=state.inventory[premiumPreview]>0,wearsFeatured=state.look.clothing===premiumPreview;
    return `<section class="premium-shelf" aria-label="Premium wardrobe">
      <div class="premium-heading"><div><h3>Premium wardrobe</h3><span>${collected} / ${entries.length} earned</span></div>
        <progress value="${collected}" max="${entries.length}" aria-label="Premium garments owned"></progress></div>
      <div class="premium-collections" aria-label="Collections">${Object.entries(premiumCollections).map(([id,{name}])=>
        `<button data-action="premium-collection:${id}" aria-pressed="${premiumCollection===id}">${name}</button>`).join('')}</div>
      <div class="garment-workspace">
        <section class="garment-feature" aria-label="Selected garment">
          <div class="garment-stage ${premiumTryOn?'garment-try-on':''}" style="--garment-accent:${featured.trim}">
            ${premiumTryOn?'<canvas id="outfit-preview" width="284" height="328" aria-label="Preview of your traveler"></canvas>':
              clothingCanvas(premiumPreview,true,garmentBack)+galleryParticles(26)}
          </div>
          <div class="garment-caption"><small>${icon(ownsFeatured?'check':'lock',13)} ${wearsFeatured?'Wearing':ownsFeatured?'Earned':'Catalog preview'}</small>
            <h4>${featured.name}</h4>
            <p>${ownsFeatured?collection.name:instruction+' · '+Math.min(current,featured.target)+' / '+featured.target}</p>
            <div class="garment-actions">
              <button class="small-action" data-action="premium-try" aria-pressed="${premiumTryOn}">${premiumTryOn?'Show artwork':'Try on'}</button>
              ${premiumTryOn?'':`<button class="small-action" data-action="garment-side" aria-pressed="${garmentBack}">${garmentBack?'Show front':'Show back'}</button>`}
              ${ownsFeatured?action(wearsFeatured?'Remove':'Wear','wear:clothing/'+(wearsFeatured?'':premiumPreview),'shirt',
                'aria-label="'+(wearsFeatured?'Remove ':'Wear ')+featured.name+'"','small-action premium-equip'):''}
            </div>
            ${fashionReferenceCard(premiumPreview,featured)}
          </div>
        </section>
        <section class="garment-catalog" aria-label="Collection garments">
          <p class="premium-instruction"><strong>${verb}</strong> · ${instruction}</p>
          <div class="premium-grid">${visible.map(([id,item])=>{
            const owned=state.inventory[id]>0,selected=id===premiumPreview,wearing=state.look.clothing===id;
            return `<article class="premium-card" data-premium-owned="${owned}" data-premium-id="${id}">
              <button data-action="premium-preview:${id}" aria-pressed="${selected}" aria-label="Preview ${item.name}">
                <span class="garment-thumb">${clothingCanvas(id)}<i aria-hidden="true">${icon(wearing?'shirt':owned?'check':'lock',12)}</i></span>
                <span><strong>${item.name}</strong><small>${wearing?'Wearing':owned?'Earned':Math.min(current,item.target)+' / '+item.target}</small></span>
              </button></article>`;
          }).join('')}</div>
        </section>
      </div></section>`;
  }

  function timeOfDay(){
    return `<div class="atlas-list">
      ${[['sunrise','Sunrise','06:21','#e8b19c','sun'],['sunset','Sunset','18:03','#c49dad','sun'],
         ['night','Night','22:09','#8a9ac3','moon']].map(([id,label,time,color,symbol])=>
        `<button data-action="rest-until:${id}" aria-label="Rest until ${label.toLowerCase()}" style="--realm:${color}">
          <span>${icon(symbol,21)}</span><div><strong>Rest until ${label.toLowerCase()}</strong><small>${time}</small></div>
          ${icon('arrow-right',16)}</button>`).join('')}
      </div>`;
  }

  function wizardTower(){
    const linked=dungeonEntrances.filter(cave=>state.dungeons.towers[cave.id]);
    return linked.length?`<div class="atlas-list">${linked.map(cave=>`
      <button data-action="wizard-travel:${cave.id}" style="--realm:#c5b4e4">
        <span>${icon('sparkles',19)}</span><div><strong>${cave.name}</strong><small>Linked dungeon tower</small></div>${icon('arrow-right',17)}
      </button>`).join('')}</div>`
      :'<p class="muted">Find a tower foundation underground. Build a Wizard Tower there to link it to Clover Cottage.</p>';
  }

  function settings() {
    return `<div class="settings-actions">${action('Save progress','save','cloud-check','','small-action')}
      ${action(state.sound?'Mute sound':'Enable sound','sound',state.sound?'volume':'mute','','small-action')}
      ${action('Title screen','title','rainbow','','small-action')}</div>
      <h3>Progress files</h3><div class="settings-actions">
        ${action('Export progress','export-save','cloud-check','','small-action')}
        ${action('Import progress','import-save','bag','','small-action')}
      </div>
      <p id="settings-import-status" role="status" class="save-note"></p>
      <p class="muted">Importing replaces your current progress. Export a backup first to keep it.</p>
      <details class="controls-fold"${root.classList.contains('controller-mode')?' open':''}><summary>DualSense controller controls</summary><dl class="controls-list">${padControls.map(([key,verb])=>`<div><dt>${verb}</dt><dd><kbd>${key}</kbd></dd></div>`).join('')}</dl></details>
      <details class="controls-fold"><summary>Keyboard and mouse controls</summary><dl class="controls-list">${controls.map(([key,verb])=>`<div><dt>${verb}</dt><dd><kbd>${key}</kbd></dd></div>`).join('')}</dl></details>
      <p class="muted">Progress is saved in this browser.</p>`;
  }

  const views={...frontier.views,online:()=>actions.onlineView(detail),wedding:()=>actions.weddingView(detail),weddingTrail:actions.weddingTrailView,activities:()=>town.render(),craft:crafting,journal,stories,storyGame,companions,map,wardrobe:dressingRoom,settings,
    epics:()=>epicPanel(state,detail?.contact,detail?.near),epicLock:()=>epicLockPanel(state,detail),
    routeCollection:()=>routeCollectionPanel(state.realm,state),
    atlas:voyageAtlas,care:companionCare,petArena,petNursery,wildEncounter,sorting,spells:spellbook,time:timeOfDay,wizardTower};
  function refresh() {
    objective(); activeBuddy(); sound();
    if(opened) drawPanel();
  }

  function showPanel(id, info=null) {
    weddingPreview.close();
    if(info?.table!==southeastTable)clearSoutheastTable();
    if(id==='wardrobe'&&['appearance','hair','collection'].includes(info)) wardrobeTab=info;
    if(id==='wardrobe'&&Object.hasOwn(premiumClothes,info?.premium)){
      wardrobeTab='premium';premiumTryOn=false;garmentBack=false;premiumPreview=info.premium;premiumCollection=premiumClothes[premiumPreview].collection;portraitView='full';
    }
    const arena=id==='wildEncounter'&&Boolean(info?.battle);
    root.classList.toggle('wild-arena-mode',arena);
    hud.inert=arena||id==='jewelry'||id==='christmas'||Boolean(info?.table);
    if(!arena) wildPlayback=null;
    if(id==='jewelry') jewelReveal.clear();
    if(!id) {
      propertyCleanup?.();propertyCleanup=null;
      opened=null; detail=null; overlay.hidden=true; overlay.innerHTML=''; mini=null;
      hud.classList.remove('menu-open');
      document.querySelectorAll('.tool').forEach(btn=>btn.removeAttribute('aria-pressed'));
      returnFocus?.focus({preventScroll:true});returnFocus=null;
      return;
    }
    if(!opened&&document.activeElement instanceof HTMLButtonElement) returnFocus=document.activeElement;
    if(id==='craft'&&Object.hasOwn(recipes,info)) craftTab='all';
    if(id==='map'&&info?.progress){
      mapTab='progress';progressRealm=state.realm;
    }else if(id==='map'&&info?.storyPlace){
      mapTab='local';mapPlace=info.storyPlace;mapRealm=regions[mapPlace].realm??homeland;
    }else if(id==='map'&&opened!==id) {mapTab='world';mapRealm=state.realm;mapPlace=null;routeDistrict=null;routeFocus=null;}
    if(id==='homestead'){
      if(opened!==id){resetPropertyWalk(state);entryPreviews={};}
      frontier.openProperty(info?.view??info);
      if(info?.view) frontier.editProperty(info.view,info.slot);
    }
    if(id==='companions'&&info?.filter==='invitations') friendFilter='invitations';
    if(id==='activities') town.show(info);
    if(id==='market') frontier.openMarket(info);
    opened=id; detail=info;
    overlay.hidden=false; hud.classList.add('menu-open');
    document.querySelectorAll('.tool').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.action===id)));
    drawPanel();
    overlay.querySelector('.close')?.focus({preventScroll:true});
    if(id==='craft'&&Object.hasOwn(recipes,info)){
      const target=overlay.querySelector('[data-action="craft:'+info+'"]');
      target?.closest('article')?.scrollIntoView({block:'center'});
      target?.focus({preventScroll:true});
    }
  }

  function drawPanel() {
    weddingPreview.close();
    propertyCleanup?.();propertyCleanup=null;
    if(opened==='wildEncounter'&&detail.battle){
      if(overlay.querySelector('.wild-arena-interface')) updateWildBattle();
      else drawWildArena();
      return;
    }
    if(opened==='christmas'){
      const scroll=overlay.querySelector('.christmas-scroll')?.scrollTop??0;
      const focused=overlay.contains(document.activeElement)?document.activeElement.dataset.action:null;
      overlay.className='christmas-overlay';
      overlay.innerHTML=christmasCalendar(state,detail,friendPortrait,furniturePortrait);
      overlay.querySelector('.christmas-scroll').scrollTop=scroll;
      paintJewels(overlay);
      if(focused) (overlay.querySelector(`[data-action="${focused}"]:not(:disabled)`)??overlay.querySelector('.close'))
        ?.focus({preventScroll:true});
      return;
    }
    if(opened==='jewelry'){
      if(!overlay.querySelector('.jewel-box')){
        overlay.className='jewel-overlay';
        overlay.innerHTML=jewelDialog('data-action="close"');
        jewelBox.mount(overlay.querySelector('.jewel-box'));
      }
      return;
    }
    const oldScroll=overlay.querySelector('.panel-body')?.scrollTop??0;
    const expansionOpen=opened==='homestead'&&overlay.querySelector('.property-expansion')?.open;
    const focused=overlay.contains(document.activeElement)?document.activeElement.dataset.action:null;
    if(opened==='dialog') {
      const {npc,text,button,command,topic,note,choices,table}=detail;
      if(table){
        if(southeastTable===table)return;
        southeastTable=table;
        overlay.className='dialog-overlay southeast-game-overlay';
        overlay.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="dialog-title" class="dialog southeast-game-dialog">
          <div class="dialog-head"><span class="portrait" style="--portrait:${npc.colors[1]}">${icon('message-circle',24)}</span>
          <div><small>${npc.role}</small><h2 id="dialog-title">${npc.name}</h2></div>
          <button class="round close" data-action="close" aria-label="Close game">${icon('x',21)}</button></div>
          <div class="southeast-table" aria-live="off"><p>Setting up the game…</p></div></section>`;
        const mount=overlay.querySelector('.southeast-table');
        import('./southeast-games-ui.js').then(({mountSoutheastGame})=>{
          if(southeastTable===table&&mount.isConnected)closeSoutheastTable=mountSoutheastGame(mount,table);
        }).catch(error=>{
          if(mount.isConnected)mount.textContent='The game could not open. Close this table and try again.';
          console.error(error);
        });
        return;
      }
      overlay.className='dialog-overlay';
      overlay.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="dialog-title" class="dialog">
        <div class="dialog-head"><span class="portrait" style="--portrait:${npc.colors[1]}">${icon('message-circle',24)}</span>
        <div><small>${npc.role}</small><h2 id="dialog-title">${npc.name}</h2></div>
        <button class="round close" data-action="close" aria-label="Close dialogue">${icon('x',21)}</button></div>
        <p>${text}</p>${note?`<p class="dialog-note">${note}</p>`:''}
        ${choices?`<div class="dialog-choices">${choices.map(({label,command})=>action(label,command,null)).join('')}</div>`:''}
        <div class="dialog-actions">
          ${npc.goal?.item&&state.quests[npc.id]!=='done'?trackItem(npc.goal.item):''}
          ${topic?action(topic,'npc-topic:'+npc.id,'book','','small-action'):''}
          ${action(button,command,choices?null:'arrow-right','',choices?'small-action':'primary')}</div></section>`;
      return;
    }
    const [symbol,title,subtitle]=opened==='wildEncounter'?['paw',species[detail.id].name,'Wild encounter']:
      opened==='map'&&mapTab==='southeast'?['map',tidesName+' atlas',tidesMapCount+' playable maps']:panels[opened];
    const property=opened==='homestead'&&state.homestead.owned&&nearHomestead(state);
    const folio=['craft','journal','epics','epicLock','routeCollection','companions','petArena','petNursery','wildEncounter','atlas','market','bounties','activities'].includes(opened);
    const mode=opened==='wardrobe'
      ?{premium:'premium-wardrobe',collection:'classic-wardrobe'}[wardrobeTab]
      :opened==='map'?'map':property?'property':folio?'folio':null;
    overlay.className='drawer-overlay'+(mode?' '+mode+'-overlay':'');
    overlay.innerHTML=`<aside role="dialog" aria-modal="true" aria-labelledby="panel-title" class="drawer${mode?' '+mode+'-drawer':''}" data-panel="${opened}">
      <header><span class="drawer-icon">${icon(symbol,24)}</span><div><h2 id="panel-title">${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div><button class="round close" data-action="close" aria-label="Close panel">${icon('x',21)}</button></header>
      <div class="panel-body">${views[opened]()}</div></aside>`;
    overlay.querySelector('.panel-body').scrollTop=oldScroll;
    paintRouteArtwork(overlay);
    if(opened==='market')weddingPreview.mount(state);
    if(opened==='wardrobe'&&wardrobeTab==='collection')paintJewels(overlay);
    if(expansionOpen){
      const expansion=overlay.querySelector('.property-expansion');
      if(expansion) expansion.open=true;
    }
    mini=el('bigmap');
    if(mini) paintRegion(mini,mapRealm,mapPlace,state,actions.mapHeight);
    const chart=el('worldchart');
    if(chart) paintWorldChart(chart);
    if(opened==='map'&&mapTab==='southeast')paintTidesCharts(overlay);
    if(opened==='settings') renderSaveMessage();
    const search=el('evolution-search');
    if(search) {search.value=evolutionQuery;filterEvolutions(search);}
    if(opened==='homestead'){
      const walk=overlay.querySelector('.property-walk');
      if(walk) propertyCleanup=mountPropertyWalk(walk,state,{start:frontier.propertyView(),renderer:actions.walkRenderer(),
        edit:(view,slot)=>{frontier.editProperty(view,slot);drawPanel();}});
    }
    if(opened==='wardrobe'){
      const preview=el('outfit-preview');
      if(preview)actions.drawOutfit(preview,portraitView,wardrobeTab==='premium'?premiumPreview:null);
      const ticket=++garmentPaint;
      const canvases=[...overlay.querySelectorAll('canvas[data-garment-art]')];
      const paint=()=>{
        if(ticket!==garmentPaint||!canvases[0]?.isConnected)return;
        const canvas=canvases.shift();
        actions.drawGarment(canvas,canvas.dataset.garmentArt,canvas.dataset.garmentSide==='back');
        if(canvases.length)requestAnimationFrame(paint);
      };
      if(canvases.length)requestAnimationFrame(paint);
    }
    if(focused){
      const button=[...overlay.querySelectorAll('button')].find(b=>b.dataset.action===focused&&!b.disabled);
      if(button) button.focus({preventScroll:true});
      else if(focused.startsWith('pet-turn:')){
        overlay.querySelector('[data-action="pet-rematch"],[data-action="wild-rematch"],[data-action="wild-catch"]')?.focus();
      }
      else if(focused.startsWith('evolve-friend:')){
        const form=overlay.querySelector('.evolution-stage[aria-current="step"] h4');
        form?.focus({preventScroll:true});
        form?.closest('.evolution-stage').scrollIntoView({block:'nearest'});
      }
    }
  }

  function renderBuild(building, valid) {
    el('adventure-hotbar').hidden=building;
    el('build-tip').hidden=!building; el('reticle').hidden=!building;
    el('toolbar').classList.toggle('build-active',building);
    const touch=el('touch-controls');
    touch.querySelectorAll('[data-action^="touch-"]').forEach(button=>button.hidden=!building);
    if(!building) return;
    const tip=el('build-tip');
    const stock=state.inventory[state.selected]??0;
    const inside=propertyArea(state.player,state.realm,state.homestead);
    const indoors=state.homestead.owned&&inside&&inside!=='garden';
    tip.innerHTML=`<div class="build-status">${icon('hammer',17)} <strong>Build mode</strong><button data-action="build" title="Exit build mode" aria-label="Exit build mode">${icon('x',16)}</button></div>
      <div class="block-picker">${availableBuildPieces(state,Object.keys(recipes).filter(id=>recipes[id].build)).map((id,i)=>`<button class="${state.selected===id?'active':''}" data-action="piece:${id}" title="${items[id][0]}" aria-label="Select ${items[id][0]}">${i<9?`<kbd>${i+1}</kbd>`:''}${itemIcon(id)}<small>${state.inventory[id]??0}</small></button>`).join('')}</div>
      <p>${items[state.selected][0]} · ${stock?(indoors?'Aim at the floor':'Aim at the ground or a block'):'Craft more at the bench'} ${trackItem(state.selected)}</p>
      <div class="build-keys keyboard-label"><span>Click to place</span><span>Right-click to remove</span><span><kbd>R</kbd> Rotate</span>${indoors?'<span>Drag to orbit</span>':''}</div>
      <div class="build-keys controller-label"><span><kbd>← →</kbd> Piece</span><span><kbd>R2</kbd> Place</span><span><kbd>L2</kbd> Remove</span><span><kbd>R1</kbd> Rotate</span><span><kbd>○</kbd> Exit</span></div>`;
    el('reticle').classList.toggle('valid',valid);
  }

  root.addEventListener('click',(event)=>{
    const button=event.target.closest('[data-action]');
    if(button) {
      const [key,id]=button.dataset.action.split(':');
      if(newsPages.some(id=>key===id||key===id+'-back')){
        showTitleNews(newsPages.includes(key)?key:null);return;
      }
      if(key==='map-tab'||key==='open-tides-atlas') {
        const tab=key==='open-tides-atlas'?'southeast':id;
        if(tab==='progress')progressRealm=mapRealm;
        if(tab==='southeast'&&mapTab==='world'){routeDistrict=null;routeFocus=null;}
        mapTab=tab;mapRealm=state.realm;mapPlace=null;overlay.querySelector('.panel-body').scrollTop=0;drawPanel();
        if(key==='open-tides-atlas')overlay.querySelector('.tides-atlas-tools button')?.focus({preventScroll:true});
        return;
      }
      if((key==='route-district'||key==='route-district-list')&&(id===burrows||Object.hasOwn(routeDistricts,id))){
        showTidesDistrict(id);return;
      }
      if(key==='route-overview'){showTidesDistrict(null);return;}
      if(key==='route-find'&&Object.hasOwn(tidesMaps,id)){
        if(id==='starward'){
          mapRealm=id;mapPlace=null;mapTab='local';overlay.querySelector('.panel-body').scrollTop=0;drawPanel();
        }else showTidesDistrict(tidesMaps[id].district,id);
        return;
      }
      if(key==='inspect-map') {mapRealm=id;mapPlace=null;mapTab='local';overlay.querySelector('.panel-body').scrollTop=0;drawPanel();return;}
      if(key==='track-destination'||key==='inspect-island'){
        const target=key==='inspect-island'?regions[id]:actions.trackingJourney()?.source;
        if(!target?.realm||target.kind==='craft') return;
        mapRealm=target.realm;mapTab='local';
        mapPlace=key==='inspect-island'?id:regions[target.id]?.realm===target.realm?target.id:regionAt(target.x,target.z,target.realm);
        const where=mapPinStyle(mapRealm,target,mapPlace);
        if(where.x<4||where.x>96||where.y<5||where.y>95) mapPlace=null;
        overlay.querySelector('.panel-body').scrollTop=0;drawPanel();
        if(key==='track-destination') overlay.querySelector('.map-item-pin')?.scrollIntoView({block:'nearest'});
        return;
      }
      if(key==='inspect-portal'){
        const ground=aeriePortals.find(portal=>portal.id===id)?.ground;
        if(!ground)return;
        mapRealm=ground.realm;mapPlace=ground.place;mapTab='local';
        overlay.querySelector('.panel-body').scrollTop=0;drawPanel();return;
      }
      if(key==='inspect-place') {mapPlace=id;overlay.querySelector('.panel-body').scrollTop=0;drawPanel();return;}
      if(key==='wardrobe-tab') {
        wardrobeTab=id;premiumTryOn=false;garmentBack=false;portraitView='full';drawPanel();
        overlay.querySelector('.wardrobe-tabs').scrollIntoView({block:'nearest'});
        return;
      }
      if(key==='premium-collection'&&Object.hasOwn(premiumCollections,id)){
        premiumCollection=id;premiumPreview=null;premiumTryOn=false;garmentBack=false;drawPanel();return;
      }
      if(key==='premium-preview'&&Object.hasOwn(premiumClothes,id)){
        premiumPreview=id;premiumTryOn=false;garmentBack=false;portraitView='full';drawPanel();
        if(innerWidth<680)overlay.querySelector('.garment-feature').scrollIntoView({block:'nearest'});
        return;
      }
      if(key==='garment-side'){
        garmentBack=!garmentBack;drawPanel();return;
      }
      if(key==='premium-try'){
        premiumTryOn=!premiumTryOn;portraitView='full';drawPanel();return;
      }
      if(key==='portrait-view') {portraitView=portraitView==='full'?(wardrobeTab==='premium'?'garment':'face'):'full';drawPanel();return;}
      if(key==='journal-scope') {journalScope=id;drawPanel();return;}
      if(key==='friend-filter') {
        friendFilter=id;overlay.querySelector('.panel-body').scrollTop=0;drawPanel();return;
      }
      if(key==='show-lineage'&&evolutionIds.includes(id)){
        evolutionId=id;evolutionQuery='';friendFilter='evolutions';
        showPanel('companions');
        overlay.querySelector('.panel-body').scrollTop=0;
        el('lineage-title').focus({preventScroll:true});
        return;
      }
      if(frontier.select(key,id)) {
        drawPanel();
        if(key==='bounty-file') overlay.querySelector('.bounty-dossier')?.scrollIntoView({block:'nearest'});
        return;
      }
      if(key==='craft-tab') {craftTab=id;drawPanel();return;}
      if(key==='town-tab'){town.show(id);overlay.querySelector('.panel-body').scrollTop=0;drawPanel();return;}
      actions.action(key,id);
    } else if(event.target===overlay) actions.action('close');
  });
  overlay.addEventListener('change',event=>{
    const field=event.target;
    if(field.id==='progress-expedition'&&Object.hasOwn(atlas,field.value)){
      progressRealm=field.value;drawPanel();el('progress-expedition').focus({preventScroll:true});return;
    }
    if(field.name==='pet'&&field.form?.dataset.petForm==='pet-match'){
      const rival=field.form.elements.rival,previous=rival.value;
      rival.innerHTML=rivalOptions(field.value);
      if([...rival.options].some(option=>option.value===previous&&!option.disabled))rival.value=previous;
    }
  });
  overlay.addEventListener('submit',event=>{
    const form=event.target;
    if(form.dataset.onlineForm){
      event.preventDefault();
      actions.onlineSubmit(form,new FormData(form),event.submitter?.value);
      return;
    }
    if(!form.dataset.petForm) return;
    event.preventDefault();
    const values=new FormData(form);
    if(form.dataset.petForm==='wild-match'){
      actions.action('wild-match',values.get('pet'));
      return;
    }
    const fields=form.dataset.petForm==='pet-match'?['pet','rival']:['first','second'];
    actions.action(form.dataset.petForm,fields.map(field=>values.get(field)).join('/'));
  });
  overlay.addEventListener('input',event=>{
    if(event.target.id==='tides-find'){
      overlay.querySelector('.tides-results').innerHTML=tidesSearchResults(event.target.value);
      return;
    }
    if(event.target.id==='evolution-search'){
      evolutionQuery=event.target.value;
      filterEvolutions(event.target);
      return;
    }
    if(!event.target.matches('[data-item-search]')) return;
    const query=event.target.value.trim().toLowerCase();
    let matches=0;
    for(const result of overlay.querySelectorAll('[data-item-result]')){
      result.hidden=!result.dataset.itemResult.includes(query);
      if(!result.hidden) matches++;
    }
    overlay.querySelector('[data-item-empty]').hidden=matches>0;
  });
  overlay.addEventListener('change',event=>{
    if(frontier.select(event.target.dataset.folioFilter,event.target.value)){
      drawPanel();
      overlay.querySelector('[data-folio-filter]')?.focus({preventScroll:true});
    }
  });
  overlay.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&weddingPreview.close()){
      event.preventDefault();event.stopPropagation();return;
    }
    if(event.key!=='Tab') return;
    const focusable=[...overlay.querySelectorAll('button:not(:disabled),a[href],summary,select,input:not([hidden])')]
      .filter(element=>element.getClientRects().length);
    if(!focusable.length) return;
    const first=focusable[0],last=focusable.at(-1);
    if(event.shiftKey && document.activeElement===first) {event.preventDefault();last.focus();}
    else if(!event.shiftKey && document.activeElement===last) {event.preventDefault();first.focus();}
  });
  root.addEventListener('change',event=>{
    if(event.target.id==='story-region-select')actions.action('story-region',event.target.value);
  });
  root.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!welcome.hidden&&showTitleNews(null))event.preventDefault();
  });
  el('start').addEventListener('click',actions.start);
  el('cover-audio').addEventListener('click',()=>actions.action('sound'));
  const filePicker=el('save-file-picker');
  filePicker.addEventListener('change',()=>{
    const file=filePicker.files?.[0];
    filePicker.value='';
    if(file) actions.importFile(file);
  });
  function renderSaveMessage(){
    for(const id of ['title-import-status','settings-import-status']){
      const node=el(id);
      if(node){node.textContent=saveMessage;node.dataset.kind=saveMessageKind;}
    }
  }
  setInterval(()=>{
    if(opened==='homestead'&&overlay.querySelector('.property-workspace:not(.property-walk)')&&frontier.farmChanged()) drawPanel();
    if(opened==='activities'&&town.needsUpdate()) drawPanel();
  },600);
  sound(); objective(); activeBuddy();
  return {
    get opened(){return opened;},
    closeTitleNews:()=>showTitleNews(null),
    view:el('view'),
    setControllerMode(value){root.classList.toggle('controller-mode',value);showPromptHint();},
    pickSaveFile(){saveMessage='';renderSaveMessage();filePicker.click();},
    setSaveAvailable(){el('start').firstElementChild.textContent='Continue roaming';},
    importStatus(message,kind){saveMessage=message;saveMessageKind=kind;renderSaveMessage();
      if(!hud.hidden) toast(kind?'Import failed':'Save imported',message,kind?'lock':'cloud-check');},
    showPanel,refresh,toast,renderBuild,updateWildBattle,marketPlace:frontier.marketPlace,
    showChristmasGift(result){detail=result;drawPanel();},
    driveProperty(move,interact){
      if(!propertyCleanup) return false;
      propertyCleanup.drive?.(move);
      if(interact) propertyCleanup.interact?.();
      return true;
    },
    jewelFound:jewelReveal.show,clearJewelReveal:jewelReveal.clear,
    trackingTrail(tracking,source,distance=0,needsFlight=false,bearing=source){
      trackedMapSource=source??null;
      const panel=el('item-trail-status');
      panel.hidden=!tracking;
      if(!tracking){panel.dataset.readout='';panel.replaceChildren();return;}
      const {kind,title,id}=tracking;
      const where=kind==='map'?(source?.note??''):trackingText(source);
      const hint=!source?.realm?'':source.kind==='craft'?'Crafting bench':source.arrived?'You are here':needsFlight?'Take flight · '+trackingRegion(source):
        source.realm!==state.realm&&kind!=='map'?trackingRegion(source)+' · '+Math.round(distance)+' m':distance<=2?'Within reach':Math.round(distance)+' m';
      const showBearing=source?.realm&&source.kind!=='craft'&&distance>2;
      if(showBearing){
        const start=worldPoint(state.realm,state.player.x,state.player.z),end=worldPoint(bearing.realm,bearing.x,bearing.z);
        const angle=Math.atan2(end.x-start.x,start.z-end.z)+state.player.yaw;
        panel.style.setProperty('--trail-turn',angle+'rad');
      }
      const readout=[id,kind,where,hint,source?.kind,source?.phase,showBearing].join('|');
      if(panel.dataset.readout===readout) return;
      panel.dataset.readout=readout;
      panel.dataset.phase=source?.phase??'';
      panel.innerHTML=`<span class="trail-icon${showBearing?' trail-bearing':''}">${icon(showBearing?'chevron-up':source?.phase==='turn-in'?'check':'sparkles',19)}</span><div><strong>${title}</strong>
        <small>${[where,hint!==where?hint:''].filter(Boolean).join(' · ')}</small>
        ${source?.kind==='craft'?action('Open crafting','open-tracked-recipe:'+source.id,'hammer','','item-track-button'):''}
        ${source?.kind==='build'?action('Build here','prepare-quest-build:'+source.id,'hammer','','item-track-button'):''}</div>
        <button type="button" class="item-track-stop" data-action="clear-${kind}-track" title="Stop ${kind} tracking" aria-label="Stop ${kind} tracking">${icon('x',16)}</button>`;
    },
    clearToasts(){el('toast-stack').replaceChildren();},
    showGame(active) {
      el('welcome').hidden=active; hud.hidden=!active;
      showTitleNews(null,false);
      if(!active) el('start').firstElementChild.textContent='Continue roaming';
      if(active) setTimeout(()=>el('intro-hint').classList.add('faded'),20000);
    },
    saveStatus(saved) {
      const status=el('save-status');
      const label=saved==='tab'?'Saved in this tab':saved?'Saved':'Save unavailable';
      status.title=saved==='tab'?'Progress restores when you reload this tab. Export progress before closing it.'
        :saved?'Progress saves automatically':'Export progress from Settings to keep a copy.';
      status.innerHTML=`${icon(saved?'cloud-check':'x',17)}<span>${label}</span>`;
    },
    error(message){
      el('game-alert').hidden=false; el('game-alert').textContent=message;
    },
    update(region, candidate, clock, now,landing,room,trail,canRide) {
      const bearing=root.querySelector('.story-bearing'), step=storyStep(state);
      if(step&&bearing&&!opened){
        const {player}=state;
        const distance=trail?Math.round(Math.hypot(trail.x-player.x,trail.z-player.z)):null;
        const direction=trail?['N','NE','E','SE','S','SW','W','NW'][Math.round(Math.atan2(trail.x-player.x,player.z-trail.z)/(Math.PI/4)+8)%8]:'';
        const text=distance===null?regions[step.place].name:distance<3?'Nearby':`${direction} · ${distance} m`;
        if(bearing.textContent!==text)bearing.textContent=text;
        bearing.title=step.label;
      }
      root.querySelector('.dismount').hidden=!state.riding;
      const flight=state.transit?.mode==='fly';
      const swimming=state.transit?.mode==='swim';
      const launch=el('flight-button');
      launch.hidden=Boolean(room);
      el('room-camera').hidden=!room;
      el('leave-tower').hidden=room?.kind!=='homestead'||room.id!=='wizardTower';
      launch.setAttribute('aria-label',flight?(landing?'Cancel landing':'Land'):'Take flight');
      launch.title=launch.getAttribute('aria-label')+' (F)';
      const cue=el('flight-status');
      cue.hidden=!flight&&!swimming;
      if(!cue.hidden){
        const y=Math.round((state.transit.y??0)+(geography[state.realm].altitude??0));
        const p=worldPoint(state.realm,state.player.x,state.player.z);
        const named=trackedMapSource?.realm==='sky'?regionAt(trackedMapSource.x,trackedMapSource.z,'sky'):null;
        const stops=realmRegions('sky');
        const stop=named?regions[named]:stops.reduce((nearest,[,entry])=>{
          const distance=place=>Math.hypot(place.x+geography.sky.x-p.x,place.z+geography.sky.z-p.z);
          return distance(entry)<distance(nearest)?entry:nearest;
        },stops[0][1]);
        const target=worldPoint('sky',stop.x,stop.z);
        const bearing=['N','NE','E','SE','S','SW','W','NW'][
          Math.round(Math.atan2(target.x-p.x,p.z-target.z)/(Math.PI/4)+8)%8];
        const distance=Math.round(Math.hypot(p.x-target.x,p.z-target.z));
        const island=state.realm==='sky'&&!named?stop.name:stop.name+' · '+bearing+' · '+distance+' m';
        const text=swimming?'Swimming':
          (landing?'Descending':state.transit.mount?'Riding '+currentFriend(state,state.transit.mount).name:'Flying')+' · '+y+' m';
        if(cue.dataset.status!==text+'|'+island){
          cue.dataset.status=text+'|'+island;
          cue.innerHTML=`<strong>${text}</strong>${flight?`<small>${island}</small><em class="keyboard-label">Space climb · X descend</em><em class="controller-label">× Climb · ○ Descend · ↑ Land</em>`:''}`;
        }
      }
      document.querySelectorAll('[data-flight]').forEach(button=>button.hidden=!flight);
      document.querySelector('[data-action="jump"]').hidden=Boolean(flight);
      if(regionKey!==region){
        regionKey=region;objective();
      }
      const label=el('region');
      const place=room?.name??regions[region].name;
      const district=tidesMaps[state.realm]?.district;
      const island=district? tidesMaps[district].name : state.realm==='sky'?regions[region].name:atlas[state.realm].name;
      if(label.textContent!==place){
        label.textContent=place;
      }
      {
        const note=room?.kind==='homestead'?'Inside the homestead':
          room?'Inside '+(room.town??'Spirehaven'):regions[region].note;
        const location=room||island===place||island===note?note:island+' · '+note;
        if(el('region-note').textContent!==location) el('region-note').textContent=location;
      }
      const hotbar=el('adventure-hotbar');
      const stock=state.inventory.hpPotion??0;
      const fighting=el('view').classList.contains('combat-in-progress');
      for(const button of hotbar.querySelectorAll('[data-quick]')){
        if(button.dataset.quick==='ride'){
          const label=state.riding?'Dismount':'Ride companion';
          button.hidden=!state.rideHotbar;
          button.disabled=!canRide;
          button.setAttribute('aria-label',label);
          button.title=label+' (5)';
          continue;
        }
        button.disabled=Boolean(state.transit)||(button.dataset.quick==='potion'?stock<1||state.health>=5:!fighting);
      }
      hotbar.querySelector('[data-quick-count]').textContent=stock;
      const text=`${String(Math.floor(clock)).padStart(2,'0')}:${String(Math.floor(clock%1*60)).padStart(2,'0')}`;
      if(dateText!==text){
        dateText=text; el('clock').innerHTML=`${icon(clock<6||clock>19?'moon':'sun',17)} ${text}`;
      }
      const target=el('interact');
      const identity=candidate?candidate.label+'|'+candidate.hint:null;
      if(prompt!==identity){
        prompt=identity; target.hidden=!candidate;
        if(candidate) {
          promptHint=candidate.hint;
          target.innerHTML=`<kbd class="keyboard-label">E</kbd><kbd class="controller-label">□</kbd><span><strong>${candidate.label}</strong><small></small></span>`;
          showPromptHint();
        }
      }
      if(mini && now-lastMap>.75){paintRegion(mini,mapRealm,mapPlace,state,actions.mapHeight);lastMap=now;}
    },
    setReticle(valid,x,y){const target=el('reticle');target.classList.toggle('valid',valid);target.style.left=x+'%';target.style.top=y+'%';}
  };
}

