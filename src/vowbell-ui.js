import {icon} from './icons.js';
import {vowbellPlaces,vowbellLanterns,weddingRing} from './vowbell.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const localAsset=name=>(import.meta.env?.BASE_URL??'./')+name;
const islandPicture=typeof __ROAM_VOWBELL_ISLAND__==='string'?__ROAM_VOWBELL_ISLAND__:localAsset('vowbell-island.webp');
const ceremonyPicture=typeof __ROAM_VOWBELL_CEREMONY__==='string'?__ROAM_VOWBELL_CEREMONY__:localAsset('vowbell-ceremony.webp');
const marketPicture=typeof __ROAM_VOWBELL_MARKET__==='string'?__ROAM_VOWBELL_MARKET__:localAsset('vowbell-market.webp');
const chapelPicture=typeof __ROAM_VOWBELL_CHAPEL__==='string'?__ROAM_VOWBELL_CHAPEL__:localAsset('vowbell-petal-chapel.webp');
const cathedralPicture=typeof __ROAM_VOWBELL_CATHEDRAL__==='string'?__ROAM_VOWBELL_CATHEDRAL__:localAsset('vowbell-pearlglass.webp');

export function vowbellTitleCard(){
  return `<button type="button" class="tides-cover-card vowbell-cover-card" data-action="vowbell-news">
    <span><small>New expansion</small><strong>Vowbell Island</strong><span>Wedding chapels, cherry blossoms and seaside shops</span></span>
    <img src="${chapelPicture}" alt="" aria-hidden="true">${icon('arrow-right',19)}</button>`;
}

export function vowbellNewsPage(){
  return `<section class="tides-news vowbell-news" id="vowbell-news" aria-labelledby="vowbell-news-title" hidden>
    <div class="tides-news-content">
      <button class="tides-news-back" type="button" data-action="vowbell-news-back">${icon('chevron-left',16)} Back to title</button>
      <div class="tides-news-hero">
        <div><p>Rainbow Roam expansion</p><h1 id="vowbell-news-title" tabindex="-1">Vowbell Island</h1>
          <p>Falling cherry blossoms lead from Ribbon Quay to wedding shops, ornate seaside chapels and lilac meadows. Every path stays on the same island.</p></div>
        <figure><img src="${islandPicture}" alt="Ribbon Quay and the pastel wedding shop lane on Vowbell Island"><figcaption>Arrive at Ribbon Quay</figcaption></figure>
      </div>
      <section class="vowbell-news-story">
        <div><h2>Plan a wedding together</h2>
        <p>Choose a wedding ring at Knot &amp; Pearl and try on formal clothes in Wardrobe after visiting Rosewater Atelier. Meet your partner online at Petal Chapel or Pearlglass Cathedral. When you both agree, the rings are exchanged and the ceremony plays on both screens.</p>
        <h2>Teleport on your first visit</h2>
        <p>Open <strong>Voyage Atlas → Vowbell Island</strong> or use the island shortcut under <strong>World Map</strong>. You can visit and shop on your own.</p></div>
        <figure><img src="${marketPicture}" alt="Rosewater Atelier’s pink tiled roof, striped awning and wedding clothes display"><figcaption>Shop at Rosewater Atelier</figcaption></figure>
      </section>
      <div class="vowbell-news-venues">
        <figure><img src="${chapelPicture}" alt="Petal Chapel’s stained glass, rose-colored roof and bell tower"><figcaption>Petal Chapel</figcaption></figure>
        <figure><img src="${cathedralPicture}" alt="Pearlglass Cathedral’s twin spires and gilded entrance"><figcaption>Pearlglass Cathedral</figcaption></figure>
      </div>
      <figure class="vowbell-feature-photo"><img src="${ceremonyPicture}" alt="Two travelers exchanging golden rings beneath Petal Chapel’s flower arch"><figcaption>Exchange rings at Petal Chapel</figcaption></figure>
    </div></section>`;
}

export function vowbellWeddingPanel(venue,state,room,guests){
  const place=vowbellPlaces[venue];
  if(!place?.theme)return '';
  const marriage=state.vows.marriage;
  const online=room.phase==='online'&&['host','guest'].includes(room.role);
  const ring=state.inventory[weddingRing]>0;
  return `<div class="vow-venue-panel">
    <h3>${place.name}</h3><p>${place.note}</p>
    ${marriage?`<p>You and <strong>${escape(marriage.name)}</strong> were married at ${vowbellPlaces[marriage.venue].name}.</p>`:
      state.vows.pending?'<p>Your rings are waiting for confirmation. Rejoin the same host if the room closed.</p>':
      `<p>Each traveler brings one Vowbell wedding ring from Knot &amp; Pearl. Wear any outfit you like.</p>
      ${!online?'<p>Host or join a room through Online, then meet at this venue.</p><button class="small-action" type="button" data-action="online">Open Online</button>':
        !ring?'<p>Buy a Vowbell wedding ring and return here with your partner.</p>':
          room.weddingBusy?'<p role="status">A wedding invitation is in progress.</p>':
          guests.length?`<p>Invite a traveler at this venue.</p><div class="online-actions">${guests.map(peer=>
            `<button type="button" class="primary" data-action="wedding-invite:${escape(peer.id)}">Invite ${escape(peer.name)}</button>`).join('')}</div>`:
          '<p>Ask your partner to walk into this venue, then check again.</p><button class="small-action" type="button" data-action="wedding-recheck">Check nearby travelers</button>'}`}
    </div>`;
}

export function vowbellTrailPanel(progress){
  const names=['Maypole lane','Chapel path','Mulberry Grove','Lilac Meadow','Ribbon Quay','Satin Meadow','Bellplum Grove','Pearlglass path'];
  return `<div class="vow-venue-panel"><h3>Maypole lantern trail</h3><p>Light eight lanterns in order to earn 20 Suncoins.</p>
    ${progress===vowbellLanterns.length?'<p>You lit every lantern.</p>':
      `<ol>${names.map((name,index)=>`<li${index===progress?' aria-current="step"':''}>${name}${index<progress?' ✓':''}</li>`).join('')}</ol>
      <p>Next lantern: <strong>${names[progress]}</strong></p>`}</div>`;
}
