import {atlas} from './horizons.js';
import {icon} from './icons.js';
import {regionalProgress} from './region-progress.js';
import './region-progress.css';

function meter(label,glyph,{done,total,remaining},place){
  const value=total?Math.round(done/total*1000)/10:0;
  return `<div class="journey-meter" data-journey-meter="${glyph}" data-done="${done}" data-total="${total}">
    <div class="journey-meter-title"><strong>${icon(glyph,16)} ${label}</strong><span>${done} / ${total}</span></div>
    <div class="journey-track" ${total?`role="progressbar" aria-label="${label} in ${place}" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${total}" aria-valuetext="${done} of ${total}, ${remaining} remaining"`:''}>
      <i aria-hidden="true" style="--journey-fill:${value}%"></i>
    </div>
    <small>${!total?(glyph==='paw'?'No local pets':'No local quests'):remaining?`${remaining} remaining`:'Complete'}</small>
  </div>`;
}

function checklist(entries){
  return entries.map(entry=>`<li>${icon(entry.done?'check':'sparkle',13)} <span>${entry.name}
    ${entry.type?`<small>${entry.type}</small>`:''}</span><small>${entry.done?'Done':'Remaining'}</small></li>`).join('');
}

export function regionProgressPanel(state,realm,currentPlace){
  const {name,quests,pets,locations}=regionalProgress(state,realm);
  return `<section class="region-progress" aria-label="Region progress">
    <div class="journey-overview">
      <div class="journey-heading">
        <div><small>${icon('rainbow',17)} Region progress</small><h3>${name}</h3></div>
        <label for="progress-expedition">Expedition<select id="progress-expedition">${Object.entries(atlas).map(([id,{name}])=>
          `<option value="${id}" ${id===realm?'selected':''}>${name}</option>`).join('')}</select></label>
      </div>
      <div class="journey-meters">${meter('Quests','book',quests,name)}${meter('Pets','paw',pets,name)}</div>
      <p class="journey-scope">Quests include story trails, villager quests and one-time local activities. Pets count once per expedition, including those from its caves.</p>
    </div>
    <div class="journey-regions">
      ${locations.map(({id,name,color,discovered,quests,pets})=>`<article class="journey-region" data-progress-place="${id}" style="--place-color:${color??'#aa9cdb'}">
        <header><span class="journey-pin">${icon('pin',17)}</span><div><h4>${name}</h4>
        ${id===currentPlace?'<small>Current location</small>':discovered?'':'<small>Undiscovered</small>'}</div></header>
        <div class="journey-meters">${meter('Quests','book',quests,name)}${meter('Pets','paw',pets,name)}</div>
        <details><summary>Quest and pet checklist</summary><ul>${checklist([...quests.entries,...pets.entries])}</ul></details>
      </article>`).join('')}
    </div>
  </section>`;
}
