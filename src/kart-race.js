import {kartCups,kartStats,normalizeKartDesign} from './kart-data.js';

const tau=Math.PI*2;
const wrap=(value,length)=>(value%length+length)%length;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const lerp=(a,b,t)=>a+(b-a)*t;
const angleDelta=(a,b)=>wrap(a-b+Math.PI,tau)-Math.PI;
const arcDelta=(a,b,length)=>wrap(a-b+length*.5,length)-length*.5;
const stepSize=1/120;

function spline(a,b,c,d,t){
  const squared=t*t,cubed=squared*t;
  return ((1-t)**3*a+(3*cubed-6*squared+4)*b+(-3*cubed+3*squared+3*t+1)*c+cubed*d)/6;
}

export function buildKartCourse(track){
  const {nodes}=track;
  const points=[],segments=26;
  let length=0;
  for(let i=0;i<nodes.length;i++){
    const [a,b,c,d]=[-1,0,1,2].map(n=>nodes[wrap(i+n,nodes.length)]);
    for(let j=0;j<segments;j++){
      const t=j/segments;
      const x=spline(a[0],b[0],c[0],d[0],t);
      const z=spline(a[1],b[1],c[1],d[1],t);
      const y=spline(a[2]??0,b[2]??0,c[2]??0,d[2]??0,t);
      const previous=points.at(-1);
      if(previous)length+=Math.hypot(x-previous.x,z-previous.z);
      points.push({x,y,z,distance:length});
    }
  }
  const first=points[0],last=points.at(-1);
  length+=Math.hypot(first.x-last.x,first.z-last.z);
  for(const [i,point] of points.entries()){
    const previous=points[wrap(i-1,points.length)],next=points[(i+1)%points.length];
    point.yaw=Math.atan2(next.x-previous.x,next.z-previous.z);
  }
  for(const [i,point] of points.entries()){
    const previous=points[wrap(i-2,points.length)],next=points[(i+2)%points.length];
    const interval=wrap(next.distance-previous.distance,length);
    point.curvature=angleDelta(next.yaw,previous.yaw)/interval;
    point.grade=(next.y-previous.y)/interval;
  }
  const halfWidth=track.width/2;
  function sample(distance){
    const at=wrap(distance,length);
    let low=0,high=points.length;
    while(low+1<high){
      const mid=(low+high)>>>1;
      if(points[mid].distance<=at)low=mid;
      else high=mid;
    }
    const a=points[low],b=points[high]??first;
    const fraction=(at-a.distance)/((high===points.length?length:b.distance)-a.distance);
    return {x:lerp(a.x,b.x,fraction),y:lerp(a.y,b.y,fraction),z:lerp(a.z,b.z,fraction),
      yaw:a.yaw+angleDelta(b.yaw,a.yaw)*fraction,curvature:lerp(a.curvature,b.curvature,fraction),
      grade:lerp(a.grade,b.grade,fraction)};
  }
  function project(x,z,hint){
    let nearest=Infinity,distance=0;
    for(const [i,point] of points.entries()){
      if(Number.isFinite(hint)&&Math.abs(arcDelta(point.distance,hint,length))>length*.18)continue;
      const next=points[(i+1)%points.length],dx=next.x-point.x,dz=next.z-point.z;
      const offset=clamp(((x-point.x)*dx+(z-point.z)*dz)/(dx*dx+dz*dz),0,1);
      const gap=(x-point.x-dx*offset)**2+(z-point.z-dz*offset)**2;
      if(gap<nearest){
        nearest=gap;
        distance=wrap(point.distance+Math.hypot(dx,dz)*offset,length);
      }
    }
    const point=sample(distance);
    const lane=(x-point.x)*Math.cos(point.yaw)-(z-point.z)*Math.sin(point.yaw);
    return {...point,distance,lane};
  }
  const features=track.features.map(({type,at,lane},i)=>{
    const distance=at*length,offset=lane*halfWidth,point=sample(distance);
    return {id:track.id+'-'+i,type,distance,lane:offset,x:point.x+Math.cos(point.yaw)*offset,
      y:point.y,z:point.z-Math.sin(point.yaw)*offset,yaw:point.yaw};
  });
  return {length,halfWidth,sample,project,features};
}

function unitInput(value){
  return value===true?1:Number.isFinite(value)?clamp(value,0,1):0;
}

function newKart(design,driver,index,halfWidth){
  const car=normalizeKartDesign(design);
  return {id:driver?.id??'player',driver,design:car,stats:kartStats(car),index,
    progress:-2.3-Math.floor(index/2)*4.3,lane:halfWidth*(index%2?.28:-.28),
    x:0,y:0,z:0,yaw:0,turn:0,sideSpeed:0,lean:0,speed:0,lapReached:0,
    item:null,itemWait:0,shield:0,hit:0,boost:0,charge:0,drifting:false,
    air:0,lift:0,offroad:false,wallWait:0,checkpoint:new Map(),
    finishAt:null,lastBump:-10};
}

function physicsSeed(seed){
  let cursor=(seed>>>0)||68458321;
  return function random(){
    cursor^=cursor<<13;
    cursor^=cursor>>>17;
    cursor^=cursor<<5;
    return (cursor>>>0)/4294967296;
  };
}

export function createKartRace(track,design,{seed=6047,entrants=null}={}){
  const course=buildKartCourse(track),{length,halfWidth,sample}=course;
  const cupIndex=kartCups.findIndex(cup=>cup.id===track.cup);
  const drivers=kartCups[cupIndex]?.drivers??kartCups[0].drivers;
  const karts=entrants?entrants.map((entrant,i)=>newKart(entrant.design,entrant,i,halfWidth)):
    [newKart(design,null,0,halfWidth),...drivers.map((driver,i)=>newKart(driver.design,driver,i+1,halfWidth))];
  const player=karts[0],finishDistance=track.laps*length,random=physicsSeed(seed);
  const features=course.features.map(feature=>({...feature,available:true,respawn:0,homeLane:feature.lane}));
  const state={phase:'countdown',countdown:3,time:0,lap:1,laps:track.laps,rank:1,result:null,item:null,
    drift:0,boost:0,player,karts,features,events:[]};
  let accumulator=0,queuedItem=false,queuedRecover=false,previousItem=false,previousRecover=false,trapId=0;
  let activeTraps=[];
  const edges=new Map();

  function placeKart(actor,point=sample(actor.progress)){
    actor.x=point.x+Math.cos(point.yaw)*actor.lane;
    actor.y=point.y+actor.air;
    actor.z=point.z-Math.sin(point.yaw)*actor.lane;
    actor.yaw=point.yaw+actor.turn;
  }
  for(const actor of karts)placeKart(actor);

  function emit(type,actor,details={}){
    state.events.push({type,kart:actor.id,x:actor.x,y:actor.y,z:actor.z,...details});
  }

  function boost(actor,duration){
    actor.boost=Math.max(actor.boost,duration);
    actor.speed=Math.max(actor.speed,17.4+actor.stats.speed*.72);
    emit('boost',actor);
  }

  function strike(actor,source){
    if(actor.hit>.08)return;
    if(actor.shield>0){
      actor.shield=0;
      emit('block',actor,{source});
      return;
    }
    actor.hit=source==='spark'?.65:.52;
    actor.speed*=source==='spark'?.65:.74;
    actor.charge=0;
    if(source!=='wall')actor.sideSpeed+=Math.sign(actor.lane||1)*1.25;
    emit('hit',actor,{source});
  }

  function useItem(actor){
    const item=actor.item;
    if(!item||actor.hit>0)return;
    actor.item=null;
    emit('use',actor,{item});
    if(item==='fizz')boost(actor,.9+actor.stats.boost*.14);
    if(item==='bubble')actor.shield=7.6;
    if(item==='tack'){
      const distance=wrap(actor.progress-4.3,length),point=sample(distance);
      const trap={id:'trap-'+trapId++,type:'tack',owner:actor.id,distance,lane:actor.lane,
        x:point.x+Math.cos(point.yaw)*actor.lane,y:point.y,z:point.z-Math.sin(point.yaw)*actor.lane,
        yaw:point.yaw,available:true,expires:state.time+10};
      activeTraps.push(trap);
    }
    if(item==='spark'){
      const target=karts.filter(kart=>kart!==actor&&!kart.withdrawn&&kart.finishAt===null&&kart.progress>actor.progress
        &&kart.progress-actor.progress<53&&Math.abs(kart.lane-actor.lane)<halfWidth*1.25)
        .sort((a,b)=>a.progress-b.progress)[0];
      if(target)strike(target,item);
      else boost(actor,.31);
    }
  }

  function interact(actor,oldProgress){
    if(actor.air>.4||actor.finishAt!==null||actor.progress<=oldProgress)return;
    for(const feature of [...features,...activeTraps]){
      if(!feature.available||feature.owner===actor.id)continue;
      const delta=arcDelta(feature.distance,oldProgress,length);
      const range=feature.type==='pickup'?1.65:feature.type==='bump'?2.15:1.55;
      if(delta<-range||delta>actor.progress-oldProgress+range||Math.abs(feature.lane-actor.lane)>range)continue;
      if((actor.checkpoint.get(feature.id)??-1)>state.time)continue;
      actor.checkpoint.set(feature.id,state.time+(feature.type==='pad'?2.1:1.38));
      switch(feature.type){
        case 'pickup':
          if(!actor.item){
            const behind=karts.filter(kart=>kart.progress>actor.progress).length>=3;
            const deck=behind?['fizz','fizz','spark','bubble','tack']:['tack','bubble','spark','fizz'];
            actor.item=deck[Math.floor(random()*deck.length)];
            actor.itemWait=state.time+.65+random()*1.25;
            feature.available=false;
            feature.respawn=state.time+(actor===player?2.45:1.05);
            emit('pickup',actor,{item:actor.item,feature:feature.id});
          }
          break;
        case 'pad':
          boost(actor,.58+actor.stats.boost*.09);
          break;
        case 'bump':
          if(actor.speed>13.5&&actor.air<=0){
            actor.lift=3.45+actor.speed*.095;
            actor.air=.032;
            emit('jump',actor);
          }
          break;
        default:
          strike(actor,feature.type);
          if(feature.type==='tack')feature.available=false;
      }
    }
  }

  function move(actor,input,point,bot=false){
    const {stats}=actor,throttle=unitInput(input.throttle),brake=unitInput(input.brake);
    const steer=Number.isFinite(input.steer)?clamp(input.steer,-1,1):0;
    const grip=stats.grip/10;
    const oldProgress=actor.progress;
    actor.boost=Math.max(0,actor.boost-stepSize);
    actor.hit=Math.max(0,actor.hit-stepSize);
    actor.shield=Math.max(0,actor.shield-stepSize);
    actor.wallWait=Math.max(0,actor.wallWait-stepSize);

    if(input.recover){
      actor.lane=0;
      actor.sideSpeed=0;
      actor.turn=0;
      actor.speed=clamp(actor.speed,0,10);
      actor.air=actor.lift=0;
      actor.hit=0;
      actor.charge=0;
      emit('recover',actor);
    }
    const steering=Math.abs(steer);
    const drift=input.drift&&(steering>.18||actor.drifting)&&actor.speed>13.6&&actor.hit===0&&!actor.offroad&&actor.air<.10;
    if(drift){
      if(steering>.18)actor.charge=clamp(actor.charge+stepSize*(.43+.50*steering),0,1);
    }else if(actor.drifting){
      if(actor.charge>=.32&&actor.hit===0&&!actor.offroad&&actor.air<.15){
        boost(actor,actor.charge*(.9+stats.boost*.12));
      }
      actor.charge=0;
    }
    actor.drifting=Boolean(drift);

    const tightness=Math.min(1,Math.abs(point.curvature)*38);
    let topSpeed=bot?input.pace:23.1+stats.speed*1.06;
    topSpeed*=1-tightness*(drift?.027:bot?.064:.047);
    if(actor.boost>0)topSpeed+=4.2+stats.boost*.60;
    if(actor.hit>0)topSpeed*=.59;
    actor.offroad=Math.abs(actor.lane)>halfWidth*.98;
    if(actor.offroad)topSpeed*=.64+grip*.11;
    const acceleration=(7.1+stats.accel*.64)*(actor.boost>0?1.50:1);
    const braking=brake>.02;
    const reversing=braking&&throttle<.05&&actor.speed<=.45&&!bot;
    const targetSpeed=reversing?-5.4*brake:braking?0:topSpeed*throttle;
    const deceleration=braking?33*brake+6:bot?16:throttle===0?8.2:12.3;
    const speedChange=clamp((targetSpeed-actor.speed)*5.5,-deceleration,acceleration);
    actor.speed+=speedChange*stepSize;
    if(actor.speed>.5&&throttle>0&&!braking)actor.speed-=point.grade*1.66*stepSize;
    if(!reversing&&Math.abs(actor.speed)<.04)actor.speed=0;

    const maxTurn=drift?(bot?.66:.55):bot?.43:.35;
    const turnResponse=bot?5.6+grip*4.1:drift?7.4:10+grip*3;
    actor.turn=lerp(actor.turn,steer*maxTurn*(actor.hit>0?.63:1),stepSize*turnResponse);
    const curveLimit=bot?6.1:4.3;
    const curveFactor=drift?(bot?.37:.25):bot?.25:.145;
    const curvatureForce=point.curvature*actor.speed*Math.abs(actor.speed)*curveFactor;
    const curvePush=-clamp(curvatureForce,-curveLimit,curveLimit)*(1-grip*(bot?.46:.56));
    const lateralTarget=(Math.sin(actor.turn)*actor.speed*.98+curvePush)*(actor.air>.05?.42:1);
    const lateralResponse=drift?(bot?3.7:5.8):bot?5.7+grip*3.1:10.8+grip*3;
    actor.sideSpeed=lerp(actor.sideSpeed,lateralTarget,stepSize*lateralResponse);
    if(actor.offroad)actor.sideSpeed-=Math.sign(actor.lane)*stepSize*17;
    actor.lane+=actor.sideSpeed*stepSize;
    actor.lean=lerp(actor.lean,clamp(-actor.sideSpeed*.046,-.39,.39),stepSize*10);
    const wall=halfWidth*1.34;
    if(Math.abs(actor.lane)>wall){
      actor.lane=Math.sign(actor.lane)*wall;
      actor.sideSpeed=-Math.sign(actor.lane)*Math.min(.6,Math.abs(actor.sideSpeed)*.12);
      if(actor.wallWait===0){
        actor.wallWait=.7;
        actor.speed*=bot?.85:.92;
        emit('bump',actor,{source:'wall'});
      }
    }
    const turnLength=clamp(1-point.curvature*actor.lane,.88,1.12);
    actor.progress=Math.max(-32,actor.progress+actor.speed*Math.cos(actor.turn)*stepSize/turnLength);
    if(actor.air>0){
      actor.air+=actor.lift*stepSize;
      actor.lift-=13.8*stepSize;
      if(actor.air<=0)actor.air=actor.lift=0;
    }
    placeKart(actor);
    const passed=Math.floor(actor.progress/length);
    if(actor===player&&passed>actor.lapReached&&passed<track.laps){
      actor.lapReached=passed;
      emit('lap',actor,{lap:passed+1});
    }
    if(actor.progress>=finishDistance&&actor.finishAt===null){
      actor.finishAt=state.time-stepSize*(actor.progress-finishDistance)/(actor.progress-oldProgress);
      if(entrants)emit('finish',actor);
      else if(actor===player){
        const ahead=karts.filter(other=>other!==player&&other.finishAt!==null&&other.finishAt<=actor.finishAt).length;
        state.result={place:ahead+1,time:actor.finishAt};
        state.rank=state.result.place;
        state.time=actor.finishAt;
        state.phase='finished';
        emit('finish',actor,state.result);
      }
    }
    if(input.item)useItem(actor);
    interact(actor,oldProgress);
  }

  function driveBot(actor,point){
    const temperament=actor.index*.87,lookAhead=sample(actor.progress+8);
    const raceFraction=clamp(actor.progress/finishDistance,0,1);
    const classicLine=clamp(lookAhead.curvature*26,-.64,.64)*halfWidth;
    let lane=halfWidth*(Math.sin(actor.progress*.013+temperament)*.29)+classicLine*.63;
    const next=features.filter(feature=>{
      const gap=arcDelta(feature.distance,actor.progress,length);
      return gap>0&&gap<24&&feature.available;
    });
    const blocker=next.find(feature=>['sweeper','slick'].includes(feature.type)
      &&Math.abs(lane-feature.lane)<2.05);
    if(blocker)lane=clamp(blocker.lane+(blocker.lane>0?-2.8:2.8),-halfWidth*.75,halfWidth*.75);
    const special=next.find(feature=>feature.type==='pickup'&&!actor.item||feature.type==='pad');
    if(special&&!blocker)lane=lerp(lane,special.lane,.73);
    const speed=Math.max(9,actor.speed);
    const bias=point.curvature*speed*.24;
    const steer=clamp((lane-actor.lane)*.187+bias,-.82,.82);
    const gap=actor.progress-player.progress;
    const comeback=clamp(-gap/65,-.55,.47);
    const pace=25.65+(track.rivalPace??0)+Math.max(0,cupIndex)*1.14+actor.index*.48+
      comeback+raceFraction*.24+Math.sin(state.time*.72+temperament)*.43;
    const drift=actor.index%2===0&&Math.abs(steer)>.29&&Math.sin(state.time*.60+temperament)>.22;
    const use=actor.item&&actor.itemWait<=state.time&&(actor.item!=='spark'||gap>-45);
    return {steer,pace,throttle:1,brake:false,drift,item:use};
  }

  function updateFeatures(){
    for(const feature of features){
      if(!feature.available&&feature.respawn<=state.time)feature.available=true;
      if(feature.type!=='sweeper')continue;
      const point=sample(feature.distance);
      feature.lane=feature.homeLane+Math.sin(state.time*1.63+feature.distance*.11)*halfWidth*.59;
      feature.x=point.x+Math.cos(point.yaw)*feature.lane;
      feature.z=point.z-Math.sin(point.yaw)*feature.lane;
    }
    activeTraps=activeTraps.filter(trap=>trap.available&&trap.expires>=state.time);
    state.features=activeTraps.length?[...features,...activeTraps]:features;
  }

  function collisions(){
    for(let i=0;i<karts.length;i++)for(let j=i+1;j<karts.length;j++){
      const a=karts[i],b=karts[j];
      const gap=a.progress-b.progress,lane=a.lane-b.lane;
      if(a.withdrawn||b.withdrawn||a.finishAt!==null||b.finishAt!==null||Math.abs(gap)>2.38||Math.abs(lane)>1.32
        ||Math.abs(a.air-b.air)>.6||state.time-Math.max(a.lastBump,b.lastBump)<.42)continue;
      const side=Math.sign(lane||a.index-b.index),close=1.32-Math.abs(lane);
      a.lastBump=b.lastBump=state.time;
      a.sideSpeed+=side*(.4+close);
      b.sideSpeed-=side*(.4+close);
      const rear=gap<0?a:b;
      rear.speed*=.974;
      emit('bump',rear);
    }
  }

  function step(input){
    if(state.phase==='countdown'){
      state.countdown=Math.max(0,state.countdown-stepSize);
      if(state.countdown<=1e-8){
        state.countdown=0;
        state.phase='racing';
      }
      return;
    }
    state.time+=stepSize;
    updateFeatures();
    if(entrants){
      for(const actor of karts){
        if(actor.withdrawn||actor.finishAt!==null)continue;
        const held=input.get(actor.id)??{},edge=edges.get(actor.id);
        move(actor,{...held,item:edge.item,recover:edge.recover},sample(actor.progress));
        edge.item=edge.recover=false;
      }
      collisions();
      return;
    }
    for(const actor of karts.slice(1)){
      if(actor.finishAt!==null)continue;
      const point=sample(actor.progress);
      move(actor,driveBot(actor,point),point,true);
    }
    move(player,{...input,item:queuedItem,recover:queuedRecover},sample(player.progress));
    queuedItem=queuedRecover=false;
    collisions();
    if(state.phase==='racing')state.rank=1+karts.filter(actor=>actor!==player&&actor.progress>player.progress).length;
    state.lap=clamp(Math.floor(player.progress/length)+1,1,track.laps);
    state.item=player.item;
    state.drift=player.charge;
    state.boost=player.boost;
  }

  function update(dt,input={}){
    state.events=[];
    if(!Number.isFinite(dt)||dt<=0||state.phase==='finished')return state;
    if(entrants){
      for(const {id} of karts){
        const held=input.get(id)??{},edge=edges.get(id)??{item:false,recover:false};
        edge.item||=Boolean(held.item&&!edge.lastItem);
        edge.recover||=Boolean(held.recover&&!edge.lastRecover);
        edge.lastItem=Boolean(held.item);edge.lastRecover=Boolean(held.recover);
        edges.set(id,edge);
      }
    }else{
      queuedItem||=Boolean(input.item&&!previousItem);
      queuedRecover||=Boolean(input.recover&&!previousRecover);
      previousItem=Boolean(input.item);
      previousRecover=Boolean(input.recover);
    }
    accumulator+=Math.min(.2,dt);
    while(accumulator+1e-10>=stepSize&&state.phase!=='finished'){
      accumulator-=stepSize;
      step(input);
    }
    return state;
  }
  function withdraw(id){
    if(!entrants)return;
    const kart=karts.find(actor=>actor.id===id);
    if(kart&&kart.finishAt===null)kart.withdrawn=true;
  }
  return {course,state,update,withdraw};
}
