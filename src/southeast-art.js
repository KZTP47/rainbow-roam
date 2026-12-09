import * as T from 'three';
import {branch,material,part} from './models.js';
import {seeded} from './map-data.js';
import {jakartaBridges,southeastRegion,southeastRoads,southeastSightsIn,southeastStructures} from './southeast.js';
import {isRouteMap,routeMaps} from './southeast-routes.js';
import {pathDistance} from './new-regions.js';
import {mountSoutheastLandmark} from './southeast-landmarks.js';

const {lerp,smoothstep}=T.MathUtils;
const tan='#fce3a2', wood='#824c31', dark='#4d2e31', red='#bf3025', brassTone='#db9a2c';
const beachColors=['#d49c55','#eabb70','#bf7340'];
export const slopedSoutheastLandmarks=new Set(['foamlatch','windfall-barn','glass-loom','steep-hoist','canopy-lanterns']);
export const southeastSea=.43;

export function southeastTerrain(realm){
  const {style,rx,rz,contour}=southeastRegion(realm);
  const roads=southeastRoads(realm);
  const foundations=southeastStructures[realm];
  const sights=southeastSightsIn(realm).map(({x,z,yaw})=>({x,z,c:Math.cos(yaw),s:Math.sin(yaw)}));
  const survey=routeMaps[realm];
  const road=(x,z)=>Math.min(...roads.map(line=>pathDistance(line,x,z)),Math.hypot(x,z)*.56);
  const shore=(x,z)=>{
    const u=x/(rx*.93),v=z/(rz*.91),a=Math.atan2(v,u);
    const phase=survey?(survey.seed%173)*.037:realm.length*.61;
    const square=['terraces','mesa','hollow'].includes(contour);
    const mode=contour==='inlet'?-.15*Math.max(0,Math.cos((a-phase)*2))**3:
      contour==='spit'?.13*Math.cos(a-phase):contour==='ridge'?.10*Math.cos(2*(a-phase)):0;
    const warp=1+mode+.055*Math.sin(a*3+phase)+.022*Math.cos(a*7-phase);
    const distance=square?Math.pow(u**4+v**4,.25):Math.hypot(u,v);
    return distance/warp;
  };
  const canal=(x,z)=>Math.abs(x-16.5+Math.sin(z*.068)*2.1);
  const crossing=z=>jakartaBridges.some(([,bank])=>Math.abs(bank-z)<3.15);
  const height=(x,z,bridge=true)=>{
    const edge=shore(x,z);
    const wave=Math.sin(x*.15+z*.057)*.68+Math.cos(z*.158-x*.036)*.58;
    const ridge=4.2+3.1*Math.sin((x-z)*.10)+10.8*Math.exp(-(((x+18)/24)**2+((z+30)/17)**2));
    const relief=style==='ridge'?ridge:style==='hollow'?1.5+wave:
      style==='grove'?1.4+wave:style==='coast'?.12:1.04+wave*.54;
    let distance=road(x,z),flat=Infinity;
    for(const [kind,px,pz,width,depth] of foundations){
      const clearance=Math.max(Math.abs(x-px)-width/2,Math.abs(z-pz)-depth/2);
      distance=Math.min(distance,clearance);
      if(!slopedSoutheastLandmarks.has(kind)) flat=Math.min(flat,clearance);
    }
    for(const {x:px,z:pz,c,s} of sights){
      const dx=x-px,dz=z-pz;
      const clearance=Math.max(Math.abs(dx*c-dz*s)-3.30,Math.abs(dx*s+dz*c-1)-3.70);
      distance=Math.min(distance,clearance);
      flat=Math.min(flat,clearance);
    }
    const trail=smoothstep(distance,2,11);
    let top=(style==='coast'?1.56:2.18)+relief*trail;
    if(survey){
      const turn=(survey.seed%12)*Math.PI/6,phase=(survey.seed%251)*.17;
      const rise=style==='coast'||style==='harbor'?3.2:style==='ridge'?8.1:5.5;
      const dx=x*Math.cos(turn)+z*Math.sin(turn),dz=z*Math.cos(turn)-x*Math.sin(turn);
      const profile=[
        Math.sin(dx*.16+phase)*Math.cos(dz*.10)*.46+.47,
        Math.exp(-(((dx-18)/13)**2))*(Math.cos(dz*.16+phase)*.24+.77),
        Math.sin(Math.hypot(dx+19,dz*.71)*.20+phase)*.40+.40,
        Math.cos(dx*.12+Math.sin(dz*.09+phase)*1.7)*.35+.40,
        (Math.sin(dx*.075+dz*.13+phase)**4)*.79+.14
      ][survey.outline];
      const feature=contour==='terraces'?Math.round(profile*4)*.25:
        contour==='hollow'?1-Math.exp(-((dx/13)**2+(dz/16)**2)):
        contour==='ridge'?Math.exp(-((dx/15)**2))*.78+profile*.22:
        contour==='oval'?profile*.44:profile;
      top=2.1+(relief*.45+rise*feature)*trail;
    }
    const grade=smoothstep(flat,0,3.4);
    if(realm==='sunwash'){
      const dune=Math.exp(-(((z+23+Math.sin(x*.09)*6)/12)**2));
      top+=dune*6.4*trail;
    }else if(realm==='coralsteps'){
      const scallops=Math.sin((x-z)*.24)**2;
      top+=(scallops*3.1+.4)*trail;
    }else if(realm==='tideglass'){
      top-=1.52*trail*Math.exp(-(((z-12)/12)**2))*(.4+.6*Math.sin(x*.14)**2);
    }else if(realm==='sunseedisle'){
      const orchard=Math.max(0,Math.floor((z+34+Math.sin(x*.1)*5)*.084))*.37;
      top+=Math.min(3.2,orchard)*trail;
    }else if(realm==='fairycity'){
      const canopyX=Math.abs(x-31),canopyZ=Math.abs(z+14);
      const banks=1-smoothstep(Math.hypot((canopyX-11)*.85,canopyZ*.84),1.2,11.4);
      top+=6.5*banks*grade;
      if(bridge&&canopyX<7.25&&canopyZ<.78)top=Math.max(top,8.48+canopyX*.045);
    }else if(realm==='trail-windfall-shed'){
      const inside=(1-smoothstep(Math.abs(x),4.8,5.45))*(1-smoothstep(Math.abs(z+14),4.50,5.25));
      top+=2.6*(1-smoothstep(z,-18.1,-13.1))*inside;
    }else if(realm==='trail-foamlatch-tower'){
      const summit=Math.hypot(x*.84,z+13);
      top+=9.3*(1-smoothstep(summit,3,21))*grade;
    }else if(realm==='trail-the-glass-loom'){
      const banks=smoothstep(Math.abs(x),2.6,14)*(1-smoothstep(Math.abs(z+20),14,23));
      top+=banks*4.4*grade;
    }else if(realm==='trail-the-steep-hoist'){
      const ravine=1-smoothstep(Math.abs(x-12+Math.cos(z*.13)*2),1.8,5.4);
      const platform=smoothstep(-z,8,31)*(1-smoothstep(Math.abs(x+7),9,22));
      top+=platform*8.6*grade;
      top-=ravine*5.2*smoothstep(distance,2.4,6);
    }
    const island=lerp(-1.32,top,Math.max(1-grade,smoothstep(1.05-edge,0,.24)));
    const shoreWalk=road(x,z)<1.9&&edge<1.13?Math.max(island,1.08):island;
    if(realm==='pearlyharbor'){
      const cove=1-smoothstep(Math.hypot((x-46)/25,(z+15)/21),.65,1.04);
      return lerp(shoreWalk,-1.27,cove*smoothstep(distance,2.4,7.8));
    }
    if(survey&&style==='canal'){
      const cut=1-smoothstep(Math.abs(x-survey.side*(18+Math.sin(z*.09)*2.1)),1.9,4.2);
      return lerp(shoreWalk,-.75,cut*smoothstep(distance,1.8,5.6));
    }
    if(style!=='canal') return shoreWalk;
    const channel=canal(x,z);
    if(bridge&&crossing(z)&&channel<3.65&&edge<.88) return 2.19;
    return Math.min(shoreWalk,lerp(-.72,shoreWalk,smoothstep(channel,2.1,4.2)));
  };
  const beach=(x,z)=>Math.max(style==='coast'?.30:0,smoothstep(shore(x,z),.71,.96));
  const walkable=(x,z)=>Math.abs(x)<rx-1&&Math.abs(z)<rz-1&&height(x,z)>southeastSea+.14;
  return {height,road,beach,walkable,routeMap:Boolean(survey),rx,rz};
}

function districtRim(group,spec,land){
  const {style,palette,seed,rx,rz,contour}=spec;
  const coast=style==='coast'||style==='harbor',ridge=style==='ridge';
  const relief={coast:12,harbor:8,island:12,garden:14,grove:19,ridge:36,canal:5,hollow:17}[style]*
    ({spit:.52,terraces:1.04,hollow:1.13,ridge:1.35,inlet:.70,mesa:1.22,oval:.64}[contour]??1);
  const heading=(seed%24)*Math.PI/12;
  const faces=[],positions=[],shades=[];
  const cols=114,rows=7;
  for(let row=0;row<=rows;row++)for(let col=0;col<cols;col++){
    const a=col/cols*Math.PI*2;
    const ax=Math.sin(a),az=Math.cos(a);
    const boundary=1/Math.max(Math.abs(ax)/rx,Math.abs(az)/rz);
    const d=boundary+row*Math.max(rx,rz)*.19;
    const open=coast?smoothstep(Math.cos(a-heading),-.42,.59):1;
    const hills=.26+.43*Math.abs(Math.sin(a*6+seed*.0001))+.29*Math.sin(a*11);
    const hero=Math.sin(row/rows*Math.PI)**1.17;
    const base=land.height(ax*boundary,az*boundary);
    const height=hero*hills*relief;
    const y=row===0?base:lerp(-1.8,Math.max(1.1,base)+(ridge?Math.round(height/2.3)*2.3:height),open);
    positions.push(ax*d,y,az*d);
    if(row){
      const current=row*cols+col,next=row*cols+(col+1)%cols;
      faces.push(current,next,current-cols,next,next-cols,current-cols);
    }
    const tint=new T.Color(palette[2]).lerp(new T.Color(palette[0]),.18+row/rows*.61);
    tint.toArray(shades,shades.length);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  geo.setIndex(faces);geo.computeVertexNormals();
  const tone=material('#ffffff').clone();
  tone.vertexColors=true;tone.side=T.DoubleSide;
  group.add(new T.Mesh(geo,tone));
}

function districtSkyline(group,{style,palette,seed,rx=59,rz=59}){
  if(!['canal','grove','hollow','garden','island','harbor'].includes(style))return;
  const rand=seeded(seed),[ground,light,shade,trim]=palette;
  const skyline=new T.Group();
  group.add(skyline);
  const tone=(color,amount)=>'#'+new T.Color(color).lerp(new T.Color('#759591'),amount).getHexString();
  const pale=tone(light,.63),muted=tone(shade,.61),accent=tone(trim,.48),leaf=tone(ground,.57);
  for(let i=0;i<30;i++){
    const angle=(i+rand()*.45)*Math.PI*2/30;
    const x=Math.sin(angle),z=Math.cos(angle);
    const distance=1/Math.max(Math.abs(x)/rx,Math.abs(z)/rz)+(style==='harbor'?17:5)+rand()*15;
    const y=2+rand()*2;
    const root=frame(skyline,x*distance,y,z*distance,angle);
    if(style==='canal'){
      const width=3.3+rand()*5.4,height=9+rand()*20;
      part(root,'cube',i%3?'#324d85':'#202f64',0,height*.45,0,width,height,3.8);
      part(root,'cube',i%2?'#334d8d':'#4c7abb',0,height*.96,0,width+.4,1.3,4.2);
      const luminous=material(i%3?'#6fd6ff':'#e98cf5',{emissive:i%3?'#256dbe':'#993ca8',emissiveIntensity:.75});
      for(let floor=3;floor<height-1;floor+=2.45){
        for(let bay=-1;bay<=1;bay++)part(root,'cube',(i+bay+floor*2)%4>1?luminous:'#6889bc',
          bay*width*.265,floor,-1.95,width*.17,.58,.11);
      }
      if(i%5===0)part(root,'cube',luminous,0,height+1.05,0,.15,3.8,.18);
    }else if(style==='harbor'){
      if(i%3!==0)continue;
      root.position.y=-.6;
      part(root,'cube',muted,0,.98,0,9,2.50,4.8);
      part(root,'cube',pale,0,2.68,0,5.3,1.14,3.3);
      part(root,'cyl',accent,-2.3,6.1,0,.19,11.8,.19);
      const sail=new T.Shape().moveTo(-2.1,3.8).lineTo(2.7,4.5).lineTo(-2.1,11.7).closePath();
      const color=material(i%2?pale:accent).clone();
      color.side=T.DoubleSide;
      root.add(new T.Mesh(new T.ShapeGeometry(sail),color));
    }else{
      const high=style==='grove'||style==='hollow';
      const height=(high?10:4)+rand()*(high?12:5),width=(high?4.7:3.1)+rand()*3;
      part(root,'cyl',muted,0,height*.39,0,.82,height*.84,.84);
      part(root,'low',style==='garden'?accent:leaf,0,height,0,width,high?4.8:1.55,width*.88);
      if(high)part(root,'low',i%3?leaf:muted,width*.47,height-1.6,.7,width*.74,3.1,width*.61);
    }
  }
  skyline.traverse(object=>{object.castShadow=false;object.receiveShadow=false;});
}

function frame(g,x,y,z,yaw=0){
  const anchor=new T.Group();
  anchor.position.set(x,y,z);
  anchor.rotation.y=yaw;
  g.add(anchor);
  return anchor;
}

export function drawSoutheastSign(group,height,trail,name){
  const {x,z,inward}=trail;
  const root=frame(group,x,height(x,z),z,Math.atan2(...inward));
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=144;
  const c=canvas.getContext('2d');
  c.fillStyle='#774a48';c.fillRect(0,0,512,144);
  c.fillStyle='#fff0bb';c.fillRect(11,11,490,122);
  c.fillStyle='#37696a';c.fillRect(19,19,474,106);
  c.fillStyle='#ffedb9';c.font='800 44px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText(name,256,73,448);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  const surface=new T.Mesh(new T.PlaneGeometry(3.75,1.055),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
  surface.position.set(0,2.62,.12);root.add(surface);
  part(root,'cube',wood,0,2.62,0,3.8,1.08,.18);
  for(const a of [-1,1]){
    part(root,'cube',dark,a*1.73,1.33,0,.18,2.68,.22);
    part(root,'cube',tan,a*1.73,.19,0,.29,.39,.33);
    part(root,'diamond','#eeb266',a*1.73,3.31,0,.20,.27,.15);
  }
}

function gable(root,w,d,y,tint,rise=1.2,wall=null){
  const angle=Math.atan2(rise,d/2),slope=Math.hypot(rise,d/2);
  for(const side of [-1,1]){
    part(root,'cube',tint,0,y+rise*.49,side*d*.273,w+.45,.20,
      slope+.32,side*angle);
    if(wall){
      for(let x=-w*.45;x<w*.46;x+=.29)
        part(root,'cube',tint,x,y+rise*.49+.11,side*d*.273,.047,.058,slope+.27,side*angle);
      part(root,'cube',wood,0,y-.02,side*(d*.5+.095),w+.44,.11,.08);
    }
  }
  part(root,'cube',tan,0,y+rise,0,w+.57,.17,.22);
  if(wall){
    const shape=new T.Shape().moveTo(-d/2,0).lineTo(d/2,0).lineTo(0,rise).closePath();
    const attic=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false}),material(wall));
    attic.castShadow=true;attic.receiveShadow=true;
    attic.position.set(-w/2,y-.05,0);attic.rotation.y=Math.PI/2;root.add(attic);
  }
}

function cottage(root,kind,tint){
  const [w,d,h]=kind==='pasar'?[9.6,4.7,3.5]:kind==='shophouse'?[5.4,4.3,4.6]:[5,4,3.05];
  const city=kind==='shophouse'||kind==='pasar';
  const wall=city?(kind==='pasar'?'#aabce6':'#91add0'):tint,trim=city?'#b8c5e0':tan;
  const roof=city?'#283c82':
    kind==='quay'?'#087584':kind==='farm'?'#d26124':kind==='terrace'?'#a84224':red;
  part(root,'cube',city?'#536996':'#ae865e',0,.19,0,w+.37,.38,d+.54);
  part(root,'cube',wall,0,h*.5+.15,0,w,h,d);
  gable(root,w,d,h+.16,roof,1.2,wall);
  const face=d*.5+.023;
  part(root,'cube',dark,0,1.08,face,1.08,1.94,.09);
  for(const x of [-.56,.56])part(root,'cube',wood,x,1.10,face+.046,.13,2.06,.10);
  part(root,'cube',wood,0,2.08,face+.048,1.30,.19,.15);
  part(root,'cube','#ba804f',0,.12,face+.28,1.39,.24,.52);
  part(root,'diamond',brassTone,0,2.29,face+.11,.12,.17,.052);
  for(const side of [-1,1]){
    const window=side*w*.32;
    part(root,'cube','#965b49',window,1.71,face,1.04,1.03,.076);
    part(root,'cube','#43616a',window,1.71,face+.05,.69,.70,.08);
    part(root,'cube',trim,window,1.71,face+.10,.095,.78,.08);
    part(root,'cube',trim,window,1.73,face+.11,.73,.081,.055);
    part(root,'cube',roof,window,1.21,face+.16,.93,.12,.36);
    for(let i=0;i<3;i++){
      const x=window+(i-1)*.24;
      part(root,'soft','#488e2f',x,1.30,face+.24,.14,.12,.10);
      part(root,'soft',kind==='quay'?'#14a899':'#e97533',x,1.40,face+.24,.072,.077,.075);
    }
  }
  if(city){
    part(root,'cube','#566d9e',0,2.38,0,w+.2,.14,d+.16);
    part(root,'cube',trim,0,h-.23,0,w+.21,.16,d+.23);
    const count=kind==='pasar'?6:4;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)*.5)*w/count;
      part(root,'cube','#566b9d',x,h-.82,face,.63,.94,.06);
      part(root,'cube','#62a29e',x,h-.82,face+.04,.41,.69,.05);
      part(root,'cube',trim,x,2.22,face+.36,w/count+.025,.11,.73,.11);
      part(root,'diamond','#9c76ed',x,2.12,face+.70,.125,.19,.09);
    }
    for(const side of [-1,1]) for(const z of [-1.22,1.22]){
      part(root,'cube','#926258',side*(w*.5+.018),h-.91,z,.073,.96,.8);
      part(root,'cube','#5c8c8a',side*(w*.5+.060),h-.91,z,.048,.73,.60);
    }
    for(const side of [-1,1]){
      part(root,'cube','#5c74ac',side*(w*.5-.19),h*.5+.19,face+.1,.22,h,.15);
      part(root,'cube','#7a92c3',side*w*.43,.49,face+.10,.52,.65,.22);
    }
  }
}

function lantern(root,x,y,z,r,color='#ffcf73'){
  part(root,'cyl',dark,x,y+r*.49,z,r*.65,.10,r*.65);
  part(root,'low',color,x,y,z,r*.61,r*.53,r*.61);
  part(root,'cyl',dark,x,y-r*.49,z,r*.53,.08,r*.53);
}

function beacon(root){
  part(root,'cyl','#b69d86',0,.42,0,2.63,.85,2.63);
  part(root,'cyl','#f9e3be',0,2.86,0,1.45,5.1,1.45);
  for(const y of [1.32,3.36,5.36]) part(root,'cyl','#bc5d57',0,y,0,1.56,.31,1.56);
  part(root,'cyl','#678c9a',0,5.71,0,1.83,.40,1.83);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    part(root,'cube',dark,Math.cos(a)*1.23,6.37,Math.sin(a)*1.23,.12,1.55,.12);
  }
  lantern(root,0,6.48,0,1.45);
  part(root,'cone','#b15b55',0,7.46,0,1.54,1.12,1.54);
}

function cap(root,r,pink,trim,house=false){
  part(root,'cyl','#dcc5a1',0,1.49,0,r*.39,2.98,r*.39);
  if(house){
    part(root,'cube',dark,0,1.02,r*.38,.87,1.59,.09);
    part(root,'cube',wood,0,1.75,r*.39,1.13,.14,.16);
    part(root,'cube','#c48a52',0,.13,r*.44,1.07,.26,.56);
    for(const x of [-.44,.44]){
      part(root,'cube',wood,x,1.02,r*.395,.12,1.56,.105);
      part(root,'diamond','#eda931',x,1.90,r*.41,.094,.16,.09);
    }
  }
  part(root,'soft',trim,0,2.89,0,r,.63,r*.9);
  part(root,'fine',pink,0,3.19,0,r,1.08,r*.9);
  for(let i=0;i<8;i++){
    const a=i*2.39,d=.25+(i%4)*.17;
    part(root,'soft',tan,Math.cos(a)*r*d,3.19+Math.sqrt(1-d*d)*1.09,Math.sin(a)*r*d*.9,.27,.07,.29);
  }
  for(let i=0;i<18;i++){
    const a=i/18*Math.PI*2;
    branch(root,'#bb8447',[Math.sin(a)*r*.45,2.55,Math.cos(a)*r*.40],
      [Math.sin(a)*r*.84,2.65,Math.cos(a)*r*.75],.025);
  }
}

function tree(root,style,n=1){
  const palm=style==='coast'||style==='harbor'||style==='canal';
  const bark=palm?'#a06c4e':'#8c624b';
  const leaves=style==='hollow'?['#187460','#3b8c43']:['#278432','#64a52b'];
  const y=palm?5.3:style==='grove'||style==='hollow'?9.6:4.7;
  branch(root,bark,[0,0,0],[.34*n,y*.54,0],palm?.25:.45);
  branch(root,bark,[.34*n,y*.54,0],[.77*n,y,0],palm?.19:.33);
  if(palm){
    for(let i=0;i<7;i++){
      const a=i*.897+n;
      const b=frame(root,.77*n,y,0,a);
      part(b,'soft',leaves[i%2],0,.04,1.15,.42,.12,1.50,.27);
      part(b,'soft',leaves[i%2],0,-.28,2.25,.25,.092,.89,.45);
    }
    return;
  }
  for(let i=0;i<7;i++){
    const a=i*2.39+n,d=.44+(i%3)*.65;
    const x=.53*n+Math.sin(a)*d,z=Math.cos(a)*d;
    branch(root,bark,[.3*n,y*.58,0],[x,y+(i%3)*.55,z],.18);
    part(root,'low',leaves[i%2],x,y+(i%3)*.68,z,1.74,1.42,1.54,0,a);
    if(style==='island') part(root,'soft','#e38e56',x+.31,y-.45,z+.68,.20,.20,.20);
    if(style==='grove'||style==='hollow') lantern(root,x,y-1.6,z,.43,style==='grove'?'#ffd88a':'#d7b6f8');
  }
}

function pavilion(root,tint,isMarket=false){
  const width=isMarket?5.2:5.7,depth=isMarket?2.45:4.5;
  for(const a of [-1,1]) for(const b of [-1,1]) part(root,'cube',wood,a*(width*.5-.25),1.31,b*(depth*.5-.24),.18,2.62,.18);
  if(isMarket){
    for(let i=0;i<8;i++){
      part(root,'cube',i%2?tint:tan,(i-3.5)*width/8,2.53,.1,width/8,.10,depth+.48,.12);
    }
    part(root,'cube',wood,0,.90,-.35,width-.61,.28,.81);
    for(let i=0;i<5;i++) part(root,'soft',i%2?'#e79b54':'#d85e62',(i-2)*.74,1.09,-.26,.24,.14,.23);
  }else{
    gable(root,width,depth,2.52,tint,.86);
    part(root,'cube','#c3a484',0,.085,0,width-.05,.17,depth-.08);
    for(const z of [-2.05,2.05]){
      part(root,'cube',wood,0,2.34,z,width-.08,.15,.13);
      for(let i=0;i<7;i++)
        part(root,'diamond',i%2?tint:tan,(i-3)*.65,2.34,z+.09,.15,.08,.054,0,0,.24);
    }
    lantern(root,0,2.06,0,.36);
  }
}

function boat(root,sail){
  part(root,'soft','#884f42',0,.17,0,.81,.37,2.0);
  part(root,'soft','#e4bc88',0,.34,0,.68,.17,1.67);
  branch(root,wood,[0,.36,-.28],[0,sail?3.21:1.75,-.28],.059);
  if(sail){
    const sheet=new T.Shape().moveTo(-.04,.84).quadraticCurveTo(1.05,1.39,.38,3.04).lineTo(-.04,3.04).closePath();
    const canvas=new T.Mesh(new T.ShapeGeometry(sheet),new T.MeshStandardMaterial({color:'#f9d99f',side:T.DoubleSide}));
    canvas.position.z=-.27;root.add(canvas);
    branch(root,wood,[-.10,.83,-.27],[.88,.83,-.27],.037);
  }else{
    for(const a of [-1,1]) for(const b of [-1,1])
      branch(root,wood,[a*.46,.40,b*.8],[a*.46,1.33,b*.8],.038);
    gable(root,1.10,1.75,1.29,'#c46752',.30);
  }
}

function landmark(root,kind,color,light,trim){
  if(kind==='awning'){pavilion(root,trim,true);return;}
  if(kind==='pagoda'){pavilion(root,trim);return;}
  if(['farm','quay','terrace','shophouse','pasar','mill'].includes(kind)){
    const walls=['#e9c691','#e9c1a6','#f3dbb6','#dec39e'];
    const wall=kind==='farm'||kind==='mill'?'#eab681':walls[Math.abs(Math.round(root.position.x))%walls.length];
    cottage(root,kind,wall);
    if(kind==='mill'){
      const sails=frame(root,0,3.62,2.47);
      for(let i=0;i<4;i++){
        const blade=frame(sails,0,0,0);
        blade.rotation.z=i*Math.PI*.5+.50;
        part(blade,'cube',wood,0,1.05,0,.12,2.11,.13);
        part(blade,'cube','#ffe4a5',.25,1.51,.01,.49,1.14,.08);
      }
      part(sails,'cyl',dark,0,0,0,.23,.38,.23,Math.PI*.5);
    }
    return;
  }
  if(kind==='beacon'){beacon(root);return;}
  if(kind==='cap'){cap(root,2.9,trim,light,true);return;}
  if(kind==='silkwood'){tree(root,'grove',1);return;}
  if(kind==='observatory'||kind==='sundial'){
    const wide=kind==='observatory';
    const r=wide?2.8:1.9;
    for(let i=0;i<3;i++) part(root,'cyl',i%2?light:'#bc8963',0,.17+i*.34,0,r-i*.44,.35,r-i*.44);
    if(wide){
      part(root,'cyl','#d89b6d',0,2,0,1.72,2.3,1.72);
      part(root,'soft','#67928b',0,3.13,0,1.81,1.09,1.81);
      part(root,'cyl',wood,0,3.98,.32,.32,1.95,.32,Math.PI*.32);
    }else{
      part(root,'diamond',trim,0,1.7,0,.38,1.10,.42,0,0,-.30);
      for(let i=0;i<8;i++) part(root,'cube',wood,Math.sin(i*.785)*1.67,.37,Math.cos(i*.785)*1.67,.13,.06,.22,0,i*.785);
    }
    return;
  }
  if(kind==='arch'){
    for(let i=0;i<=10;i++){
      const a=i*Math.PI/10;
      part(root,'low',i%2?light:color,Math.cos(a)*2.9,.45+Math.sin(a)*3.76,0,.65,.92,1.01,0,0,-a);
    }
  }else{
    for(let i=0;i<5;i++){
      const x=(i-2)*1.36,y=1.18+(i%3)*.39;
      part(root,'low',i%2?color:trim,x,y*.62,Math.sin(i*2.1)*.8,.89,y,1.02,0,i*.4,.26-i*.11);
      lantern(root,x,y*1.52,Math.sin(i*2.1)*.8,.39,light);
    }
  }
}

export function populateSoutheast(group,realm,land,blockers,clearScenery,scene=group){
  const {style,palette,rx,rz}=southeastRegion(realm);
  const route=isRouteMap(realm);
  const [color,light,shade,trim]=palette;
  const updates=[];
  if(route){
    districtRim(group,routeMaps[realm],land);
    districtSkyline(group,routeMaps[realm]);
  }
  if(realm==='jakartacity')districtSkyline(group,{style,palette,rx,rz,seed:98133});
  for(const [kind,x,z,w,d] of southeastStructures[realm]){
    const mounted=mountSoutheastLandmark(kind,group,scene,x,z,land,blockers);
    if(mounted){
      updates.push(mounted);
      continue;
    }
    landmark(frame(group,x,land.height(x,z),z),kind,color,light,trim);
    if(kind==='pagoda'||kind==='awning'){
      const market=kind==='awning';
      for(const a of [-1,1]) for(const b of [-1,1])
        blockers.push([x+a*(market?2.35:2.60),z+b*(market?.985:2.01),.24]);
      if(market)blockers.push([x,z-.35,2.38,.60]);
    }else if(kind==='arch'){
      blockers.push([x-2.9,z,.75],[x+2.9,z,.75]);
    }else blockers.push([x,z,w*.5-.7,d*.5-.7]);
  }

  if(style==='canal'&&!route){
    for(const [x,z] of jakartaBridges){
      const bridge=frame(group,x,2.11,z);
      part(bridge,'cube','#b99878',0,0,0,8.2,.23,6.25);
      for(const side of [-1,1]){
        part(bridge,'cube',red,0,1.09,side*2.95,8.1,.14,.11);
        for(let i=-3;i<=3;i++) part(bridge,'cube',wood,i*1.21,.57,side*2.95,.13,1.14,.14);
        blockers.push([x,z+side*2.95,4.0,.22]);
      }
    }
    for(let z=-64;z<=64;z+=2.8){
      if(jakartaBridges.some(([,bridgeZ])=>Math.abs(bridgeZ-z)<4.4))continue;
      const x=16.5-Math.sin(z*.068)*2.1;
      for(const side of [-1,1]){
        const bank=x+side*3.25,y=land.height(bank,z);
        part(group,'cube','#a77b64',bank,y-.21,z,.29,.45,2.95,0,-.12*Math.cos(z*.068));
        if(Math.round(z)%3===0)lantern(group,bank+side*.18,y+.48,z,.34,'#f9b887');
      }
    }
    for(const z of [-42,-30,-10,10,31,43])boat(frame(group,16.5-Math.sin(z*.068)*2.1,southeastSea,z,.06),false);
  }
  if(realm==='jakartacity'||realm==='trail-spice-boat-corner'){
    const city=realm==='jakartacity',survey=routeMaps[realm];
    const canalX=z=>city?16.5-Math.sin(z*.068)*2.1:survey.side*(18+Math.sin(z*.09)*2.1);
    const courier=frame(scene,0,southeastSea,0);
    boat(courier,false);
    courier.scale.setScalar(1.34);
    part(courier,'cube','#cc794b',-.21,.47,.77,.32,.28,.40);
    part(courier,'cube','#e3b764',.19,.47,.69,.34,.28,.42);
    const floats=city?[-11,13].map((z,i)=>{
      const float=frame(scene,canalX(z)+(i?1.52:-1.52),southeastSea,z);
      boat(float,false);
      part(float,'cube',i?'#62c6ab':'#e6855a',0,1.04,0,1.26,.08,1.24);
      return float;
    }):[];
    const departureStage=city?3:2;
    const startingZ=city?14:4,endingZ=city?58:Math.min(35,rz-4);
    let began=null;
    updates.push((time,step,clock)=>{
      if(step>=departureStage&&began===null)began=time;
      const trip=began===null?0:Math.min(1,(time-began)/17);
      const z=lerp(startingZ,endingZ,trip);
      courier.position.set(canalX(z),southeastSea+.035*Math.sin(time*1.6),z);
      courier.rotation.y=Math.atan2(canalX(z+1)-canalX(z),1);
      courier.visible=trip<1;
      floats.forEach((float,i)=>{
        float.visible=clock>=5.6&&clock<12.5;
        float.position.y=southeastSea+Math.sin(time+i)*.032;
      });
    });
  }
  if(style==='harbor'){
    for(const [x,z,yaw] of [[46,-13,.09],[-95,24,-.43],[52,-19,1.25],[42,-4,.64]])
      boat(frame(group,x,southeastSea,z,yaw),true);
  }

  if(!route){
    const rand=seeded([...realm].reduce((seed,letter)=>Math.imul(seed,31)+letter.charCodeAt(0),437));
    const occupied=[];
    for(let i=0;i<Math.round(110+rx*rz/142);i++){
      const a=rand()*Math.PI*2,r=.19+rand()*.61,x=Math.cos(a)*r*rx,z=Math.sin(a)*r*rz;
      const nearTrail=land.road(x,z)<4.4;
      if(!land.walkable(x,z)||nearTrail||Math.hypot(x,z)<19||!clearScenery(x,z,3.2)||
        occupied.some(([px,pz])=>Math.hypot(x-px,z-pz)<4.7)) continue;
      const root=frame(group,x,land.height(x,z),z,a);
      const stone=style==='ridge'||i%4===0;
      if(stone){
        const s=.45+rand()*(style==='ridge'?2.23:1.06);
        part(root,'low',i%2?shade:beachColors[i%3],0,s*.43,0,s,s*.62,s*.83,0,rand());
        blockers.push([x,z,s*.82]);
      }else{
        root.scale.setScalar(.60+rand()*.32);
        if(style==='garden') cap(root,1.55,i%2?trim:'#e2a565',light);
        else tree(root,style,i%2?1:-1);
        blockers.push([x,z,style==='garden'?.63:.53]);
      }
      occupied.push([x,z]);
    }
  }
  return updates.length?(time,state)=>updates.forEach(update=>update(time,state.southeastLife?.activities[realm]??0,state.time)):null;
}
