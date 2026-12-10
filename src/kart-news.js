import {icon} from './icons.js';

const localAsset=name=>(import.meta.env?.BASE_URL??'./')+name;
const grid=typeof __ROAM_KART_GRID__==='string'?__ROAM_KART_GRID__:localAsset('kart-grid.webp');
const race=typeof __ROAM_KART_RACE__==='string'?__ROAM_KART_RACE__:localAsset('kart-race.webp');
const garage=typeof __ROAM_KART_WORKSHOP__==='string'?__ROAM_KART_WORKSHOP__:localAsset('kart-workshop.webp');

export function kartTitleCard(){
  return `<button type="button" class="tides-cover-card kart-cover-card" data-action="kart-news">
    <span><small>New expansion</small><strong>Kart Coast</strong><span>Three island cups and twelve courses</span></span>
    <img src="${grid}" alt="" aria-hidden="true">${icon('arrow-right',19)}</button>`;
}

export function kartNewsPage(){
  return `<section class="tides-news kart-news" id="kart-news" aria-labelledby="kart-news-title" hidden>
  <div class="tides-news-content">
    <button class="tides-news-back" type="button" data-action="kart-news-back">${icon('chevron-left',16)} Back to title</button>
    <div class="tides-news-hero">
      <div><p>Rainbow Roam expansion</p><h1 id="kart-news-title" tabindex="-1">Kart Coast</h1>
      <p>Race through orchard festivities, a storm-swept harbor, and a crystal lantern world. Fans wave from the grandstands as you drift through switchbacks and chase the island cups.</p></div>
      <figure><img src="${grid}" alt="Colorful karts and rival drivers on the starting grid at Jam Jar Junction"><figcaption>Jam Jar Junction · Thimble Cay</figcaption></figure>
    </div>
    <div class="kart-news-photos">
      <figure><img src="${race}" alt="Karts climbing Prism Crown Summit past glowing crystals and cheering spectators"><figcaption>Prism Crown Summit · Prismwake Atoll</figcaption></figure>
      <figure><img src="${garage}" alt="A player-designed car in the garage with its handling and speed stats"><figcaption>Build a car in your garage</figcaption></figure>
    </div>
    <section class="kart-news-guide">
      <div><h2>Three island cups</h2><p>Travel to Thimble Cay through a town racing portal or the southwest of the World Atlas. Win all four courses to unlock Fizzbreak Isle, then beat its four courses to reach Prismwake Atoll.</p></div>
      <div><h2>Find your racing line</h2><p>Choose your chassis, tires, engine, spoiler, paint, trim, and decals. Drift through bends, collect items, and take your island trophies to the Trophy Room.</p></div>
    </section>
  </div></section>`;
}
