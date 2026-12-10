import {chatLimit,sketchColors,sketchPointLimit,sketchStrokeLimit} from './online-chat.js';

const emoji=['👋','😊','😂','❤️','✨','🎉','👍','🏁','🌈','🌸','🫶','🐻','💍','🏆','👀','😮'];
const timeFormat=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'});
const drawingWidth=264;
const drawingHeight=132;

function paint(canvas,drawing){
  const context=canvas.getContext('2d');
  const {width,height}=canvas;
  context.clearRect(0,0,width,height);
  context.lineJoin='round';context.lineCap='round';context.lineWidth=width/62;
  for(const [color,...points] of drawing){
    const coords=index=>[points[index]*width/255,points[index+1]*height/255];
    context.fillStyle=context.strokeStyle=sketchColors[color];
    context.beginPath();
    if(points.length===2){
      context.arc(...coords(0),context.lineWidth*.5,0,Math.PI*2);context.fill();
    }else{
      context.moveTo(...coords(0));
      for(let index=2;index<points.length;index+=2)context.lineTo(...coords(index));
      context.stroke();
    }
  }
}
function displayMessage(holder,{text,drawing},name){
  holder.replaceChildren();
  if(text){
    const caption=document.createElement('span');caption.textContent=text;caption.dir='auto';holder.append(caption);
  }
  if(drawing){
    const picture=document.createElement('canvas');picture.width=drawingWidth;picture.height=drawingHeight;
    picture.setAttribute('role','img');picture.setAttribute('aria-label','Drawing by '+name);
    paint(picture,drawing);holder.append(picture);
  }
}

export function createChatBox(parent,chat,onFocus){
  const widget=document.createElement('aside');widget.className='roam-chat';widget.hidden=true;
  widget.setAttribute('aria-label','World chat');
  widget.innerHTML=`<button type="button" class="roam-chat-launch" aria-label="Open world chat" aria-expanded="false" aria-controls="world-chat-sheet">World chat <span hidden></span></button>
    <section class="roam-chat-sheet" id="world-chat-sheet" hidden>
      <header><h2>World chat</h2><button type="button" class="roam-chat-minimize" aria-label="Minimize world chat" title="Minimize chat">−</button></header>
      <div class="roam-chat-history" role="log" aria-label="Recent messages" tabindex="0"></div>
      <form class="roam-chat-form">
        <div class="roam-chat-tools"><button type="button" data-chat-emoji aria-expanded="false" aria-label="Choose an emoji">☺ <span>Emoji</span></button>
          <button type="button" data-chat-draw aria-expanded="false" aria-label="Draw a picture">✎ <span>Draw</span></button></div>
        <div class="roam-chat-emoji" hidden aria-label="Emoji picker"></div>
        <section class="roam-chat-sketch" hidden aria-label="Drawing pad">
          <canvas width="264" height="132" tabindex="0" aria-label="Draw with your mouse, pen or finger"></canvas>
          <div class="roam-chat-palette" aria-label="Ink colors"></div>
          <div class="roam-chat-sketch-tools"><button type="button" data-chat-undo>Undo</button><button type="button" data-chat-clear>Clear</button><button type="button" data-chat-done>Done</button></div>
        </section>
        <div class="roam-chat-compose"><input type="text" autocomplete="off" enterkeyhint="send" aria-label="Message" placeholder="Send a message…">
          <button type="submit">Send</button></div>
        <p class="roam-chat-status" role="status" hidden></p>
      </form>
    </section>`;
  parent.append(widget);
  const get=selector=>widget.querySelector(selector);
  const launch=get('.roam-chat-launch'),count=launch.querySelector('span'),sheet=get('.roam-chat-sheet'),log=get('.roam-chat-history');
  const form=get('form'),input=get('input'),status=get('.roam-chat-status'),emojiButton=get('[data-chat-emoji]');
  const emojis=get('.roam-chat-emoji'),drawButton=get('[data-chat-draw]'),pad=get('.roam-chat-sketch'),canvas=pad.querySelector('canvas');
  const undo=get('[data-chat-undo]'),clear=get('[data-chat-clear]');
  const rows=new Map(),drawing=[];
  let room=null,self=null,expanded=false,latest=0,unread=0,ink=0,stroke=null,points=0;
  input.maxLength=chatLimit*2;

  function feedback(value){status.textContent=value;status.hidden=!value;}
  function setExpanded(value,focus=false){
    expanded=value;launch.hidden=expanded;sheet.hidden=!expanded;launch.setAttribute('aria-expanded',String(expanded));
    if(expanded){
      unread=0;updateCount();log.scrollTop=log.scrollHeight;
      if(focus)input.focus();
    }else if(widget.contains(document.activeElement))document.activeElement.blur();
  }
  function updateCount(){count.hidden=unread===0;count.textContent=String(unread);}
  function setTools(tool){
    emojis.hidden=tool!=='emoji';pad.hidden=tool!=='draw';
    emojiButton.setAttribute('aria-expanded',String(!emojis.hidden));
    drawButton.setAttribute('aria-expanded',String(!pad.hidden));
  }
  function refreshDrawing(){
    paint(canvas,drawing);drawButton.classList.toggle('has-drawing',drawing.length>0);
    undo.disabled=clear.disabled=!drawing.length;
    drawButton.setAttribute('aria-label',drawing.length?'Edit attached drawing':'Draw a picture');
  }
  function resetDrawing(){drawing.length=0;points=0;stroke=null;refreshDrawing();}
  function createRow(message){
    const row=document.createElement('article');row.dataset.chatSequence=message.sequence;
    const line=document.createElement('header'),by=document.createElement('strong'),time=document.createElement('time');
    by.textContent=message.name;by.dir='auto';time.dateTime=new Date(message.time).toISOString();time.textContent=timeFormat.format(message.time);
    if(message.sender===self)by.className='from-self';
    line.append(by,time);
    const content=document.createElement('div');content.className='roam-chat-message';
    displayMessage(content,message,message.name);row.append(line,content);return row;
  }
  function read(live=false){
    if(!room)return;
    const messages=chat.messages(),visible=new Set(messages.map(entry=>entry.sequence));
    const nearEnd=log.scrollHeight-log.scrollTop-log.clientHeight<38;
    log.querySelector('.roam-chat-empty')?.remove();
    for(const [id,row] of rows)if(!visible.has(id)){row.remove();rows.delete(id);}
    for(const message of messages){
      if(rows.has(message.sequence))continue;
      const row=createRow(message);
      const next=[...log.children].find(entry=>Number(entry.dataset.chatSequence)>message.sequence);
      log.insertBefore(row,next??null);rows.set(message.sequence,row);
      if(live&&!expanded&&message.sender!==self&&message.sequence>latest&&chat.preview(message.sender)?.sequence===message.sequence)unread++;
    }
    latest=messages.at(-1)?.sequence??0;
    if(messages.length===0){
      const start=document.createElement('p');start.className='roam-chat-empty';start.textContent='Say hello to your fellow travelers.';log.append(start);
    }
    if(nearEnd||messages.at(-1)?.sender===self)log.scrollTop=log.scrollHeight;
    updateCount();
  }
  function update(info){
    const key=info.phase==='online'&&info.role!=='invader'?info.hostId||info.id:null;
    if(key===room)return;
    widget.hidden=!key;room=key;self=info.id;latest=unread=0;
    if(widget.contains(document.activeElement))document.activeElement.blur();
    rows.clear();log.replaceChildren();input.value='';resetDrawing();setTools(null);feedback('');
    setExpanded(Boolean(key)&&matchMedia('(pointer:fine)').matches&&window.innerWidth>700);
    read();
  }

  launch.addEventListener('click',()=>setExpanded(true,true));
  get('.roam-chat-minimize').addEventListener('click',()=>{setExpanded(false);launch.focus();});
  widget.addEventListener('focusin',()=>{if(expanded)onFocus();});
  widget.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(event.key==='Escape'&&expanded){
      event.preventDefault();
      if(!emojis.hidden||!pad.hidden){setTools(null);input.focus();}
      else setExpanded(false);
    }
  });
  widget.addEventListener('keyup',event=>event.stopPropagation());
  emojiButton.addEventListener('click',()=>setTools(emojis.hidden?'emoji':null));
  drawButton.addEventListener('click',()=>setTools(pad.hidden?'draw':null));
  for(const symbol of emoji){
    const choice=document.createElement('button');choice.type='button';choice.textContent=symbol;
    choice.addEventListener('click',()=>{
      const start=input.selectionStart,end=input.selectionEnd;
      if(Array.from(input.value.slice(0,start)+symbol+input.value.slice(end)).length<=chatLimit)input.setRangeText(symbol,start,end,'end');
      setTools(null);input.focus();
    });
    emojis.append(choice);
  }
  for(const [index,color] of sketchColors.entries()){
    const swatch=document.createElement('button');swatch.type='button';swatch.style.setProperty('--ink',color);
    swatch.setAttribute('aria-label',['Pine','Rose','Coral','Gold','Teal','Violet'][index]);
    swatch.setAttribute('aria-pressed',String(index===ink));
    swatch.addEventListener('click',()=>{
      ink=index;
      for(const [i,button] of [...swatch.parentElement.children].entries())button.setAttribute('aria-pressed',String(i===ink));
    });
    get('.roam-chat-palette').append(swatch);
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||stroke)return;
    if(drawing.length>=sketchStrokeLimit||points>=sketchPointLimit){feedback('Drawing full. Undo a stroke or send it.');return;}
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(event.pointerId);
    stroke={id:event.pointerId,coords:[ink]};drawing.push(stroke.coords);
    addDrawingPoint(event);
  });
  function addDrawingPoint(event){
    if(event.pointerId!==stroke?.id||points>=sketchPointLimit)return;
    const {left,top,width,height}=canvas.getBoundingClientRect();
    const coord=(current,start,size)=>Math.round(Math.max(0,Math.min(1,(current-start)/size))*255);
    const x=coord(event.clientX,left,width),y=coord(event.clientY,top,height),line=stroke.coords;
    if(line.length>1&&Math.hypot(x-line.at(-2),y-line.at(-1))<2.6)return;
    line.push(x,y);points++;refreshDrawing();
  }
  canvas.addEventListener('pointermove',addDrawingPoint);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,event=>{
    if(event.pointerId===stroke?.id){addDrawingPoint(event);stroke=null;}
  });
  undo.addEventListener('click',()=>{if(!drawing.length||stroke)return;points-=(drawing.pop().length-1)/2;refreshDrawing();feedback('');});
  clear.addEventListener('click',()=>{resetDrawing();feedback('');});
  get('[data-chat-done]').addEventListener('click',()=>{setTools(null);input.focus();});
  input.addEventListener('input',()=>{if(Array.from(input.value).length>chatLimit)input.value=Array.from(input.value).slice(0,chatLimit).join('');});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const error=chat.post({text:input.value,drawing:drawing.length?drawing:null});
    feedback(error);
    if(error)return;
    input.value='';resetDrawing();setTools(null);input.focus();
  });
  return {read,update,focus:()=>setExpanded(true,true),contains:node=>widget.contains(node),
    visible:()=>!widget.hidden,editing:()=>expanded&&widget.contains(document.activeElement),
    mount(target=parent){if(widget.parentElement!==target)target.append(widget);}
  };
}

export function createSpeechBubbles(parent,preview){
  const layer=document.createElement('div');layer.className='roam-speech-layer';layer.setAttribute('aria-hidden','true');parent.append(layer);
  const bubbles=new Map(),seen=new Set();
  let anchor;
  return {
    begin(){seen.clear();},
    pin(id,camera,position,height){
      const message=id&&preview(id);
      if(!message)return;
      anchor??=position.clone();anchor.copy(position);anchor.y+=height;anchor.project(camera);
      if(Math.abs(anchor.x)>.95||Math.abs(anchor.y)>.94||anchor.z<-1||anchor.z>1)return;
      seen.add(id);
      let bubble=bubbles.get(id);
      if(!bubble){
        const node=document.createElement('div');node.className='roam-speech';node.dataset.chatSpeaker=id;
        layer.append(node);bubble={node,sequence:0};bubbles.set(id,bubble);
      }
      if(bubble.sequence!==message.sequence){displayMessage(bubble.node,message,message.name);bubble.sequence=message.sequence;}
      bubble.node.style.left=(anchor.x*.5+.5)*100+'%';
      bubble.node.style.top=(.5-anchor.y*.5)*100+'%';
    },
    end(){for(const [id,{node}] of bubbles)if(!seen.has(id)){node.remove();bubbles.delete(id);}},
    destroy(){layer.remove();}
  };
}
