import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {Box3} from 'three';
import {chromium,expect} from 'playwright/test';
import {preview} from 'vite';
import {newGame,SAVE_KEY,items,species} from '../src/content.js';
import {companionRequirement,offerCompanion} from '../src/companion-capture.js';
import {normalizeSave} from '../src/save-files.js';
import {santaPosition,santaStops} from '../src/christmas-stops.js';
import {christmasClaimed,christmasDate,christmasGifts,claimChristmasGift} from '../src/christmas.js';
import {mapPlacements} from '../src/map-placement.js';
import {horizonTerrain} from '../src/horizon-land.js';
import {townsByPlace} from '../src/town-data.js';
import {awardJewel,jewels,jewelsById} from '../src/jewelry.js';
import {furnishings,home,workHomestead} from '../src/homestead.js';
import {homesteadItem} from '../src/homestead-art.js';
import {creature} from '../src/models.js';

const calendar=page=>page.getByRole('dialog',{name:'Santa’s Christmas Calendar'});
const door=(page,day)=>calendar(page).locator('[data-action="christmas-door:'+day+'"]');
const santa=page=>page.locator('#interact:not([hidden])').filter({hasText:'Talk to Santa'});
const saved=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);
const day=(year,month,date)=>new Date(year,month-1,date,12);
const fixed=(year,month,date)=>new Date(Date.UTC(year,month-1,date,11));
const captures=process.env.ROAM_CHRISTMAS_CAPTURES;
const liveUrl=process.env.ROAM_CHRISTMAS_URL;
const offline=process.argv.includes('--offline');
const capture=(page,name)=>captures&&page.screenshot({path:join(captures,name+'.png'),animations:'disabled',timeout:45000});

function verifyRules(){
  const state=newGame();
  const ids=new Set();
  const kinds=new Set();
  assert.equal(christmasGifts.length,31);
  assert(!christmasDate(day(2026,11,30)).active);
  assert(!christmasDate(day(2027,1,1)).active);
  assert.equal(claimChristmasGift(state,1,day(2026,11,30)),null);
  assert.equal(claimChristmasGift(state,12,day(2026,12,11)),null);
  assert.equal(claimChristmasGift(state,0,day(2026,12,11)),null);
  assert.equal(claimChristmasGift(state,1.5,day(2026,12,11)),null);
  for(const gift of christmasGifts){
    assert(!ids.has(gift.id));
    ids.add(gift.id);kinds.add(gift.kind);
    const valid=day(2026,12,gift.day);
    assert.equal(claimChristmasGift(state,gift.day,valid).status,gift.kind==='pet'?'invitation':'received');
    assert.equal(claimChristmasGift(state,gift.day,valid).status,'opened');
    if(gift.kind==='pet'){
      assert(!state.companions.includes(gift.id)&&species[gift.id].festive);
      assert(companionRequirement(state,gift.id).invited);
      assert(!new Box3().setFromObject(creature(species[gift.id]).group).isEmpty());
    }else if(gift.kind==='earrings'||gift.kind==='necklace'){
      assert.equal(jewelsById[gift.id].kind,gift.kind);
      assert(state.jewelry.includes(gift.id));
    }else{
      assert.equal(items[gift.id][0],gift.name);
      assert.equal(state.inventory[gift.id],gift.count);
    }
    if(gift.kind==='furniture'){
      assert(furnishings[gift.id]);
      assert(!new Box3().setFromObject(homesteadItem(gift.id)).isEmpty());
    }
  }
  state.companions.push('dawn');
  for(const gift of christmasGifts.filter(gift=>gift.kind==='pet')){
    const rule=companionRequirement(state,gift.id);
    for(let i=0;i<rule.count;i++) offerCompanion(state,gift.id);
    assert(state.companions.includes(gift.id));
  }
  assert.deepEqual([...kinds].sort(),['earrings','furniture','item','necklace','pet']);
  assert.equal(normalizeSave(state).christmas[2026],0x7fffffff);
  const old=normalizeSave({...state,christmas:undefined});
  assert.deepEqual(old.christmas,{});
  assert.deepEqual(normalizeSave({...state,christmas:{2026:-1,2027:0x80000000,2028:1}}).christmas,{2028:1});
  assert.equal(claimChristmasGift(state,1,day(2027,12,1)).status,'received');
  assert.equal(state.inventory.christmasGingerbread,6);
  assert.equal(claimChristmasGift(state,3,day(2027,12,3)).status,'owned');
  assert.equal(claimChristmasGift(state,4,day(2027,12,4)).status,'owned');
  assert.equal(claimChristmasGift(state,1,day(2026,12,1)).status,'opened');
  assert.equal(claimChristmasGift(state,31,day(2027,1,1)),null);
  assert(christmasClaimed(state,2026,31));
  assert.equal(state.jewelry.filter(id=>id==='christmas-snowflake').length,1);
  assert.equal(state.companions.filter(id=>id==='christmasMintwhisk').length,1);
  assert.equal(awardJewel({jewelry:jewels.filter(jewel=>jewel.source!=='christmas').map(jewel=>jewel.id)},'pet'),null);
  Object.assign(state.player,{x:home.x,z:home.z+2});
  state.homestead.owned=true;
  assert(workHomestead(state,'decorate',0,'christmasTree'));
  assert.equal(normalizeSave(state).homestead.decor[0],'christmasTree');
  const stops=new Map(santaStops.map(stop=>[stop.id,stop]));
  assert.equal(stops.size,santaStops.length);
  for(const town of Object.values(townsByPlace)) assert.equal(stops.get(town.place)?.realm,town.realm);
  assert.deepEqual(santaPosition({x:4,z:6},(x,z)=>x===4&&z===7),[4,7]);
  assert.equal(santaPosition({x:4,z:6},()=>false),null);
}

verifyRules();
const server=liveUrl||offline?null:await preview({preview:{host:'127.0.0.1',port:0}});
const url=liveUrl??(offline?new URL('../Rainbow Roam.html',import.meta.url).href:server.resolvedUrls.local[0]);
const errors=[];
let browser;

async function open({date,state,mobile=false,pad=false}){
  const page=await browser.newPage({offline,isMobile:mobile,hasTouch:mobile,timezoneId:'Europe/Stockholm',
    viewport:mobile?{width:390,height:744}:{width:1280,height:840}});
  page.setDefaultTimeout(20000);
  page.on('pageerror',error=>errors.push(error.message));
  await page.clock.setFixedTime(date);
  await page.addInitScript(({key,state,pad})=>{
    if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(state));
    if(pad){
      const buttons=Array(17).fill(false),test={buttons,samples:0};
      window.christmasPad=test;
      Object.defineProperty(navigator,'getGamepads',{value:()=>{
        test.samples++;
        return [{index:0,id:'DualSense Wireless Controller',connected:true,mapping:'standard',axes:[0,0,0,0],
          buttons:buttons.map(pressed=>({pressed,value:Number(pressed)}))}];
      }});
    }
  },{key:SAVE_KEY,state,pad});
  await page.goto(url);
  return page;
}

async function start(page){
  await page.locator('#start').click();
  await expect(page.locator('#hud')).toBeVisible({timeout:30000});
}

async function padPress(page,index){
  await page.evaluate(async index=>{
    const pad=window.christmasPad;
    for(const pressed of [true,false]){
      const sample=pad.samples;
      pad.buttons[index]=pressed;
      while(pad.samples===sample) await new Promise(requestAnimationFrame);
    }
  },index);
}

async function assertCalendarArt(page){
  const art=calendar(page).locator('.christmas-village-art');
  await expect(art).toBeVisible();
  assert(await art.evaluate(async image=>{
    await image.decode();
    return image.naturalWidth>1000&&image.naturalHeight>300;
  }));
  assert(await calendar(page).evaluate(panel=>{
    const {left,right}=panel.getBoundingClientRect();
    return Math.abs(left-(innerWidth-right))<2;
  }));
}

const nearby=newGame();
Object.assign(nearby.player,{x:4.7,z:7.6,yaw:-.58});
nearby.sound=false;
nearby.companions.push('dawn');

try{
  const candidates=[
    [process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe'],
    [process.env['ProgramFiles(x86)'],'Microsoft','Edge','Application','msedge.exe']
  ];
  const executablePath=process.env.ROAM_BROWSER||candidates.filter(([folder])=>folder).map(parts=>join(...parts)).find(existsSync);
  browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader']});
  const desktop=await open({date:new Date('2026-11-30T22:59:59Z'),state:nearby});
  await start(desktop);
  await expect(santa(desktop)).toBeHidden();
  assert.equal(await desktop.locator('.santa-name').count(),0);
  await desktop.clock.setFixedTime(new Date('2026-11-30T23:00:00Z'));
  await expect(santa(desktop)).toBeVisible({timeout:12000});
  await capture(desktop,'santa-in-petalwick');
  await desktop.keyboard.press('e');
  await expect(calendar(desktop)).toBeVisible();
  await expect(calendar(desktop).locator('.christmas-door')).toHaveCount(31);
  await expect(door(desktop,1)).toBeEnabled();
  await expect(door(desktop,2)).toBeDisabled();
  await assertCalendarArt(desktop);
  await desktop.clock.setFixedTime(fixed(2026,12,11));
  await expect(door(desktop,11)).toBeEnabled({timeout:12000});
  await expect(door(desktop,12)).toBeDisabled();
  await expect(door(desktop,11)).toHaveAttribute('aria-current','date');
  await door(desktop,1).click();
  await expect(calendar(desktop).getByText('3 × Gingerbread Star')).toBeVisible();
  await door(desktop,1).click();
  assert.equal((await saved(desktop)).inventory.christmasGingerbread,3);
  await door(desktop,2).click();
  await expect(calendar(desktop).locator('img.christmas-furniture-art')).toBeVisible();
  await door(desktop,3).click();
  await expect(calendar(desktop).getByText('Snowflake Star Earrings',{exact:true})).toBeVisible();
  const jewelArt=await calendar(desktop).locator('canvas').evaluate(canvas=>
    canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some((channel,index)=>index%4===3&&channel>0));
  assert(jewelArt);
  await capture(desktop,'december-11-calendar');
  await door(desktop,9).click();
  await door(desktop,4).click();
  await expect(calendar(desktop).locator('.christmas-pet-art')).toBeVisible();
  assert(!(await saved(desktop)).companions.includes('christmasMintwhisk'));
  await calendar(desktop).getByRole('button',{name:'View invitations'}).click();
  for(let i=0;i<3;i++) await desktop.locator('[data-action="invite-calendar-friend:christmasMintwhisk"]').click();
  const first=(await saved(desktop));
  assert.equal(first.inventory.christmasWreath,1);
  assert(first.jewelry.includes('christmas-snowflake'));
  assert(first.companions.includes('christmasMintwhisk'));
  await desktop.getByRole('button',{name:'Befriended',exact:true}).click();
  await expect(desktop.locator('#overlay').getByText('Mintwhisk',{exact:true})).toBeVisible();
  await desktop.locator('.companion-card').filter({hasText:'Mintwhisk'}).getByRole('button',{name:'Evolution line'}).click();
  await expect(desktop.getByRole('heading',{name:'Peppermint Snowbound',exact:true})).toBeVisible();
  const portraits=desktop.locator('.evolution-stage .evolution-stage-art');
  await expect(portraits).toHaveCount(3);
  assert(await portraits.first().evaluate(async tile=>{
    const url=getComputedStyle(tile).backgroundImage.match(/^url\("([^"]+)"\)$/)?.[1];
    if(!url) return false;
    const image=new Image();
    image.src=url;
    await image.decode();
    return image.naturalWidth===768&&image.naturalHeight===288;
  }));
  await desktop.keyboard.press('Escape');
  await desktop.keyboard.press('c');
  await desktop.getByRole('button',{name:'Befriended',exact:true}).click();
  await desktop.locator('[data-action="buddy:christmasMintwhisk"]').click();
  assert.equal((await saved(desktop)).active,'christmasMintwhisk');
  await desktop.keyboard.press('Escape');
  await desktop.keyboard.press('i');
  await desktop.locator('[data-action="bag-select:christmasGingerbread"]').click();
  await desktop.getByRole('button',{name:'Feed friend',exact:true}).click();
  assert.equal((await saved(desktop)).inventory.christmasGingerbread,2);
  assert.equal((await saved(desktop)).care.christmasMintwhisk.affinity,2);
  await desktop.close();

  const stop=santaStops.find(stop=>stop.id==='windmerequay');
  const placement=mapPlacements(stop.realm),land=horizonTerrain(stop.realm);
  const position=santaPosition(stop,(x,z)=>land.walkable(x,z)&&placement.clearScenery(x,z,1.20));
  assert(position,'Windmere Quay has room for Santa');
  const [x,z]=position;
  const traveler={...first,realm:stop.realm,player:{x,z,yaw:0}};
  const town=await open({date:fixed(2026,12,31),state:traveler,mobile:true});
  await start(town);
  await expect(santa(town)).toBeVisible({timeout:12000});
  await santa(town).tap();
  await expect(calendar(town)).toBeVisible();
  await expect(door(town,1)).toHaveAttribute('data-door-state','opened');
  await expect(door(town,31)).toBeEnabled();
  await door(town,31).tap();
  await expect(calendar(town).getByText('New Year Cuckoo Clock',{exact:true})).toBeVisible();
  await capture(town,'december-31-mobile');
  assert.equal((await saved(town)).inventory.christmasClock,1);
  await town.clock.setFixedTime(new Date('2026-12-31T23:00:00Z'));
  await expect(calendar(town)).toBeHidden({timeout:12000});
  await expect(santa(town)).toBeHidden();
  await expect(town.locator('.santa-name:visible')).toHaveCount(0);
  await town.clock.setFixedTime(fixed(2027,12,1));
  await expect(santa(town)).toBeVisible({timeout:12000});
  await santa(town).tap();
  await expect(door(town,1)).toHaveAttribute('data-door-state','ready');
  await expect(door(town,31)).toBeDisabled();
  await door(town,1).tap();
  assert.equal((await saved(town)).inventory.christmasGingerbread,6);
  await town.close();

  const controller=await open({date:fixed(2026,12,11),state:nearby,pad:true});
  await padPress(controller,0);
  await expect(santa(controller)).toBeVisible({timeout:30000});
  await padPress(controller,2);
  await expect(calendar(controller)).toBeVisible();
  await expect(door(controller,1)).toBeFocused();
  await padPress(controller,15);
  await expect(door(controller,2)).toBeFocused();
  await padPress(controller,0);
  await expect(calendar(controller).getByText('Holly Hearth Wreath',{exact:true})).toBeVisible();
  await expect(door(controller,2)).toBeFocused();
  await padPress(controller,1);
  await expect(calendar(controller)).toBeHidden();
  await controller.close();
  assert.deepEqual(errors,[]);
  console.log('CHRISTMAS_PLAYTEST_PASSED');
}finally{
  await browser?.close();
  await server?.httpServer?.close();
}
