import {icon} from './icons.js';
import {christmasClaimed,christmasDate,christmasGifts} from './christmas.js';

const village=typeof __ROAM_CHRISTMAS_VILLAGE__==='string'
  ?__ROAM_CHRISTMAS_VILLAGE__:new URL(import.meta.env.BASE_URL+'christmas-village.webp',document.baseURI).href;
const types={item:'Companion treat',furniture:'Cottage furniture',pet:'Companion',earrings:'Earrings',necklace:'Necklace'};

function giftIcon(gift){
  return gift.icon??(gift.kind==='pet'?'paw':'gem');
}

function door(gift,state,date,reveal){
  const {day,name}=gift,opened=christmasClaimed(state,date.year,day),locked=!date.active||day>date.day;
  const status=locked?'locked':opened?'opened':'ready';
  const label='December '+day+', '+(locked?'locked':opened?'opened, '+name:'ready to open');
  const current=!locked&&day===date.day;
  const selected=reveal?.gift.day===day&&!locked;
  return `<button type="button" class="christmas-door is-${status}${selected?' is-selected':''}${selected&&reveal.status!=='opened'?' is-opening':''}"
      data-action="christmas-door:${day}" data-door-state="${status}" aria-label="${label}"
      ${current?'aria-current="date"':''} ${locked?'disabled':''}>
    <span class="christmas-door-face"><span class="christmas-door-number">${day}</span>
      <span class="christmas-door-symbol">${locked?icon('lock',13):opened?icon(giftIcon(gift),18):icon(day===24||day===25?'sparkles':'sparkle',16)}</span></span>
    ${!locked&&!opened?'<i class="christmas-latch" aria-hidden="true"></i>':''}
  </button>`;
}

function reward(reveal,petPortrait,furniturePortrait){
  if(!reveal) return `<div class="christmas-reward-icon">${icon('gift',29)}</div>
    <div><strong>Choose a door</strong><p>You can open any door through today, including days you missed.</p></div>`;
  const {gift,status}=reveal;
  const jewel=gift.kind==='earrings'||gift.kind==='necklace';
  const art=jewel?`<canvas width="246" height="173" data-jewel-art="${gift.id}" aria-hidden="true"></canvas>`
    :gift.kind==='pet'?petPortrait(gift.id,'christmas-pet-art')
    :gift.kind==='furniture'?furniturePortrait(gift):icon(giftIcon(gift),35);
  const destination=jewel?'Jewel Box':gift.kind==='pet'?'Field guide':'Satchel';
  const message=status==='invitation'?'Invitation unlocked in your Field Guide':status==='received'?'Added to your '+destination:status==='owned'?'Already in your '+destination:'Opened this December';
  return `<div class="christmas-reward-icon ${jewel?'is-jewel':''}">${art}</div>
    <div><small>${types[gift.kind]} · ${message}</small><strong>${gift.count>1?gift.count+' × ':''}${gift.name}</strong>
    ${gift.detail?`<p>${gift.detail}</p>`:''}
      ${status==='invitation'?'<button type="button" class="small-action" data-action="calendar-friend-guide">View invitations</button>':''}</div>`;
}

export function christmasCalendar(state,reveal,petPortrait,furniturePortrait){
  const date=christmasDate();
  const opened=christmasGifts.filter(({day})=>christmasClaimed(state,date.year,day)).length;
  return `<section class="christmas-calendar" role="dialog" aria-modal="true" aria-labelledby="christmas-title">
    <header class="christmas-header">
      <img class="christmas-village-art" src="${village}" alt="" draggable="false">
      <button type="button" class="close christmas-close" data-action="close" aria-label="Close Christmas Calendar">${icon('x',20)}</button>
      <div class="christmas-header-copy">
        <p class="christmas-date">${icon('snowflake',18)} December ${date.day}, ${date.year}</p>
        <h2 id="christmas-title">Santa’s Christmas<br> Calendar</h2>
      </div>
    </header>
    <div class="christmas-calendar-bar"><p>${opened} of ${christmasGifts.length} doors opened</p>
      <span><i aria-hidden="true"></i> Today</span></div>
    <div class="panel-body christmas-scroll">
      <div class="christmas-doors" aria-label="December calendar">${christmasGifts.map(gift=>door(gift,state,date,reveal)).join('')}</div>
    </div>
    <footer class="christmas-reward" role="status">${reward(reveal,petPortrait,furniturePortrait)}</footer>
  </section>`;
}
