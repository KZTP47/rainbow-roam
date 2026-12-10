import {vowToken,weddingVenue} from './vowbell.js';

export function createOnlineWeddings(game,network){
  if(!game)return null;
  const active=new Map();
  let offer=null,consent=null;
  const participants=()=>network.players().filter(player=>player.role==='host'||player.role==='guest');
  const participant=id=>participants().find(player=>player.id===id);
  const notify=(title,detail='')=>network.notice(title,detail);
  const change=()=>network.changed();
  const couples=(first,second)=>{
    const venue=weddingVenue(first);
    return first&&second&&first.id!==second.id&&venue===weddingVenue(second)?venue:null;
  };
  const send=(id,type,details={})=>{
    const packet={type:'vow-'+type,...details};
    if(id===network.self())receiveParty(packet);
    else network.send(id,packet);
  };
  function toHost(type,details){
    const packet={type:'vow-'+type,...details};
    if(network.isHost()){receiveHost(network.self(),packet);return true;}
    return network.send(network.host(),packet);
  }
  function guests(){
    const self=participant(network.self());
    if(!game.eligible()||offer||consent)return [];
    return participants().filter(peer=>couples(self,peer));
  }
  function request(target){
    const peer=guests().find(entry=>entry.id===target);
    if(!peer){
      notify('Wedding invitation unavailable','Both travelers need to be online at the same ceremony venue. Bring a wedding ring.');
      return;
    }
    const id=crypto.randomUUID();
    consent={id,peer:peer.id,venue:weddingVenue(peer)};
    if(!toHost('request',{id,target}))consent=null;
    change();
  }
  function answer(accepted){
    if(!offer)return;
    const {id,from,venue}=offer;
    offer=null;
    const eligible=accepted&&game.eligible()&&couples(participant(network.self()),participant(from))===venue;
    if(eligible)consent={id,peer:from,venue};
    if(!toHost('answer',{id,accepted:eligible}))consent=null;
    if(accepted&&!eligible)notify('A ring is needed','Bring a wedding ring and stay at the ceremony venue.');
    change();
  }
  function abort(ceremony,reason){
    if(active.get(ceremony.id)!==ceremony)return;
    active.delete(ceremony.id);
    clearTimeout(ceremony.timer);
    for(const peer of ceremony.peers)send(peer,'abort',{id:ceremony.id,reason});
  }
  function drop(peer){
    for(const ceremony of active.values())if(ceremony.peers.includes(peer))abort(ceremony,'The other traveler left the room.');
  }
  function reset(){
    for(const ceremony of active.values())abort(ceremony,'The room closed.');
    offer=consent=null;
  }
  function recover(){
    const pending=game.pending();
    if(pending?.host===network.coordinator())toHost('recover',{id:pending.id});
  }
  function receiveHost(source,packet){
    const id=packet.id;
    if(!vowToken(id))return;
    if(packet.type==='vow-recover'){
      const profile=network.profileOf(source);
      if(!profile||active.has(id))return;
      const record=game.findDecision(id,profile);
      if(record)send(source,'commit',{id,record});
      else send(source,'abort',{id});
      return;
    }
    if(packet.type==='vow-request'){
      const from=participant(source),to=participant(packet.target),venue=couples(from,to);
      const profiles=venue?[network.profileOf(source),network.profileOf(to.id)]:[];
      const busy=[...active.values()].some(entry=>entry.peers.includes(source)||entry.peers.includes(packet.target));
      if(!venue||active.has(id)||busy||profiles.some(value=>!vowToken(value))||profiles[0]===profiles[1]){
        send(source,'abort',{id,reason:'The traveler or venue is unavailable.'});return;
      }
      const date=Date.now();
      const members=[from,to].map((player,index)=>{
        const partner=[to,from][index];
        return {profile:profiles[index],record:{id,partner:profiles[1-index],name:partner.name,venue,date}};
      });
      const ceremony={id,peers:[source,to.id],members,venue,stage:'invite',ready:new Set()};
      ceremony.timer=setTimeout(()=>abort(ceremony,'The wedding invitation expired.'),45000);
      active.set(id,ceremony);
      send(to.id,'offer',{id,from:source,name:from.name,venue});
      return;
    }
    const ceremony=active.get(id);
    if(!ceremony?.peers.includes(source))return;
    if(packet.type==='vow-answer'&&ceremony.stage==='invite'&&source===ceremony.peers[1]){
      if(packet.accepted!==true){abort(ceremony,'The wedding invitation was declined.');return;}
      const [first,second]=ceremony.peers.map(participant);
      if(couples(first,second)!==ceremony.venue){abort(ceremony,'Meet again at the same ceremony venue.');return;}
      ceremony.stage='prepare';
      for(const [index,peer] of ceremony.peers.entries()){
        if(!active.has(id))break;
        send(peer,'prepare',{id,peer:ceremony.peers[1-index],record:ceremony.members[index].record});
      }
    }else if(packet.type==='vow-ready'&&ceremony.stage==='prepare'){
      if(packet.ready!==true){abort(ceremony,'Both travelers need a wedding ring and an available save.');return;}
      ceremony.ready.add(source);
      if(ceremony.ready.size!==2)return;
      const players=ceremony.peers.map(participant);
      if(couples(...players)!==ceremony.venue||!game.saveDecision(id,ceremony.members)){
        abort(ceremony,'The ceremony could not be saved. Both rings were returned.');return;
      }
      active.delete(id);
      clearTimeout(ceremony.timer);
      for(const [index,peer] of ceremony.peers.entries()){
        send(peer,'commit',{id,record:ceremony.members[index].record,
          spouseLook:players[1-index].look,ownName:players[index].name});
      }
    }
  }
  function receiveParty(packet){
    const {id,record}=packet;
    if(!vowToken(id))return;
    if(packet.type==='vow-offer'&&vowToken(packet.from)){
      if(consent||offer||!game.eligible()||couples(participant(network.self()),participant(packet.from))!==packet.venue){
        toHost('answer',{id,accepted:false});return;
      }
      offer={id,from:packet.from,name:typeof packet.name==='string'?packet.name.slice(0,24):'Traveler',venue:packet.venue};
    }else if(packet.type==='vow-prepare'){
      const ready=consent?.id===id&&consent.peer===packet.peer&&consent.venue===record?.venue&&record.id===id&&
        couples(participant(network.self()),participant(packet.peer))===record.venue&&game.reserve(record,network.coordinator());
      toHost('ready',{id,ready});
    }else if(packet.type==='vow-commit'){
      if(game.pending()?.id===id&&game.pending()?.host===network.coordinator()&&record?.id===id){
        const saved=game.finish(id,record);
        if(saved)game.celebrate(saved,packet.spouseLook,packet.ownName);
      }
      if(consent?.id===id)consent=null;
    }else if(packet.type==='vow-abort'){
      const matched=consent?.id===id||offer?.id===id;
      if(game.pending()?.id===id&&game.pending()?.host===network.coordinator())game.finish(id,null);
      if(offer?.id===id)offer=null;
      if(consent?.id===id)consent=null;
      if(matched&&typeof packet.reason==='string')notify('Wedding invitation closed',packet.reason.slice(0,160));
    }
    change();
  }
  return {request,answer,guests,drop,reset,recover,receiveHost,receiveParty,incoming:()=>offer,
    busy:()=>offer!==null||consent!==null};
}
