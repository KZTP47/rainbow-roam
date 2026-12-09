const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const button=(text,action,style='small-action')=>`<button type="button" class="${style}" data-action="${escape(action)}">${escape(text)}</button>`;

export function onlinePanel(room,{items,stock,tradable,initialCode='',tradePeer=null}){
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
      <small>${room.role==='invader'?'Right-click a player in the world to attack.':'Right-click a player in the world to trade, challenge them to a duel, or follow them.'}</small>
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
        <p>They offer ${tradeChoice.giveCount} × ${escape(itemName(tradeChoice.give))} for ${tradeChoice.wantCount} × ${escape(itemName(tradeChoice.want))}.</p>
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
