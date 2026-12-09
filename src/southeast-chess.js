const files='abcdefgh';
const values={p:100,n:320,b:330,r:500,q:900,k:0};
const backRank='rnbqkbnr';
const standard=`${backRank}/pppppppp/8/8/8/8/PPPPPPPP/${backRank.toUpperCase()} w KQkq - 0 1`;
export const chessEndgames=[
  {name:'Queen and king',fen:'7k/8/5KQ1/8/8/8/8/8 w - - 0 1'},
  {name:'The back rank',fen:'6k1/5ppp/8/8/8/8/4RPPP/6K1 w - - 0 1'},
  {name:'Two rook ladder',fen:'8/8/6k1/8/8/8/R6R/4K3 w - - 0 1'},
  {name:'The last pawn',fen:'7k/4KP2/8/8/8/8/8/8 w - - 0 1'}
];
const knightSteps=[[1,2],[-1,2],[1,-2],[-1,-2],[2,1],[-2,1],[2,-1],[-2,-1]];
const diagonals=[[1,1],[1,-1],[-1,1],[-1,-1]];
const straights=[[1,0],[-1,0],[0,1],[0,-1]];
const rays=[...straights,...diagonals];
const owner=piece=>piece?(piece===piece.toUpperCase()?1:2):0;
const opposite=side=>3-side;
const onBoard=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
const indexOf=(x,y)=>y*8+x;
const at=(x,y)=>onBoard(x,y)?indexOf(x,y):-1;
const rank=i=>Math.floor(i/8);
const file=i=>i%8;
export const chessSquare=i=>files[file(i)]+(8-rank(i));
export const chessIndex=coordinate=>at(files.indexOf(coordinate[0]),8-Number(coordinate[1]));
const casing=(piece,side)=>side===1?piece.toUpperCase():piece;
const homeKing={1:60,2:4};
const rookRights={0:'q',7:'k',56:'Q',63:'K'};

export function chessFromFen(fen){
  const [diagram,side,rights,ep,half,full]=fen.split(' ');
  const board=[...diagram.replaceAll('/','')].flatMap(piece=>/[1-8]/.test(piece)?Array(Number(piece)).fill(null):[piece]);
  if(board.length!==64||!board.includes('K')||!board.includes('k')) throw new Error('Invalid chess position');
  const state={board,turn:side==='b'?2:1,rights:rights==='-'?'':rights,
    enPassant:ep==='-'?-1:chessIndex(ep),halfmove:Number(half)||0,fullmove:Number(full)||1,history:{},result:null,last:null};
  state.history[positionKey(state)]=1;
  return state;
}

export function startChess({endgame=false,seed=0}={}){
  const scenario=endgame?chessEndgames[(seed>>>0)%chessEndgames.length]:null;
  return {...chessFromFen(scenario?.fen??standard),scenario:scenario?.name??''};
}

function attacked(board,square,side){
  const x=file(square),y=rank(square);
  const piece=(u,v)=>board[at(u,v)];
  const p=casing('p',side),n=casing('n',side),k=casing('k',side);
  const fromRank=y+(side===1?1:-1);
  if(piece(x-1,fromRank)===p||piece(x+1,fromRank)===p) return true;
  if(knightSteps.some(([dx,dy])=>piece(x+dx,y+dy)===n)) return true;
  for(const [dx,dy] of rays){
    let u=x+dx,v=y+dy,near=true;
    const line=casing(dx&&dy?'b':'r',side);
    while(onBoard(u,v)){
      const seen=piece(u,v);
      if(seen){
        if(seen===line||seen===casing('q',side)||near&&seen===k) return true;
        break;
      }
      u+=dx;v+=dy;near=false;
    }
  }
  return false;
}

export function chessInCheck(state,side=state.turn){
  const k=state.board.indexOf(casing('k',side));
  return k<0||attacked(state.board,k,opposite(side));
}

function pseudoMoves(state){
  const {board,turn,rights,enPassant}=state,moves=[];
  const own=i=>owner(board[i])===turn;
  const enemy=i=>owner(board[i])===opposite(turn)&&board[i].toLowerCase()!=='k';
  function add(from,to,details={}){
    moves.push({from,to,...details});
  }
  function pawnMove(from,to,details){
    const promotions=rank(to)===0||rank(to)===7?['q','r','b','n']:[null];
    for(const promotion of promotions) add(from,to,promotion?{...details,promotion}:details);
  }
  for(let from=0;from<64;from++){
    if(!own(from)) continue;
    const type=board[from].toLowerCase(),x=file(from),y=rank(from);
    if(type==='p'){
      const direction=turn===1?-1:1,front=at(x,y+direction),further=at(x,y+direction*2);
      if(front>=0&&!board[front]){
        pawnMove(from,front);
        if(y===(turn===1?6:1)&&!board[further]) add(from,further,{enPassant:front});
      }
      for(const dx of [-1,1]){
        const to=at(x+dx,y+direction);
        if(to<0) continue;
        if(enemy(to)) pawnMove(from,to);
        const behind=at(x+dx,y);
        if(to===enPassant&&!board[to]&&board[behind]===casing('p',opposite(turn))){
          pawnMove(from,to,{captureAt:behind});
        }
      }
      continue;
    }
    const directions=type==='n'?knightSteps:type==='b'?diagonals:type==='r'?straights:rays;
    const limit=type==='n'||type==='k'?1:7;
    for(const [dx,dy] of directions) for(let d=1;d<=limit;d++){
      const to=at(x+dx*d,y+dy*d);
      if(to<0) break;
      if(!board[to]||enemy(to)) add(from,to);
      if(board[to]) break;
    }
    if(type!=='k'||from!==homeKing[turn]||chessInCheck(state)) continue;
    for(const advance of [-1,1]){
      const flank=casing(advance===1?'k':'q',turn);
      const rook=from+(advance===1?3:-4),pass=from+advance,to=from+advance*2;
      if(!rights.includes(flank)||board[rook]!==casing('r',turn)) continue;
      if(board[pass]||board[to]||advance===-1&&board[from-3]) continue;
      const passingBoard=board.slice();
      passingBoard[from]=null;
      passingBoard[pass]=board[from];
      if(attacked(passingBoard,pass,opposite(turn))) continue;
      add(from,to,{rook,rookTo:pass});
    }
  }
  return moves;
}

function apply(state,move){
  const board=state.board.slice();
  const {from,to,promotion,captureAt,rook,rookTo}=move;
  const piece=board[from];
  const captured=board[to]||captureAt!==undefined;
  board[from]=null;
  board[to]=promotion?casing(promotion,state.turn):piece;
  if(captureAt!==undefined) board[captureAt]=null;
  if(rook!==undefined){
    board[rookTo]=board[rook];board[rook]=null;
  }
  let rights=state.rights;
  for(const square of [from,to]){
    if(rookRights[square]) rights=rights.replace(rookRights[square],'');
  }
  const type=piece.toLowerCase();
  if(type==='k') rights=state.turn===1?rights.replace(/[KQ]/g,''):rights.replace(/[kq]/g,'');
  return {...state,board,rights,turn:opposite(state.turn),enPassant:move.enPassant??-1,
    halfmove:captured||type==='p'?0:state.halfmove+1,fullmove:state.fullmove+Number(state.turn===2),last:move};
}

export function chessMoves(state){
  if(state.result) return [];
  return pseudoMoves(state).filter(move=>!chessInCheck(apply(state,move),state.turn));
}

function positionKey(state){
  // The target contributes only when a legal en passant capture can distinguish the position.
  const ep=state.enPassant>=0&&chessMoves(state).some(move=>move.captureAt!==undefined)?state.enPassant:-1;
  return state.board.map(piece=>piece??'.').join('')+' '+state.turn+' '+state.rights+' '+ep;
}

function deadPosition(board){
  const pieces=board.map((piece,i)=>({piece:piece?.toLowerCase(),i})).filter(({piece})=>piece&&piece!=='k');
  if(!pieces.length) return true;
  if(pieces.length===1) return 'bn'.includes(pieces[0].piece);
  return pieces.every(({piece})=>piece==='b')&&new Set(pieces.map(({i})=>(rank(i)+file(i))%2)).size===1;
}
const drawReason=(state,claim=false)=>{
  if(state.halfmove>=(claim?100:150)) return claim?'Fifty-move rule':'Seventy-five-move rule';
  if(state.history[positionKey(state)]>=(claim?3:5)) return claim?'Threefold repetition':'Fivefold repetition';
  return '';
};

export function chessCanClaim(state){
  return !state.result&&Boolean(drawReason(state,true));
}

export function claimChessDraw(state){
  return chessCanClaim(state)?{...state,result:'draw',reason:drawReason(state,true)}:state;
}

export function playChess(state,choice){
  const move=chessMoves(state).find(({from,to,promotion})=>from===choice?.from&&to===choice.to&&promotion===choice.promotion);
  if(!move) return state;
  const next=apply(state,move);
  const key=positionKey(next);
  next.history={...state.history,[key]:(state.history[key]??0)+1};
  if(!chessMoves(next).length){
    const check=chessInCheck(next);
    next.result=check?(state.turn===1?'win':'loss'):'draw';
    next.reason=check?'Checkmate':'Stalemate';
  }else if(deadPosition(next.board)||drawReason(next)){
    next.result='draw';
    next.reason=deadPosition(next.board)?'Dead position':drawReason(next);
  }
  return next;
}

function evaluation({board}){
  let score=0;
  for(let i=0;i<64;i++){
    const piece=board[i];
    if(!piece) continue;
    const kind=piece.toLowerCase(),side=owner(piece);
    const center=7-(Math.abs(file(i)-3.5)+Math.abs(rank(i)-3.5));
    const advance=side===1?6-rank(i):rank(i)-1;
    const strategy=kind==='p'?advance*9+center*4:kind==='n'||kind==='b'?center*9:center*2;
    score+=(values[kind]+strategy)*(side===1?1:-1);
  }
  return score;
}

export function chooseChessMove(state,difficulty=1,random=Math.random){
  // Sorting and the bounded alpha-beta search run synchronously on compact board copies.
  function ordered(position){
    const tacticalValue=move=>(move.promotion?values[move.promotion]:0)+
      values[(position.board[move.captureAt??move.to]??'k').toLowerCase()];
    return chessMoves(position).sort((a,b)=>tacticalValue(b)-tacticalValue(a));
  }
  let visited=0;
  function search(position,depth,alpha,beta){
    visited++;
    const moves=ordered(position);
    if(!moves.length) return chessInCheck(position)?(position.turn===1?-30000-depth:30000+depth):0;
    if(!depth||visited>5200) return evaluation(position);
    let best=position.turn===1?-Infinity:Infinity;
    for(const move of moves){
      const score=search(apply(position,move),depth-1,alpha,beta);
      if(position.turn===1){best=Math.max(best,score);alpha=Math.max(alpha,best);}
      else{best=Math.min(best,score);beta=Math.min(beta,best);}
      if(alpha>=beta) break;
    }
    return best;
  }
  const polarity=state.turn===1?1:-1;
  const depth=difficulty>=2?2:difficulty>=1?1:0;
  let best=-Infinity,selected=null;
  for(const move of ordered(state)){
    const score=search(apply(state,move),depth,-Infinity,Infinity)*polarity+random()*(difficulty===0?104:9);
    if(score>best){best=score;selected=move;}
  }
  return selected;
}

