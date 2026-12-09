import {Group,MathUtils} from 'three';
import {branch,material,part} from './models.js';

const cedar='#854d34',beam='#493337',brass='#e6ac47',plaster='#f7d99d',slate='#566675';
const water='#4cb7c0',pearl='#fff2dd',red='#cb463f',blue='#257e98';
const box=(group,color,x,y,z,w,h,d)=>part(group,'cube',color,x,y,z,w,h,d);
const post=(group,color,x,y,z,r,h)=>part(group,'cyl',color,x,y,z,r,h,r);
const stand=(group,x,z,height)=>{const base=new Group();group.add(base);base.position.set(x,height,z);return base;};

function pennant(group,color,x,y,z,length){
  const flag=stand(group,x,z,y);
  box(flag,color,length*.41,0,0,length,.57,.055);
  part(flag,'cube',pearl,length*.47,0,.03,.13,.57,.02);
  return flag;
}

function signals({site,moving,block}){
  post(site,beam,-1.45,1.31,-.85,.13,2.7);
  post(site,beam,1.45,1.31,-.85,.13,2.7);
  box(site,red,0,2.64,-.85,3.8,.22,1.25);
  box(site,cedar,0,.59,-.60,2.45,.16,.78);
  for(const x of [-.94,.94])box(site,beam,x,.29,-.65,.16,.58,.67);
  post(site,beam,.5,2.27,-.88,.085,4.52);
  const flag=pennant(moving,red,.55,2.9,-.85,1.34);
  block(-1.45,-.85,.17);block(1.45,-.85,.17);block(0,-.60,1.23,.39);
  return (time,step)=>{
    flag.position.y=step?4.30:2.9;
    flag.rotation.y=Math.sin(time*2.7)*.23;
  };
}

function foamlatch({site,moving,block,terrain,x,z}){
  for(let i=0;i<5;i++){
    const r=2.58-i*.23,y=i*1.52;
    part(site,'cyl',i%2?plaster:pearl,0,y+.76,0,r,1.52,r);
    part(site,'cyl',slate,0,y+1.50,0,r+.18,.12,r+.18);
    for(let n=0;n<6;n++){
      const a=n*Math.PI/3,px=Math.sin(a)*r,pz=Math.cos(a)*r;
      part(site,'cube',blue,px,y+.91,pz,.37,.62,.14,0,a);
    }
  }
  post(site,beam,0,8.22,0,1.23,1.21);
  const glow=material('#ffe999',{emissive:'#ffbe56',emissiveIntensity:.20});
  const lamp=part(moving,'sphere',glow,0,8.66,0,.91,.89,.91);
  part(site,'cone',red,0,10.03,0,2.15,1.75,2.15);
  block(0,0,2.65);
  for(let i=0;i<=15;i++){
    const theta=Math.PI*(.03+i*.105);
    const dx=Math.cos(theta)*(4.7+i*.23),dz=Math.sin(theta)*(4.7+i*.23);
    const y=terrain.height(x+dx,z+dz)-site.position.y;
    post(site,pearl,dx,y+.33,dz,.12,.65);
    if(i===15) continue;
    const next=theta+Math.PI*.105;
    const nx=Math.cos(next)*(4.93+i*.23),nz=Math.sin(next)*(4.93+i*.23);
    const ny=terrain.height(x+nx,z+nz)-site.position.y;
    branch(site,cedar,[dx,y+.53,dz],[nx,ny+.53,nz],.052);
  }
  const marker=pennant(moving,blue,-.25,8.95,1.2,1.6);
  return (time,step)=>{
    glow.emissiveIntensity=step?1.45+Math.sin(time*3)*.28:.16;
    lamp.rotation.y=time*.62;
    marker.rotation.y=Math.sin(time*2.4)*.36;
    marker.visible=Boolean(step);
  };
}

function pipwheel({site,moving,block}){
  for(const x of [-3.34,-1.10]){
    box(site,cedar,x,1.35,-1.32,.22,2.74,.34);
    block(x,-1.32,.27);
  }
  const wheel=stand(moving,-2.16,-1.31,1.84);
  const ring=part(wheel,'cyl',cedar,0,0,0,.26,.81,.26,0,0,Math.PI*.5);
  ring.castShadow=true;
  for(let i=0;i<12;i++){
    const vane=new Group(),angle=i*Math.PI/6;wheel.add(vane);vane.rotation.x=angle;
    box(vane,cedar,0,1.56,0,.94,.18,.51);
    box(vane,beam,0,.79,0,.15,1.42,.16);
    branch(wheel,cedar,[0,Math.cos(angle)*1.62,Math.sin(angle)*1.62],
      [0,Math.cos(angle+Math.PI/6)*1.62,Math.sin(angle+Math.PI/6)*1.62],.10);
  }
  for(const x of [-3.35,-1.05,1.24,3.46]){
    box(site,slate,x,.17,.77,.31,.33,5.60);
    box(site,slate,x,.17,-1.96,.29,.33,.31);
  }
  for(const x of [-2.2,.10,2.35]){
    box(site,'#738e98',x,.04,.78,2.02,.08,5.30);
    box(site,cedar,x,.42,-.47,1.9,.18,.21);
  }
  const channels=[-2.2,.10,2.35].map(x=>box(moving,water,x,.105,.76,1.95,.025,5.26));
  const ripples=Array.from({length:9},(_,i)=>box(moving,pearl,-2.2+Math.floor(i/3)*2.28,.13,-1+(i%3)*1.53,.61,.02,.039));
  return (time,step)=>{
    wheel.rotation.x=time*(step?.85:.19);
    channels.forEach((f,i)=>{f.visible=i<1+step;});
    ripples.forEach((r,i)=>{
      r.visible=Math.floor(i/3)<1+step;
      r.position.z=-1.85+((time*(step?.93:.22)+(i%3)*1.74)%5.1);
    });
  };
}

function ciderPress({site,moving,block}){
  box(site,cedar,0,.15,-.26,7.2,.30,4.9);
  for(const x of [-2.45,2.45]){
    box(site,beam,x,2.45,-.55,.47,4.8,.58);
    box(site,cedar,x,1.08,-.55,.65,2.38,.88);
    block(x,-.55,.38);
    for(let i=0;i<3;i++){
      const z=1.0+i*.52;
      box(site,cedar,x+(x<0?-1:1)*.86,.46,z,.86,.54,.67);
      part(site,'sphere',i%2?brass:red,x+(x<0?-1:1)*.86,.77,z,.21,.17,.26);
    }
  }
  box(site,beam,0,4.63,-.55,5.64,.52,.68);
  post(site,cedar,0,.6,-.55,1.48,1.20);
  post(site,brass,0,.88,-.55,1.50,.09);
  const presser=stand(moving,0,-.55,0);
  post(presser,slate,0,3.25,0,.16,2.48);
  post(presser,cedar,0,1.83,0,1.39,.24);
  const liquid=post(moving,'#f5a64c',0,.54,1.03,.095,.47);
  const cup=part(site,'cyl',cedar,0,.31,1.04,.38,.28,.36);
  cup.castShadow=true;
  block(0,-.55,1.46);
  return (time,step)=>{
    presser.position.y=step?-.42+.13*Math.cos(time*2.2):0;
    liquid.visible=step>1;
    liquid.position.y=.54+Math.sin(time*6)*.075;
  };
}

function windfallBarn({site,moving,block,terrain,x,z}){
  const roof=material('#ba573f',{transparent:true,opacity:.76,depthWrite:false,roughness:.92});
  for(const side of [-1,1]){
    box(site,cedar,side*5.2,2.55,0,.30,5.02,9.3);
    box(site,beam,side*5.27,4.93,0,.43,.37,9.79);
    box(site,plaster,side*3.94,1.98,4.54,2.97,3.96,.32);
    part(site,'cube',roof,side*2.69,5.52,0,6.69,.27,10.53,0,0,-side*.29);
    block(side*5.2,0,.20,4.70);
    block(side*3.94,4.54,1.49,.20);
  }
  box(site,cedar,0,2.56,-4.55,10.6,5.12,.28);
  box(site,beam,0,4.32,4.54,10.6,.59,.22);
  block(0,-4.55,5.29,.17);
  // Follow the terrain's accessible interior incline to the hayloft.
  for(let i=0;i<25;i++){
    const dz=4.36-i*.36;
    for(let iBoard=0;iBoard<8;iBoard++){
      const dx=(iBoard-3.5)*1.25;
      const top=Math.max(...[-.64,0,.64].flatMap(side=>[-.21,0,.21].map(end=>
        terrain.height(x+dx+side,z+dz+end))))-site.position.y;
      box(site,i%4===0?'#b98a5c':'#aa754b',dx,top+.11,dz,1.26,.20,.385);
    }
  }
  for(const dx of [-3.75,3.75]){
    for(let i=0;i<3;i++){
      const dz=2.3-i*2.71,dy=terrain.height(x+dx,z+dz)-site.position.y;
      box(site,'#e2af55',dx,dy+.48,dz,1.35,.93,1.18);
      block(dx,dz,.69,.61);
    }
  }
  const fruit=[-1.10,-.62,-.13,.37,1.12].map((dx,i)=>part(moving,'low',i%2?red:brass,dx,0,0,.15,.13,.14));
  const pantry=material('#ffe7aa',{emissive:'#ffbc52',emissiveIntensity:.64});
  const lamp=part(moving,'sphere',pantry,0,4.84,-3.93,.36,.33,.35);
  return (time,step)=>{
    fruit.forEach((apple,i)=>{
      apple.position.z=3.85-(time*.54+i*.52)%6.8;
      apple.position.y=terrain.height(x+apple.position.x,z+apple.position.z)-site.position.y+.25;
      apple.rotation.x=time*1.5;
    });
    lamp.visible=step>1;
  };
}

function glassLoom({site,moving,block,terrain,x,z}){
  const glass=material('#78e9eb',{roughness:.29,emissive:'#42b6cd',emissiveIntensity:.42});
  for(const dx of [-3.92,3.92]){
    post(site,cedar,dx,2.02,-.25,.25,4.08);
    part(site,'diamond',glass,dx,4.28,-.25,.40,.48,.40);
    block(dx,-.25,.28);
  }
  box(site,beam,0,4.0,-.25,8.14,.31,.31);
  box(site,beam,0,1.28,-.25,7.46,.22,.28);
  const ribbons=Array.from({length:17},(_,i)=>{
    const x=(i-8)*.385,color=['#ad94ec','#f2a4d5','#89cfd5'][i%3];
    return box(moving,color,x,2.59,-.25,.22,2.37,.042);
  });
  const shuttle=part(moving,'diamond',glass,0,2.13,-.04,.42,.18,.18);
  const crossings=[-1,1].map(side=>{
    const panels=[];
    for(let i=0;i<18;i++){
      const localX=side*(2.63+i*.492),localZ=side*1.72;
      const dy=terrain.height(x+localX,z+localZ)-site.position.y;
      const panel=box(moving,i%3===0?glass:side<0?'#ab88e9':'#f0a6ce',localX,dy+.16,localZ,.51,.19,1.58);
      panels.push(panel);
      if(i%5!==0)continue;
      const outside=localZ+side*.78;
      post(site,cedar,localX,dy+.63,outside,.06,1.0);
    }
    return panels;
  });
  return (time,step)=>{
    shuttle.position.x=Math.sin(time*(step?2.45:1.04))*3.23;
    ribbons.forEach((strip,i)=>{
      const ribbon=step>0,dy=Math.sin(time*1.9+i*.73);
      strip.rotation.x=ribbon?Math.PI/2+dy*.14:dy*.12;
      strip.position.y=ribbon?1.41+(i%3)*.04:2.59;
      strip.position.z=ribbon?(i%2?.54:-.54):-.25;
    });
    crossings.forEach((panels,i)=>panels.forEach((panel,index)=>{
      panel.visible=step>0&&i===(step-1)%2;
      panel.rotation.x=Math.sin(time*1.42+index*.20)*.048;
    }));
  };
}

function steepHoist({site,moving,block}){
  for(const dx of [-3.30,3.30])for(const dz of [-2,1.60]){
    box(site,beam,dx,2.81,dz,.39,5.62,.39);
    block(dx,dz,.30);
  }
  for(const dz of [-2,1.60]){
    box(site,cedar,0,5.57,dz,7.6,.38,.39);
    branch(site,cedar,[-3.35,3.55,dz],[-1.40,5.54,dz],.12);
    branch(site,cedar,[3.35,3.55,dz],[1.40,5.54,dz],.12);
  }
  const cart=stand(moving,0,-.16,.71);
  box(cart,cedar,0,0,0,2.78,.26,1.48);
  for(const dz of [-.69,.69])box(cart,cedar,0,.49,dz,2.77,.68,.17);
  for(const dx of [-1.25,1.25])box(cart,cedar,dx,.49,0,.17,.68,1.39);
  for(let i=0;i<5;i++)part(cart,'low',i%2?slate:'#9c5e40',(i-2)*.38,.37,.16,.35,.27,.39);
  const cable=post(moving,beam,0,3.76,-.15,.048,3.8);
  return (time,step)=>{
    const lift=step?Math.min(step,2)*1.35:0;
    cart.position.y=.7+lift+Math.sin(time*1.22)*.07;
    cable.position.y=(5.43+cart.position.y)*.5;
    cable.scale.y=5.43-cart.position.y;
  };
}

function dryDock({site,moving,block}){
  for(const side of [-1,1]){
    box(site,'#9b8a73',side*6.63,.24,0,1.24,.5,10.7);
    box(site,beam,side*4.85,.16,-1.1,.22,.33,6.92);
    for(const z of [-4.3,-1.1,2.15,4.56]){
      post(site,cedar,side*6.9,.54,z,.15,1.1);
      block(side*6.9,z,.19);
    }
  }
  box(site,cedar,0,.07,4.9,13.2,.20,1.86);
  const ship=stand(moving,0,-1.04,.34);
  const hull=part(ship,'low','#b36543',0,0,0,1.65,.55,3.55);
  hull.rotation.y=Math.PI;
  box(ship,cedar,0,.35,-.3,2.78,.30,4.98);
  post(ship,cedar,0,2.68,-.18,.13,4.65);
  const yard=stand(ship,0,-.18,3.95);
  box(yard,beam,0,0,0,3.58,.13,.13);
  box(yard,pearl,.53,-1.12,0,2.31,2.14,.061);
  const basin=box(moving,water,0,.021,-.45,11.67,.031,9.13);
  const gate=box(moving,beam,0,.35,-5.30,11.76,.70,.41);
  let bearingIn=null,previous=0;
  return (time,step,clock)=>{
    const tide=clock>=17||clock<5;
    basin.visible=tide||step>0;
    ship.position.y=basin.visible?.66+Math.sin(time*1.64)*.065:.34;
    if(step>1&&previous<=1)bearingIn=time>0?time:-20;
    const approach=step>1?Math.min(1,(time-bearingIn)/7):0;
    const tied=approach*approach*(3-2*approach);
    ship.position.x=2.7*tied;
    ship.position.z=-1.04+1.5*tied;
    ship.rotation.y=-.37*tied;
    previous=step;
    gate.position.y=basin.visible?.09:.35;
    yard.rotation.y=Math.sin(time*.82)*.15;
  };
}

function duneRig({site,moving,block}){
  const poles=[-7.5,-2.5,2.5,7.5],sails=[];
  for(const x of poles){
    const height=4.2+Math.abs(x)*.25;
    post(site,cedar,x,height*.50,0,.19,height);
    box(site,plaster,x,.17,0,.68,.34,1.31);
    block(x,0,.32);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*5,y=3.24+i%2*.52;
    const canvas=stand(moving,x,0,y);
    for(let n=0;n<6;n++)box(canvas,n%4===0?'#f8d3a2':red,(n-2.5)*.81,0,.05,.79,2.29,.061);
    const radius=4.2+Math.abs(x)*.05;
    branch(site,beam,[x-2.50,radius,0],[x+2.50,radius,0],.07);
    sails.push(canvas);
  }
  return (time,step)=>sails.forEach((sail,index)=>{
    sail.rotation.x=Math.sin(time*1.9+index*.8)*.076;
    sail.children.forEach((panel,n)=>{panel.position.z=Math.sin(time*3+n*.5+index)*(.13+(step?.05:0));});
  });
}

function reefNursery({site,moving,block}){
  const colors=['#ea668b','#ed8c92','#e9a1a5','#f7a686'];
  for(const side of [-1,1]) for(let i=0;i<5;i++){
    const x=side*(4.6-.23*i),z=(i-2)*1.61,height=1.0+(i%3)*.51;
    box(site,'#cf7789',x,.18,z,1.63,.37,1.47);
    for(let n=0;n<4;n++){
      const a=(n-1.5)*.54;
      branch(site,colors[(i+n)%colors.length],[x,.22,z],[x+Math.sin(a),height+i%2*.30,z+Math.cos(a)*.24],.10,.66);
    }
    block(x,z,.51);
  }
  const pool=box(moving,water,0,.07,0,4.32,.08,6.45);
  const spark=box(moving,pearl,0,.13,0,1.25,.04,.055);
  return (time,step)=>{
    pool.scale.z=step?6.45:3.60;
    spark.position.z=Math.sin(time*1.48)*pool.scale.z*.45;
  };
}

function saltArches({site,moving,block}){
  for(const x of [-5.9,0,5.9]){
    for(const z of [-2.40,2.40]){
      box(site,pearl,x,1.00,z,1.08,2.00,1.31);
      box(site,'#c9cadb',x,.25,z,1.36,.50,1.60);
      block(x,z,.62,.68);
    }
    for(let i=0;i<12;i++){
      const a=(i+.5)*Math.PI/12;
      part(site,'cube',i%3?'#ece8dc':pearl,x,1.69+Math.sin(a)*2.34,Math.cos(a)*2.34,1.0,.62,.71,-a,0,0);
    }
  }
  const glint=box(moving,'#caeef0',0,.055,0,14.4,.046,3.8);
  return (time,step)=>{
    glint.scale.z=(step?3.9:3.3)+Math.sin(time*.74)*.15;
  };
}

function orchardTerraces({site,moving,block}){
  for(const x of [-6.25,0,6.25]){
    box(site,'#99633c',x,.035,0,4.85,.04,9.3);
    for(const z of [-3.04,0,3.04]){
      post(site,cedar,x,.85,z,.13,1.7);
      part(site,'low',z?'#779d36':'#91b640',x,1.95,z,1.35,.67,1.16);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*.4;
        part(site,'sphere',i%2?'#e79f34':red,x+Math.sin(a)*.95,1.86+i%2*.38,z+Math.cos(a)*.85,.17,.16,.17);
      }
      block(x,z,.19);
    }
  }
  const stream=box(moving,water,3.11,.064,0,.45,.04,9.35);
  return (time,step)=>{
    stream.visible=Boolean(step)||Math.sin(time*.5)>-.5;
  };
}

function capHall({site,moving,block}){
  for(const side of [-1,1]){
    const x=side*3.41,z=side*.75;
    post(site,plaster,x,2.94,z,.48,5.9);
    part(site,'low',side<0?'#db7861':'#af5274',x,5.65,z,4.73,.65,4.52);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7;
      part(site,'sphere',plaster,x+Math.cos(a)*2.78,6.17,z+Math.sin(a)*2.69,.45,.14,.51);
    }
    box(site,cedar,x,.55,z+1.6,4.10,1.10,.52);
    block(x,z,.49);block(x,z+1.6,2.06,.27);
  }
  const steamMat=material('#ffe0bd',{transparent:true,opacity:.38,depthWrite:false,roughness:1});
  const steam=Array.from({length:6},(_,i)=>part(moving,'low',steamMat,0,0,0,.42,.26,.38));
  return (time,step)=>steam.forEach((p,i)=>{
    p.position.set((i<3?-3.41:3.41)+Math.sin(time+i)*.30,1.6+(time*(step?.61:.38)+i*.86)%2.64,i<3?.98:2.32);
  });
}

function canopyLanterns({site,moving,block}){
  const lamps=[];
  for(const x of [-6.9,6.9]){
    post(site,cedar,x,1.5,-1.23,.73,10);
    part(site,'low','#448a63',x,6.5,-1.23,2.05,1.53,2.82);
    block(x,-1.38,.73);
  }
  for(let i=0;i<25;i++){
    const x=(i-12)*.59,y=8.48+Math.abs(x)*.045-site.position.y;
    box(site,cedar,x,y-.09,0,.60,.19,1.54);
    if(i%4===0){
      post(site,cedar,x,y+.51,-.66,.08,.91);
      lamps.push(part(moving,'sphere',material('#ffcfac',{emissive:'#ffac68',emissiveIntensity:.57}),x,y+.98,-.73,.23,.31,.23));
    }
  }
  return (time,step)=>lamps.forEach((lamp,i)=>{
    lamp.position.x=(i*4-12)*.59+Math.sin(time*1.87+i)*.072;
    lamp.material.emissiveIntensity=step?1.31:.56;
  });
}

function rootGallery({site,moving,block}){
  for(const z of [-2.88,-.39,2.05]){
    const arch=[[-5.20,0,z],[-4.0,2.99,z-.29],[-1.85,4.5,z+.02],[.50,4.21,z-.12],[3.32,2.80,z+.15],[5.43,.2,z]];
    for(let i=1;i<arch.length;i++)branch(site,i%2?cedar:beam,arch[i-1],arch[i],.45-(i%3)*.064);
    block(-5.2,z,.49);block(5.43,z,.49);
  }
  const glow=material('#ab7bf5',{emissive:'#945ff0',emissiveIntensity:.93});
  const motes=Array.from({length:12},()=>part(moving,'sphere',glow,0,0,0,.096,.117,.090));
  return (time,step)=>motes.forEach((m,i)=>{
    const z=(i%4-1.5)*1.52;
    m.position.set(Math.sin(time*(step?2.36:1.55)+i)*2.9,2.04+Math.cos(time*2.7+i)*.88,z);
  });
}

const builders={'flag-terrace':signals,foamlatch,'pipwheel':pipwheel,'honey-press':ciderPress,
  'windfall-barn':windfallBarn,'glass-loom':glassLoom,'steep-hoist':steepHoist,'dry-dock':dryDock,
  'dune-rig':duneRig,'reef-nursery':reefNursery,'salt-arches':saltArches,'orchard-terraces':orchardTerraces,
  'cap-hall':capHall,'canopy-lanterns':canopyLanterns,'root-gallery':rootGallery};

export function mountSoutheastLandmark(kind,group,scene,x,z,terrain,blockers){
  const build=builders[kind];
  if(!build)return null;
  const height=terrain.height(x,z),site=stand(group,x,z,height),moving=stand(scene,x,z,height);
  const block=(dx,dz,...extent)=>blockers.push([x+dx,z+dz,...extent]);
  return build({site,moving,block,terrain,x,z});
}
