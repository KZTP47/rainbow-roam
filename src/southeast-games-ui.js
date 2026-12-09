import './southeast-games.css';
import {
  createSoutheastMatch,southeastMoves,playSoutheastMove,chooseSoutheastMove,southeastRandom,
  southeastGameNames,southeastGameRules,morrisPoints
} from './southeast-games.js';
import {chessSquare,chessInCheck,chessCanClaim,claimChessDraw} from './southeast-chess.js';
import {createCourier,moveCourier,advanceCourierShades,drawCourier} from './southeast-arcade.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[char]);
const chessGlyph={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const chessName={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
const resultText={win:'You won.',loss:'Your opponent won.',draw:'It’s a draw.'};

const action=(id,label,style='')=>`<button type="button" class="southeast-game-action ${style}" data-game-action="${id}">${label}</button>`;
function square(i,label,contents,{selected=false,available=false,last=false,style='',position='',playable=true}={}){
  return `<button type="button" tabindex="-1" class="southeast-game-cell ${style}${selected?' is-selected':''}${available?' is-available':''}${last?' is-last':''}" data-game-cell="${i}"${position?` style="${position}"`:''} aria-label="${escape(label)}"${selected?' aria-pressed="true"':''}${playable?'':' aria-disabled="true"'}>${contents}</button>`;
}

function gridBoard(state,moves,selection){
  const width=state.game==='tictactoe'?3:8;
  const cells=state.board.map((piece,i)=>{
    const x=i%width,y=Math.floor(i/width),dark=(x+y)%2===1;
    const available=moves.some(move=>move.to===i&&(move.from===undefined||move.from===selection));
    const selected=i===selection;
    const playable=available||moves.some(move=>move.from===i);
    const last=state.last?.to===i;
    let label,contents='',style=dark?' square-dark':' square-light';
    if(state.game==='tictactoe'){
      label=`Row ${y+1}, column ${x+1}${piece===1?', cross':piece===2?', circle':''}`;
      contents=piece===1?'<span class="game-cross" aria-hidden="true">×</span>':piece===2?'<span class="game-circle" aria-hidden="true">○</span>':'';
    }else{
      const coordinate=chessSquare(i);
      if(state.game==='chess'){
        const kind=piece?.toLowerCase(),white=piece&&piece===piece.toUpperCase();
        label=piece?coordinate+', '+(white?'white ':'black ')+chessName[kind]:coordinate;
        if(piece) contents=`<span aria-hidden="true" class="game-chess-piece ${white?'piece-player':'piece-rival'}">${chessGlyph[kind]}</span>`;
      }else{
        const owner=Math.abs(piece)===1?'amber':'plum';
        label=piece?coordinate+', '+owner+(piece<0?' king':' checker'):coordinate;
        if(piece) contents=`<span aria-hidden="true" class="game-counter ${owner}">${piece<0?'✦':''}</span>`;
      }
      if(y===width-1) contents+=`<small class="game-coordinate game-file" aria-hidden="true">${coordinate[0]}</small>`;
      if(x===0) contents+=`<small class="game-coordinate game-rank" aria-hidden="true">${coordinate[1]}</small>`;
    }
    return square(i,label,contents,{style,selected,available,last,playable});
  });
  return `<div class="southeast-grid game-${state.game}" role="group" aria-label="${southeastGameNames[state.game]} board" style="--game-columns:${width}">${cells.join('')}</div>`;
}

function morrisBoard(state,moves,selection){
  const nodes=state.board.map((value,i)=>{
    const [x,y]=morrisPoints[i];
    const available=moves.some(move=>move.take===i||move.to===i&&(move.from===undefined||move.from===selection));
    const contents=value?`<span class="game-counter ${value===1?'amber':'plum'}" aria-hidden="true"></span>`:'<span class="game-node-dot" aria-hidden="true"></span>';
    return square(i,`${chessSquare(i)} · Ring ${Math.floor(i/8)+1}, point ${i%8+1}${value===1?', amber counter':value===2?', plum counter':''}`,
      contents,{position:`--col:${x};--row:${y}`,style:'morris-point',selected:i===selection,available,
        last:state.last?.to===i,playable:available||moves.some(move=>move.from===i)});
  }).join('');
  return `<div class="southeast-morris" role="group" aria-label="Morris board">
    <i class="morris-ring outer"></i><i class="morris-ring middle"></i><i class="morris-ring inner"></i>
    <i class="morris-spoke west"></i><i class="morris-spoke east"></i><i class="morris-spoke north"></i><i class="morris-spoke south"></i>
    ${nodes}</div>
    <div class="southeast-game-scores"><span>Your reserve <b>${state.reserve[1]}</b></span><span>Rival’s reserve <b>${state.reserve[2]}</b></span></div>`;
}

function congklakBoard(state,moves){
  const pit=(i,store=false)=>{
    const count=state.board[i],owner=i<8?'Your':'Rival’s';
    const shells=`<span class="game-shells" aria-hidden="true">${'<i></i>'.repeat(Math.min(9,count))}</span><b>${count}</b>`;
    if(store) return `<div class="congklak-store ${i===7?'home':'away'}" aria-label="${owner} store, ${count} shells">${shells}</div>`;
    return square(i,`${owner} pit ${i%8+1}, ${count} shells`,shells,{style:'congklak-pit',
      available:moves.some(move=>move.to===i),last:state.last?.landed===i,playable:moves.some(move=>move.to===i)});
  };
  return `<div class="southeast-congklak" role="group" aria-label="Congklak board">
    ${pit(15,true)}<div class="congklak-row">${Array.from({length:7},(_,i)=>pit(14-i)).join('')}</div>
    <div class="congklak-row">${Array.from({length:7},(_,i)=>pit(i)).join('')}</div>${pit(7,true)}
  </div><div class="southeast-game-scores"><span>Your store <b>${state.board[7]}</b></span><span>Rival’s store <b>${state.board[15]}</b></span></div>`;
}

const pips=[[],[4],[2,6],[2,4,6],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
function domino(tile){
  return `<span class="game-domino" aria-hidden="true">${tile.map(n=>`<span class="domino-half">${pips[n].map(i=>`<i style="grid-area:${Math.floor(i/3)+1} / ${i%3+1}"></i>`).join('')}</span>`).join('')}</span>`;
}
function gapleBoard(state,moves,selection){
  const left=state.train[0][0],right=state.train.at(-1)[1];
  const train=state.train.map(domino).join('');
  const hand=state.hands[0].map((tile,i)=>square(i,`Domino ${tile.join('–')}`,domino(tile),{
    style:'gaple-tile',selected:i===selection,available:moves.some(move=>move.to===i),playable:moves.some(move=>move.to===i)
  })).join('');
  const ends=moves.filter(move=>move.to===selection&&move.end).map(move=>action('end-'+move.end,
    `Play at ${move.end} (${move.end==='left'?left:right})`)).join('');
  return `<div class="southeast-game-scores"><span>Left end <b>${left}</b></span><span>Right end <b>${right}</b></span></div>
    <div class="gaple-train" tabindex="0" role="group" aria-label="Domino chain, ${state.train.length} tiles">${train}</div>
    <div class="gaple-hand" role="group" aria-label="Your dominoes">${hand||'<em>Your hand is empty.</em>'}</div>
    <div class="southeast-game-actions">${ends}${moves.some(move=>move.pass)?action('pass','Pass'):''}</div>
    <div class="southeast-game-scores"><span>Rival hands</span>${state.hands.slice(1).map(hand=>`<b>${hand.length}</b>`).join('')}</div>`;
}

function dotsAndBoxes(state,moves){
  const {size,layout,board,claimed,last}=state;
  const boxes=layout.boxes.map(({x,y},i)=>`<span class="game-dots-box ${claimed[i]===1?'box-player':claimed[i]===2?'box-rival':''}" style="--col:${x};--row:${y}" aria-hidden="true">${claimed[i]===1?'✦':claimed[i]===2?'◆':''}</span>`).join('');
  const nodes=Array.from({length:(size+1)**2},(_,i)=>
    `<i class="game-dots-node" style="--col:${i%(size+1)};--row:${Math.floor(i/(size+1))}" aria-hidden="true"></i>`).join('');
  const edges=layout.edges.map(({x,y,horizontal},i)=>{
    const claimedBy=board[i];
    return square(i,`${horizontal?'Horizontal':'Vertical'} edge, row ${y+1}, column ${x+1}${claimedBy?', drawn':''}`,
      '<span aria-hidden="true"></span>',{position:`--col:${x};--row:${y}`,style:`game-dots-edge ${horizontal?'horizontal':'vertical'} ${claimedBy===1?'edge-player':claimedBy===2?'edge-rival':''}`,
        available:moves.some(move=>move.to===i),playable:moves.some(move=>move.to===i),last:last?.to===i});
  }).join('');
  return `<div class="southeast-dots" style="--dot-count:${size}" role="group" aria-label="Dots and Boxes board">${boxes}${edges}${nodes}</div>
    <div class="southeast-game-scores"><span>Your boxes <b>${claimed.filter(n=>n===1).length}</b></span><span>Rival’s boxes <b>${claimed.filter(n=>n===2).length}</b></span></div>`;
}

function boardMarkup(state,moves,selection){
  switch(state.game){
    case 'morris':return morrisBoard(state,moves,selection);
    case 'congklak':return congklakBoard(state,moves);
    case 'gaple':return gapleBoard(state,moves,selection);
    case 'dots':return dotsAndBoxes(state,moves);
    default:return gridBoard(state,moves,selection);
  }
}

function normalDifficulty(difficulty){
  if(typeof difficulty==='string'&&['easy','normal','hard'].includes(difficulty)) return ['easy','normal','hard'].indexOf(difficulty);
  return Number.isFinite(Number(difficulty))?Math.max(0,Math.min(2,Math.floor(Number(difficulty)))):1;
}

function numericSeed(value){
  if(typeof value==='number') return value>>>0;
  let hash=2166136261;
  for(const char of String(value??'')) hash=Math.imul(hash^char.charCodeAt(0),16777619);
  return hash>>>0;
}

function navigateGrid(event,root){
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
  const target=event.target.closest('button');
  if(!target?.matches('[data-game-cell]')) return;
  const horizontal=['ArrowLeft','ArrowRight'].includes(event.key);
  const direction=event.key==='ArrowRight'||event.key==='ArrowDown'?1:-1;
  const center=element=>{
    const rect=element.getBoundingClientRect();
    return [rect.left+rect.width/2,rect.top+rect.height/2];
  };
  const origin=center(target);
  let nearest=null,best=Infinity;
  for(const candidate of root.querySelectorAll('[data-game-cell]')){
    const position=center(candidate);
    const along=(position[horizontal?0:1]-origin[horizontal?0:1])*direction;
    const across=Math.abs(position[horizontal?1:0]-origin[horizontal?1:0]);
    const score=along+across*4;
    if(along>1&&score<best){nearest=candidate;best=score;}
  }
  if(nearest){
    event.preventDefault();event.stopPropagation();
    target.tabIndex=-1;
    nearest.tabIndex=0;
    nearest.focus({preventScroll:true});
  }
}

function mountBoard(root,{game,host,seed,difficulty,variant,onResult}){
  let round=0,state,random,selection=null,promotion=null,timer;
  const fresh=(nextVariant=variant)=>{
    variant=nextVariant;
    const roundSeed=(seed+Math.imul(round++,7919))>>>0;
    state=createSoutheastMatch(game,{seed:roundSeed,variant});
    random=southeastRandom(roundSeed^0xe4789);
    selection=null;promotion=null;
  };
  fresh();
  function turnMessage(){
    if(state.result){
      const result=state.result==='loss'?`${host} won.`:resultText[state.result];
      return [result,state.reason].filter(Boolean).join(' ');
    }
    if(promotion) return 'Choose a promotion piece.';
    if(state.turn!==1){
      return state.game==='gaple'?`Rival ${state.turn-1} is thinking…`:`${host} is thinking…`;
    }
    if(state.game==='chess'&&chessInCheck(state)) return 'Your king is in check.';
    if(state.game==='checkers'&&state.forced!==null) return 'Continue the jump.';
    if(state.game==='morris'&&state.taking) return 'Mill formed. Take a highlighted piece.';
    return 'Your turn.';
  }
  function draw(){
    const focused=document.activeElement?.dataset;
    const cell=focused?.gameCell,id=focused?.gameAction;
    const moves=state.turn===1&&!promotion?southeastMoves(state):[];
    const options=promotion?promotion.map(move=>action('promote-'+move.promotion,
      escape(chessName[move.promotion]))).join(''):state.result?
      action('rematch','Play again','is-primary'):game==='chess'&&chessCanClaim(state)?action('claim','Claim a draw'):'';
    const otherChess=game==='chess'&&(variant==='endgame'?'Full match':'Try an endgame');
    const changeMode=otherChess&&(state.fullmove===1||state.result)?action('switch',otherChess):'';
    const status=turnMessage();
    root.innerHTML=`<div class="southeast-game-band"><p role="status">${escape(status)}</p>${state.scenario?`<span>${escape(state.scenario)}</span>`:''}</div>
      ${boardMarkup(state,moves,selection)}
      ${options||changeMode?`<div class="southeast-game-actions">${options}${changeMode}</div>`:''}
      <details class="southeast-game-help"><summary>How to play</summary><p>${escape(southeastGameRules[game])}</p></details>`;
    const boardFocus=(cell!==undefined?root.querySelector(`[data-game-cell="${cell}"]`):null)||
      root.querySelector('[data-game-cell]:not([aria-disabled="true"])');
    if(boardFocus) boardFocus.tabIndex=0;
    if(promotion) root.querySelector('[data-game-action]')?.focus({preventScroll:true});
    else if(cell!==undefined||id){
      const restore=cell!==undefined?root.querySelector(`[data-game-cell="${cell}"]`):
        Array.from(root.querySelectorAll('[data-game-action]')).find(button=>button.dataset.gameAction===id);
      (restore||root.querySelector('[data-game-cell]:not([aria-disabled="true"])')||root.querySelector('[data-game-action]'))?.focus({preventScroll:true});
    }
  }
  function scheduleTurn(){
    if(state.turn===1||state.result) return;
    timer=setTimeout(()=>{
      if(!root.isConnected) return;
      const move=chooseSoutheastMove(state,difficulty,random);
      if(move) apply(move);
    },game==='gaple'?330:260);
  }
  function apply(move){
    const was=state;
    state=playSoutheastMove(state,move);
    if(was===state) return;
    selection=game==='checkers'?state.forced:null;
    promotion=null;
    draw();
    if(state.result) onResult(state.result);
    else scheduleTurn();
  }
  function pickCell(index){
    if(state.turn!==1||state.result||promotion) return;
    const moves=southeastMoves(state);
    if(game==='gaple'){
      if(moves.some(move=>move.to===index)){selection=selection===index?null:index;draw();}
      return;
    }
    const selectedMoves=moves.filter(move=>move.take===index&&move.to===undefined||
      move.to===index&&(move.from===undefined||move.from===selection));
    if(selectedMoves.length>1&&game==='chess'&&selectedMoves.every(move=>move.promotion)){
      promotion=selectedMoves;draw();return;
    }
    if(selectedMoves.length){apply(selectedMoves[0]);return;}
    if(moves.some(move=>move.from===index)){
      selection=selection===index&&state.forced===null?null:index;
      draw();
    }
  }
  function click(event){
    const button=event.target.closest('button');
    if(!button||!root.contains(button)||button.getAttribute('aria-disabled')==='true') return;
    const {gameCell,gameAction}=button.dataset;
    if(gameCell!==undefined){pickCell(Number(gameCell));return;}
    if(!gameAction) return;
    if(gameAction==='rematch'||gameAction==='switch'){
      clearTimeout(timer);
      fresh(gameAction==='switch'?(variant==='endgame'?'':'endgame'):variant);
      draw();
      root.querySelector('[data-game-cell]:not([aria-disabled="true"])')?.focus({preventScroll:true});
      scheduleTurn();
    }else if(gameAction==='claim'){
      const before=state;
      state=claimChessDraw(state);
      if(state!==before){draw();onResult(state.result);}
    }else if(gameAction==='pass') apply({pass:true});
    else if(gameAction.startsWith('end-')&&selection!==null) apply({to:selection,end:gameAction.slice(4)});
    else if(gameAction.startsWith('promote-')&&promotion){
      const move=promotion.find(move=>move.promotion===gameAction.slice(8));
      if(move) apply(move);
    }
  }
  const keydown=event=>navigateGrid(event,root);
  root.addEventListener('click',click);
  root.addEventListener('keydown',keydown);
  draw();
  scheduleTurn();
  return ()=>{
    clearTimeout(timer);
    root.removeEventListener('click',click);
    root.removeEventListener('keydown',keydown);
  };
}

const keyDirection={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
  w:'up',s:'down',a:'left',d:'right'};
function mountCourier(root,{seed,difficulty,onResult}){
  let round=0,state=createCourier({seed,difficulty}),random=southeastRandom(seed^0x21fe3);
  let running=false,started=false,pressed=null,nextStep=0,nextShade=0,frame=null;
  const controls=[['up','↑'],['left','←'],['down','↓'],['right','→']].map(([direction,glyph])=>
    `<button type="button" class="courier-dir" data-direction="${direction}" aria-label="Move ${direction}">${glyph}</button>`).join('');
  root.innerHTML=`<div class="southeast-game-band"><p role="status"></p><span class="courier-hearts"></span></div>
    <canvas class="courier-maze" tabindex="0" aria-label="Lantern Courier maze. Use arrows, WASD, or the movement buttons."></canvas>
    <div class="courier-bottom"><div class="courier-controls" role="group" aria-label="Movement">${controls}</div>
      <button type="button" class="southeast-game-action is-primary courier-start">Start run</button></div>
    <details class="southeast-game-help"><summary>How to play</summary><p>${escape(southeastGameRules.courier)}</p></details>`;
  const status=root.querySelector('[role="status"]'),life=root.querySelector('.courier-hearts'),
    canvas=root.querySelector('canvas'),start=root.querySelector('.courier-start');
  function update(){
    const lights=`${state.lit.length} of ${state.lanterns.length} lanterns lit`;
    const description=state.result==='win'?'All lanterns lit.':state.result==='loss'?'The shades caught you.':
      state.carrying?lights+' · Carrying a spark':lights;
    if(status.textContent!==description) status.textContent=description;
    life.textContent='♥'.repeat(state.hearts)+'♡'.repeat(3-state.hearts);
    life.setAttribute('aria-label',`${state.hearts} of 3 lives left`);
    start.textContent=state.result?'Try again':running?'Pause':started?'Resume':'Start run';
  }
  function finish(now){
    if(!state.result) return;
    running=false;pressed=null;
    drawCourier(canvas,state,now);update();
    start.focus({preventScroll:true});
    onResult(state.result);
  }
  function step(now,direction){
    state=moveCourier(state,direction);
    nextStep=now+(difficulty===0?145:125);
    if(state.result) finish(now);
    update();
  }
  function animate(now){
    frame=null;
    if(!running||!root.isConnected) return;
    if(pressed&&now>=nextStep) step(now,pressed);
    if(running&&now>=nextShade){
      state=advanceCourierShades(state,random);
      nextShade=now+(difficulty===0?800:difficulty===2?470:620);
      if(state.result) finish(now);
      update();
    }
    drawCourier(canvas,state,now);
    if(running) frame=requestAnimationFrame(animate);
  }
  function pause(){
    running=false;pressed=null;
    if(frame!==null) cancelAnimationFrame(frame);
    frame=null;update();
  }
  function resume(){
    running=true;started=true;
    nextStep=performance.now();
    nextShade=nextStep+850;
    frame=requestAnimationFrame(animate);
    update();
  }
  function reset(){
    round++;
    const roundSeed=(seed+Math.imul(round,7919))>>>0;
    state=createCourier({seed:roundSeed,difficulty});
    random=southeastRandom(roundSeed^0x21fe3);
    started=false;
    drawCourier(canvas,state,performance.now());
  }
  function tap(direction){
    if(state.result) return;
    if(!running) resume();
    pressed=direction;
    step(performance.now(),direction);
  }
  function click(event){
    const button=event.target.closest('button');
    if(button===start){
      if(running){pause();return;}
      if(state.result) reset();
      resume();canvas.focus({preventScroll:true});
    }else if(button?.dataset.direction&&event.detail===0){
      tap(button.dataset.direction);
      pressed=null;
    }
  }
  function pointerDown(event){
    const button=event.target.closest('[data-direction]');
    if(!button||event.button!==0) return;
    button.setPointerCapture(event.pointerId);
    tap(button.dataset.direction);
  }
  const release=()=>{pressed=null;};
  function keyboard(event){
    const direction=keyDirection[event.key]??keyDirection[event.key.toLowerCase()];
    if(!direction||event.altKey||event.ctrlKey||event.metaKey) return;
    event.preventDefault();event.stopPropagation();
    if(event.type==='keyup'){
      if(direction===pressed) release();
    }else if(!event.repeat||pressed!==direction) tap(direction);
  }
  function focusExit(event){
    if(!root.contains(event.relatedTarget)&&running) pause();
  }
  root.addEventListener('click',click);
  root.addEventListener('pointerdown',pointerDown);
  root.addEventListener('lostpointercapture',release);
  root.addEventListener('keydown',keyboard);
  root.addEventListener('keyup',keyboard);
  root.addEventListener('focusout',focusExit);
  drawCourier(canvas,state,performance.now());
  update();
  return ()=>{
    pause();
    root.removeEventListener('click',click);
    root.removeEventListener('pointerdown',pointerDown);
    root.removeEventListener('lostpointercapture',release);
    root.removeEventListener('keydown',keyboard);
    root.removeEventListener('keyup',keyboard);
    root.removeEventListener('focusout',focusExit);
  };
}

export function mountSoutheastGame(container,{game,host,seed=0,difficulty=1,variant='',onResult=()=>{}}){
  if(!Object.hasOwn(southeastGameNames,game)) return ()=>{};
  const root=document.createElement('div');
  root.className='southeast-game-table';
  root.dataset.southeastGame=game;
  container.replaceChildren(root);
  const settings={game,host:(typeof host==='string'?host:host?.name)||'Your host',seed:numericSeed(seed),
    difficulty:normalDifficulty(difficulty),variant,onResult};
  const dispose=game==='courier'?mountCourier(root,settings):mountBoard(root,settings);
  return ()=>{dispose();root.remove();};
}

