import {startChess,chessMoves,playChess,chooseChessMove} from './southeast-chess.js';

export const southeastGameNames={
  tictactoe:'Tic-tac-toe',chess:'Chess',checkers:'Checkers',morris:"Nine Men's Morris",
  congklak:'Congklak',gaple:'Gaple Dominoes',dots:'Dots and Boxes',courier:'Lantern Courier'
};

export const southeastGameRules={
  tictactoe:'Make three in a row before your opponent does.',
  chess:'Choose a white piece, then a highlighted square. Checkmate the other king.',
  checkers:'Move your amber pieces diagonally. You must take a jump when you can, and keep jumping with the same piece if another jump opens. Reach the far edge to crown a king.',
  morris:'Place all nine pieces, then slide along the lines. A line of three lets you take an opposing piece. With three pieces left, you can jump to any open spot.',
  congklak:'Pick a pit in your row to sow its shells, skipping the far store. Relay from occupied pits. Landing in your store gives another pick. Land in an empty pit on your side to capture the opposite shells. When the rows are empty, the fuller store wins.',
  gaple:'Match pips at either end of the chain. Pass if neither end fits. When a hand empties or everyone passes, the lowest total left in hand wins.',
  dots:'Draw an edge. Close a box to claim it and draw again. Whoever finishes with the most boxes wins.',
  courier:'Carry a spark to each cold lantern. Lighting lanterns opens shutters. The shades hear the shutters and investigate.'
};

const opposing=side=>3-side;
const scoreResult=(player,opponent)=>player===opponent?'draw':player>opponent?'win':'loss';
const winnerResult=side=>side===1?'win':'loss';
const triplets=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export const morrisPoints=Array.from({length:3},(_,ring)=>{
  const left=ring,middle=3,right=6-ring;
  return [[left,left],[middle,left],[right,left],[right,middle],[right,right],[middle,right],[left,right],[left,middle]];
}).flat();
const morrisMills=[
  ...Array.from({length:3},(_,ring)=>Array.from({length:4},(_,i)=>
    [0,1,2].map(n=>ring*8+(2*i+n)%8))).flat(),
  ...[1,3,5,7].map(i=>[i,i+8,i+16])
];
const morrisAdjacent=morrisPoints.map((_,i)=>{
  const ring=Math.floor(i/8),point=i%8;
  const linked=[ring*8+(point+1)%8,ring*8+(point+7)%8];
  if(point%2){if(ring>0) linked.push(i-8);if(ring<2) linked.push(i+8);}
  return linked;
});

export function southeastRandom(seed){
  let x=seed>>>0;
  return ()=>{
    x=(x+0x6d2b79f5)>>>0;
    let n=Math.imul(x^x>>>15,x|1);
    n^=n+Math.imul(n^n>>>7,n|61);
    return ((n^n>>>14)>>>0)/4294967296;
  };
}

function shuffled(values,random){
  const copy=values.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [copy[j],copy[i]]=[copy[i],copy[j]];
  }
  return copy;
}

export function dotsBoard(size){
  const stride=size+1,edges=[];
  for(let y=0;y<stride;y++) for(let x=0;x<size;x++) edges.push({x,y,horizontal:true});
  for(let y=0;y<size;y++) for(let x=0;x<stride;x++) edges.push({x,y,horizontal:false});
  const boxes=[];
  const totalHorizontal=size*stride;
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    boxes.push({x,y,edges:[y*size+x,(y+1)*size+x,totalHorizontal+y*stride+x,totalHorizontal+y*stride+x+1]});
  }
  return {edges,boxes};
}
const dominoes=Array.from({length:7},(_,a)=>Array.from({length:7-a},(_,b)=>[a,b+a])).flat();

export function createSoutheastMatch(game,{seed=0,variant=''}={}){
  const common={game,turn:1,result:null,last:null};
  switch(game){
    case 'chess':return {...common,...startChess({seed,endgame:variant==='endgame'})};
    case 'tictactoe':return {...common,board:Array(9).fill(0)};
    case 'checkers':{
      const board=Array.from({length:64},(_,i)=>{
        const x=i%8,y=Math.floor(i/8);
        return (x+y)%2?(y<3?2:y>4?1:0):0;
      });
      return {...common,board,forced:null,sinceProgress:0,seen:{[checkersKey(board,1)]:1}};
    }
    case 'morris':return {...common,board:Array(24).fill(0),reserve:[0,9,9],taking:false,sinceProgress:0,seen:{}};
    case 'congklak':return {...common,board:Array.from({length:16},(_,i)=>i===7||i===15?0:7)};
    case 'gaple':{
      const pack=shuffled(dominoes,southeastRandom(seed));
      const hands=Array.from({length:4},(_,i)=>pack.slice(i*6,(i+1)*6));
      return {...common,hands,train:[pack[24]],passes:0};
    }
    case 'dots':{
      const size=variant==='large'?4:variant==='small'?2:3;
      const layout=dotsBoard(size);
      return {...common,size,layout,board:Array(layout.edges.length).fill(0),claimed:Array(size*size).fill(0)};
    }
    default:throw new Error('Unsupported southeast board game: '+game);
  }
}

function tictactoeWinner(board){
  for(const [a,b,c] of triplets) if(board[a]&&board[a]===board[b]&&board[a]===board[c]) return board[a];
  return 0;
}

const checkerOwner=piece=>Math.abs(piece);
const checkersKey=(board,side)=>board.map(piece=>piece+2).join('')+side;
const checkerRank=i=>Math.floor(i/8);
const checkerAt=(x,y)=>x>=0&&x<8&&y>=0&&y<8?y*8+x:-1;
function checkersMoves({board,turn,forced}){
  const jumps=[],slides=[];
  for(let from=0;from<64;from++){
    if(checkerOwner(board[from])!==turn||forced!==null&&forced!==from) continue;
    const directions=board[from]<0?[-1,1]:[turn===1?-1:1];
    const x=from%8,y=checkerRank(from);
    for(const dy of directions) for(const dx of [-1,1]){
      const near=checkerAt(x+dx,y+dy);
      if(near<0) continue;
      if(!board[near]) slides.push({from,to:near});
      else if(checkerOwner(board[near])===opposing(turn)){
        const to=checkerAt(x+dx*2,y+dy*2);
        if(to>=0&&!board[to]) jumps.push({from,to,take:near});
      }
    }
  }
  return jumps.length||forced!==null?jumps:slides;
}

function morrisPieces(board,side){
  return board.flatMap((owner,i)=>owner===side?[i]:[]);
}
function morrisMillAt(board,i,side){
  return morrisMills.some(line=>line.includes(i)&&line.every(point=>board[point]===side));
}
function morrisMoves({board,turn,reserve,taking}){
  const open=morrisPieces(board,0);
  if(taking){
    const opponent=opposing(turn),pieces=morrisPieces(board,opponent);
    const exposed=pieces.filter(i=>!morrisMillAt(board,i,opponent));
    return (exposed.length?exposed:pieces).map(take=>({take}));
  }
  if(reserve[turn]) return open.map(to=>({to}));
  const pieces=morrisPieces(board,turn);
  if(pieces.length<3) return [];
  return pieces.flatMap(from=>(pieces.length===3?open:morrisAdjacent[from].filter(i=>!board[i])).map(to=>({from,to})));
}

function congklakPits(side){
  return Array.from({length:7},(_,i)=>i+(side-1)*8);
}
function congklakMoves({board,turn}){
  return congklakPits(turn).filter(i=>board[i]).map(to=>({to}));
}
function sow({board,turn},to){
  board=board.slice();
  const home=turn*8-1,other=opposing(turn)*8-1;
  let index=to,hand=board[index];
  board[index]=0;
  do{
    while(hand){
      index=(index+1)%16;
      if(index===other) index=(index+1)%16;
      board[index]++;
      hand--;
    }
    if(index===home||board[index]===1) break;
    hand=board[index];
    board[index]=0;
  }while(hand);
  const ownPit=index>home-8&&index<home;
  if(index!==home&&ownPit&&board[14-index]){
    board[home]+=board[14-index]+1;
    board[index]=0;
    board[14-index]=0;
  }
  return {board,again:index===home,index};
}

function gapleMoves({hands,train,turn}){
  const left=train[0][0],right=train.at(-1)[1];
  const matching=hands[turn-1].flatMap(([a,b],to)=>{
    const moves=[];
    if(a===left||b===left) moves.push({to,end:'left'});
    if(a===right||b===right) moves.push({to,end:'right'});
    return moves;
  });
  return matching.length?matching:[{pass:true}];
}

export function southeastMoves(state){
  if(state.result) return [];
  switch(state.game){
    case 'chess':return chessMoves(state);
    case 'tictactoe':
    case 'dots':return state.board.flatMap((cell,to)=>cell?[]:[{to}]);
    case 'checkers':return checkersMoves(state);
    case 'morris':return morrisMoves(state);
    case 'congklak':return congklakMoves(state);
    case 'gaple':return gapleMoves(state);
    default:return [];
  }
}

function settleMorris(next){
  const {board,turn,reserve}=next;
  if(!southeastMoves(next).length) return {...next,result:winnerResult(opposing(turn)),reason:'All moves blocked or fewer than three pieces'};
  const key=board.join('')+' '+turn+' '+reserve.slice(1).join('');
  const count=(next.seen[key]??0)+1;
  next.seen={...next.seen,[key]:count};
  if(count>=3||next.sinceProgress>=100) return {...next,result:'draw',reason:'Position repeated or no pieces taken'};
  return next;
}

const moveKeys=['from','to','take','end','pass','promotion'];
export function playSoutheastMove(state,choice){
  const move=southeastMoves(state).find(candidate=>moveKeys.every(key=>candidate[key]===choice?.[key]));
  if(!move) return state;
  if(state.game==='chess') return playChess(state,move);
  const turn=state.turn,other=opposing(turn),board=state.board?.slice();
  const next={...state,board,last:move,turn:other};
  switch(state.game){
    case 'tictactoe':{
      board[move.to]=turn;
      const winner=tictactoeWinner(board);
      if(winner) next.result=winnerResult(winner);
      else if(board.every(Boolean)) next.result='draw';
      return next;
    }
    case 'checkers':{
      const piece=board[move.from];
      board[move.from]=0;
      board[move.to]=piece;
      if(move.take!==undefined) board[move.take]=0;
      const crowned=piece>0&&checkerRank(move.to)===(turn===1?0:7);
      if(crowned) board[move.to]=-piece;
      if(move.take!==undefined&&!crowned){
        const continuation={...next,turn,forced:move.to,sinceProgress:0};
        if(checkersMoves(continuation).length) return continuation;
      }
      next.forced=null;
      next.sinceProgress=piece>0||move.take!==undefined?0:state.sinceProgress+1;
      const key=checkersKey(board,other);
      const count=(state.seen[key]??0)+1;
      next.seen={...state.seen,[key]:count};
      if(!checkersMoves(next).length) next.result=winnerResult(turn);
      else if(count>=3||next.sinceProgress>=80){next.result='draw';next.reason='Position repeated or no progress';}
      return next;
    }
    case 'morris':{
      if(state.taking){
        board[move.take]=0;
        return settleMorris({...next,taking:false,sinceProgress:0});
      }
      if(move.from!==undefined) board[move.from]=0;
      else{
        next.reserve=state.reserve.slice();
        next.reserve[turn]--;
      }
      board[move.to]=turn;
      next.sinceProgress=move.from===undefined?0:state.sinceProgress+1;
      if(morrisMillAt(board,move.to,turn)&&board.includes(other)) return {...next,taking:true,turn};
      return settleMorris(next);
    }
    case 'congklak':{
      const dropped=sow(state,move.to);
      next.board=dropped.board;
      next.last={...move,landed:dropped.index};
      if(dropped.again) next.turn=turn;
      if(!congklakMoves(next).length) next.turn=opposing(next.turn);
      if(!congklakMoves(next).length) next.result=scoreResult(next.board[7],next.board[15]);
      return next;
    }
    case 'gaple':{
      const {hands,train}=state;
      next.turn=turn%hands.length+1;
      next.passes=move.pass?state.passes+1:0;
      if(!move.pass){
        next.hands=hands.map((hand,i)=>i===turn-1?hand.filter((_,index)=>index!==move.to):hand);
        const tile=hands[turn-1][move.to];
        const left=move.end==='left';
        const target=left?train[0][0]:train.at(-1)[1];
        const oriented=tile[left?1:0]===target?tile:[tile[1],tile[0]];
        next.train=left?[oriented,...train]:[...train,oriented];
      }
      if(next.passes===hands.length||next.hands.some(hand=>!hand.length)){
        const ranks=next.hands.map(hand=>{
          const tiles=hand.slice().sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])||a[0]-b[0]);
          const points=tiles.reduce((sum,[a,b])=>sum+a+b,0);
          const smallest=tiles[0]??[-1,-1];
          return points*1000+(smallest[0]+smallest[1])*10+smallest[0];
        });
        const best=Math.min(...ranks);
        next.result=ranks[0]!==best?'loss':ranks.filter(rank=>rank===best).length>1?'draw':'win';
      }
      return next;
    }
    case 'dots':{
      board[move.to]=turn;
      next.claimed=state.claimed.map((owner,i)=>owner||
        (state.layout.boxes[i].edges.every(edge=>board[edge])?turn:0));
      if(next.claimed.some((owner,i)=>owner&&!state.claimed[i])) next.turn=turn;
      if(next.claimed.every(Boolean)){
        next.result=scoreResult(next.claimed.filter(owner=>owner===1).length,next.claimed.filter(owner=>owner===2).length);
      }
      return next;
    }
    default:return state;
  }
}

function ticTacToeSearch(state,depth){
  if(state.result) return state.result==='win'?10+depth:state.result==='loss'?-10-depth:0;
  if(!depth) return 0;
  const scores=southeastMoves(state).map(move=>ticTacToeSearch(playSoutheastMove(state,move),depth-1));
  return state.turn===1?Math.max(...scores):Math.min(...scores);
}

function botValue(before,after,move,difficulty){
  const side=before.turn;
  if(after.result&&after.result!=='draw') return after.result===winnerResult(side)?10000:-10000;
  switch(before.game){
    case 'tictactoe':return (side===1?1:-1)*ticTacToeSearch(after,difficulty>=2?8:difficulty===1?3:1);
    case 'checkers':{
      const safeness=after.turn===side?0:Math.max(0,...checkersMoves(after).map(m=>m.take!==undefined?6:0));
      return +(move.take!==undefined)*20+(after.board[move.to]<0?7:0)-safeness+(3.5-Math.abs(3.5-move.to%8));
    }
    case 'morris':{
      if(before.taking) return morrisAdjacent[move.take].length;
      const blocking=before.board.slice();
      const enemy=opposing(side);
      blocking[move.to]=enemy;
      return after.taking?15:morrisMillAt(blocking,move.to,enemy)?8:morrisAdjacent[move.to].length;
    }
    case 'congklak':return after.board[side*8-1]-before.board[side*8-1]+(after.turn===side?4:0);
    case 'gaple':return move.pass?0:before.hands[side-1][move.to].reduce((a,b)=>a+b,0);
    case 'dots':{
      const counts=after.layout.boxes.map(box=>box.edges.filter(edge=>after.board[edge]).length);
      const exposed=counts.filter((count,i)=>count===3&&before.layout.boxes[i].edges.includes(move.to)).length;
      return (after.turn===side?12:0)-exposed*3;
    }
    default:return 0;
  }
}

export function chooseSoutheastMove(state,difficulty=1,random=Math.random){
  if(state.game==='chess') return chooseChessMove(state,difficulty,random);
  let best=-Infinity,selected=null;
  for(const move of southeastMoves(state)){
    const after=playSoutheastMove(state,move);
    const score=botValue(state,after,move,difficulty)+random()*(difficulty<=0?9:0.9);
    if(score>best){best=score;selected=move;}
  }
  return selected;
}

