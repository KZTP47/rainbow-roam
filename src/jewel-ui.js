import {icon} from './icons.js';
import {paintJewels} from './jewel-art.js';
import {jewels,jewelKinds,jewelMetals,jewelStones,jewelSources} from './jewelry.js';
import {weddingRingCard} from './vowbell-ring.js';

export const jewelShortcut={label:'Shift+J',badge:'⇧J',matches:event=>event.shiftKey&&event.key.toLowerCase()==='j'};

const pageSize=9;
const categories=[['all','All pieces'],['wedding','Wedding ring'],...Object.entries(jewelKinds)];
const kindNames={necklace:'Necklace',earrings:'Earrings',ring:'Ring',bracelet:'Bracelet',
  brooch:'Brooch',tiara:'Tiara',comb:'Hair comb'};
const sourceIcons={pet:'paw',dungeon:'mountain',bandit:'sword',christmas:'gift'};
const stoneTint=jewel=>jewelStones[jewel.stone][2];
const jewelCanvas=(id,size)=>`<canvas width="${size}" height="${Math.round(size*173/246)}" data-jewel-art="${id}" aria-hidden="true"></canvas>`;

export function jewelParticles(total,burst=false){
  return `<span class="jewel-particles${burst?' jewel-burst':''}" aria-hidden="true">${Array.from({length:total},(_,i)=>{
    const a=i*2.39996;
    const spread=25+(i*19)%72;
    const x=50+Math.cos(a)*spread*.49,y=49+Math.sin(a)*spread*.49;
    const dx=Math.cos(a)*spread,dy=Math.sin(a)*spread*.78;
    return `<i class="${i%4===0?'star':''}" style="--x:${x.toFixed(2)}%;--y:${y.toFixed(2)}%;--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;--size:${i%4===0?8+i%7:2+i%4}px;--delay:${(i*.47%4).toFixed(2)}s;--hue:${i*53%360}"></i>`;
  }).join('')}</span>`;
}

export function jewelDialog(closeAttribute){
  return `<section class="jewel-dialog" role="dialog" aria-modal="true" aria-labelledby="jewel-title">
    <header><span class="jewel-seal">${icon('gem',26)}</span><div><h2 id="jewel-title">Jewel Box</h2>
      <p>Jewelry and ornaments collected on your travels</p></div>
      <button class="close jewel-close" type="button" ${closeAttribute} aria-label="Close Jewel Box">${icon('x',21)}</button>
    </header><div class="jewel-box"></div></section>`;
}

export function createJewelBox(state,onWear){
  let selected=null,kind='all',foundOnly=false,page=0;

  function mount(host){
    function render(){
      const own=new Set(state.jewelry);
      const wedding=kind==='wedding';
      const filtered=jewels.filter(jewel=>(kind==='all'||jewel.kind===kind)&&(!foundOnly||own.has(jewel.id)));
      const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize));
      page=Math.min(page,pageCount-1);
      const visible=filtered.slice(page*pageSize,(page+1)*pageSize);
      const jewel=visible.find(piece=>piece.id===selected)??visible[0];
      selected=jewel?.id??null;
      const isOwned=jewel&&own.has(jewel.id);
      const worn=isOwned&&state.wornJewels?.[jewel.kind]===jewel.id;
      const details=wedding?weddingRingCard(state,jewelParticles,true):jewel?`<div class="jewel-stage" style="--gem-tint:${stoneTint(jewel)}">
        <div class="jewel-orbit" aria-hidden="true"></div>${jewelCanvas(jewel.id,600)}${jewelParticles(19)}
      </div>
      <div class="jewel-caption">
        <span class="jewel-kind">${icon(isOwned?'check':'sparkle',14)} ${kindNames[jewel.kind]} · ${isOwned?'Collected':'Catalog preview'}</span>
        <h3>${jewel.name}</h3>
        <p>${jewelMetals[jewel.metal][0]}${jewel.stone==='gold'?'':' · '+jewelStones[jewel.stone][0]}</p>
        ${isOwned?`<button type="button" class="jewel-wear" data-jewel-wear="${jewel.id}" aria-pressed="${worn}">${icon(worn?'check':'gem',15)} ${worn?'Remove jewelry':'Wear jewelry'}</button>`:''}
        <p class="jewel-reference">${jewel.url?`Inspired by <a href="${jewel.url}" target="_blank" rel="noopener noreferrer">${jewel.reference}</a>`:'From Santa’s Christmas Calendar'}</p>
      </div>`:`<div class="jewel-empty">${icon('sparkles',33)}<h3>No pieces collected here yet</h3><p>Win a pet battle, search a dungeon, or collect bandit spoils to find your first piece.</p></div>`;

      host.innerHTML=`<div class="jewel-box-bar">
        <div class="jewel-categories" aria-label="Jewelry types">
          ${categories.map(([id,label])=>
            `<button type="button" data-jewel-kind="${id}" aria-pressed="${kind===id}">${label}</button>`).join('')}
        </div>
        <select class="jewel-category-menu" aria-label="Jewelry type" data-jewel-menu>
          ${categories.map(([id,label])=>`<option value="${id}" ${kind===id?'selected':''}>${label}</option>`).join('')}
        </select>
        ${wedding?'':`<button type="button" class="jewel-owned" data-jewel-owned aria-pressed="${foundOnly}">${icon('check',16)} Collected</button>`}
      </div>
      <div class="jewel-workspace${wedding?' wedding-ring-workspace':''}">
        <section class="jewel-feature" aria-label="${wedding?'Wedding ring':'Selected jewelry'}">${details}</section>
        ${wedding?'':`
        <section class="jewel-catalog" aria-label="Jewelry catalog">
          <div class="jewel-catalog-head"><span>Collection</span><strong aria-live="polite">${own.size} <span>/ ${jewels.length} collected</span></strong></div>
          <div class="jewel-grid">${visible.map(piece=>{
            const owned=own.has(piece.id);
            return `<button type="button" data-jewel-select="${piece.id}" aria-pressed="${piece.id===selected}"
              aria-label="${piece.name}, ${owned?'collected':'uncollected'}${state.wornJewels?.[piece.kind]===piece.id?', worn':''}" class="jewel-tile" style="--gem-tint:${stoneTint(piece)}">
              <span class="jewel-card-status ${owned?'is-collected':''}">${icon(owned?'check':'lock',11)}</span>
              ${jewelCanvas(piece.id,240)}<strong>${piece.name}</strong>
            </button>`;
          }).join('')}</div>
          <div class="jewel-pagination" aria-label="Catalog pages">
            <button type="button" data-jewel-page="-1" aria-label="Previous page" ${page===0?'disabled':''}>${icon('arrow-right',16)}</button>
            <span>Page ${page+1} of ${pageCount}</span>
            <button type="button" data-jewel-page="1" aria-label="Next page" ${page+1>=pageCount?'disabled':''}>${icon('arrow-right',16)}</button>
          </div>
        </section>`}
      </div>
      <footer class="jewel-sources" aria-label="Where to find jewelry">
        ${Object.entries(jewelSources).map(([id,{label,hint}])=>`<div>${icon(sourceIcons[id],20)}<span><strong>${label}</strong><small>${hint}</small></span></div>`).join('')}
      </footer>`;
      paintJewels(host);
    }
    function chooseKind(id){
      kind=id;selected=null;page=0;
    }
    host.onchange=event=>{
      if(!event.target.matches('[data-jewel-menu]'))return;
      chooseKind(event.target.value);
      render();
      host.querySelector('[data-jewel-menu]').focus({preventScroll:true});
    };
    host.onclick=event=>{
      const button=event.target.closest('button');
      if(!button||!host.contains(button)) return;
      const {jewelKind,jewelSelect,jewelPage,jewelWear}=button.dataset;
      const owns=button.hasAttribute('data-jewel-owned');
      if(jewelWear){onWear(jewelWear);}
      else if(jewelKind){chooseKind(jewelKind);}
      else if(jewelSelect){
        selected=jewelSelect;
      }else if(jewelPage){page+=Number(jewelPage);selected=null;}
      else if(owns){foundOnly=!foundOnly;selected=null;page=0;}
      else return;
      render();
      const selector=jewelWear?'[data-jewel-wear]':jewelKind?`[data-jewel-kind="${jewelKind}"]`:jewelSelect?`[data-jewel-select="${jewelSelect}"]`:
        jewelPage?`[data-jewel-page="${jewelPage}"]:not(:disabled)`:'[data-jewel-owned]';
      (host.querySelector(selector)??host.querySelector('[data-jewel-page]:not(:disabled)'))?.focus({preventScroll:true});
    };
    render();
  }

  return {mount};
}

export function createJewelReveal(host){
  let timer=0,frame=0;
  function clear(){
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    host.replaceChildren();
  }
  function show(jewel,source){
    clear();
    const context={pet:'Battle victory',dungeon:'Dungeon treasure',bandit:'Bandit spoils'}[source];
    host.innerHTML=`<div class="jewel-reward" style="--gem-tint:${stoneTint(jewel)}">
      <div class="jewel-reward-art">${jewelCanvas(jewel.id,340)}${jewelParticles(26,true)}</div>
      <div class="jewel-reward-copy"><small>${context}</small><strong>${jewel.name}</strong><span>Added to your Jewel Box</span></div>
    </div>`;
    paintJewels(host);
    frame=requestAnimationFrame(()=>host.firstElementChild?.classList.add('is-revealed'));
    timer=setTimeout(clear,6600);
  }
  return {clear,show};
}
