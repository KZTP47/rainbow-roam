import * as T from 'three';
import {branch,material,part} from './models.js';
import {vowbellChurches,vowbellPlaces} from './vowbell.js';

const gold='#f5b952',gilt='#a96b36',marble='#ffe7be',shadow='#963d73';
const palettes={
  garden:{wall:'#f9ba9d',trim:'#ffe1ad',shade:'#bc6988',base:'#c06b79',roof:['#a71f5a','#c43272','#e15586'],glass:['#f75180','#ffb960','#da62bc','#ff7e98','#7158bb']},
  glass:{wall:'#dfc7ec',trim:'#ffdfb4',shade:'#9669b2',base:'#886ca6',roof:['#51388a','#7046a8','#8e59b9'],glass:['#6a79ec','#5bdcc9','#ee61c5','#ffc365','#9c64e4']}
};
const panes=new Map();
const box=(g,color,x,y,z,w,h,d)=>part(g,'cube',color,x,y,z,w,h,d);
const tau=Math.PI*2;

function luminous(color){
  if(!panes.has(color))panes.set(color,material(color,{emissive:color,emissiveIntensity:.39,roughness:.48,side:T.DoubleSide}));
  return panes.get(color);
}

function topOfArch(half,spring,rise,gothic=false,count=24){
  return Array.from({length:count+1},(_,i)=>{
    const u=i/count*2-1;
    return [half*u,spring+rise*Math.sqrt(Math.max(0,1-u*u))*(gothic?1-.56*Math.abs(u):1)];
  });
}

function polygon(group,points,materialOrColor,z,depth=0){
  const shape=new T.Shape();
  for(const [index,[x,y]] of points.entries())index?shape.lineTo(x,y):shape.moveTo(x,y);
  shape.closePath();
  const mesh=new T.Mesh(depth?new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}):new T.ShapeGeometry(shape),
    typeof materialOrColor==='string'?material(materialOrColor):materialOrColor);
  mesh.position.z=z;mesh.castShadow=depth>0;mesh.receiveShadow=depth>0;group.add(mesh);
  return mesh;
}

function trimArch(group,half,spring,rise,z,tint,gothic,width=.11){
  const arch=topOfArch(half,spring,rise,gothic);
  for(const s of [-1,1])branch(group,tint,[s*half,0,z],[s*half,spring,z],width);
  for(let i=1;i<arch.length;i++)branch(group,tint,[...arch[i-1],z],[...arch[i],z],width);
  return arch;
}

function rosette(group,x,y,z,r,colors){
  const wheel=new T.Group();wheel.position.set(x,y,z);group.add(wheel);
  const lead='#502b59';
  const circle=new T.Mesh(new T.CircleGeometry(r,44),luminous(lead));
  wheel.add(circle);
  for(let i=0;i<12;i++){
    const a=i/12*tau,left=a-.108,right=a+.108;
    polygon(wheel,[[0,0],[Math.cos(left)*r*.58,Math.sin(left)*r*.58],
      [Math.cos(a)*r*.91,Math.sin(a)*r*.91],[Math.cos(right)*r*.58,Math.sin(right)*r*.58]],
    luminous(colors[i%colors.length]),.014);
    const b=a+tau/24;
    polygon(wheel,[[Math.cos(b-.10)*r*.49,Math.sin(b-.10)*r*.49],
      [Math.cos(b)*r*.86,Math.sin(b)*r*.86],[Math.cos(b+.10)*r*.49,Math.sin(b+.10)*r*.49]],
    luminous(colors[(i+2)%colors.length]),.024);
    part(wheel,'soft',gold,Math.cos(a)*r*1.04,Math.sin(a)*r*1.04,.018,r*.053,r*.053,.030);
  }
  const rim=new T.TorusGeometry(r,r*.062,9,44);
  const ring=new T.Mesh(rim,material(gold));ring.position.z=.035;wheel.add(ring);
  part(wheel,'diamond',luminous('#ffda85'),0,0,.045,r*.22,r*.23,r*.071);
}

function lancet(group,x,y,z,width,height,colors,gothic,yaw=0){
  const frame=new T.Group();frame.position.set(x,y,z);frame.rotation.y=yaw;group.add(frame);
  const half=width*.5,spring=height*.61,rise=height-spring;
  const points=[[-half,0],[half,0],...topOfArch(half,spring,rise,gothic).toReversed()];
  polygon(frame,points,luminous('#6c3e71'),0);
  const bands=[.10,.33,.57];
  for(const [i,t] of bands.entries()){
    const dy=height*t,span=half*(i===2?.33:.44),pieceHeight=height*.142;
    for(const s of [-1,1]){
      polygon(frame,[[s*half*.49-span,dy],[s*half*.49,dy-pieceHeight],
        [s*half*.49+span,dy],[s*half*.49,dy+pieceHeight]],luminous(colors[(i+(s>0?2:0))%colors.length]),.012);
    }
  }
  const dy=height*.74,r=half*.30;
  polygon(frame,[[0,dy-r],[r,dy],[0,dy+r],[-r,dy]],luminous(colors[3]),.017);
  trimArch(frame,half,spring,rise,.041,gold,gothic,.046);
  branch(frame,marble,[-half-.08,0,.042],[half+.08,0,.042],.060);
  branch(frame,gold,[0,0,.041],[0,spring+.15,.041],.028);
}

function roof(group,plan,palette){
  const span=plan.half+.53,front=plan.front+.45,back=plan.back-.56;
  const rise=plan.roof-plan.wall,len=Math.hypot(span,rise);
  const depth=front-back,middle=(front+back)*.5,angle=Math.atan2(rise,span);
  for(const side of [-1,1]){
    part(group,'cube',palette.roof[0],side*span*.50,plan.wall+rise*.50,middle,len+.24,.17,depth,0,0,-side*angle);
    for(let i=0;i<8;i++){
      const t=(i+.52)/8,xx=side*span*t,yy=plan.roof-rise*t+.135;
      const count=21;
      for(let j=0;j<count;j++){
        const zz=back+(j+.50+(i%2?.13:-.13))*depth/count;
        const color=palette.roof[(i+Math.floor(j/3))%3];
        part(group,'cube',color,xx,yy,zz,len*.139,.062,depth/count*.93,0,0,-side*angle);
      }
    }
    for(const z of [back,front]){
      branch(group,marble,[side*span,plan.wall+.052,z],[0,plan.roof+.10,z],.085);
      branch(group,gilt,[side*span,plan.wall-.098,z],[0,plan.roof-.065,z],.055);
    }
    box(group,palette.trim,side*span,plan.wall-.045,middle,.18,.19,depth+.07);
  }
  branch(group,gold,[0,plan.roof+.17,back],[0,plan.roof+.17,front],.083);
  for(const z of [back,middle,front])part(group,'diamond',gold,0,plan.roof+.42,z,.14,.40,.14);
}

function tower(group,x,z,top,tint,topTint,paired){
  const width=paired?1.90:2.05;
  box(group,tint,x,top*.345,z,width,top*.69,width);
  box(group,marble,x,.20,z,width+.23,.40,width+.22);
  for(const s of [-1,1])for(const v of [-1,1]){
    box(group,marble,x+s*width*.464,top*.33,z+v*width*.462,.14,top*.66,.14);
  }
  for(let i=1;i<=4;i++){
    box(group,i===4?gold:marble,x,top*i*.123,z+width*.50+.018,width*.74,.050,.065);
  }
  part(group,'diamond',luminous('#ffcf7e'),x,top*.55,z+width*.50+.050,.19,.27,.11);
  box(group,gold,x,top*.68,z,width+.15,.13,width+.15);
  const chamber=top*.23;
  for(const a of [-1,1])for(const b of [-1,1]){
    box(group,tint,x+a*width*.43,top*.81,z+b*width*.43,.24,chamber,.24);
    box(group,marble,x+a*width*.43,top*.91,z+b*width*.43,.35,.17,.35);
  }
  part(group,'cyl','#e9a23c',x,top*.785,z,.39,chamber*.59,.39);
  part(group,'cyl','#ffcb63',x,top*.719,z,.49,.115,.49);
  part(group,'sphere',gilt,x,top*.697,z,.109,.115,.10);
  box(group,marble,x,top*.925,z,width+.18,.17,width+.18);
  part(group,'cone',topTint,x,top+1.11,z,width*.72,2.38,width*.72,0,Math.PI/4);
  part(group,'cyl',gold,x,top+2.36,z,.052,.30,.052);
  part(group,'diamond','#fff0ad',x,top+2.68,z,.19,.38,.19);
}

function cornices(group,plan,palette,gothic){
  const span=plan.half,depth=plan.front-plan.back,mid=(plan.front+plan.back)*.50;
  for(const side of [-1,1]){
    box(group,palette.wall,side*(span-.087),plan.wall*.5,mid,.142,plan.wall,depth+.07);
    box(group,palette.wall,side*span,.64,mid,.35,1.28,depth);
    box(group,palette.wall,side*span,plan.wall-.40,mid,.36,.83,depth);
    box(group,palette.base,side*span,.21,mid,.48,.41,depth+.07);
    box(group,palette.trim,side*span,1.24,mid,.48,.12,depth+.03);
    box(group,palette.trim,side*span,plan.wall-.09,mid,.51,.19,depth+.05);
    const panesAcross=gothic?4:3,bay=depth/panesAcross;
    for(let index=0;index<=panesAcross;index++){
      const zz=plan.back+bay*index;
      box(group,palette.wall,side*span,plan.wall*.50,zz,.42,plan.wall,.43);
      box(group,palette.shade,side*(span+.24),plan.wall*.25,zz,.55,plan.wall*.50,.49);
      box(group,palette.trim,side*(span+.27),plan.wall*.49,zz,.58,.13,.56);
      if(index===panesAcross)continue;
      const height=plan.wall-2.26,center=zz+bay*.5;
      lancet(group,side*span,1.29,center,bay*.62,height,palette.glass,gothic,side*Math.PI/2);
      lancet(group,side*(span-.19),1.29,center,bay*.62,height,palette.glass,gothic,-side*Math.PI/2);
      part(group,'diamond',gold,side*(span+.21),plan.wall-.53,center,.094,.17,.15);
    }
  }
}

function facade(group,plan,palette,gothic){
  const width=plan.half,front=plan.front,back=plan.back;
  const spring=gothic?3.29:2.76,rise=plan.opening-spring;
  const arch=topOfArch(plan.door,spring,rise,gothic);
  polygon(group,[[-width,0],[-width,plan.wall],[0,plan.roof],[width,plan.wall],[width,0],
    [plan.door,0],...arch.toReversed(),[-plan.door,0]],palette.wall,front-.23,.24);
  polygon(group,[[-width,0],[-width,plan.wall],[0,plan.roof],[width,plan.wall],[width,0]],palette.wall,back,.25);
  for(const side of [-1,1]){
    const wide=width-plan.door;
    box(group,palette.base,side*(plan.door+wide*.5),.19,front+.10,wide,.39,.39);
    box(group,palette.trim,side*(plan.door+.32),.58,front+.22,.31,1.14,.42);
    box(group,palette.shade,side*(width-.14),plan.wall*.52,front+.07,.29,plan.wall,.41);
    box(group,palette.trim,side*(plan.door+wide*.5),plan.wall+.01,front+.15,wide,.19,.25);
    lancet(group,side*(plan.door+(gothic?1.12:1.40)),1.58,front+.046,gothic?.86:.78,gothic?2.16:1.75,palette.glass,gothic);
    lancet(group,side*2.52,1.26,back+.287,.96,gothic?2.80:2.13,palette.glass,gothic);
    for(let row=0;row<8;row++){
      const y=.53+row*.43;
      const inset=side*(width-.64),mid=side*(width-1.10);
      box(group,row%3===0?palette.trim:palette.shade,inset,y,front+.025,row%2===0?.85:.58,.071,.069);
      if(row<2)box(group,palette.trim,mid-side*.46,y,front+.032,1.35,.055,.071);
    }
    const pilaster=side*(plan.door+2.42);
    box(group,palette.trim,pilaster,plan.wall*.46,front+.08,.20,plan.wall*.78,.24);
    box(group,palette.base,pilaster,.47,front+.15,.38,.30,.34);
    part(group,'diamond',gold,pilaster,plan.wall*.90,front+.20,.20,.27,.12);
    for(let i=0;i<3;i++){
      const px=side*(1.21+i*.58),py=plan.roof-(1.14+i*.23);
      part(group,'diamond',i%2===0?palette.trim:gold,px,py,front+.06,.14,.21,.068);
      branch(group,palette.trim,[px,py-.16,front+.037],[px,py-.32,front+.037],.03);
    }
  }
  for(const [offset,color,girth] of [[.13,palette.trim,.12],[.36,palette.shade,.096],[.55,marble,.11]]){
    trimArch(group,plan.door+offset,spring+offset*.22,rise+offset*.74,front+.18,color,gothic,girth);
  }
  for(let i=1;i<arch.length;i+=2){
    const [x,y]=arch[i];
    part(group,'diamond',i%4===1?gold:marble,x*1.16,y+.14,front+.311,.106,.122,.084,0,0,-x*.29);
  }
  rosette(group,0,gothic?5.67:4.91,front+.061,gothic?.77:.51,palette.glass);
  rosette(group,0,gothic?4.47:3.88,back+.309,gothic?1.20:.95,palette.glass);
  const sillDepth=2.22;
  box(group,palette.trim,0,.025,front+.64,plan.door*2+.70,.068,sillDepth);
  box(group,gold,0,.066,front+.25,plan.door*2-.08,.025,.095);
  for(const x of [-1,1])part(group,'diamond',luminous('#ffd975'),x*(plan.door+.75),2.72,front+.36,.17,.24,.14);
}

function naveRibs(group,plan,palette,gothic){
  const width=plan.half-.27,spring=plan.wall-.37,rise=plan.roof-spring-.28;
  for(const z of [-3.88,-.80,2.50]){
    const arch=topOfArch(width,spring,rise,gothic,14);
    for(const s of [-1,1]){
      box(group,palette.shade,s*width,1.93,z,.10,3.8,.22);
      box(group,palette.trim,s*width,spring-.32,z,.23,.26,.38);
    }
    for(let i=1;i<arch.length;i++){
      const [x0,y0]=arch[i-1],[x1,y1]=arch[i];
      const clampToRoof=(x,y)=>Math.min(y,plan.roof-(plan.roof-plan.wall)*Math.abs(x)/plan.half-.20);
      branch(group,palette.trim,[x0,clampToRoof(x0,y0),z],[x1,clampToRoof(x1,y1),z],.077);
    }
    part(group,'diamond',gold,0,plan.roof-.41,z,.112,.23,.10);
  }
}

export function vowAltar(group,x,y,z,theme){
  const palette=palettes[theme];
  for(const [height,width,depth] of [[.065,4.52,1.90],[.130,4.12,1.55]]){
    box(group,palette.trim,x,y+height,z,width,.121,depth);
  }
  box(group,palette.shade,x,y+.51,z,2.58,.65,.84);
  box(group,palette.trim,x,y+.88,z,2.75,.15,.98);
  box(group,theme==='glass'?'#6c53a7':'#ce5085',x,y+.70,z+.423,1.04,.34,.06);
  part(group,'diamond',gold,x,y+.72,z+.486,.12,.17,.053);
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const xx=x+s*(.64+i*.20),height=.20+i*.058;
    part(group,'cyl',gilt,xx,y+.984,z,.091,.065,.091);
    part(group,'cyl','#fff2c7',xx,y+1.02+height*.5,z,.039,height,.039);
    part(group,'diamond',luminous('#fff09f'),xx,y+1.06+height,z,.052,.101,.053);
  }
}

export function vowbellCeremonyBackdrop(group,theme){
  const palette=palettes[theme],gothic=theme==='glass',z=-4.85;
  const width=4.35,rise=gothic?1.87:1.55;
  polygon(group,[[-width,0],[-width,3.8],...topOfArch(width,3.8,rise,gothic),
    [width,0]],palette.wall,z-.27,.24);
  for(const s of [-1,1]){
    box(group,palette.shade,s*(width-.16),1.87,z,.31,3.73,.27);
    box(group,palette.trim,s*(width-.16),3.24,z+.065,.47,.23,.27);
    lancet(group,s*2.85,1.14,z+.014,.94,2.13,palette.glass,gothic);
  }
  trimArch(group,width,3.8,rise,z+.018,palette.trim,gothic,.12);
  rosette(group,0,3.67,z+.04,.93,palette.glass);
  vowAltar(group,0,0,z+1.02,theme);
}

export function drawVowbellChurch(art,scene,id,ground,solid){
  const place=vowbellPlaces[id],plan=vowbellChurches[id],{theme,x,z}=place,gothic=theme==='glass';
  const palette=palettes[theme],group=new T.Group();
  group.position.set(x,ground,z);art.add(group);
  const depth=plan.front-plan.back,center=(plan.front+plan.back)*.5;
  box(group,palette.trim,0,.046,center,plan.half*2-.18,.089,depth+.04);
  for(const s of [-1,1]){
    for(let i=0;i<26;i++){
      const zz=plan.back+.28+i*(depth-.51)/25;
      part(group,'cube',palette.shade,s*(plan.half-.54),.097,zz,.296,.012,.296,0,Math.PI/4);
    }
  }
  cornices(group,plan,palette,gothic);
  facade(group,plan,palette,gothic);
  roof(group,plan,palette);
  naveRibs(group,plan,palette,gothic);
  const towers=gothic?[[-4.53,5.25],[4.53,5.25]]:[[3.99,4.18]];
  for(const [xx,zz] of towers){
    tower(group,xx,zz,gothic?7.20:6.16,palette.shade,palette.roof[1],gothic);
    solid(x+xx,z+zz,1.04,1.04);
  }
  for(const side of [-1,1]){
    const width=plan.half-plan.door;
    solid(x+side*(plan.door+width*.50),z+plan.front,width*.50,.27);
    solid(x+side*plan.half,z+center,.44,depth*.5);
  }
  solid(x,z+plan.back,plan.half,.24);
  vowAltar(group,0,0,-4.75,theme);
  solid(x,z-4.75,1.41,.63);

  for(const side of [-1,1]){
    for(const zz of [3.65,.12,-3.3]){
      const px=side*(plan.half-.25);
      part(group,'cyl',gilt,px,1.94,zz,.062,.36,.062);
      part(group,'diamond',luminous(gothic?'#ffd282':'#ffbca2'),px,2.26,zz,.135,.27,.15);
      part(group,'cyl',gold,px,2.51,zz,.09,.07,.09);
    }
  }
  const glow=new T.PointLight(gothic?'#edd3f6':'#ffe0b9',18,12,2);
  glow.position.set(x,ground+3.7,z-2.2);scene.add(glow);
  const porch=new T.PointLight(gothic?'#f1e8ff':'#ffe3bd',19,9.5,2);
  porch.position.set(x,ground+3.3,z+plan.front+3.1);scene.add(porch);

  return [
    {x:x-plan.door-.47,y:ground+2.76,z:z+plan.front+.42},
    {x:x+plan.door+.47,y:ground+2.76,z:z+plan.front+.42},
    {x,y:ground+plan.opening+.67,z:z+plan.front+.37},
    {x,y:ground+plan.roof+.40,z:z+plan.front+.43},
    {x:x-2.2,y:ground+1.55,z:z-3.60},
    {x:x+2.2,y:ground+1.60,z:z-3.61},
    {x,y:ground+3.15,z:z+plan.back+.41},
    ...towers.map(([a,b])=>({x:x+a,y:ground+(gothic?9.81:8.77),z:z+b+.27}))
  ];
}
