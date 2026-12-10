import {kartCups,kartTracks} from './kart-data.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const button=(text,action,style='small-action')=>`<button type="button" class="${style}" data-action="${escape(action)}">${escape(text)}</button>`;
const tradeSummary=(offer,itemName)=>`They offer ${offer.giveCount} × ${itemName(offer.give)} for ${offer.wantCount} × ${itemName(offer.want)}.`;

function raceLobby(room){
  if(room.role==='invader')return '';
  const lobby=room.racing?.lobby,friends=room.peers.filter(peer=>peer.role!=='invader');
  if(!lobby){
    return `<section class="online-race-card" aria-labelledby="online-race-title">
      <h3 id="online-race-title" tabindex="-1">Kart races</h3>
      <p>Right-click a friend to challenge them to a 1v1.</p>
      ${friends.length>=2?button('Host group race','online-race:group','primary'):
        '<small>Group races are available with at least three travelers in the world.</small>'}
    </section>`;
  }
  const leader=lobby.leader===room.id,open=lobby.stage==='open';
  const heading=lobby.mode==='duel'?'1v1 race':'Group race lobby';
  const picked=lobby.track?kartTracks[lobby.track]:null;
  return `<section class="online-race-card" data-race-lobby="${escape(lobby.id)}" aria-labelledby="online-race-title">
    <h3 id="online-race-title" tabindex="-1">${heading}</h3>
    <p>${lobby.stage==='waiting'?(leader?'Waiting for your friend to accept.':escape(lobby.leaderName)+' challenged you to a race.'):
      leader?'You’re organizing this race.':escape(lobby.leaderName)+' is organizing this race.'}</p>
    <ul class="online-race-roster" aria-label="Racers">${lobby.members.map(member=>`<li>${escape(member.name)}${member.id===room.id?' (you)':''}</li>`).join('')}</ul>
    ${!lobby.joined&&(open||lobby.stage==='waiting')?
      `<div class="online-actions">${button(lobby.mode==='duel'?'Accept race':'Join race lobby','online-race:join','primary')}
      ${lobby.mode==='duel'?button('Decline race','online-race:decline'):''}</div>`:
      lobby.joined&&open?`${leader?`
        <fieldset class="online-race-tracks"><legend>Choose a shared track</legend>
          <small>Only tracks unlocked by every racer appear here.</small>
          ${kartCups.map(cup=>{
            const choices=cup.tracks.filter(id=>lobby.pool.includes(id));
            if(!choices.length)return '';
            return `<div><strong>${escape(cup.name)}</strong><div class="online-race-track-buttons">${choices.map(id=>
              `<button type="button" class="small-action" data-action="online-race-track:${escape(id)}"
                aria-pressed="${id===lobby.track}">${escape(kartTracks[id].name)}</button>`).join('')}</div></div>`;
          }).join('')}
        </fieldset>`:`<p><strong>Selected track</strong> ${escape(picked?.name??'Waiting for the organizer')}</p>`}
        <div class="online-actions">${leader&&lobby.members.length>=2&&picked?button('Start race','online-race:start','primary'):''}
          ${button(leader?'Cancel race':'Leave race lobby','online-race:leave')}</div>
        ${lobby.members.length<2?'<small>At least two racers must join before you can start.</small>':''}`:
      lobby.joined&&lobby.stage==='waiting'?button('Cancel invitation','online-race:leave'):
        `<small>${lobby.stage==='loading'?'The racers are loading the track.':'A race is in progress.'}</small>`}
  </section>`;
}

export function onlinePanel(room,{items,stock,tradable,initialCode='',tradePeer=null,marriage=null}){
  const connected=room.phase==='online';
  const hosting=connected&&room.role==='host';
  const friends=room.peers.filter(peer=>peer.role!=='invader');
  const label=room.role==='host'?'Hosting your world':room.role==='guest'?'Visiting a world':room.role==='invader'?'Invasion':'Play with friends';
  const itemName=id=>items[id]?.[0]??id;
  const tradeChoice=room.trade;
  const wanted=Object.keys(items).filter(tradable).sort((a,b)=>itemName(a).localeCompare(itemName(b)));
  const owned=wanted.filter(id=>stock[id]>0);
  const option=id=>`<option value="${escape(id)}">${escape(itemName(id))}</option>`;
  return `<div class="online-panel">
    <strong>${label}</strong>
    ${marriage?`<p class="vow-marriage-record">Married to <strong>${escape(marriage.name)}</strong> on Vowbell Island</p>`:''}
    ${room.status&&!hosting?`<p class="muted" role="status">${escape(room.status)}</p>`:''}
    ${room.phase==='offline'?`<form class="online-fields" data-online-form="connect">
      <label>Traveler name<input name="name" maxlength="24" autocomplete="nickname" placeholder="Traveler"></label>
      <button class="primary" type="submit" value="host">Host my world</button>
      <small>Your world code appears here once you start hosting. Anyone with the code can attempt an invasion while you host.</small>
      <label>World code or invite link<input name="code" maxlength="320" spellcheck="false" value="${escape(initialCode)}"></label>
      <div class="online-actions"><button class="primary" type="submit" value="join">Request to join</button>
        <button class="small-action online-invade" type="submit" value="invade">Invade world</button></div>
    </form>`:!connected?button('Cancel connection','online-leave'):`
      <small aria-label="World capacity">${room.peers.length+1} / ${room.capacity} players</small>
      <small>${room.role==='invader'?'Right-click a player in the world to attack.':'Right-click a player to race, trade, duel, or follow them.'}</small>
      ${raceLobby(room)}
      ${hosting?`<section class="online-world-code" aria-labelledby="online-world-code-title">
        <h3 id="online-world-code-title">Your world code</h3>
        <div class="online-world-code-row"><code data-world-code>${escape(room.id)}</code>
          ${button('Copy world code','online-code','primary')}</div>
        <p>Share this code so friends can request to join. Anyone with it can also attempt an invasion while you host.</p>
        <div class="online-actions">${button('Copy invite link','online-invite')}
          <small>A one-use link lets one friend join directly.</small></div>
        <p class="online-copy-status" data-online-copy-status role="status"></p>
        <label data-online-copy-fallback hidden>Text to copy<input readonly spellcheck="false"></label>
      </section>`:''}
      ${room.requests.map(request=>`<section class="online-entry"><strong>${escape(request.name)} wants to join</strong>
        <div class="online-actions">${button('Accept','online-accept:'+request.id)}${button('Decline','online-deny:'+request.id)}</div></section>`).join('')}
      <div class="online-roster">${room.peers.map(peer=>`<section class="online-entry"><strong>${escape(peer.name)}</strong>
        <small>${peer.role==='invader'?'Invader':peer.role==='host'?'Host':'Guest'}</small>
        ${peer.role!=='invader'&&room.role!=='invader'?button(room.following===peer.id?'Stop following':'Follow','online-follow:'+peer.id):''}</section>`).join('')}</div>
      ${room.incomingDuel?`<section class="online-entry"><strong>Duel challenge from ${escape(room.incomingDuel.name)}</strong>
        <div class="online-actions">${button('Accept duel','online-duel-accept')}${button('Decline duel','online-duel-decline')}</div></section>`
        :room.duel?button('End duel','online-duel-stop'):room.challengePending?'<p role="status">Waiting for the duel reply…</p>':''}
      ${tradeChoice?`<section class="online-entry" data-online-incoming-trade><strong>Trade offer from ${escape(tradeChoice.name)}</strong>
        <p>${escape(tradeSummary(tradeChoice,itemName))}</p>
        <div class="online-actions">${button('Accept trade','online-trade-accept')}${button('Decline trade','online-trade-decline')}</div></section>`
        :room.tradeBusy?'<p role="status">Waiting for trade confirmation…</p>':friends.length&&owned.length&&room.role!=='invader'?`
        <form class="online-fields" data-online-form="trade"><strong>Trade items</strong>
          <label>Trade with<select name="peer">${friends.map(peer=>`<option value="${escape(peer.id)}"${peer.id===tradePeer?' selected':''}>${escape(peer.name)}</option>`).join('')}</select></label>
          <div class="online-trade-fields"><label>Offer<select name="give">${owned.map(option).join('')}</select></label>
            <label>Quantity<input name="giveCount" type="number" min="1" max="99" value="1" required></label>
            <label>Request<select name="want">${wanted.map(option).join('')}</select></label>
            <label>Quantity<input name="wantCount" type="number" min="1" max="99" value="1" required></label></div>
          <button class="primary" type="submit">Send trade offer</button>
        </form>`:tradePeer?'<p role="status">You have no tradeable items in your bag.</p>':''}
      ${button('Continue offline','online-leave')}`}
    ${room.copy&&room.phase==='offline'?button('Return to my original world','online-return'):''}
  </div>`;
}

export function createOnlineRequests(root,items,act){
  const popup=document.createElement('section'),announcement=document.createElement('div');
  popup.className='online-request';
  popup.setAttribute('aria-labelledby','online-request-title');
  popup.setAttribute('aria-keyshortcuts','Shift+N');
  popup.hidden=true;
  announcement.className='online-request-announcement';
  announcement.setAttribute('role','status');
  root.append(announcement,popup);
  const cards=new Map(),arrivals=new Map();
  let current=null,latestRoom;

  function update(room){
    latestRoom=room;
    for(const [id,entry] of arrivals)if(!room.peers.some(peer=>peer.id===entry.id))arrivals.delete(id);
    const offers=new Map();
    const add=(id,kind,title,detail,primary,secondary)=>offers.set(id,{kind,title,detail,primary,secondary});
    for(const request of room.requests){
      add('join:'+request.id,'join',request.name+' wants to join','Let this traveler visit your world?',
        ['Accept join','online-accept',request.id],['Decline join','online-deny',request.id]);
    }
    if(room.trade){
      const offer=room.trade;
      add('trade:'+offer.id,'trade','Trade offer from '+offer.name,tradeSummary(offer,id=>items[id]?.[0]??id),
        ['Accept trade','online-trade-accept'],['Decline trade','online-trade-decline']);
    }
    if(room.incomingDuel){
      const duel=room.incomingDuel;
      add('duel:'+duel.id,'duel','Duel challenge from '+duel.name,'Fight a friendly duel with a separate five-heart health bar.',
        ['Accept duel','online-duel-accept'],['Decline duel','online-duel-decline']);
    }
    if(room.wedding){
      const invite=room.wedding;
      add('wedding:'+invite.id,'wedding','Wedding invitation from '+invite.name,
        'Accept to exchange your rings and marry at this venue.',
        ['Accept wedding','online-wedding-accept'],['Decline wedding','online-wedding-decline']);
    }
    if(room.racing?.invitation){
      const invite=room.racing.invitation,duel=invite.mode==='duel';
      add('race:'+invite.id,'race',duel?'Race challenge from '+invite.name:invite.name+' is hosting a race',
        duel?'Race one-on-one on a track you both have unlocked.':'Join their lobby to race with friends from this world.',
        [duel?'Accept race':'Join race lobby','online-race','join'],
        [duel?'Decline race':'Dismiss','online-race',duel?'decline':'dismiss']);
    }
    for(const [id,arrival] of arrivals){
      const invaded=arrival.role==='invader';
      add(id,invaded?'invasion':'arrival',invaded?'World invaded':arrival.name+' joined your world',
        invaded?arrival.name+' entered your world. Right-click their avatar to attack.':'They arrived using your invite link.',
        ['Dismiss',null]);
    }
    for(const id of cards.keys())if(!offers.has(id))cards.delete(id);
    for(const [id,card] of offers)if(!cards.has(id))cards.set(id,card);
    const invasion=[...arrivals].find(([id,entry])=>entry.role==='invader'&&offers.has(id));
    const first=invasion?.[0]??cards.keys().next().value??null;
    if(first===current){
      const waiting=popup.querySelector('[data-request-waiting]');
      if(waiting)waiting.textContent=waitingText();
      return;
    }
    const focused=popup.contains(document.activeElement);
    current=first;
    popup.replaceChildren();
    popup.hidden=!current;
    announcement.textContent='';
    if(!current)return;
    const card=cards.get(current);
    popup.dataset.requestKind=card.kind;
    const badge=document.createElement('small'),title=document.createElement('h2'),detail=document.createElement('p');
    const labels={join:'Join request',trade:'Trade offer',duel:'Duel challenge',invasion:'Invasion alert',arrival:'World arrival',
      wedding:'Wedding invitation',race:'Kart Coast'};
    badge.textContent=labels[card.kind];title.id='online-request-title';title.textContent=card.title;
    detail.textContent=card.detail;
    const actions=document.createElement('div'),waiting=document.createElement('small');
    actions.className='online-actions';
    waiting.dataset.requestWaiting='';waiting.textContent=waitingText();
    for(const [label,action,id] of [card.secondary,card.primary].filter(Boolean)){
      const option=document.createElement('button');
      option.type='button';option.className=action&&label.startsWith('Accept')?'primary':'small-action';
      option.textContent=label;
      option.addEventListener('click',()=>{
        if(action)act(action,id);
        else{arrivals.delete(first);update(latestRoom);}
      });
      actions.append(option);
    }
    popup.append(badge,title,detail,actions,waiting);
    announcement.textContent=card.title+'. '+card.detail;
    if(focused)actions.firstElementChild.focus({preventScroll:true});
  }
  const waitingText=()=>cards.size>1?`${cards.size-1} more ${cards.size===2?'request or alert':'requests or alerts'}`:'';
  return {update,element:popup,arrival:entry=>arrivals.set('arrival:'+entry.id,entry)};
}

export function createPlayerMenu(root,select){
  const popup=document.createElement('div');
  popup.className='online-player-menu';
  popup.setAttribute('role','menu');
  popup.hidden=true;
  root.appendChild(popup);
  let player=null;
  function close(){
    popup.hidden=true;player=null;
  }
  function open(peer,actions,x,y){
    if(!actions.length)return false;
    player=peer;
    popup.setAttribute('aria-label','Actions for '+peer.name);
    const title=document.createElement('strong');
    title.textContent=peer.name;
    popup.replaceChildren(title,...actions.map(([verb,label])=>{
      const option=document.createElement('button');
      option.type='button';option.dataset.playerCommand=verb;
      option.setAttribute('role','menuitem');option.textContent=label;
      return option;
    }));
    popup.hidden=false;
    popup.style.left=Math.max(8,Math.min(x,innerWidth-popup.offsetWidth-8))+'px';
    popup.style.top=Math.max(8,Math.min(y,innerHeight-popup.offsetHeight-8))+'px';
    popup.querySelector('button').focus({preventScroll:true});
    return true;
  }
  popup.addEventListener('click',event=>{
    const option=event.target.closest('button');
    if(!option||!player)return;
    const id=player.id;
    close();
    select(option.dataset.playerCommand,id);
  });
  window.addEventListener('pointerdown',event=>{if(!popup.hidden&&!popup.contains(event.target))close();},true);
  window.addEventListener('resize',close);
  window.addEventListener('keydown',event=>{
    if(popup.hidden)return;
    const keys=['ArrowDown','ArrowUp','Home','End','Escape','Tab'];
    if(!keys.includes(event.key))return;
    if(event.key==='Tab'){close();return;}
    event.preventDefault();event.stopImmediatePropagation();
    if(event.key==='Escape'){close();return;}
    const buttons=[...popup.querySelectorAll('button')],index=buttons.indexOf(document.activeElement);
    const focused=event.key==='Home'?0:event.key==='End'?buttons.length-1:
      (index+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;
    buttons[focused]?.focus({preventScroll:true});
  },true);
  return {open,close,selected:()=>player?.id};
}
