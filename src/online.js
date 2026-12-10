import {createPeerTransport} from './online-transport.js';
import {cleanOnlineCompanion} from './online-companions.js';
import {createOnlineWeddings} from './vowbell-online.js';
import {createOnlineRacing} from './online-racing.js';
import {createRoomChat} from './online-chat.js';

const protocol=7;
export const onlineCapacity=12;
const meleeDistance=2.7;
const bowDistance=13;
const nameOf=value=>typeof value==='string'?value.trim().slice(0,24)||'Traveler':'Traveler';
const between=(value,min,max)=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const samePlace=(a,b)=>a&&b&&a.realm===b.realm&&a.dungeon===b.dungeon&&a.depth===b.depth&&a.diving===b.diving;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const attackKind=kind=>kind==='attack'||kind==='bow';
const tokenPattern=/^[a-zA-Z0-9_-]{1,80}$/;
const token=value=>typeof value==='string'&&tokenPattern.test(value);
const roomCode=(id,invite)=>id+(invite?'.'+invite:'');
const transactionId=()=>crypto.randomUUID();

export function parseRoomCode(value){
  if(typeof value!=='string') return null;
  let code=value.trim();
  if(code.includes('#room=')) code=code.slice(code.indexOf('#room=')+6).split('&')[0];
  const [id,invite,...remaining]=code.split('.');
  if(!tokenPattern.test(id)||remaining.length||invite!==undefined&&!tokenPattern.test(invite)) return null;
  return {id,invite:invite??null};
}

export function cleanOnlineFrame(raw,validPlace,cleanLook){
  if(!object(raw)||!validPlace(raw)||!between(raw.x,-500,500)||!between(raw.z,-500,500)||
      !between(raw.y,-120,160)||!between(raw.yaw,-1e6,1e6)) return null;
  const pet=cleanOnlineCompanion(raw.pet);
  return {
    realm:raw.realm,dungeon:raw.dungeon??null,depth:raw.dungeon?raw.depth:0,
    x:raw.x,z:raw.z,y:raw.y,yaw:raw.yaw,facing:between(raw.facing,-1e6,1e6)?raw.facing:raw.yaw,
    look:cleanLook(raw.look),moving:raw.moving===true,guard:raw.guard===true,dodging:raw.dodging===true,
    grounded:raw.grounded!==false,health:between(raw.health,0,5)?raw.health:5,
    transit:raw.transit==='fly'||raw.transit==='swim'?raw.transit:null,
    belowDeck:raw.belowDeck===true,diving:raw.diving===true,
    pet,riding:pet&&!raw.dungeon&&(raw.riding==='ground'||raw.riding==='fly')?raw.riding:null,
    bounty:token(raw.bounty)?raw.bounty:null,protected:raw.protected===true,walkingTrail:raw.walkingTrail===true,
    battle:token(raw.battle)?raw.battle:null,
    swing:between(raw.swing,0,1)?raw.swing:null,bowing:raw.bowing===true
  };
}

export function createOnlineWorld(game,{makeTransport=createPeerTransport}={}){
  const links=new Map(),requests=new Map(),invites=new Map(),trades=new Map(),reservations=new Set();
  const cooldowns=new Map(),duelHealth=new Map();
  const duelOffers=new Map(),duels=new Map();
  let role=null,phase='offline',localName='Traveler',hostId=null,followId=null,connectionTimer=0,worldSync=null;
  let roster=[],status='',session=0,lastWorld='',lastSync=0,initiation=null,lastNotified='',lastSend=0;
  let incomingTrade=null,tradeBusy=false,tradeConsent=null,tradeHost=null;
  let incomingDuel=null,duel=null,challengePending=false;
  const displayId=()=>transport.id;
  const selfFrame=()=>cleanOnlineFrame(game.frame(),game.validPlace,game.cleanLook);
  const localPlayer=()=>({...selfFrame(),id:displayId(),name:localName,role});
  const isRemote=()=>role==='guest'||role==='invader';
  const info=(title,detail='')=>game.notice(title,detail);
  const update=()=>game.changed();
  const send=(id,type,details={})=>transport.send(id,{type,...details});
  const packetOkay=raw=>object(raw)&&typeof raw.type==='string'&&raw.type.length<=24;
  const transport=makeTransport({
    onConnect(id,incoming){
      if(role==='host'&&incoming){
        if(links.size>=onlineCapacity+6){transport.disconnect(id);return;}
        links.set(id,{id,role:null,name:'Traveler',frame:null,received:Date.now()});
      }else if(id!==hostId) transport.disconnect(id);
    },
    onMessage(id,packet){if(packetOkay(packet)) void receive(id,packet).catch(error=>fail(error,id));},
    onDisconnect(id){
      if(role==='host') drop(id);
      else if(hostId===id){
        const admitted=isRemote();
        closeLocal(admitted?'Connection lost. You can keep playing offline.':'The room closed before you joined.');
      }
    },
    onStatus(message){
      if(phase==='offline') return;
      status=typeof message==='string'?message.slice(0,200):'Connection interrupted.';
      update();
    }
  });
  const weddings=createOnlineWeddings(game.wedding,{
    players:()=>phase==='online'?participants():[],self:displayId,host:()=>hostId,
    isHost:()=>role==='host',coordinator:()=>role==='host'?game.profile():tradeHost,
    profileOf:id=>id===displayId()?game.profile():links.get(id)?.profile,
    send:(id,packet)=>transport.send(id,packet),notice:info,changed:update
  });
  const racing=createOnlineRacing(game.racing,{
    players:()=>phase==='online'?participants():[],self:displayId,host:()=>hostId,
    isHost:()=>role==='host',send:(id,packet)=>transport.send(id,packet),notice:info,changed:update
  });

  const chat=createRoomChat({
    members:()=>phase==='online'?participants().filter(peer=>peer.role!=='invader'):[],
    self:displayId,host:()=>hostId,isHost:()=>role==='host',joined:()=>phase==='online'&&role!=='invader',
    send:(id,packet)=>transport.send(id,packet),changed:()=>game.chatChanged?.()
  });

  function describe(){
    return {
      role,phase,status,id:displayId(),hostId,following:followId,
      peers:participants().filter(peer=>peer.id!==displayId()),
      requests:[...requests.values()].map(({id,name})=>({id,name})),
      trade:incomingTrade,tradeBusy,copy:game.hasVisit(),incomingDuel,duel,challengePending,capacity:onlineCapacity,
      wedding:weddings?.incoming()??null,weddingBusy:weddings?.busy()??false,
      racing:racing?.display()??null
    };
  }
  function participants(){
    if(role==='host') return [localPlayer(),...[...links.values()].filter(link=>link.role&&link.frame).map(link=>({
      ...link.frame,id:link.id,name:link.name,role:link.role,health:duelHealth.get(link.id)??link.frame.health
    }))];
    return isRemote()?roster:[];
  }
  function peers(){return participants().filter(peer=>peer.id!==displayId());}
  function fail(error,id){
    console.error('Online room error',error);
    if(role==='host'&&id){
      send(id,'reject',{reason:'The room could not complete that request.'});
      transport.disconnect(id);
    }else if(phase!=='offline'){
      closeLocal(error instanceof Error?error.message:'Online connection failed.');
    }
  }
  function drop(id){
    const link=links.get(id);
    links.delete(id);requests.delete(id);duelHealth.delete(id);
    weddings?.drop(id);
    racing?.drop(id);
    chat.drop(id);
    if(followId===id) followId=null;
    if(link?.role==='invader')duelHealth.clear();
    abortTradesWith(id);
    for(const offer of duelOffers.values())if(offer.from===id||offer.to===id)endDuelOffer(offer,'The player left.');
    finishDuel(duels.get(id),'The player left.');
    if(link?.role) info(link.name+' left the world');
    broadcastPeers();
    update();
  }
  function closeLocal(reason){
    clearTimeout(connectionTimer);
    weddings?.reset();
    racing?.reset();
    chat.reset();
    const visiting=isRemote();
    session++;phase='offline';role=null;status=reason;hostId=null;followId=null;initiation=null;
    links.clear();requests.clear();invites.clear();duelHealth.clear();cooldowns.clear();
    for(const trade of trades.values())if(trade.stage!=='commit') finishTrade(trade,false);
    trades.clear();reservations.clear();roster=[];incomingTrade=null;tradeBusy=false;tradeConsent=null;tradeHost=null;
    for(const offer of duelOffers.values())clearTimeout(offer.timer);
    duelOffers.clear();duels.clear();duel=null;incomingDuel=null;challengePending=false;
    worldSync=null;lastWorld='';lastNotified='';lastSend=0;lastSync=0;
    transport.stop();
    if(visiting) game.continueOffline();
    if(reason) info(visiting?'Continuing offline':'Online',reason);
    update();
  }

  async function host(name){
    if(phase!=='offline') return;
    if(!game.canConnect()){info('Finish traveling','Online play is available once you have arrived.');return;}
    localName=nameOf(name);phase='connecting';status='Connecting to the peer directory…';update();
    const epoch=++session;
    try{
      await transport.start();
      if(epoch!==session) return;
      role='host';phase='online';status='Friends can request to join with your world code.';
      weddings?.recover();update();
    }catch(error){if(epoch===session) fail(error);}
  }
  async function join(input,name,kind='join'){
    if(phase!=='offline') return;
    if(!game.canConnect()){info('Finish traveling','Online play is available once you have arrived.');return;}
    const code=parseRoomCode(input);
    if(!code){status='Enter a world code or invite link.';update();return;}
    localName=nameOf(name);phase='connecting';hostId=code.id;status='Finding the host…';
    initiation=kind==='invade'?'invader':'guest';update();
    const epoch=++session;
    try{
      const id=await transport.start();
      if(epoch!==session) return;
      if(id===hostId) throw new Error('You cannot join your own world.');
      await transport.connect(hostId);
      if(epoch!==session) return;
      status=initiation==='invader'?'Entering the world…':'Waiting for the host…';update();
      if(!send(hostId,'join',{version:protocol,name:localName,invite:code.invite,role:initiation,profile:game.profile()}))
        throw new Error('The peer connection closed.');
      connectionTimer=setTimeout(()=>{
        if(epoch===session&&phase==='connecting')closeLocal('The host did not respond.');
      },45000);
    }catch(error){if(epoch===session) fail(error);}
  }

  function invitation(){
    if(role!=='host')return '';
    for(const [code,expiration] of invites)if(expiration<Date.now())invites.delete(code);
    while(invites.size>=8)invites.delete(invites.keys().next().value);
    const code=transactionId();
    invites.set(code,Date.now()+10*60e3);
    return roomCode(displayId(),code);
  }
  function deny(id,reason='The host declined the request.'){
    const link=links.get(id);
    if(!link||link.role) return;
    requests.delete(id);
    link.denied=true;
    send(id,'reject',{reason});
    setTimeout(()=>{if(links.get(id)===link) transport.disconnect(id);},300);
    update();
  }
  function admit(id,newRole='guest'){
    const link=links.get(id),frame=selfFrame();
    if(!link||link.role||link.denied||!frame||!game.canConnect())return deny(id,'The world is traveling. Try again shortly.');
    const joined=[...links.values()].filter(peer=>peer.role);
    if(newRole==='invader'&&joined.some(peer=>peer.role==='invader'))return deny(id,'This world already has an invader.');
    if(joined.length>=onlineCapacity-1)return deny(id,'This world is full ('+onlineCapacity+' players).');
    if(newRole==='invader'&&!game.canInvade(frame))return deny(id,'The host is in a safe area. Try again after they leave.');
    const approved=requests.delete(id);
    link.role=newRole;
    link.received=Date.now();
    const spawn=game.spawn(frame,newRole,participants().filter(peer=>peer.role!=='host'&&samePlace(peer,frame)));
    if(!spawn){link.role=null;return deny(id,'The world has no clear arrival point here.');}
    link.frame={...frame,...spawn,health:5,pet:null,riding:null,bounty:null,walkingTrail:false,protected:false,swing:null,bowing:false};
    send(id,'welcome',{role:newRole,world:game.captureWorld(),frame:{...frame,...spawn},host:localPlayer(),
      profile:game.profile(),enemy:game.enemy()});
    if(approved)info(link.name+' joined');
    else game.arrival?.({id,name:link.name,role:newRole});
    broadcastPeers();update();
  }
  function broadcastPeers(includeWorld=false){
    if(role!=='host') return;
    const frame=selfFrame();
    if(!frame)return;
    const others=participants(),enemy=game.enemy();
    let world;
    if(includeWorld){
      const current=game.captureWorld();
      const signature=JSON.stringify(current);
      if(signature!==lastWorld){world=current;lastWorld=signature;}
    }
    for(const [id,link] of links)if(link.role) send(id,'state',{peers:others,enemy,...(world?{world}:{})});
  }
  async function receive(id,packet){
    if(role==='host'){
      const link=links.get(id);
      if(!link) return;
      if(packet.type==='join'&&!link.role&&!link.denied&&!requests.has(id)){
        if(packet.version!==protocol)return deny(id,'Both players need the same game version.');
        if(!token(packet.profile))return deny(id,'The traveler profile could not be read.');
        link.name=nameOf(packet.name);link.profile=packet.profile;
        if(packet.role==='invader')return admit(id,'invader');
        if(packet.role!=='guest')return deny(id,'Invalid join request.');
        if(typeof packet.invite==='string'&&(invites.get(packet.invite)??0)>=Date.now()){
          invites.delete(packet.invite);return admit(id);
        }
        requests.set(id,link);
        update();
        return;
      }
      if(!link.role)return;
      if(packet.type==='frame'){
        const frame=cleanOnlineFrame(packet.frame,game.validPlace,game.cleanLook);
        if(!frame||Date.now()-link.received<42)return;
        link.received=Date.now();link.frame=frame;
      }else if(packet.type==='attack'&&attackKind(packet.kind)){
        if(link.role==='guest'&&samePlace(selfFrame(),link.frame)&&
          (link.frame.dungeon||token(packet.encounter)))game.remoteAttack({...link.frame,id},packet.kind,packet.encounter);
      }else if(packet.type==='pvp'&&attackKind(packet.kind)){
        playerAttack(id,packet.target,packet.kind);
      }else if(packet.type.startsWith('duel-')&&link.role==='guest'){
        duelInput(id,packet);
      }else if(packet.type.startsWith('vow-')&&link.role==='guest'){
        weddings?.receiveHost(id,packet);
      }else if(packet.type.startsWith('race-')&&link.role==='guest'){
        racing?.receiveHost(id,packet);
      }else if(packet.type.startsWith('chat-')&&link.role==='guest'){
        chat.receiveHost(id,packet);
      }else if(packet.type==='leave'){
        transport.disconnect(id);
      }else if(packet.type.startsWith('trade-')&&link.role==='guest'){
        if(packet.type==='trade-recover'&&Array.isArray(packet.ids)){
          for(const trade of packet.ids.slice(0,12))if(token(trade)){
            const decision=game.tradeDecision(trade,link.profile)??(trades.has(trade)?null:'abort');
            if(decision)send(id,'trade-'+decision,{id:trade});
          }
        }else tradeInput(id,packet);
      }
      return;
    }
    if(id!==hostId)return;
    if(packet.type==='reject'&&phase==='connecting'){
      closeLocal(typeof packet.reason==='string'?packet.reason.slice(0,180):'The host declined.');
      return;
    }
    if(packet.type==='welcome'&&phase==='connecting'&&packet.role===initiation){
      if(!object(packet.world)||!token(packet.profile)||!cleanOnlineFrame(packet.frame,game.validPlace,game.cleanLook))throw new Error('Invalid shared world.');
      clearTimeout(connectionTimer);
      const epoch=session;
      role=packet.role;phase='entering';status='Entering the shared world…';tradeHost=packet.profile;
      roster=cleanRoster([packet.host]);
      await game.enterWorld(packet.world,packet.frame,packet.enemy);
      if(epoch!==session)return;
      phase='online';status=role==='invader'?'You are invading this world.':'You are visiting '+roster[0]?.name+'’s world.';
      if(role==='guest'){
        const ids=game.pendingTrades(tradeHost);
        if(ids.length)send(hostId,'trade-recover',{ids});
        weddings?.recover();
        racing?.hello();
        chat.hello();
      }
      info(role==='invader'?'Invasion began':'Joined the world');
      update();return;
    }
    if(!isRemote()||phase!=='online')return;
    if(packet.type==='state'){
      roster=cleanRoster(packet.peers);
      const host=roster.find(peer=>peer.id===hostId);
      if(!host)return;
      if(followId&&!roster.some(peer=>peer.id===followId))followId=null;
      const frame=selfFrame();
      if(!worldSync&&object(packet.world)){
        worldSync=Promise.resolve(game.syncSharedWorld(packet.world,host,packet.enemy))
          .catch(error=>fail(error)).finally(()=>{worldSync=null;});
      }else if(samePlace(host,frame)&&!worldSync)game.setEnemy(packet.enemy);
      const signature=roster.map(peer=>peer.id+peer.name).join('|');
      if(signature!==lastNotified){lastNotified=signature;update();}
    }else if(packet.type==='damage'&&between(packet.amount,.01,8)){
      const source=['pvp','arrow','bandit'].includes(packet.source)?packet.source:'pve';
      game.takeDamage(packet.amount,source,token(packet.encounter)?packet.encounter:undefined);
    }else if(packet.type==='reward'&&token(packet.id)){
      game.reward(packet.id,packet.kind,packet);
    }else if(packet.type==='invasion-end'&&role==='invader'){
      send(hostId,'leave');closeLocal(packet.won?'Invasion won. Your reward was saved.':'You were defeated. Your world visit is now offline.');
    }else if(packet.type.startsWith('duel-')&&role==='guest'){
      handleDuelNotice(packet);
    }else if(packet.type.startsWith('vow-')&&role==='guest'){
      weddings?.receiveParty(packet);
    }else if(packet.type.startsWith('race-')&&role==='guest'){
      racing?.receiveParty(packet);
    }else if(packet.type.startsWith('chat-')&&role==='guest'){
      chat.receiveParty(packet);
    }else if(packet.type.startsWith('trade-')&&role==='guest'){
      handleLocalTrade(packet);
    }
  }
  function cleanRoster(raw){
    if(!Array.isArray(raw))return [];
    return raw.slice(0,onlineCapacity).flatMap(entry=>{
      const frame=cleanOnlineFrame(entry,game.validPlace,game.cleanLook);
      return frame&&token(entry.id)&&['host','guest','invader'].includes(entry.role)?
        [{...frame,id:entry.id,name:nameOf(entry.name),role:entry.role}]:[];
    });
  }
  function tick(){
    if(phase!=='online')return;
    const now=Date.now();
    if(now-lastSend<95)return;
    lastSend=now;
    if(role==='host'){
      for(const match of new Set(duels.values())){
        const [first,second]=match.players.map(id=>participants().find(peer=>peer.id===id));
        if(!samePlace(first,second))finishDuel(match,'The players are on different maps.');
      }
      for(const [id,link] of links){
        if(!link.role&&now-link.received>50000)transport.disconnect(id);
      }
      const shareWorld=now-lastSync>=1100;
      if(shareWorld)lastSync=now;
      broadcastPeers(shareWorld);
    }else {
      const frame=selfFrame();
      if(frame)send(hostId,'frame',{frame});
    }
  }
  function leave(){
    if(role==='host'){
      for(const id of links.keys())abortTradesWith(id);
    }else if(isRemote())send(hostId,'leave');
    closeLocal(role==='host'?'Your world is offline.':'You left the online room.');
  }
  function follow(id){
    const peer=peers().find(peer=>peer.id===id);
    if(!peer||peer.role==='invader'||role==='invader')return;
    followId=followId===id?null:id;
    info(followId?'Following '+peer.name:'Stopped following');update();
  }

  function hostile(first,second){return first&&second&&first.role!==second.role&&(first.role==='invader'||second.role==='invader');}
  function pvpTarget(id=null){
    if(phase!=='online')return null;
    const local=localPlayer();
    const target=peers().filter(peer=>(!id||id===peer.id)&&(peer.id===duel?.opponent||hostile(local,peer))&&
      samePlace(local,peer)&&distance(local,peer)<=bowDistance)
      .sort((a,b)=>distance(local,a)-distance(local,b))[0];
    return target&&target.id===duel?.opponent?{...target,health:duel.opponentHealth,sparring:true}:target??null;
  }
  function pvpAttack(kind,id=null){
    if(!attackKind(kind))return false;
    const other=pvpTarget(id);
    if(!other)return false;
    if(id&&kind!=='bow'&&distance(selfFrame(),other)>meleeDistance)return false;
    if(role==='host')playerAttack(displayId(),other.id,kind);
    else send(hostId,'pvp',{target:other.id,kind});
    return true;
  }
  function playerAttack(attackerId,targetId,kind){
    const players=participants();
    const attacker=players.find(peer=>peer.id===attackerId);
    const target=players.find(peer=>peer.id===targetId);
    const range=kind==='bow'?bowDistance:meleeDistance;
    const duelMatch=duels.get(attackerId);
    const sparring=duelMatch&&duels.get(targetId)===duelMatch;
    if(attackerId===targetId||(!sparring&&!hostile(attacker,target))||!samePlace(attacker,target)||distance(attacker,target)>range||
        !attacker.grounded||!target.grounded||attacker.transit||target.transit||
        !game.canFight(attacker,target))return;
    const now=Date.now();
    if((cooldowns.get(attackerId)??0)>now)return;
    cooldowns.set(attackerId,now+(kind==='bow'?900:560));
    if(target.dodging)return;
    const health=sparring?duelMatch.health.get(targetId):duelHealth.get(targetId)??target.health;
    const damage=Math.min(health,(kind==='bow'?.85:1.26)*(target.guard?.35:1));
    if(damage<=0)return;
    if(sparring){
      duelMatch.health.set(targetId,Math.max(0,health-damage));
      if(health-damage<=.001)finishDuel(duelMatch,attacker.name+' won the duel.');
      else publishDuel(duelMatch,'duel-health');
      return;
    }
    duelHealth.set(targetId,Math.max(0,health-damage));
    if(targetId===displayId())game.takeDamage(damage,'pvp');
    else send(targetId,'damage',{amount:damage,source:'pvp'});
    if(health-damage>.001)return;
    const invader=attacker.role==='invader'?attacker:target;
    const won=attacker.id===invader.id;
    const reward=transactionId();
    if(attackerId===displayId())game.reward(reward,'defense');
    else send(attackerId,'reward',{id:reward,kind:won?'invasion':'defense'});
    info(won?'The invader won':'Invader defeated',attacker.name+' won the fight.');
    const link=links.get(invader.id);
    if(link){
      send(invader.id,'invasion-end',{won});
      link.role=null;link.denied=true;
      setTimeout(()=>{if(links.get(invader.id)===link)transport.disconnect(invader.id);},900);
    }
    duelHealth.clear();broadcastPeers();update();
  }
  function hitPeer(id,amount,source='pve',encounter){
    if(role==='host'&&links.get(id)?.role&&between(amount,.01,8))send(id,'damage',{amount,source,encounter});
  }
  function encounterWon(id,mode,contributors){
    if(role!=='host'||!Array.isArray(contributors))return;
    const receipt=transactionId();
    for(const peer of new Set(contributors))if(links.get(peer)?.role==='guest')
      send(peer,'reward',{id:receipt,kind:'co-op',bandit:id,mode});
  }

  function duelTo(id,packet){
    if(id===displayId())handleDuelNotice(packet);
    else transport.send(id,packet);
  }
  function requestDuel(target){
    if(phase!=='online'||role==='invader'||challengePending||incomingDuel||duel)return;
    challengePending=true;
    const packet={type:'duel-request',target};
    if(role==='host')duelInput(displayId(),packet);
    else if(!transport.send(hostId,packet))handleDuelNotice({type:'duel-ended',reason:'The connection closed.'});
    update();
  }
  function respondToDuel(accept){
    if(!incomingDuel)return;
    const packet={type:'duel-answer',id:incomingDuel.id,accept};
    incomingDuel=null;
    if(role==='host')duelInput(displayId(),packet);
    else transport.send(hostId,packet);
    update();
  }
  function stopDuel(){
    if(!duel)return;
    const packet={type:'duel-stop',id:duel.id};
    if(role==='host')duelInput(displayId(),packet);
    else transport.send(hostId,packet);
  }
  function readyDuel(from,to){
    return samePlace(from,to)&&from.id!==to.id&&from.role!=='invader'&&to.role!=='invader'&&
      from.grounded&&to.grounded&&!from.transit&&!to.transit&&distance(from,to)<=7&&game.canFight(from,to);
  }
  function duelInput(id,packet){
    if(packet.type==='duel-stop'){
      const match=duels.get(id);
      if(match?.id===packet.id)finishDuel(match,'A player ended the duel.');
      return;
    }
    if(packet.type==='duel-request'){
      const players=participants();
      const from=players.find(peer=>peer.id===id),to=players.find(peer=>peer.id===packet.target);
      const busy=[...duelOffers.values()].some(offer=>[offer.from,offer.to].some(peer=>peer===id||peer===packet.target));
      if(!readyDuel(from,to)||duels.has(id)||duels.has(packet.target)||busy){
        duelTo(id,{type:'duel-ended',reason:'Move closer to an available friend to challenge them.'});return;
      }
      const offer={id:transactionId(),from:id,to:to.id};
      offer.timer=setTimeout(()=>endDuelOffer(offer,'The challenge expired.'),30000);
      duelOffers.set(offer.id,offer);
      duelTo(to.id,{type:'duel-offer',id:offer.id,from:id,name:from.name});
      return;
    }
    const offer=duelOffers.get(packet.id);
    if(packet.type!=='duel-answer'||offer?.to!==id)return;
    if(packet.accept!==true){endDuelOffer(offer,'The challenge was declined.');return;}
    const players=participants();
    const pair=[offer.from,offer.to].map(peer=>players.find(player=>player.id===peer));
    if(!readyDuel(...pair)){endDuelOffer(offer,'The players moved out of range.');return;}
    clearTimeout(offer.timer);duelOffers.delete(offer.id);
    const match={id:offer.id,players:[offer.from,offer.to],health:new Map(pair.map(player=>[player.id,5]))};
    for(const peer of match.players)duels.set(peer,match);
    publishDuel(match,'duel-start');
  }
  function endDuelOffer(offer,reason){
    clearTimeout(offer.timer);duelOffers.delete(offer.id);
    for(const peer of [offer.from,offer.to])duelTo(peer,{type:'duel-ended',reason});
  }
  function publishDuel(match,type){
    for(const id of match.players){
      const opponent=match.players.find(peer=>peer!==id);
      duelTo(id,{type,id:match.id,opponent,health:match.health.get(id),opponentHealth:match.health.get(opponent)});
    }
  }
  function finishDuel(match,reason){
    if(!match)return;
    for(const id of match.players)duels.delete(id);
    for(const id of match.players)duelTo(id,{type:'duel-ended',id:match.id,reason});
  }
  function handleDuelNotice(packet){
    if(packet.type==='duel-offer'&&token(packet.id)&&token(packet.from)){
      incomingDuel={id:packet.id,from:packet.from,name:nameOf(packet.name)};
    }else if((packet.type==='duel-start'||(packet.type==='duel-health'&&duel?.id===packet.id))&&
      token(packet.id)&&token(packet.opponent)&&between(packet.health,0,5)&&between(packet.opponentHealth,0,5)){
      duel={id:packet.id,opponent:packet.opponent,health:packet.health,opponentHealth:packet.opponentHealth};
      challengePending=false;incomingDuel=null;
      if(packet.type==='duel-health')return;
      info('Duel started','Use your normal combat controls.');
    }else if(packet.type==='duel-ended'){
      duel=null;incomingDuel=null;challengePending=false;
      info('Duel ended',typeof packet.reason==='string'?packet.reason.slice(0,140):'');
    }
    update();
  }

  function offerOkay(offer){
    return object(offer)&&game.tradable(offer.give)&&game.tradable(offer.want)&&
      offer.give!==offer.want&&Number.isInteger(offer.giveCount)&&between(offer.giveCount,1,99)&&
      Number.isInteger(offer.wantCount)&&between(offer.wantCount,1,99);
  }
  function proposed(target,offer){
    if(tradeBusy||incomingTrade)return;
    if(!offerOkay(offer)||!game.hasItems(offer.give,offer.giveCount)){
      info('Trade offer unavailable','Choose two different items and check your quantity.');return;
    }
    if(role==='invader'||phase!=='online')return;
    const message={type:'trade-propose',target,offer};
    tradeConsent=offer;
    tradeBusy=true;
    if(role==='host')tradeInput(displayId(),message);
    else if(!transport.send(hostId,message)){tradeBusy=false;info('Trade unavailable','The connection closed.');}
    update();
  }
  function approveTrade(accept){
    if(!incomingTrade)return;
    tradeConsent=accept?{give:incomingTrade.want,giveCount:incomingTrade.wantCount,
      want:incomingTrade.give,wantCount:incomingTrade.giveCount}:null;
    const packet={type:'trade-response',id:incomingTrade.id,accept};
    incomingTrade=null;tradeBusy=accept;
    if(role==='host')tradeInput(displayId(),packet);
    else transport.send(hostId,packet);
    update();
  }
  function sendTrade(id,packet){
    if(id===displayId())handleLocalTrade(packet);
    else transport.send(id,packet);
  }
  function finishTrade(trade,commit){
    if(trades.get(trade.id)!==trade||trade.stage==='commit')return;
    if(commit&&!game.rememberTrade(trade.id,trade.profiles,'commit'))commit=false;
    if(!commit)game.rememberTrade(trade.id,trade.profiles,'abort');
    trade.stage=commit?'commit':'abort';
    clearTimeout(trade.timer);
    trades.delete(trade.id);
    const type=commit?'trade-commit':'trade-abort';
    sendTrade(trade.from,{type,id:trade.id});
    sendTrade(trade.to,{type,id:trade.id});
  }
  function abortTradesWith(id){
    for(const trade of trades.values())if(trade.from===id||trade.to===id)finishTrade(trade,false);
  }
  function tradeInput(id,packet){
    if(packet.type==='trade-propose'){
      const players=participants();
      const from=players.find(peer=>peer.id===id),to=players.find(peer=>peer.id===packet.target);
      const busy=[...trades.values()].some(t=>[t.from,t.to].some(p=>p===id||p===packet.target));
      if(!offerOkay(packet.offer)||!samePlace(from,to)||id===packet.target||from.role==='invader'||to.role==='invader'||
          distance(from,to)>7||busy){sendTrade(id,{type:'trade-abort'});return;}
      const profiles=[id,to.id].map(peer=>peer===displayId()?game.profile():links.get(peer)?.profile).filter(Boolean);
      const trade={id:transactionId(),from:id,to:to.id,profiles,offer:packet.offer,stage:'offer',ready:new Set()};
      trade.timer=setTimeout(()=>finishTrade(trade,false),45000);
      trades.set(trade.id,trade);
      sendTrade(to.id,{type:'trade-offer',id:trade.id,from:from.id,name:from.name,offer:trade.offer});
      return;
    }
    const trade=trades.get(packet.id);
    if(!trade)return;
    if(packet.type==='trade-response'&&trade.to===id&&trade.stage==='offer'){
      if(packet.accept!==true){finishTrade(trade,false);return;}
      trade.stage='prepare';
      const {give,want,giveCount,wantCount}=trade.offer;
      sendTrade(trade.from,{type:'trade-prepare',id:trade.id,give,giveCount,want,wantCount});
      if(trades.has(trade.id)) sendTrade(trade.to,{type:'trade-prepare',id:trade.id,give:want,giveCount:wantCount,want:give,wantCount:giveCount});
    }else if(packet.type==='trade-ready'&&[trade.from,trade.to].includes(id)&&trade.stage==='prepare'){
      if(packet.ready!==true){finishTrade(trade,false);return;}
      trade.ready.add(id);
      if(trade.ready.size===2)finishTrade(trade,true);
    }
  }
  function handleLocalTrade(packet){
    if(packet.type==='trade-offer'&&offerOkay(packet.offer)&&token(packet.id)&&!tradeBusy){
      incomingTrade={id:packet.id,from:token(packet.from)?packet.from:null,name:nameOf(packet.name),...packet.offer};
    }else if(packet.type==='trade-prepare'){
      const exact=tradeConsent&&['give','giveCount','want','wantCount'].every(key=>packet[key]===tradeConsent[key]);
      const ready=token(packet.id)&&offerOkay(packet)&&exact&&game.prepareTrade(packet,role==='host'?game.profile():tradeHost);
      if(ready)reservations.add(packet.id);
      const reply={type:'trade-ready',id:packet.id,ready};
      if(role==='host')tradeInput(displayId(),reply);
      else transport.send(hostId,reply);
    }else if(packet.type==='trade-commit'||packet.type==='trade-abort'){
      const commit=packet.type==='trade-commit';
      const reserved=reservations.delete(packet.id)||game.pendingTrades(role==='host'?game.profile():tradeHost).includes(packet.id);
      if(reserved)game.finishTrade(packet.id,commit);
      tradeBusy=false;incomingTrade=null;tradeConsent=null;
      info(commit&&reserved?'Trade complete':'Trade ended',commit&&reserved?'The items were exchanged.':'No items were exchanged.');
    }
    update();
  }

  return {
    describe,host,join,leave,invite:invitation,approve:id=>admit(id),deny,tick,follow,
    propose:proposed,approveTrade,isRemote,peers,pvpTarget,pvpAttack,hitPeer,encounterWon,
    requestDuel,respondToDuel,stopDuel,duelLife:()=>duel?.health,
    weddingGuests:()=>weddings?.guests()??[],requestWedding:id=>weddings?.request(id),
    answerWedding:accept=>weddings?.answer(accept),
    chat,
    race:(action,value)=>racing?.command(action,value),raceSession:()=>racing?.session()??null,
    pvpInRange:()=>Boolean(pvpTarget()),following:()=>followId,role:()=>role,
    attack:(kind,encounter)=>isRemote()&&role==='guest'&&send(hostId,'attack',{kind,encounter}),
    shutdown:()=>closeLocal('')
  };
}
