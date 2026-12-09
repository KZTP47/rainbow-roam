const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const button=(text,action,style='small-action')=>`<button type="button" class="${style}" data-action="${escape(action)}">${escape(text)}</button>`;

export function onlinePanel(room,{items,stock,tradable,initialCode=''}){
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
      ${tradeChoice?`<section class="online-entry"><strong>Trade with ${escape(tradeChoice.name)}</strong>
        <p>They offer ${tradeChoice.giveCount} × ${escape(itemName(tradeChoice.give))} for ${tradeChoice.wantCount} × ${escape(itemName(tradeChoice.want))}.</p>
        <div class="online-actions">${button('Accept trade','online-trade-accept')}${button('Decline trade','online-trade-decline')}</div></section>`
        :room.tradeBusy?'<p role="status">Waiting for trade confirmation…</p>':friends.length&&owned.length&&room.role!=='invader'?`
        <form class="online-fields" data-online-form="trade"><strong>Trade items</strong>
          <label>Trade with<select name="peer">${friends.map(peer=>`<option value="${escape(peer.id)}">${escape(peer.name)}</option>`).join('')}</select></label>
          <div class="online-trade-fields"><label>Offer<select name="give">${owned.map(option).join('')}</select></label>
            <label>Quantity<input name="giveCount" type="number" min="1" max="99" value="1" required></label>
            <label>Request<select name="want">${wanted.map(option).join('')}</select></label>
            <label>Quantity<input name="wantCount" type="number" min="1" max="99" value="1" required></label></div>
          <button class="primary" type="submit">Send trade offer</button>
        </form>`:''}
      ${button('Continue offline','online-leave')}`}
    ${room.copy&&room.phase==='offline'?button('Return to my original world','online-return'):''}
  </div>`;
}
