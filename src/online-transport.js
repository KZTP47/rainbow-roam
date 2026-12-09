const protocol='rainbow-roam-1';
const select=1,selected=2,pulse=3,fragment=4;
const headerSize=9,fragmentSize=12*1024;
const packetLimit=2*1024*1024,bufferLimit=4*1024*1024;
const maxPeers=12;
const encoder=new TextEncoder();
const decoder=new TextDecoder('utf-8',{fatal:true});

export const isOnlinePeerId=id=>typeof id==='string'&&id.length<=80&&
  /^[a-z\d]+(?:[-_][a-z\d]+)*$/i.test(id);

function randomId(){
  const bytes=crypto.getRandomValues(new Uint8Array(12));
  return 'roam-'+Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
}

async function openCloudPeer(id,options){
  if(typeof RTCPeerConnection!=='function') throw new Error('This browser does not support online play.');
  const {Peer}=await import('peerjs');
  return new Peer(id,options);
}

function deferred(){
  let resolve,reject;
  const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});
  // An incoming link may close before it has any caller awaiting it.
  promise.catch(()=>{});
  return {promise,resolve,reject};
}

function packetObject(packet){
  return packet!==null&&typeof packet==='object'&&!Array.isArray(packet);
}

export function createPeerTransport({
  onConnect=()=>{},onMessage=()=>{},onDisconnect=()=>{},onStatus=()=>{}
}={},{
  createPeer=openCloudPeer,peerOptions={},timeoutMs=18000,heartbeatMs=5000,idleMs=45000
}={}){
  let session=null;

  function flush(scope){
    if(scope!==session)return;
    for(const entry of scope.peers.values()){
      const link=entry.active;
      if(!link)continue;
      const now=Date.now();
      if(now-link.heardAt>idleMs||link.partial&&now-link.partial.heardAt>idleMs)
        closeEntry(entry,new Error('The peer stopped responding.'));
      else if((link.channel.dataChannel?.bufferedAmount??0)<bufferLimit)
        sendFrame(entry,link,Uint8Array.of(pulse));
    }
  }

  function closeEntry(entry,error){
    if(entry.scope.peers.get(entry.id)!==entry)return;
    entry.scope.peers.delete(entry.id);
    clearTimeout(entry.timer);
    const announced=Boolean(entry.active);
    entry.active=null;
    entry.ready.reject(error);
    const links=[...entry.links];
    entry.links.clear();
    for(const link of links)link.channel.close();
    if(announced)onDisconnect(entry.id);
  }

  function closeSession(scope,error){
    if(scope!==session)return;
    session=null;
    clearTimeout(scope.timeout);
    clearTimeout(scope.retryTimer);
    clearInterval(scope.heartbeat);
    scope.ready.reject(error);
    for(const entry of scope.peers.values())closeEntry(entry,error);
    scope.peer?.destroy();
  }

  function newEntry(scope,id){
    const entry={scope,id,links:new Set(),chosen:null,active:null,ready:deferred()};
    entry.timer=setTimeout(()=>closeEntry(entry,new Error('Could not connect to that player. Check the code and try again.')),timeoutMs);
    scope.peers.set(id,entry);
    return entry;
  }

  function nominate(entry){
    if(entry.scope.id>entry.id||entry.active||entry.chosen)return;
    const choice=[...entry.links].find(link=>link.channel.open);
    if(!choice)return;
    entry.chosen=choice;
    sendFrame(entry,choice,Uint8Array.of(select));
  }

  function activate(entry,link){
    if(entry.active||entry.scope.peers.get(entry.id)!==entry||!entry.links.has(link))return;
    clearTimeout(entry.timer);
    entry.active=link;
    link.heardAt=Date.now();
    // Both sides use the channel nominated by the lexicographically first peer.
    // Delay application delivery until the acknowledgement is on that same stream.
    for(const other of entry.links){
      if(other===link)continue;
      entry.links.delete(other);
      other.channel.close();
    }
    entry.ready.resolve();
    onConnect(entry.id,link.incoming);
  }

  function retire(entry,link,error){
    if(!entry.links.delete(link))return;
    if(entry.active===link||!entry.links.size){
      closeEntry(entry,error);
      link.channel.close();
      return;
    }
    if(entry.chosen===link)entry.chosen=null;
    link.channel.close();
    nominate(entry);
  }

  function sendFrame(entry,link,data){
    if(!link.channel.open)return false;
    try {link.channel.send(data);}
    catch(error){retire(entry,link,error);return false;}
    return entry.links.has(link);
  }

  function receive(entry,link,raw){
    if(!entry.links.has(link))return;
    const data=raw instanceof ArrayBuffer?new Uint8Array(raw):raw;
    const invalid=()=>retire(entry,link,new Error('Invalid data from the peer.'));
    if(!(data instanceof Uint8Array)||!data.length||data.length>headerSize+fragmentSize){
      invalid();
      return;
    }
    const kind=data[0];
    if(entry.active!==link){
      if(data.length===1&&kind===select&&entry.scope.id>entry.id){
        if(sendFrame(entry,link,Uint8Array.of(selected)))activate(entry,link);
      }else if(data.length===1&&kind===selected&&entry.chosen===link)activate(entry,link);
      else invalid();
      return;
    }
    if(kind===pulse&&data.length===1){link.heardAt=Date.now();return;}
    if(kind!==fragment||data.length<=headerSize){invalid();return;}
    const header=new DataView(data.buffer,data.byteOffset,headerSize);
    const total=header.getUint32(1),offset=header.getUint32(5);
    if(total<2||total>packetLimit||offset>=total||
      data.length!==headerSize+Math.min(fragmentSize,total-offset)||
      (link.partial?total!==link.partial.bytes.length||offset!==link.partial.offset:offset!==0)){
      invalid();
      return;
    }
    link.heardAt=Date.now();
    link.partial??={bytes:new Uint8Array(total),offset:0,heardAt:0};
    link.partial.heardAt=link.heardAt;
    link.partial.bytes.set(data.subarray(headerSize),offset);
    link.partial.offset+=data.length-headerSize;
    if(link.partial.offset!==total)return;
    const packetBytes=link.partial.bytes;
    link.partial=null;
    let packet;
    try {packet=JSON.parse(decoder.decode(packetBytes));}
    catch {invalid();return;}
    if(!packetObject(packet)){invalid();return;}
    onMessage(entry.id,packet);
  }

  function watch(entry,channel,incoming){
    if(entry.active||entry.links.size>=2){channel.close();return;}
    const link={channel,incoming,heardAt:0,partial:null};
    entry.links.add(link);
    channel.on('open',()=>nominate(entry));
    channel.on('data',data=>receive(entry,link,data));
    channel.on('close',()=>retire(entry,link,new Error('The peer connection closed.')));
    channel.on('error',()=>retire(entry,link,new Error('The peer connection was interrupted.')));
    if(channel.open)nominate(entry);
  }

  function accept(scope,channel){
    const id=channel.peer;
    if(scope!==session||!scope.id||!isOnlinePeerId(id)||id===scope.id||
      channel.label!==protocol||channel.serialization!=='raw'||!channel.reliable){
      channel.close();
      return;
    }
    const existing=scope.peers.get(id);
    if(!existing&&scope.peers.size>=maxPeers){channel.close();return;}
    watch(existing??newEntry(scope,id),channel,true);
  }

  function retrySignaling(scope){
    if(scope!==session||scope.retryTimer||!scope.peer?.disconnected)return;
    scope.retryTimer=setTimeout(()=>{
      scope.retryTimer=null;
      if(scope!==session||!scope.peer?.disconnected)return;
      try {scope.peer.reconnect();}
      catch {retrySignaling(scope);}
    },scope.retryDelay);
    scope.retryDelay=Math.min(scope.retryDelay*2,12000);
  }

  async function begin(scope){
    try {
      const peer=await createPeer(randomId(),peerOptions);
      if(scope!==session){peer.destroy();return;}
      scope.peer=peer;
      peer.on('connection',channel=>accept(scope,channel));
      peer.on('open',id=>{
        if(scope!==session)return;
        if(!isOnlinePeerId(id)){
          closeSession(scope,new Error('The online service returned an invalid player code.'));
          return;
        }
        clearTimeout(scope.timeout);
        scope.id=id;
        scope.retryDelay=900;
        scope.heartbeat??=setInterval(()=>flush(scope),heartbeatMs);
        scope.ready.resolve(id);
        onStatus('');
      });
      peer.on('disconnected',()=>{
        if(scope!==session||!scope.id)return;
        onStatus('Signaling disconnected. Trying to reconnect…');
        retrySignaling(scope);
      });
      peer.on('close',()=>{
        if(scope!==session)return;
        const message='The online service closed the connection.';
        closeSession(scope,new Error(message));
        onStatus(message);
      });
      peer.on('error',error=>{
        if(scope!==session)return;
        if(!scope.id){
          const message='The online service is unavailable. Try again in a moment.';
          onStatus(message);
          closeSession(scope,new Error(message));
          return;
        }
        if(error.type==='peer-unavailable'){
          const id=error.message?.split(' ').at(-1);
          const entry=scope.peers.get(id);
          if(entry&&!entry.active)closeEntry(entry,new Error('That player code is unavailable.'));
          else onStatus('That player code is unavailable.');
        }else onStatus('The online service was interrupted.');
      });
    } catch(error) {
      if(scope!==session)return;
      onStatus(error instanceof Error?error.message:'Could not start online play.');
      closeSession(scope,error instanceof Error?error:new Error('Could not start online play.'));
    }
  }

  function start(){
    if(session)return session.ready.promise;
    const scope={ready:deferred(),id:null,peer:null,peers:new Map(),retryDelay:900};
    session=scope;
    scope.timeout=setTimeout(()=>{
      if(scope!==session)return;
      const message='The online service did not respond. Try again in a moment.';
      onStatus(message);
      closeSession(scope,new Error(message));
    },timeoutMs);
    void begin(scope);
    return scope.ready.promise;
  }

  async function connect(id){
    if(!isOnlinePeerId(id))throw new Error('Enter a valid player code.');
    const ready=start(),scope=session;
    const self=await ready;
    if(scope!==session)throw new Error('Online play stopped.');
    if(id===self)throw new Error('Use another player’s code.');
    const existing=scope.peers.get(id);
    if(existing)return existing.ready.promise;
    if(scope.peer?.disconnected)throw new Error('Signaling is reconnecting. Try again in a moment.');
    if(scope.peers.size>=maxPeers)throw new Error('Too many player connections are open.');
    const entry=newEntry(scope,id);
    try {
      const channel=scope.peer.connect(id,{label:protocol,serialization:'raw',reliable:true});
      if(!channel)throw new Error('Could not start the peer connection.');
      watch(entry,channel,false);
    }catch(error){closeEntry(entry,error);}
    return entry.ready.promise;
  }

  function send(id,packet){
    const entry=session?.peers.get(id),link=entry?.active;
    if(!link?.channel.open||!packetObject(packet))return false;
    let bytes;
    try {bytes=encoder.encode(JSON.stringify(packet));}
    catch {return false;}
    const overhead=Math.ceil(bytes.length/fragmentSize)*headerSize;
    if(bytes.length<2||bytes.length>packetLimit||
      bytes.length+overhead+(link.channel.dataChannel?.bufferedAmount??0)>bufferLimit)return false;
    for(let offset=0;offset<bytes.length;offset+=fragmentSize){
      const chunk=bytes.subarray(offset,offset+fragmentSize);
      const data=new Uint8Array(headerSize+chunk.length);
      const header=new DataView(data.buffer);
      data[0]=fragment;
      header.setUint32(1,bytes.length);
      header.setUint32(5,offset);
      data.set(chunk,headerSize);
      if(!sendFrame(entry,link,data))return false;
    }
    return true;
  }

  return {
    start,connect,send,
    disconnect(id){
      const entry=session?.peers.get(id);
      if(entry)closeEntry(entry,new Error('The peer connection was closed.'));
    },
    stop(){if(session)closeSession(session,new Error('Online play stopped.'));},
    get id(){return session?.id??null;}
  };
}
