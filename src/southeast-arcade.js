import {southeastRandom} from './southeast-games.js';

export const courierDirections={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const vectors=Object.values(courierDirections);
function cellsAround(width,height,cell,stride=1){
  const x=cell%width,y=Math.floor(cell/width);
  return vectors.flatMap(([dx,dy])=>{
    const u=x+dx*stride,v=y+dy*stride;
    return u>0&&u<width-1&&v>0&&v<height-1?[u+v*width]:[];
  });
}

function pathDistances(width,height,origin,passable){
  const distance=Array(width*height).fill(-1),queue=[origin];
  distance[origin]=0;
  for(let i=0;i<queue.length;i++){
    const current=queue[i];
    for(const next of cellsAround(width,height,current)){
      if(distance[next]>=0||!passable(next)) continue;
      distance[next]=distance[current]+1;
      queue.push(next);
    }
  }
  return distance;
}

export function courierLayout(seed=0,difficulty=1){
  const random=southeastRandom(seed);
  const width=seed%2===0?13:15,height=difficulty>=2?15:11;
  const start=width+1,floors=Array(width*height).fill(false),trail=[start];
  floors[start]=true;
  while(trail.length){
    const from=trail.at(-1),future=cellsAround(width,height,from,2).filter(cell=>!floors[cell]);
    if(!future.length){trail.pop();continue;}
    const to=future[Math.floor(random()*future.length)];
    floors[(from+to)/2]=true;floors[to]=true;trail.push(to);
  }
  const shortcuts=floors.flatMap((open,i)=>{
    const x=i%width,y=Math.floor(i/width);
    if(open||x===0||x===width-1||y===0||y===height-1) return [];
    return x%2!==y%2&&cellsAround(width,height,i).filter(cell=>floors[cell]).length===2?[i]:[];
  }).map(i=>({i,sort:random()})).sort((a,b)=>a.sort-b.sort).map(({i})=>i);
  // Permanent side passages and lantern-operated shutters use separate branch points.
  for(const cell of shortcuts.splice(0,5)) floors[cell]=true;
  const distance=pathDistances(width,height,start,i=>floors[i]);
  const rooms=floors.flatMap((open,i)=>open&&i%width%2===1&&Math.floor(i/width)%2===1?[i]:[])
    .sort((a,b)=>distance[a]-distance[b]);
  const free=new Set(rooms.filter(i=>i!==start));
  function pick(fraction){
    const available=rooms.filter(i=>free.has(i));
    const i=available[Math.round(fraction*(available.length-1))];
    free.delete(i);
    return i;
  }
  const lanterns=[.5,.74,.98].map(i=>pick(i));
  const sparks=[.1,.27,.54].map(i=>pick(i));
  const shades=(difficulty>=2?[.43,.68,.89]:[.57,.82]).map(i=>pick(i));
  return {width,height,start,floors,lanterns,sparks,shades,shutters:shortcuts.slice(0,lanterns.length)};
}

export function createCourier({seed=0,difficulty=1}={}){
  const layout=courierLayout(seed>>>0,difficulty);
  return {...layout,baseShades:layout.shades,player:layout.start,carrying:false,lit:[],
    difficulty,hearts:3,steps:0,cooldown:0,noise:null,noiseTime:0,heading:'right',result:null};
}

const walkable=(state,i)=>state.floors[i]||state.lit.some(lamp=>i===state.shutters[ state.lanterns.indexOf(lamp)]);
const protectedTile=(state,i)=>i===state.start||state.lit.includes(i);
function collide(state){
  if(state.cooldown||state.result||!state.shades.includes(state.player)||protectedTile(state,state.player)) return state;
  const hearts=state.hearts-1;
  if(!hearts) return {...state,hearts,result:'loss'};
  const sparks=state.carrying?[...state.sparks,state.player]:state.sparks;
  return {...state,hearts,sparks,player:state.start,carrying:false,shades:state.baseShades,
    noise:null,noiseTime:0,cooldown:4};
}

export function moveCourier(state,direction){
  const vector=courierDirections[direction];
  if(state.result||!vector) return state;
  const [dx,dy]=vector,x=state.player%state.width,y=Math.floor(state.player/state.width);
  const u=x+dx,v=y+dy,player=u+v*state.width;
  if(u<1||u>=state.width-1||v<1||v>=state.height-1||!walkable(state,player)) return state;
  const next={...state,player,heading:direction,steps:state.steps+1};
  if(!next.carrying&&next.sparks.includes(player)){
    const index=next.sparks.indexOf(player);
    next.sparks=next.sparks.filter((_,i)=>i!==index);
    next.carrying=true;
  }
  if(next.carrying&&next.lanterns.includes(player)&&!next.lit.includes(player)){
    next.lit=[...next.lit,player];
    next.carrying=false;
    const shutter=next.shutters[next.lanterns.indexOf(player)];
    next.noise=shutter??player;
    next.noiseTime=9;
    if(next.lit.length===next.lanterns.length) next.result='win';
  }
  return collide(next);
}

export function advanceCourierShades(state,random=Math.random){
  if(state.result) return state;
  const {width,height,player,noise,noiseTime}=state;
  const distance=pathDistances(width,height,player,i=>walkable(state,i));
  const sound=noiseTime>0&&noise!==null?pathDistances(width,height,noise,i=>walkable(state,i)):null;
  const next={...state,cooldown:Math.max(0,state.cooldown-1),noiseTime:Math.max(0,noiseTime-1),shades:[]};
  const reach=state.difficulty>=2?8:state.difficulty===0?3:5;
  for(const shade of state.shades){
    const adjacent=cellsAround(width,height,shade).filter(i=>walkable(state,i)&&
      !protectedTile(state,i)&&!next.shades.includes(i));
    const scent=distance[shade]>0&&distance[shade]<=reach&&!protectedTile(state,player)?distance:sound;
    const toward=scent?adjacent.filter(i=>scent[i]>=0&&scent[i]<scent[shade]):[];
    const options=toward.length?toward:adjacent;
    next.shades.push(options[Math.floor(random()*options.length)]??shade);
  }
  return collide(next);
}

export function drawCourier(canvas,state,time){
  const context=canvas.getContext('2d');
  if(!context) return;
  const {width,height,floors,lanterns,shutters,sparks,lit,shades,player}=state;
  const cell=30;
  if(canvas.width!==width*cell||canvas.height!==height*cell){
    canvas.width=width*cell;canvas.height=height*cell;
  }
  const dot=(x,y,r,color)=>{
    context.fillStyle=color;
    context.beginPath();context.arc(x,y,r,0,Math.PI*2);context.fill();
  };
  context.fillStyle='#101c27';context.fillRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<floors.length;i++){
    const x=i%width*cell,y=Math.floor(i/width)*cell;
    if(walkable(state,i)){
      context.fillStyle=(i+(i>>2))%4?'#283442':'#2e3a45';
      context.fillRect(x+1,y+1,cell-2,cell-2);
      if(i===state.start){
        context.strokeStyle='#94ce9e';context.lineWidth=2;
        context.strokeRect(x+6,y+6,cell-12,cell-12);
      }
    }else{
      context.fillStyle='#192832';context.fillRect(x+2,y+2,cell-4,cell-4);
      context.fillStyle='#233440';context.fillRect(x+2,y+2,cell-4,3);
    }
    const cx=x+cell/2,cy=y+cell/2;
    if(shutters.includes(i)){
      context.strokeStyle=walkable(state,i)?'#81cdb3':'#d28f61';
      context.lineWidth=3;
      for(let d=-8;d<=8;d+=8){
        context.beginPath();context.moveTo(cx+d,cy-7);context.lineTo(cx+d,cy+7);context.stroke();
      }
    }
    if(lanterns.includes(i)){
      if(lit.includes(i)){
        const glow=context.createRadialGradient(cx,cy,2,cx,cy,cell*.55);
        glow.addColorStop(0,'#ffd979c0');glow.addColorStop(1,'#ffd97900');
        dot(cx,cy,cell*.53,glow);
      }
      context.fillStyle=lit.includes(i)?'#ffd978':'#596e83';
      context.fillRect(cx-5,cy-8,10,16);
      context.strokeStyle='#b59468';context.lineWidth=2;
      context.strokeRect(cx-6,cy-8,12,16);
    }
    if(sparks.includes(i)){
      const radius=4+Math.sin(time*.006+i)*1.1;
      context.save();context.translate(cx,cy);context.rotate(Math.PI/4);
      context.fillStyle='#ffc86b';context.fillRect(-radius,-radius,radius*2,radius*2);context.restore();
    }
  }
  for(const shade of shades){
    const x=shade%width*cell+cell/2,y=Math.floor(shade/width)*cell+cell/2;
    context.fillStyle='#9870a8';context.beginPath();
    context.moveTo(x-10,y-7);context.lineTo(x-4,y-4);context.lineTo(x,y-8);context.lineTo(x+4,y-4);
    context.lineTo(x+10,y-7);context.lineTo(x+7,y+3);context.lineTo(x,y+9);context.lineTo(x-7,y+3);
    context.closePath();context.fill();
    context.fillStyle='#e3baa5';context.fillRect(x-3,y-1,6,2);
  }
  const x=player%width*cell+cell/2,y=Math.floor(player/width)*cell+cell/2;
  const flap=6+Math.sin(time*.016)*2;
  context.save();context.translate(x,y);
  const rotation={up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2};
  context.rotate(rotation[state.heading]);
  if(state.cooldown&&Math.floor(time/90)%2) context.globalAlpha=.58;
  context.fillStyle='#c2dfb6';context.beginPath();
  context.ellipse(-5,1,flap,6,-.6,0,Math.PI*2);
  context.ellipse(5,1,flap,6,.6,0,Math.PI*2);context.fill();
  context.fillStyle='#47755c';context.fillRect(-2,-7,4,13);
  dot(0,-6,3,'#ecf6c4');
  if(state.carrying) dot(0,7,3.8,'#ffc86b');
  context.restore();
}

