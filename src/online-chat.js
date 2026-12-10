export const chatLimit=240;
export const sketchColors=['#314f44','#984968','#c35346','#cf8c36','#36878a','#6954a0'];
export const sketchStrokeLimit=20;
export const sketchPointLimit=400;
const historyLimit=40;
const cooldown=700;
const idPattern=/^[a-zA-Z0-9_-]{1,80}$/;

function cleanDrawing(source){
  if(!Array.isArray(source)||!source.length||source.length>sketchStrokeLimit)return null;
  let count=0;
  const drawing=[];
  for(const stroke of source){
    if(!Array.isArray(stroke)||stroke.length<3||stroke.length%2!==1||
      !Number.isInteger(stroke[0])||!(stroke[0] in sketchColors))return null;
    count+=(stroke.length-1)/2;
    if(count>sketchPointLimit||stroke.slice(1).some(point=>!Number.isInteger(point)||point<0||point>255))return null;
    drawing.push([...stroke]);
  }
  return drawing;
}

function cleanContent(source){
  if(!source||typeof source!=='object')return null;
  const text=typeof source.text==='string'?Array.from(source.text.slice(0,chatLimit*2)
    .replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,' ').trim()).slice(0,chatLimit).join(''):'';
  const drawing=source.drawing==null?null:cleanDrawing(source.drawing);
  if(!drawing&&(source.drawing!=null||!text))return null;
  return {text,drawing};
}

export function createRoomChat(network){
  const history=[],previews=new Map(),sentAt=new Map(),historySent=new Set();
  let sequence=0,nextSend=0;
  const now=()=>performance.now();

  function record(message,live){
    if(history.some(entry=>entry.sequence===message.sequence))return false;
    history.push(message);
    history.sort((a,b)=>a.sequence-b.sequence);
    while(history.length>historyLimit)history.shift();
    for(const [id,entry] of previews)if(entry.until<=now())previews.delete(id);
    if(live)previews.set(message.sender,{message,until:now()+(message.drawing?8400:Math.min(8500,4300+message.text.length*21))});
    return true;
  }
  function relay(id,content){
    const members=network.members(),sender=members.find(member=>member.id===id);
    if(!sender||now()-(sentAt.get(id)??-Infinity)<cooldown)return false;
    const clean=cleanContent(content);
    if(!clean)return false;
    sentAt.set(id,now());
    const entry={...clean,sequence:++sequence,sender:id,name:sender.name,time:Date.now()};
    record(entry,true);
    for(const member of members)if(member.id!==network.self())network.send(member.id,{type:'chat-live',entry});
    network.changed();
    return true;
  }
  function post(source){
    if(!network.joined())return 'Chat is available inside an online world.';
    const content=cleanContent(source);
    if(!content)return 'Write a message or add a drawing.';
    if(now()<nextSend)return 'Wait a moment before sending again.';
    const success=network.isHost()?relay(network.self(),content):network.send(network.host(),{type:'chat-post',content});
    if(!success)return 'The message could not be sent. Try again.';
    nextSend=now()+cooldown+75;
    return '';
  }
  function receiveHost(id,packet){
    if(packet.type==='chat-post')relay(id,packet.content);
    if(packet.type==='chat-hello'&&!historySent.has(id)&&network.members().some(member=>member.id===id)){
      historySent.add(id);
      for(let index=0;index<history.length;index+=6)network.send(id,{type:'chat-history',entries:history.slice(index,index+6)});
    }
  }
  function receiveParty(packet){
    const live=packet.type==='chat-live';
    const entries=live?[packet.entry]:packet.type==='chat-history'&&Array.isArray(packet.entries)?packet.entries.slice(0,6):[];
    let changed=false;
    for(const entry of entries){
      if(!Number.isSafeInteger(entry?.sequence)||entry.sequence<1||typeof entry.sender!=='string'||!idPattern.test(entry.sender)||
        typeof entry.name!=='string'||!Number.isSafeInteger(entry.time)||entry.time<0||entry.time>8.64e15)continue;
      const content=cleanContent(entry);
      if(content)changed=record({...content,sequence:entry.sequence,sender:entry.sender,name:entry.name.slice(0,40),time:entry.time},live)||changed;
    }
    if(changed)network.changed();
  }
  function reset(){
    history.length=0;previews.clear();sentAt.clear();historySent.clear();sequence=nextSend=0;
  }
  return {post,reset,receiveHost,receiveParty,self:network.self,messages:()=>history,
    preview(id){
      const entry=previews.get(id);
      if(!entry||entry.until>now())return entry?.message??null;
      previews.delete(id);return null;
    },
    drop(id){previews.delete(id);sentAt.delete(id);historySent.delete(id);},
    hello(){network.send(network.host(),{type:'chat-hello'});}
  };
}
