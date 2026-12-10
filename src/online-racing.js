import {kartItems,kartTracks,isKartCupOpen,normalizeKartDesign,normalizeKartProgress} from './kart-data.js';
import {buildKartCourse,createKartRace} from './kart-race.js';

const tracks=Object.keys(kartTracks);
const featureTypes=new Set(['pickup','pad','slick','sweeper','bump','tack']);
const eventTypes=new Set(['pickup','use','hit','boost','recover','finish','lap','jump','bump','block']);
const eligibleRole=person=>person&&person.role!=='invader';
const validId=value=>typeof value==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(value);
const cleanName=value=>typeof value==='string'&&value.trim().slice(0,24)||'Traveler';
const value=(n,lo,hi)=>Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):0;
const wrapAngle=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
const GROUP_MIN=3;
const MAX_PLAYERS=12;

export function unlockedKartTracks(progress){
  return tracks.filter(id=>isKartCupOpen(progress,kartTracks[id].cup));
}

function localEntry(progress){
  const saved=normalizeKartProgress(progress);
  return {unlocked:unlockedKartTracks(saved),design:normalizeKartDesign(saved.cars[saved.selected])};
}

function wireEntry(data,person){
  if(!Array.isArray(data?.unlocked)||!data.design||typeof data.design!=='object')return null;
  const unlocked=tracks.filter(id=>data.unlocked.slice(0,tracks.length).includes(id));
  if(!unlocked.length)return null;
  return {id:person.id,name:person.name,unlocked,design:normalizeKartDesign(data.design)};
}

function sortRace(karts){
  return [...karts].sort((a,b)=>
    Number(a.withdrawn===true)-Number(b.withdrawn===true)||
    (a.finishAt??Infinity)-(b.finishAt??Infinity)||
    b.progress-a.progress||a.index-b.index);
}

function frameOf(state){
  const number=n=>Number(n.toFixed(3));
  return {
    phase:state.phase,countdown:number(state.countdown),time:number(state.time),
    karts:state.karts.map(car=>({
      id:car.id,x:number(car.x),y:number(car.y),z:number(car.z),yaw:number(car.yaw),
      lean:number(car.lean),speed:number(car.speed),progress:number(car.progress),
      item:car.item,boost:number(car.boost),drift:number(car.charge),
      finishAt:car.finishAt===null?null:number(car.finishAt),withdrawn:car.withdrawn===true
    })),
    features:state.features.map(f=>({id:f.id,type:f.type,x:number(f.x),y:number(f.y),z:number(f.z),
      yaw:number(f.yaw),available:f.available!==false}))
  };
}

export function createOnlineRacing(game,network){
  if(!game)return null;
  let localLobby=null,invitation=null,racing=null,dismissed=null,initial=null;
  let lobby=null,match=null,deadline=0,timer=0;
  const person=id=>network.players().find(other=>other.id===id&&eligibleRole(other));
  const self=network.self;
  const emit=network.changed;

  function to(id,type,parts={}){
    const packet={type:'race-'+type,...parts};
    if(id===self())receiveParty(packet);
    else network.send(id,packet);
  }
  function tell(id,message){
    to(id,'notice',{message});
  }
  function shared(){
    return tracks.filter(id=>[...lobby.members.values()].every(player=>player.unlocked.includes(id)));
  }
  function audience(){
    if(!lobby)return [];
    return lobby.mode==='duel'?[lobby.leader,lobby.invited]:
      network.players().filter(eligibleRole).map(participant=>participant.id);
  }
  function publish(only=null){
    if(!lobby)return;
    const pool=shared();
    if(!pool.includes(lobby.track))lobby.track=pool[0]??null;
    const info={id:lobby.id,leader:lobby.leader,leaderName:lobby.leaderName,mode:lobby.mode,
      invited:lobby.invited,members:[...lobby.members.values()].map(({id,name})=>({id,name})),
      pool:lobby.stage==='waiting'?[]:pool,track:lobby.track,stage:lobby.stage};
    for(const id of audience())if(!only||id===only)to(id,'lobby',{lobby:info});
  }
  function clearHost(){
    clearTimeout(deadline);clearInterval(timer);deadline=timer=0;
    lobby=null;match=null;
  }
  function cancel(reason){
    if(!lobby)return;
    const id=lobby.id,recipients=audience();
    clearHost();
    for(const peer of recipients)to(peer,'closed',{id,reason});
  }
  function finalize(reason=''){
    const race=match;
    if(!race)return;
    const id=lobby.id,recipients=audience();
    const active=race.runtime.state.karts.filter(car=>!car.withdrawn);
    const lone=reason==='forfeit'&&active.length===1?active[0].id:null;
    const results=sortRace(race.runtime.state.karts).map((car,index)=>({
      id:car.id,name:car.driver.name,
      place:car.finishAt!==null||car.id===lone?index+1:null,
      time:car.finishAt,withdrawn:car.withdrawn===true
    }));
    const lastFrame={id,seq:++race.seq,frame:frameOf(race.runtime.state),events:race.events.splice(0,40)};
    clearHost();
    for(const peer of recipients){
      if(race.racers.some(member=>member.id===peer)){
        to(peer,'frame',lastFrame);to(peer,'result',{id,results});
      }
      else to(peer,'closed',{id,reason:''});
    }
  }
  function frame(){
    if(!match||!lobby||lobby.stage!=='racing')return;
    const now=performance.now(),dt=(now-match.previous)/1000;
    match.previous=now;
    const inputs=new Map();
    for(const [id,pad] of match.controls){
      if(now-pad.at>850)continue;
      inputs.set(id,pad);
      match.controls.set(id,{...pad,item:false,recover:false});
    }
    const state=match.runtime.update(dt,inputs);
    match.events.push(...state.events);
    const active=state.karts.filter(car=>!car.withdrawn);
    if(active.length<2){finalize('forfeit');return;}
    if(active.every(car=>car.finishAt!==null)){finalize();return;}
    const first=Math.min(...active.map(car=>car.finishAt??Infinity));
    if(state.time>195||state.time-first>=26){finalize();return;}
    if(now-match.sent<59)return;
    match.sent=now;
    const packet={id:lobby.id,seq:++match.seq,frame:frameOf(state),events:match.events.splice(0,40)};
    for(const {id} of match.racers)if(lobby.members.has(id))to(id,'frame',packet);
  }
  function begin(){
    if(!match||lobby.stage!=='loading')return;
    clearTimeout(deadline);lobby.stage='racing';
    match.runtime=createKartRace(kartTracks[lobby.track],undefined,{entrants:match.racers});
    match.previous=performance.now();publish();
    timer=setInterval(frame,32);
  }
  function drop(id){
    if(!lobby||!lobby.members.has(id)&&lobby.invited!==id)return;
    if(lobby.stage==='racing'){
      lobby.members.delete(id);match.runtime.withdraw(id);match.controls.delete(id);
      to(id,'closed',{id:lobby.id,reason:''});
      if(!lobby.members.size)cancel('');
      else if(lobby.members.size<2&&!match.runtime.state.karts.some(car=>car.finishAt!==null))finalize('forfeit');
      else{
        if(lobby.leader===id){
          const next=lobby.members.values().next().value;
          lobby.leader=next.id;lobby.leaderName=next.name;
        }
        publish();
      }
    }else if(lobby.leader===id||lobby.mode==='duel'||lobby.stage==='loading'){
      cancel('A racer left the lobby.');
    }else{
      lobby.members.delete(id);publish();
    }
  }
  function receiveHost(id,packet){
    const actor=person(id);
    if(!actor)return;
    if(packet.type==='race-hello'){publish(id);return;}
    if(packet.type==='race-open'){
      if(lobby){tell(id,'A race lobby is already open in this world.');return;}
      const peer=person(packet.target),mode=packet.mode==='duel'?'duel':packet.mode==='group'?'group':null;
      if(!mode||mode==='duel'&&(!peer||peer.id===id)||
        mode==='group'&&network.players().filter(eligibleRole).length<GROUP_MIN)return;
      const entry=wireEntry(packet,actor);
      if(!entry)return;
      lobby={id:crypto.randomUUID(),mode,leader:id,leaderName:actor.name,invited:mode==='duel'?peer.id:null,
        members:new Map([[id,entry]]),track:null,stage:mode==='duel'?'waiting':'open'};
      deadline=setTimeout(()=>cancel(mode==='duel'?'The race invitation expired.':'The race lobby expired.'),mode==='duel'?35000:300000);
      publish();return;
    }
    if(!lobby||lobby.id!==packet.id)return;
    if(packet.type==='race-join'){
      if(lobby.stage!=='waiting'&&lobby.stage!=='open'||lobby.members.has(id)||lobby.members.size>=MAX_PLAYERS)return;
      if(lobby.mode==='duel'&&lobby.invited!==id)return;
      const entry=wireEntry(packet,actor);
      if(!entry)return;
      lobby.members.set(id,entry);lobby.stage='open';
      clearTimeout(deadline);deadline=setTimeout(()=>cancel('The race lobby expired.'),300000);
      publish();return;
    }
    if(packet.type==='race-decline'&&lobby.stage==='waiting'&&lobby.invited===id){
      cancel(actor.name+' declined the race.');return;
    }
    if(packet.type==='race-leave'){drop(id);return;}
    if(!lobby.members.has(id))return;
    if(packet.type==='race-track'&&lobby.leader===id&&lobby.stage==='open'&&shared().includes(packet.track)){
      lobby.track=packet.track;publish();return;
    }
    if(packet.type==='race-start'&&lobby.leader===id&&lobby.stage==='open'&&lobby.members.size>=2&&shared().includes(lobby.track)){
      clearTimeout(deadline);lobby.stage='loading';
      const racers=[...lobby.members.values()].map(({id,name,design})=>({id,name,design}));
      match={racers,ready:new Set(),controls:new Map(),events:[],previous:0,sent:0,seq:0};
      const start={id:lobby.id,track:lobby.track,racers};
      deadline=setTimeout(()=>cancel('A racer could not load the track in time.'),20000);
      publish();
      for(const participant of racers)to(participant.id,'prepare',{start});
      return;
    }
    if(packet.type==='race-ready'&&lobby.stage==='loading'){
      match.ready.add(id);
      if(match.ready.size===lobby.members.size)begin();
      return;
    }
    if(packet.type==='race-input'&&lobby.stage==='racing'){
      const prior=match.controls.get(id);
      const input=packet.input;
      if(!input||!Number.isSafeInteger(input.seq)||input.seq<=0||input.seq<=(prior?.seq??0))return;
      match.controls.set(id,{seq:input.seq,at:performance.now(),
        throttle:value(input.throttle,0,1),brake:input.brake===true?1:value(input.brake,0,1),steer:value(input.steer,-1,1),
        drift:input.drift===true,item:input.item===true||prior?.item===true,recover:input.recover===true||prior?.recover===true});
    }
  }

  function receiveParty(packet){
    if(packet.type==='race-notice'){
      if(typeof packet.message==='string')network.notice('Online races',packet.message.slice(0,140));
      return;
    }
    if(packet.type==='race-lobby'){
      const data=packet.lobby;
      if(!validId(data?.id)||!validId(data.leader)||!['group','duel'].includes(data.mode)||
        !['waiting','open','loading','racing'].includes(data.stage)||!Array.isArray(data.members)||!Array.isArray(data.pool))return;
      const members=data.members.slice(0,MAX_PLAYERS).filter(item=>validId(item?.id))
        .map(item=>({id:item.id,name:cleanName(item.name)}));
      const pool=tracks.filter(id=>data.pool.slice(0,tracks.length).includes(id));
      const joined=members.some(member=>member.id===self());
      const invitee=data.mode==='duel'&&data.invited===self();
      if(data.mode==='duel'&&!joined&&!invitee)return;
      localLobby={id:data.id,leader:data.leader,leaderName:cleanName(data.leaderName),mode:data.mode,
        members,pool,track:pool.includes(data.track)?data.track:null,stage:data.stage,joined};
      invitation=!joined&&dismissed!==data.id&&(invitee&&data.stage==='waiting'||data.mode==='group'&&data.stage==='open')
        ?{id:data.id,mode:data.mode,name:cleanName(data.leaderName)}:null;
      emit();return;
    }
    if(packet.type==='race-prepare'){
      const data=packet.start;
      if(!validId(data?.id)||localLobby?.id!==data.id||!localLobby.joined||!Object.hasOwn(kartTracks,data.track)||
        !Array.isArray(data.racers)||data.racers.length<2||data.racers.length>MAX_PLAYERS||
        !data.racers.every(entry=>validId(entry?.id)))return;
      if(!game.eligible()){command('leave');return;}
      const racers=data.racers.map(entry=>({id:entry.id,name:cleanName(entry.name),design:normalizeKartDesign(entry.design)}));
      if(new Set(racers.map(entry=>entry.id)).size!==racers.length||!racers.some(entry=>entry.id===self()))return;
      racing={id:data.id,track:data.track,racers,seq:0,sample:null,events:[],results:null};
      initial=createOnlineRaceClient(racing,self(),input=>command('input',input));
      emit();return;
    }
    if(packet.type==='race-frame'&&racing?.id===packet.id){
      if(!Number.isSafeInteger(packet.seq)||packet.seq<=racing.seq)return;
      const frame=cleanFrame(packet.frame,racing.racers);
      if(!frame)return;
      racing.seq=packet.seq;racing.sample=frame;
      if(Array.isArray(packet.events))for(const event of packet.events.slice(0,24)){
        if(eventTypes.has(event?.type)&&racing.racers.some(racer=>racer.id===event.kart))
          racing.events.push({type:event.type,kart:event.kart,x:value(event.x,-250,250),y:value(event.y,-10,50),z:value(event.z,-250,250)});
      }
      if(racing.events.length>48)racing.events.splice(0,racing.events.length-48);
      return;
    }
    if(packet.type==='race-result'&&racing?.id===packet.id&&Array.isArray(packet.results)){
      racing.results=packet.results.slice(0,MAX_PLAYERS).filter(item=>racing.racers.some(racer=>racer.id===item?.id))
        .map(item=>({id:item.id,name:cleanName(item.name),place:Number.isInteger(item.place)&&item.place>=1&&item.place<=MAX_PLAYERS?item.place:null,
          time:Number.isFinite(item.time)?value(item.time,0,200):null,withdrawn:item.withdrawn===true}));
      if(localLobby?.id===packet.id){localLobby=null;invitation=null;}
      emit();return;
    }
    if(packet.type==='race-closed'){
      if(localLobby?.id!==packet.id&&racing?.id!==packet.id)return;
      if(localLobby?.id===packet.id){localLobby=null;invitation=null;}
      if(racing?.id===packet.id){racing=null;initial=null;}
      if(typeof packet.reason==='string'&&packet.reason)network.notice('Online race ended',packet.reason.slice(0,150));
      emit();
    }
  }

  function send(packet){
    if(network.isHost())receiveHost(self(),packet);
    else if(network.host())network.send(network.host(),packet);
  }
  function command(action,arg){
    if(!person(self()))return;
    if(action==='duel'||action==='group'||action==='join'){
      if(!game.eligible()){network.notice('Race unavailable','Finish your current activity before entering a race.');return;}
      const entry=localEntry(game.progress());
      if(action==='join'){
        if(localLobby)send({type:'race-join',id:localLobby.id,...entry});
      }else send({type:'race-open',mode:action,target:arg,...entry});
      return;
    }
    if(action==='dismiss'){
      dismissed=localLobby?.id;invitation=null;emit();return;
    }
    const id=localLobby?.id??racing?.id;
    if(!id)return;
    if(action==='leave'&&racing?.results){
      racing=null;initial=null;emit();return;
    }
    if(action==='input'){
      if(racing?.id===id&&!racing.results)send({type:'race-input',id,input:arg});
    }else if(action==='track')send({type:'race-track',id,track:arg});
    else if(['decline','start','ready','leave'].includes(action))send({type:'race-'+action,id});
  }
  function reset(){
    clearHost();localLobby=null;invitation=null;racing=null;initial=null;dismissed=null;
  }
  return {command,receiveHost,receiveParty,drop,reset,hello:()=>send({type:'race-hello'}),
    display:()=>({lobby:localLobby,invitation}),
    session:()=>racing?{id:racing.id,track:racing.track,client:initial}:null};
}

function cleanFrame(frame,racers){
  if(!frame||!['countdown','racing'].includes(frame.phase)||!Array.isArray(frame.karts)||
    frame.karts.length!==racers.length||!Array.isArray(frame.features))return null;
  const poses=racers.map(racer=>frame.karts.find(car=>car?.id===racer.id));
  if(poses.some(car=>!car))return null;
  return {phase:frame.phase,countdown:value(frame.countdown,0,4),time:value(frame.time,0,200),
    karts:poses.map(car=>({id:car.id,x:value(car.x,-250,250),y:value(car.y,-30,65),z:value(car.z,-250,250),
      yaw:value(car.yaw,-40,40),lean:value(car.lean,-1,1),speed:value(car.speed,-6,90),progress:value(car.progress,-100,3000),
      item:Object.hasOwn(kartItems,car.item)?car.item:null,boost:value(car.boost,0,10),drift:value(car.drift,0,1),
      finishAt:car.finishAt===null?null:value(car.finishAt,0,200),withdrawn:car.withdrawn===true})),
    features:frame.features.slice(0,118).filter(f=>validId(f?.id)&&featureTypes.has(f.type)).map(f=>({
      id:f.id,type:f.type,x:value(f.x,-250,250),y:value(f.y,-30,65),z:value(f.z,-250,250),
      yaw:value(f.yaw,-40,40),available:f.available!==false
    }))};
}

function createOnlineRaceClient(session,id,send){
  const track=kartTracks[session.track],course=buildKartCourse(track);
  const karts=session.racers.map((entry,i)=>{
    const progress=-2.3-Math.floor(i/2)*4.3,p=course.sample(progress),lane=course.halfWidth*(i%2?.28:-.28);
    return {id:entry.id,index:i,driver:entry,design:entry.design,x:p.x+Math.cos(p.yaw)*lane,y:p.y,
      z:p.z-Math.sin(p.yaw)*lane,yaw:p.yaw,lean:0,speed:0,progress,boost:0,item:null,drift:0,finishAt:null};
  });
  const player=karts.find(car=>car.id===id);
  const state={phase:'loading',countdown:3,time:0,lap:1,laps:track.laps,rank:1,result:null,item:null,
    drift:0,boost:0,player,karts,features:course.features,events:[]};
  let lastSent=0,item=false,recover=false,seq=0,applied=-1,previousItem=false,previousRecover=false;
  function update(dt,control={}){
    const now=performance.now();
    item||=Boolean(control.item&&!previousItem);recover||=Boolean(control.recover&&!previousRecover);
    previousItem=Boolean(control.item);previousRecover=Boolean(control.recover);
    if(!session.results&&now-lastSent>=46){
      lastSent=now;
      send({...control,seq:++seq,item,recover});item=recover=false;
    }
    const frame=session.sample;
    if(frame){
      const lerp=1-Math.exp(-dt*23);
      const first=applied<0;applied=session.seq;
      for(const [i,target] of frame.karts.entries()){
        const car=karts[i];
        for(const key of ['x','y','z','speed','lean'])car[key]+= (target[key]-car[key])*(first?1:lerp);
        car.yaw+=(wrapAngle(car.yaw,target.yaw)-car.yaw)*(first?1:lerp);
        Object.assign(car,{progress:target.progress,boost:target.boost,item:target.item,drift:target.drift,
          finishAt:target.finishAt,withdrawn:target.withdrawn});
      }
      state.phase=frame.phase;state.countdown=frame.countdown;state.time=frame.time;
      state.lap=Math.max(1,Math.min(track.laps,Math.floor(player.progress/course.length)+1));
      state.rank=sortRace(karts).findIndex(car=>car.id===id)+1;
      state.features=frame.features;
      state.item=player.item;state.drift=player.drift;state.boost=player.boost;
    }
    state.events=session.events.splice(0);
    if(session.results){
      state.phase='finished';
      state.result={...session.results.find(row=>row.id===id),standings:session.results};
    }
    return state;
  }
  return {course,state,update,online:true};
}
