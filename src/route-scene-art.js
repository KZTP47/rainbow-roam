import * as T from 'three';
import {celMaterial} from './cel.js';
import {routeScenePlan} from './route-scene-plans.js';
import {routeMaps} from './southeast-routes.js';
import {southeastRoads} from './southeast.js';

const wood='#6f422e',cedar='#a36541',sand='#f8c989',linen='#fff0c2',clay='#b84938',iron='#494658';
const leaf='#37883f',lime='#84b33f',fern='#249963',violet='#874cc2',amber='#ffba44',teal='#169a9f';
const bark='#593a32',foam='#a3eee3',stone='#aa7769',cream='#efd3a1';
const geometries={
  box:new T.BoxGeometry(1,1,1),
  rock:new T.IcosahedronGeometry(.5,0),
  round:new T.IcosahedronGeometry(.5,1),
  post:new T.CylinderGeometry(.42,.50,1,8),
  taper:new T.CylinderGeometry(.13,.5,1,7),
  disc:new T.CylinderGeometry(.5,.5,1,20),
  rim:new T.RingGeometry(.39,.5,25).rotateX(-Math.PI/2),
  sail:new T.ConeGeometry(.57,1,3),
  blade:new T.ConeGeometry(.5,1,4)
};
const tones=celMaterial('#fff');
const sheen=new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide});

function painter(scene){
  const lists=new Map();
  const p=new T.Object3D(),color=new T.Color();
  function pen(site){
    const {x:ox,y:oy,z:oz,s=1,yaw=0,phase=0}=site;
    const c=Math.cos(yaw),n=Math.sin(yaw);
    return (shape,tint,x,y,z,w,h,d,tilt=0,turn=0,motion=0)=>{
      const key=shape+'|'+(motion>0?'moving':'still');
      if(!lists.has(key))lists.set(key,{shape,motion,pieces:[]});
      lists.get(key).pieces.push({tint,x:ox+(x*c+z*n)*s,y:oy+y*s,z:oz+(z*c-x*n)*s,
        w:w*s,h:h*s,d:d*s,tilt,turn:turn+yaw,motion,phase,zOffset:z});
    };
  }
  function finish(){
    const animation=[];
    function matrix(mesh,i,item,t){
      const {x,y,z,w,h,d,tilt,turn,motion,phase,zOffset}=item;
      const a=t*2.7+phase+zOffset*.71;
      p.position.set(x,y,z);
      p.rotation.set(0,turn,tilt);
      p.scale.set(w,h,d);
      if(motion===1)p.rotation.z+=Math.sin(a)*.15;
      if(motion===2){
        p.position.x+=Math.sin(a*.51)*.65;p.position.y+=Math.sin(a)*.49;
        p.scale.multiplyScalar(.84+.17*Math.sin(a*.74));
      }
      if(motion===3){
        p.position.x+=Math.cos(t+phase)*1.3;
        p.position.z+=Math.sin(t+phase)*1.3;
        p.position.y+=Math.sin(a)*.37;
        p.rotation.x=Math.sin(a*3.1)*.86;
      }
      if(motion===4){
        p.scale.x*=.86+Math.sin(a)*.18;p.scale.z*=.86+Math.sin(a)*.18;
        p.position.x+=Math.sin(a)*.2;
      }
      if(motion===5)p.rotation.z+=t*1.35;
      if(motion===6){
        const orbit=t*.37+phase;
        p.position.x+=Math.cos(orbit)*8;p.position.z+=Math.sin(orbit)*8;
        p.position.y+=Math.sin(a)*.39;p.rotation.y=-orbit;
        p.rotation.z+=Math.sin(a*2.9)*.40;
      }
      p.updateMatrix();mesh.setMatrixAt(i,p.matrix);
    }
    for(const {shape,motion,pieces} of lists.values()){
      const geometry=geometries[shape==='light'?'round':shape];
      const mesh=new T.InstancedMesh(geometry,(['light','rim'].includes(shape)?sheen:tones),pieces.length);
      mesh.castShadow=!motion&&pieces.some(item=>item.h>1.3);
      mesh.receiveShadow=true;
      if(motion){mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;}
      pieces.forEach((item,i)=>{
        matrix(mesh,i,item,0);
        mesh.setColorAt(i,color.set(item.tint));
      });
      mesh.instanceMatrix.needsUpdate=true;
      if(motion)animation.push({mesh,pieces});
      scene.add(mesh);
    }
    return {
      pieces:[...lists.values()].reduce((sum,list)=>sum+list.pieces.length,0),
      movers:animation.reduce((sum,list)=>sum+list.pieces.length,0),
      update(t){
        for(const {mesh,pieces} of animation){
          pieces.forEach((item,i)=>matrix(mesh,i,item,t));
          mesh.instanceMatrix.needsUpdate=true;
        }
      }
    };
  }
  return {pen,finish};
}

function toadstool(p,x,z,size,color){
  p('post',cream,x,size*.66,z,size*.37,size*1.32,size*.37,.08);
  p('round',color,x,size*1.27,z,size*1.35,size*.78,size*1.21,.06);
  p('disc','#826043',x,size*1.01,z,size*1.11,size*.09,size*1.04);
  for(let i=0;i<4;i++){
    const a=1.57*i;
    p('round',cream,x+Math.sin(a)*size*.38,size*(1.55+(i%2)*.045),z+Math.cos(a)*size*.29,
      size*.23,size*.09,size*.20);
  }
}

function tree(p,kind,bright,dark,accent){
  const palm=kind==='palm',fruit=kind==='fruitTree',low=kind==='coralShrub'||kind==='saltReed'||kind==='planting';
  const tall=kind==='oldTree'||kind==='banyan'||kind==='canopy'||kind==='darkCanopy';
  const h=palm?5.8:tall?7.4:low?2.45:4.7;
  const r=tall?1.69:palm?.82:fruit?.68:.34;
  p('post',palm?cedar:bark,0,h*.48,0,r,h*.98,r,-.12);
  for(let i=0;i<5;i++){
    const a=i*2.39996,x=Math.sin(a),z=Math.cos(a);
    if(palm){
      p('blade',i%2?lime:leaf,x*.86,h-.33,z*.86,.64,2.35,.28,1.12,a);
      p('round',i%2?leaf:'#166d54',x*1.05,h-.42,z*1.05,1.12,.54,1.24,.39,a);
    }else{
      p('post',bark,x*.48,h*.71,z*.46,r*.38,h*.46,r*.38,x*.57,a);
      p('round',i%2?bright:dark,x*(tall?1.30:.81),h-.91+i*.29,z*(tall?1.26:.73),
        tall?3.06:1.9,tall?2.18:1.53,tall?2.45:1.67,.07,a);
      if(fruit||low)p('round',accent,x*1.24,h-1.42+i*.04,z*.88,.39,.39,.40);
    }
    if(tall)p('rock',bark,x*1.10,.42,z*.94,1.45,.81,1.16,.22,a);
  }
}

function ripple(p,color,x,y,z,diameter){
  p('rim',color,x,y,z,diameter,1,diameter,0,0,4);
}

function basin(p,kind,accent){
  const tide=kind==='tidepool',salt=kind==='saltworks';
  const rim=salt?cream:tide?'#c79368':'#68795f';
  p(salt?'box':'disc',rim,0,.26,0,4.75,.71,3.54);
  p(salt?'box':'disc',accent,0,.626,0,4.36,.055,3.14);
  p(salt?'box':'disc',tide?'#19aab4':teal,0,.668,0,3.12,.025,2.32);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5;
    p('rock',i%2?rim:cream,Math.sin(a)*2.12,.61,Math.cos(a)*1.51,.64,.59,.65,0,a);
  }
  for(let i=0;i<4;i++)ripple(p,foam,Math.sin(i*2.2)*1.38,.698,Math.cos(i*2.2)*.94,.37+i*.21);
  if(kind==='spring'){
    p('rock','#557973',-1.27,1.03,-.39,1.75,2.15,1.48,-.17);
    p('box',foam,-.51,1.02,-.26,.39,.98,.17,0,.27,2);
    for(const x of [-2,1.94])p('round',leaf,x,.93,.12,.43,.70,.53);
  }
  if(salt){
    for(const a of [-1,1])p('box',wood,a*1.66,.96,1.33,.81,.62,.75);
    for(let i=0;i<4;i++)p('rock',linen,-1.85+i*.35,.96,1.26,.39,.32,.50);
  }
}

function awning(p,kind,accent){
  const stall=kind==='pasar',kitchen=kind==='cookshop',cargo=kind==='cargo';
  if(cargo){
    p('round',wood,0,.48,0,4.51,.87,2.05);
    p('round',teal,0,.74,0,4.86,.51,2.12);
    p('box',cedar,0,.91,0,2.99,.23,1.53);
    for(let i=0;i<5;i++)p('box',i%2?accent:sand,(i%3-1)*.76,1.28+Math.floor(i/3)*.51,
      i<3?-.34:.41,.66,.55,.72,0,i*.16);
    p('post',wood,0,2.22,0,.14,2.65,.14);
    p('sail',linen,.66,2.66,0,1.35,1.30,.19,.3,0,1);
    return;
  }
  const length=stall?4.7:kind==='sailYard'?4.8:3.85;
  for(const a of [-1,1])for(const b of [-1,1])
    p('box',wood,a*(length*.43),1.48,b*.99,.16,3.15,.16);
  const shades=[accent,linen,kind==='sailYard'?teal:accent];
  for(let i=0;i<8;i++){
    const x=(i-3.5)*length/8,y=3.12+Math.sin(i*1.4)*.06;
    p('box',shades[i%shades.length],x,y,0,length/7.9,.13,2.48,0,0,kind==='sailYard'?1:0);
    p('round',shades[i%shades.length],x,y-.16,1.16,length/7.95,.28,.18);
  }
  p('box',cedar,0,1.12,-.33,length*.81,.24,1.11);
  p('box',wood,0,.58,-.34,length*.76,.78,.85);
  for(let i=0;i<5;i++){
    const x=(i-2)*.51;
    p(kitchen?'post':'round',i%2?accent:amber,x,1.41,-.26,.35,.36,.33);
    if(kitchen)p('round','#e5dbc6',x,.51+1.12+i*.11,-.30,.17,.24,.14,0,0,2);
  }
  p('box',cedar,1.34,.33,1.18,.68,.59,.64);
  p('post',stall?teal:accent,-1.31,.40,1.1,.60,.76,.61);
}

function lanterns(p,kind,accent){
  const isWatch=kind==='watch',beacon=kind==='beacon';
  const height=isWatch?4.35:beacon?4.82:3.78,span=beacon?1.55:2.05;
  const forest=isWatch||kind==='bower',edge=forest?bark:wood;
  for(const a of [-1,1]){
    p('post',edge,a*span,height*.49,0,.26,height,.30,-a*.05);
    p('rock',stone,a*span,.35,0,.83,.68,.74);
    p('taper',accent,a*span,height+.16,0,.44,.47,.42);
  }
  p('box',edge,0,height-.15,0,span*2+.22,.19,.23);
  if(isWatch||beacon){
    p('box',cedar,0,height-1,-.38,1.55,.20,1.42);
    p('taper',accent,0,height+.58,-.34,2.12,.79,1.95);
    p('light',amber,0,height-.57,-.39,.51,.69,.52,0,0,2);
    p('post',stone,0,.46,0,.83,.85,.82);
  }else{
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.57,y=height-.64-Math.sin(i/5*Math.PI)*.52;
      p('box',cedar,x,(height+y)*.5,0,.045,height-y,.049,0,0,1);
      p('box',i%2?accent:linen,x,y,.01,.32,.49,.11,0,0,1);
      p('light',i%2?amber:'#f4c8f5',x,y-.43,.02,.22,.22,.19,0,0,2);
    }
  }
}

function grove(p,kind,bright,dark,accent){
  if(kind==='capGrove'||kind==='toadstools'){
    for(let i=0;i<5;i++){
      const a=i*2.39996,r=i===0?0:1.17+i*.12;
      toadstool(p,Math.sin(a)*r,Math.cos(a)*r,i===0?2.66:1.08+i*.18,i%2?amber:i===4?violet:accent);
    }
    return;
  }
  if(kind==='coral'||kind==='shellBank'||kind==='scree'||kind==='stoneworks'||kind==='resin'){
    const soft=kind==='coral'||kind==='shellBank',resin=kind==='resin';
    for(let i=0;i<7;i++){
      const a=i*2.39996,r=.35+i*.23,x=Math.sin(a)*r,z=Math.cos(a)*r;
      const h=soft?.32+i*.24:resin?.62+i*.32:.76+Math.sin(i*2.3)*.50;
      p(soft?'round':'rock',i%3===0?accent:i%2?bright:dark,x,.32+h*.40,z,.81,h,1.09,.18*i,a);
      if(kind==='coral'||resin){
        p('taper',i%2?accent:amber,x,h*.91,z,.37,h*.92,.39,Math.sin(a)*.45,a);
        p('round',cream,x+.27,h*.67,z-.13,.26,.29,.26);
      }
    }
    if(kind==='stoneworks'){
      for(const a of [-1,1])p('rock',a===1?accent:stone,a*1.07,1.46,0,1.12,2.72,.84,a*.18);
      p('rock',bright,0,2.63,0,2.65,.53,.88,.12);
    }
    return;
  }
  if(kind==='bed'){
    for(const row of [-1,1]){
      p('box',wood,0,.25,row*.89,3.58,.44,1.26);
      p('box','#473731',0,.49,row*.89,3.34,.09,1.03);
      for(let i=0;i<6;i++){
        const x=(i-2.5)*.50;
        p('blade',i%2?lime:leaf,x,.76,row*.89,.48,.58,.50,.36,0,1);
        p('round',i%2?accent:amber,x,.94,row*.89,.30,.31,.29);
      }
    }
    return;
  }
  const fruit=kind==='orchard';
  tree(p,fruit?'fruitTree':kind,fruit?'#5c9b32':bright,fruit?'#2f782e':dark,accent);
}

function workingYard(p,kind,accent){
  const boat=kind==='boatyard',kiln=kind==='kiln',press=kind==='press',rack=kind==='rack';
  p('box',wood,0,.24,0,3.78,.52,2.08);
  for(let i=0;i<7;i++)p('box',i%2?cedar:wood,(i-3)*.51,.53,0,.45,.12,2.1);
  if(boat){
    p('round',accent,0,1.18,0,4.78,1.11,1.78,-.13);
    p('round',wood,0,1.43,0,4.42,.97,1.55,-.13);
    p('post',cedar,-.29,2.38,0,.13,2.65,.13);
    p('sail',linen,.45,2.64,0,1.56,1.72,.17,-.37,0,1);
    return;
  }
  if(kiln){
    p('round',clay,0,1.27,0,2.55,2.12,2.04);
    p('post',stone,0,2.55,-.43,.67,1.21,.63,-.12);
    p('round',iron,0,1.05,1.04,.77,.94,.13);
    p('light',amber,0,.84,1.14,.42,.33,.09,0,0,2);
    for(let i=0;i<5;i++)p('round',linen,.13+i*.11,3.12+i*.22,-.41,.22,.30,.23,0,0,2);
    p('disc',accent,1.33,.85,.70,.49,.63,.59);
    return;
  }
  if(rack){
    for(const a of [-1,1])p('post',cedar,a*1.05,1.57,0,.13,2.06,.14);
    p('box',wood,0,2.52,0,2.45,.13,.16);
    for(let i=0;i<5;i++)p('round',i%2?accent:linen,(i-2)*.42,2.17,0,.32,.47,.17,0,0,1);
    return;
  }
  p('box',press?cedar:iron,0,1.05,0,2.48,.93,1.45,.05);
  for(const a of [-1,1])for(const b of [-1,1])
    p('disc',iron,a*.94,.65,b*.86,.69,.26,.69,Math.PI*.5);
  for(let i=0;i<5;i++)
    p(press?'round':'rock',i%2?accent:amber,(i-2)*.34,1.54+Math.sin(i*2)*.14,.12,.55,.53,.49,.27);
  if(press){
    p('post',wood,.83,2.24,0,.20,2.08,.22);
    p('box',cedar,.85,2.82,-.18,1.65,.12,.14,0,0,5);
  }
}

function decorate(p,kind,colors){
  const [bright,dark,accent]=colors;
  if(['tidepool','spring','saltworks'].includes(kind))basin(p,kind,accent);
  else if(['pasar','cookshop','sailYard','cargo'].includes(kind))awning(p,kind,accent);
  else if(['ribbon','bower','beacon','watch'].includes(kind))lanterns(p,kind,accent);
  else if(['boatyard','kiln','press','oreCart','rack'].includes(kind))workingYard(p,kind,accent);
  else grove(p,kind,bright,dark,accent);
}

function groundcover(p,kind,index,colors){
  const accent=colors[2];
  if(kind==='spores'){
    toadstool(p,-.15,-.11,.38+index%4*.11,index%3?accent:amber);
    toadstool(p,.34,.19,.30+index%3*.08,cream);
    return;
  }
  if(['shells','reef','salts','ores','street'].includes(kind)){
    const warm=kind==='street'||kind==='ores';
    for(let i=0;i<4;i++)p(i%2&&kind==='shells'?'round':'rock',
      i%3===0?accent:warm?clay:cream,(i-1.4)*.29,.17+Math.sin(i)*.08,Math.cos(i*1.8)*.26,
      .27+i*.05,.29+i*.07,.35,i*.22,i*.72);
    return;
  }
  const wet=['wet','rushes','ferns','embers'].includes(kind),pink=kind==='lilac';
  for(let i=0;i<6;i++){
    const a=i*2.39996,r=.2+i*.065,x=Math.sin(a)*r,z=Math.cos(a)*r,h=.39+i*.077;
    p('blade',i%2?(wet?fern:leaf):lime,x,h*.40,z,.22,h,.20,Math.sin(a)*.62,a);
    if(i%2===0)p('round',pink?(i%4?accent:'#fc96d6'):i%4===0?amber:accent,x,h*.77,z,
      .16,.23,.17,0,0,wet&&i%4===0&&index%5===0?2:0);
  }
}

function pathSurfaces(art,map,land,clearScenery){
  const decking=map.style==='harbor'&&(map.branchIndex===0||map.branchIndex===3);
  const paving=map.style==='canal'||map.style==='ridge'&&map.branchIndex===0;
  if(!decking&&!paving)return;
  const stoneColors=map.style==='ridge'?['#c98e66','#bb7657','#d1a37c']:['#546f9b','#6887b7','#83a7c7'];
  for(const path of southeastRoads(map.id)){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i];
      const dx=u-x,dz=v-z,length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
      if(length<.1)continue;
      const spacing=decking?.46:1.04;
      const qx=dx/length,qz=dz/length;
      for(let d=spacing;d<length-.36;d+=spacing){
        const px=x+d*qx,pz=z+d*qz;
        if(Math.hypot(px,pz)<5.2||!clearScenery(px,pz,2.0))continue;
        if(decking){
          const p=art.pen({x:px,y:land.height(px,pz),z:pz,yaw});
          p('box',Math.floor(d/spacing)%3?cedar:'#aa744b',0,.055,0,3.43,.123,.36);
          continue;
        }
        for(let j=-1;j<=1;j++){
          const cross=j*1.04,cx=px+qz*cross,cz=pz-qx*cross;
          if(!land.walkable(cx,cz))continue;
          const p=art.pen({x:cx,y:land.height(cx,cz),z:cz,yaw});
          p('box',stoneColors[(i+j+Math.floor(d/spacing)+3)%3],0,.022,0,.98,.080,.96);
        }
      }
    }
  }
}

const footedSites=new Set(['sailYard','rack','saltworks','bed','cookshop','oreCart','press','boatyard','kiln','pasar']);
function seatOnSlope(art,site,land){
  if(!footedSites.has(site.kind))return;
  const {s,yaw,kind}=site,c=Math.cos(yaw),n=Math.sin(yaw);
  const width=kind==='rack'?.99:kind==='sailYard'||kind==='pasar'?1.91:1.36;
  for(const a of [-1,1])for(const b of [-1,1]){
    const u=a*width*s,v=b*.69*s;
    const x=site.x+u*c+v*n,z=site.z+v*c-u*n,y=land.height(x,z);
    const gap=site.y-y;
    if(gap<.10)continue;
    const p=art.pen({x,y,z,yaw});
    p('box',wood,0,gap*.47,0,.46,gap+ .20,.50);
  }
}

export function mountRouteArt(scene,realm,land,blockers,clearScenery){
  const plan=routeScenePlan(routeMaps[realm],land,clearScenery,blockers);
  const art=painter(scene);
  for(const site of plan.sites){
    seatOnSlope(art,site,land);
    decorate(art.pen(site),site.kind,plan.colors);
    blockers.push([site.x,site.z,site.r]);
  }
  for(const [i,plant] of plan.plants.entries())groundcover(art.pen(plant),plan.cover,i,plan.colors);
  const map=routeMaps[realm],{sight,style,seed}=map;
  pathSurfaces(art,map,land,clearScenery);
  const coastal=['coast','harbor'].includes(style);
  for(let i=0;i<(coastal?8:14);i++){
    const r=coastal?13+i*1.05:2.65+i*.65,a=i*2.39996;
    const x=sight.x+Math.sin(a)*r,z=sight.z+Math.cos(a)*r;
    const p=art.pen({x,y:land.height(x,z)+(coastal?6.7+i*.51:1.74+(i%3)*.33),z,s:coastal?.92:.61,phase:a+seed*.0001});
    const motion=coastal?6:3;
    const tint=coastal?linen:i%3===1?plan.colors[2]:amber;
    p('round',coastal?iron:cream,0,0,0,.14,.12,.37,0,0,motion);
    for(const wing of [-1,1])p('rock',tint,wing*.19,.035,0,.42,.075,.22,wing*.24,0,motion);
  }
  return {...art.finish(),plan};
}
