import * as T from 'three';
import {branch,part,material} from './models.js';

export const bossProfiles={
  'deep-firewatch':{kind:'dragon',revision:1,name:'Cinderwing, the Furnace Dragon',hp:204,damage:24,range:5.2,windup:1.04,cooldown:1.50,reward:'honeySkin',hoard:'Cinderwing’s Hoard'},
  'deep-starfoam':{kind:'hydra',revision:1,name:'Nerissa, the Three-Tide Hydra',hp:228,damage:21,range:4.7,windup:.97,cooldown:1.35,reward:'tideSkin',hoard:'Nerissa’s Tidal Hoard'}
};

export function bossStrike(boss,position,enemy,enraged){
  const angle=Math.atan2(position.x-enemy.x,position.z-enemy.z);
  if(boss.kind==='dragon'){
    const reach=4.75+(enraged?.80:0);
    return [{x:enemy.x+Math.sin(angle)*reach*.53,z:enemy.z+Math.cos(angle)*reach*.53,angle,reach,width:1.75}];
  }
  const spread=enraged?1.95:1.65,radius=enraged?1.62:1.38;
  return [-1,0,1].map(side=>({
    x:position.x+Math.cos(angle)*spread*side,z:position.z-Math.sin(angle)*spread*side,radius
  }));
}

export function bossHit(strikes,position){
  return strikes.some(({x,z,angle,reach,width,radius})=>{
    const dx=position.x-x,dz=position.z-z;
    if(radius) return Math.hypot(dx,dz)<radius;
    const c=Math.cos(angle),s=Math.sin(angle);
    return Math.abs(dx*c-dz*s)<width*.5&&Math.abs(dx*s+dz*c)<reach*.5;
  });
}

const colors={
  dragon:['#592b3a','#9d3441','#cc7c42','#ffe391','#f9d1a6'],
  hydra:['#24448e','#2160b2','#489ed6','#d2f3ff','#e9f8ff']
};
function fin(parent,color,points){
  const shape=new T.Shape();
  points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const mesh=new T.Mesh(new T.ShapeGeometry(shape),material(color,{side:T.DoubleSide}));
  parent.add(mesh);mesh.castShadow=true;return mesh;
}

export function bossArt(root,kind){
  const [ink,scales,trim,eyes,bone]=colors[kind];
  const hydra=kind==='hydra',headGroups=[],wings=[];
  root.userData.bossKind=kind;
  part(root,'fine',scales,0,.71,-.25,.78,.62,.94);
  part(root,'fine',trim,0,.48,.42,.48,.34,.50);
  for(const s of [-1,1]) for(const z of [-.66,.35]){
    part(root,'fine',scales,s*.52,.31,z,.29,.45,.32,0,s*.23,s*-.17);
    part(root,'fine',ink,s*.54,.115,z+.145,.30,.15,.35);
    for(let i=0;i<3;i++)part(root,'cone',bone,s*.54+(i-1)*.12,.126,z+.405,.052,.11,.050,Math.PI*.50);
  }
  const tail=[[0,.53,-.75],[.20,.46,-1.23],[.55,.47,-1.59],[.83,.63,-1.81],[.91,.79,-1.87]];
  for(let i=1;i<tail.length;i++)branch(root,i%2?scales:ink,tail[i-1],tail[i],.24-i*.039,.63);
  part(root,'diamond',trim,.94,.84,-1.88,.124,.24,.086,0,0,-.27);
  for(let i=0;i<5;i++)part(root,'cone',ink,0,1.27-i*.04,.29-i*.28,.104,.235-i*.02,.10,-.27);
  for(const s of hydra?[-1,0,1]:[0]){
    const neck=new T.Group();root.add(neck);
    neck.position.set(s*.41,.87,.23);
    neck.rotation.z=-s*.18;
    const height=hydra?(s?1.20:1.53):1.02;
    const points=[[0,0,0],[s*.23,.37,.14],[s*.51,height*.71,.23],[s*.64,height,hydra?.48:.73]];
    for(let i=1;i<points.length;i++){
      branch(neck,scales,points[i-1],points[i],.255-i*.036,.88);
      const [x,y,z]=points[i];
      part(neck,'fine',scales,x,y,z,.222-i*.020,.26,.191);
      if(i<3)part(neck,'fine',trim,x,y-.06,z+.146,.15,.17,.074);
    }
    const head=new T.Group();head.name=hydra?'Hydra head '+(s+2):'Dragon head';
    neck.add(head);head.position.set(...points[3]);head.rotation.y=s*.18;
    headGroups.push(neck);
    part(head,'fine',scales,0,.05,.06,.33,.31,.36);
    part(head,'fine',ink,0,-.106,.266,.281,.146,.299);
    part(head,'fine',scales,0,-.028,hydra?.324:.36,.296,.147,hydra?.289:.336);
    for(const side of [-1,1]){
      part(head,'fine',ink,side*.237,.122,.266,.087,.103,.071);
      part(head,'fine',eyes,side*.25,.138,.304,.049,.060,.038);
      part(head,'fine','#182b54',side*.253,.146,.337,.016,.045,.013);
      part(head,'sphere',ink,side*.116,.031,.573,.034,.023,.023);
      part(head,'cone',bone,side*.144,-.121,.465,.039,.110,.041,0,0,Math.PI);
      part(head,'cone',hydra?trim:bone,side*.198,.313,-.05,.094,hydra?.36:.52,.094,-.49,0,side*-.6);
      if(hydra){
        const frill=fin(head,ink,[[0,0],[.15,.22],[.31,.27],[.27,.09],[.39,-.06],[.24,-.17],[.05,-.10]]);
        frill.position.set(side*.20,.09,-.10);frill.scale.x=side;
      }
    }
    part(head,'diamond',trim,0,.29,.228,.080,.102,.056);
  }
  if(!hydra)for(const side of [-1,1]){
    const wing=new T.Group();root.add(wing);wings.push(wing);
    wing.position.set(side*.39,1.04,-.37);wing.scale.x=side;
    const outline=[[0,0],[.49,.64],[1.44,.81],[1.27,.28],[1.16,-.25],[.82,-.075],[.58,-.38],[.28,-.19],[0,-.25]];
    const membrane=fin(wing,'#b74558',outline);membrane.rotation.x=-.35;
    for(const [x,y] of [outline[2],outline[4],outline[6],outline[7]])branch(wing,ink,[0,0,.025],[x,y*Math.cos(.35),-y*Math.sin(.35)+.025],.045,.39);
    part(wing,'cone',bone,.52,.65,-.19,.065,.201,.068,0,0,-.43);
  }
  return (time,enemy)=>{
    for(const [i,neck] of headGroups.entries()){
      neck.rotation.x=Math.sin(time*2.9+i*.94)*.09+(enemy?.windup?-.20:0);
      neck.rotation.y=Math.sin(time*1.35+i)*.15;
    }
    wings.forEach((wing,i)=>{wing.rotation.z=(i===0?-1:1)*(.18+Math.sin(time*4)*.21+(enemy?.windup?.35:0));});
  };
}
