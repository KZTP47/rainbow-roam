import {icon} from './icons.js';
import {routeMaps} from './southeast-routes.js';
import {epicClues,epicProgress,epicQuests,localEpics,epicContacts,routeCollections,routeItemDetails} from './route-epics.js';
import {nextSoutheastTrail} from './southeast.js';
import {atlas} from './horizons.js';

const button=(label,action,style='small-action',disabled=false)=>
  `<button class="${style}" data-action="${action}" ${disabled?'disabled':''}>${label}</button>`;
export const collectionIcon=(id,extra='')=>`<canvas class="epic-art ${extra}" width="176" height="176" data-route-art="${id}" aria-hidden="true"></canvas>`;

const categories={material:'Material',trophy:'Battle trophy',ornament:'Keepsake',clothing:'Clothing',gear:'Wearable gear',furniture:'Furniture'};

const acquisition={
  material:'Gather deposits near this map’s trails.',
  trophy:'Win a wild battle with the local friend, or earn its trust.',
  ornament:'Befriend or catch the local friend.',
  clothing:'Complete this map’s first Epic Quest.',
  gear:'Complete this map’s Epic Quest and equip from the Wardrobe.',
  furniture:'Craft from local deposits, then place it in Build mode.'
};
export function routeCollectionPanel(realm,state){
  const stock=routeCollections[realm];
  if(!stock)return '<p>Visit a southeast expedition map to browse its collection.</p>';
  return `<h3 class="epic-collection-name">${routeMaps[realm].name}</h3>
    <div class="epic-list epic-collection-grid">${Object.entries(stock).map(([role,id])=>{
      const {label,color,trim}=routeItemDetails[id],owned=state.inventory[id]??0;
      return `<article class="epic-card epic-item-card" style="--item-colour:${color};--item-trim:${trim}">
        <div class="epic-item-plate">${collectionIcon(id)}</div><div class="epic-item-caption">
          <small class="epic-item-role">${categories[role]}</small><h3>${label}</h3>
          <p>${acquisition[role]}</p>${owned?`<small class="epic-item-owned">${owned} in your satchel</small>`:''}</div></article>`;
    }).join('')}</div>`;
}

export function epicPanel(state,contact,near){
  const local=localEpics[state.realm]??[];
  const available=new Map(local.map(quest=>[quest.id,quest]));
  for(const id of Object.keys(state.epics)){
    const quest=epicQuests[id];
    if(quest&&!epicProgress(state,quest).completed)available.set(id,quest);
  }
  const cards=[...available.values()].sort((a,b)=>Number(b.steps[state.epics[b.id]?.step]?.realm===state.realm)-
    Number(a.steps[state.epics[a.id]?.step]?.realm===state.realm));
  const caption=contact?epicContacts[contact].name+' · '+routeMaps[contact].name:'Travel to the named contact to advance an expedition.';
  return `<p class="epic-caption">${caption}</p><div class="epic-list">${cards.map(quest=>{
    const {record,step,completed}=epicProgress(state,quest);
    const minutes=step?.kind==='gather'?(`<p>${record.gathered} of ${step.count} deposits collected</p>`):'';
    const here=near&&step?.realm===state.realm;
    const onward=step&&step.realm!==state.realm?nextSoutheastTrail(state.realm,step.realm):null;
    const command=completed?'':!record?button('Accept Epic Quest','epic-accept:'+quest.id,'primary',!near||quest.origin!==state.realm):
      step?.kind==='puzzle'?button('Open the field lock','epic-lock:'+quest.id,'primary',!here):
        ['talk','return'].includes(step?.kind)?button(step.kind==='return'?'Complete expedition':'Compare records',
          'epic-talk:'+quest.id,'primary',!here):'';
    return `<article class="epic-card"><div class="epic-mark">${icon(completed?'check':'compass',18)}
      <span>${completed?'Complete':record?'Stage '+(record.step+1)+' of '+quest.steps.length:quest.steps.length+' stages'}</span></div>
      <h3>${quest.title}</h3>
      <p>${completed?'The dispatch is archived.':step?.text??quest.intro}</p>
      ${step?`<p class="epic-destination">${icon('pin',14)} ${routeMaps[step.realm].name}</p>`:''}
      ${onward?`<p>Next trail toward this step · ${atlas[onward.destination.realm].name}</p>`:''}
      ${minutes}<div class="epic-rewards">${Object.keys(quest.reward).map(id=>`<span>${collectionIcon(id)} ${routeItemDetails[id].name}</span>`).join('')}</div>
      ${command}</article>`;
  }).join('')||'<p class="folio-empty">Visit a southeast expedition contact to find an Epic Quest.</p>'}</div>`;
}

export function epicLockPanel(state,id){
  const quest=epicQuests[id],{record,step}=epicProgress(state,quest);
  if(step?.kind!=='puzzle')return `<p>Field lock opened.</p>${button('Back to dispatches','epics')}`;
  const known=quest.pattern.slice(0,record.run);
  return `<article class="epic-card" aria-label="Field lock">
    <h3>${quest.title}</h3>
    <p>A wrong symbol releases the lock and clears its lights.</p>
    <ul class="epic-rune-clue">${epicClues(quest).map(clue=>`<li>${clue}</li>`).join('')}</ul>
    <div class="epic-lock-progress" aria-live="polite">${quest.pattern.map((_,i)=>`<span>${known[i]??'◇'}</span>`).join('')}</div>
    ${record.attempts&&!record.run?'<p aria-live="polite">The lock reset. Start again with the first symbol.</p>':''}
    <div class="epic-rune-buttons">${quest.symbols.map(rune=>button(rune,'epic-rune:'+id+'/'+rune)).join('')}</div>
    ${button('Back to dispatches','epics')}</article>`;
}
