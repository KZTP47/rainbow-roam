import {icon} from './icons.js';
import {weddingRing} from './vowbell.js';

export const weddingJewel={
  id:weddingRing,name:'Vowbell wedding ring',kind:'ring',metal:'rose',stone:'pink',motif:'vowblossom'
};

export const ownsWeddingRing=state=>state.inventory[weddingRing]>0||Boolean(state.vows?.pending||state.vows?.marriage);

export function toggleWeddingRing(state){
  if(!ownsWeddingRing(state))return false;
  if(state.look.weddingRing===true)delete state.look.weddingRing;
  else state.look.weddingRing=true;
  return true;
}

export const weddingRingCanvas=size=>`<canvas width="${size}" height="${Math.round(size*173/246)}"
  data-jewel-art="${weddingRing}" aria-hidden="true"></canvas>`;

export function weddingRingAction(state,klass='small-action',jewelBox=false){
  if(!ownsWeddingRing(state))return '';
  const worn=state.look?.weddingRing===true;
  const command=jewelBox?`data-jewel-wear="${weddingRing}"`:`data-action="wear-jewel:${weddingRing}"`;
  return `<button type="button" class="${klass}" ${command} aria-pressed="${worn}">${worn?'Remove wedding ring':'Wear wedding ring'}</button>`;
}

export function weddingRingCard(state,particles,jewelBox=false){
  const owned=ownsWeddingRing(state);
  return `<section class="wedding-ring-card" aria-label="Wedding ring slot">
    <div class="wedding-ring-art">${weddingRingCanvas(520)}${particles(22)}</div>
    <div class="wedding-ring-copy">
      <span class="wedding-ring-label">${icon('heart',14)} Wedding ring slot</span>
      <h3>${weddingJewel.name}</h3>
      <p>Rose gold, pink sapphire and tiny diamonds.</p>
      <p>${owned?'Worn on its own hand, alongside your other jewelry.':'Available at Knot &amp; Pearl on Vowbell Island.'}</p>
      ${weddingRingAction(state,'jewel-wear',jewelBox)}
    </div>
  </section>`;
}

export function createWeddingRingPreview(overlay,{paint,particles}){
  let trigger=null,popup=null,pinned=false;

  function close(){
    if(!popup||popup.hidden)return false;
    pinned=false;popup.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    return true;
  }

  function position(){
    if(!trigger?.isConnected||!popup||popup.hidden)return;
    const anchor=trigger.getBoundingClientRect();
    const card=trigger.closest('.market-goods').getBoundingClientRect();
    const {width,height}=popup.getBoundingClientRect();
    const edge=10,gap=8;
    const right=card.right+gap,left=card.left-width-gap;
    const fitsRight=right+width<=innerWidth-edge,fitsLeft=left>=edge;
    const x=fitsRight?right:fitsLeft?left:Math.min(card.left,innerWidth-width-edge);
    const y=fitsRight||fitsLeft?anchor.top-22:
      card.bottom+gap+height<=innerHeight-edge?card.bottom+gap:card.top-height-gap;
    popup.style.left=Math.max(edge,x)+'px';
    popup.style.top=Math.min(Math.max(edge,y),Math.max(edge,innerHeight-height-edge))+'px';
  }

  function open(){
    popup.hidden=false;trigger.setAttribute('aria-expanded','true');position();
  }

  function mount(state){
    close();
    trigger=null;popup=null;
    const product=overlay.querySelector(`[data-action="buy-stock:${weddingRing}"]`)?.closest('.market-goods');
    const oldIcon=product?.querySelector(':scope > .item-icon');
    if(!oldIcon)return;
    trigger=document.createElement('button');
    trigger.type='button';trigger.className='item-icon wedding-ring-trigger';
    trigger.setAttribute('aria-label','Preview Vowbell wedding ring');
    trigger.setAttribute('aria-expanded','false');
    trigger.setAttribute('aria-controls','wedding-ring-preview');
    trigger.setAttribute('aria-describedby','wedding-ring-preview');
    trigger.innerHTML=weddingRingCanvas(100);
    oldIcon.replaceWith(trigger);
    popup=document.createElement('aside');
    popup.id='wedding-ring-preview';popup.className='wedding-ring-preview';popup.hidden=true;
    popup.setAttribute('aria-label','Vowbell wedding ring preview');
    popup.innerHTML=`<div class="wedding-ring-art">${weddingRingCanvas(560)}${particles(18)}</div>
      <div class="wedding-ring-copy"><strong>${weddingJewel.name}</strong><p>Rose gold, pink sapphire and diamond blossom</p></div>`;
    overlay.append(popup);
    if(ownsWeddingRing(state)){
      const details=product.querySelector(':scope > small');
      if(state.vows?.marriage&&details)details.textContent='Wedding keepsake';
      else if(state.vows?.pending&&details)details.textContent='Reserved for the ceremony';
      product.querySelector('.item-market-actions')?.insertAdjacentHTML('beforeend',weddingRingAction(state));
    }
    paint(product);paint(popup);
    trigger.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')open();});
    trigger.addEventListener('pointerleave',()=>{if(!pinned)close();});
    trigger.addEventListener('focus',open);
    trigger.addEventListener('blur',()=>{if(!pinned)close();});
    trigger.addEventListener('click',()=>{
      if(pinned)close();
      else {pinned=true;open();}
    });
  }

  overlay.addEventListener('pointerdown',event=>{if(!trigger?.contains(event.target))close();});
  overlay.addEventListener('scroll',position,true);
  window.addEventListener('resize',position);
  return {mount,close};
}
