import * as T from 'three';
import {paintJewel} from './jewel-art.js';
import {jewelMetals,jewelsById} from './jewelry.js';
import {branch,material,part} from './models.js';

// Head anchors are local to the animated head, and hand anchors to the animated arm.
const humanFit={
  ear:[.239,-.101,.061],crown:[.222,.204,.230],comb:[-.164,.193,.225],
  neck:[.135,1.435,.157],chest:[.151,1.290,.159],
  wrist:[0,-.418,.018,.069,.074],ring:[-.019,-.552,.044,.040,.038]
};
const fits=[
  humanFit,humanFit,humanFit,
  {ear:[.484,.235,.171],crown:[.278,.332,.265],comb:[-.230,.337,.263],
    neck:[.248,1.159,.375],chest:[.219,.960,.343],
    wrist:[.067,-.307,.009,.155,.142],ring:[-.067,-.414,.066,.094,.094]},
  {ear:[.445,.029,.207],crown:[.270,.410,.231],comb:[-.239,.400,.234],
    neck:[.203,1.063,.270],chest:[.168,.889,.265],
    wrist:[.061,-.300,.005,.093,.092],ring:[-.075,-.391,.014,.063,.071]},
  {...humanFit,neck:[.146,1.448,.153],chest:[.166,1.302,.168]}
];
const plaque=new T.PlaneGeometry(1,1);
const motifs=new Map();
const TAU=Math.PI*2;
const weddingBandGeometry=new T.TorusGeometry(1,.087,10,40).rotateX(Math.PI/2);
const weddingInlayGeometry=new T.TorusGeometry(1,.035,8,40).rotateX(Math.PI/2);
const ringRose=material('#e8a07b',{metalness:.56,roughness:.28,emissive:'#975a42',emissiveIntensity:.31});
const ringPale=material('#ffdaa8',{metalness:.45,roughness:.24,emissive:'#99672e',emissiveIntensity:.42});
const ringSilver=material('#fff3e8',{metalness:.40,roughness:.25,emissive:'#b0929e',emissiveIntensity:.36});
const ringPink=material('#fa6ba9',{metalness:.26,roughness:.26,emissive:'#b23779',emissiveIntensity:.54});
const ringGem=material('#ffdcee',{metalness:.22,roughness:.30,emissive:'#e775af',emissiveIntensity:.44});
const ringGlint=new T.MeshBasicMaterial({color:'#fff8dd',transparent:true,opacity:.91});
const weddingFits=[
  [.014,-.525,.022,.063,.050,1],
  [.014,-.525,.022,.063,.050,1],
  [.014,-.525,.022,.063,.050,1],
  [.092,-.443,.032,.123,.110,1.43],
  [.090,-.368,.008,.077,.075,1.14],
  [.014,-.525,.022,.063,.050,1],
];
function crest(root,jewel,x,y,z,width,angle=0){
  if(!motifs.has(jewel.id)){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=144;
    paintJewel(canvas,jewel,true);
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    motifs.set(jewel.id,new T.MeshBasicMaterial({map:texture,alphaTest:.16,side:T.DoubleSide,toneMapped:false}));
  }
  const mesh=new T.Mesh(plaque,motifs.get(jewel.id));
  mesh.userData.wornJewelry=true;
  mesh.position.set(x,y,z);mesh.scale.set(width,width,1);mesh.rotation.y=angle;
  root.add(mesh);
}
function curve(root,metal,points,radius){
  for(let i=1;i<points.length;i++) branch(root,metal,points[i-1],points[i],radius);
}
function armBand(root,metal,[cx,y,z,rx,rz],thickness){
  const points=Array.from({length:25},(_,i)=>{
    const a=TAU*i/24;
    return [cx+rx*Math.sin(a),y,z+rz*Math.cos(a)];
  });
  curve(root,metal,points,thickness);
}
function necklace(avatar,jewel,fit,metal,garmentDepth){
  const [radius,y,z]=fit.neck;
  const width=radius*(jewel.mount==='bib'?1.15:1);
  const fall=jewel.mount==='torque'?.07:jewel.mount==='bib'?.14:.18;
  const front=z+garmentDepth;
  const points=Array.from({length:25},(_,i)=>{
    const a=TAU*i/24,c=Math.cos(a);
    return [Math.sin(a)*width,y-Math.max(0,c)*fall,c*(c>0?front:z*.68)];
  });
  curve(avatar.model,metal,points,jewel.mount==='torque'?.012:.007);
  crest(avatar.model,jewel,0,y-fall-.039,front+.013,radius>.18?.144:.116);
  if(['bib','stations','y'].includes(jewel.mount))for(const side of [-1,1]){
    crest(avatar.model,jewel,side*width*.70,y-fall*.70,front*.84,.074,side*.44);
  }
}
function earrings(avatar,jewel,fit,metal){
  const [x,y,z]=fit.ear;
  for(const side of [-1,1]){
    const stud=jewel.mount==='stud',long=jewel.mount==='chandelier';
    const drop=stud?0:long?.082:.057;
    const root=avatar.head;
    part(root,'sphere',metal,x*side,y,z,.014,.015,.013);
    if(drop) branch(root,metal,[x*side,y,z],[(x+.009)*side,y-drop,z+.013],.006);
    crest(root,jewel,(x+.011)*side,y-drop,z+.022,long?.105:stud?.067:.093,side*.46);
  }
}
function headpiece(avatar,jewel,fit,metal,comb,stacked){
  const [x,y,z]=comb?fit.comb:fit.crown;
  if(comb){
    const height=y+(stacked?.051:0),depth=z+(stacked?.018:0);
    for(let i=0;i<5;i++){
      const dx=(i-2)*.018;
      branch(avatar.head,metal,[x+dx,height,depth],[x+dx-.018,height-.052,depth-.021],.006);
    }
    crest(avatar.head,jewel,x,height+.009,depth+.019,.125,-.48);
    return;
  }
  const points=Array.from({length:17},(_,i)=>{
    const a=(i-8)*.16;
    return [x*Math.sin(a),y+.025*Math.cos(a),z*Math.cos(a)];
  });
  curve(avatar.head,metal,points,.011);
  for(const n of [-2,-1,0,1,2]){
    const a=n*.36;
    const horizontal=x*Math.sin(a),depth=z*Math.cos(a);
    const stoneHeight=y+(n===0?.080:.060);
    branch(avatar.head,metal,[horizontal,y+.025*Math.cos(a),depth],[horizontal,stoneHeight-.009,depth+.011],.006);
    crest(avatar.head,jewel,horizontal,stoneHeight,depth+.013,n===0?.121:.078,a);
  }
}

function attachWeddingBand(avatar,morph){
  const [x,y,z,rx,rz,size]=weddingFits[morph]??weddingFits[0];
  const root=new T.Group();
  root.name='worn-wedding-band';
  root.position.set(x,y,z);
  avatar.arms[1].add(root);
  const belt=new T.Mesh(weddingBandGeometry,ringRose);
  belt.scale.set(rx,.082*size,rz);
  root.add(belt);
  for(const s of [-1,1]){
    const trim=new T.Mesh(weddingInlayGeometry,s===1?ringPale:ringSilver);
    trim.scale.set(rx*1.012,.076*size,rz*1.012);
    trim.position.y=s*.005*size;
    root.add(trim);
  }
  for(const side of [-1,1])for(let i=1;i<=3;i++){
    const a=side*i*.24;
    const dot=.006*size;
    part(root,'diamond',ringSilver,rx*Math.sin(a),.002,rz*Math.cos(a)+.002,dot,dot,dot);
  }
  part(root,'fine',ringPale,0,0,rz+.007,.023*size,.023*size,.012*size);
  for(let i=0;i<5;i++){
    const a=i/5*TAU;
    part(root,'diamond',i%2===0?ringGem:ringSilver,Math.sin(a)*.016*size,-Math.cos(a)*.016*size,rz+.020*size,
      .008*size,.012*size,.006*size,0,0,a);
  }
  const gem=part(root,'diamond',ringPink,0,0,rz+.023*size,.015*size,.015*size,.011*size,0,0,Math.PI/4);
  gem.name='worn-wedding-sapphire';
  const twinkles=[[-.023,.014],[.017,-.018]].map(([xx,yy])=>{
    const sparkle=new T.Group();
    sparkle.position.set(xx*size,yy*size,rz+.036*size);root.add(sparkle);
    part(sparkle,'diamond',ringGlint,0,0,0,.002,.013,.002).castShadow=false;
    part(sparkle,'diamond',ringGlint,0,0,0,.009,.002,.002).castShadow=false;
    return sparkle;
  });
  const clothEffect=avatar.garmentEffect;
  const calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
  avatar.garmentEffect=time=>{
    clothEffect?.(time);
    for(const [i,sparkle] of twinkles.entries()){
      const pulse=calm?.45:Math.max(0,Math.cos(time*2.7+i*2.07))**8;
      sparkle.scale.setScalar(size*(.14+pulse));
      sparkle.visible=pulse>.06;
    }
  };
}

export function wearJewels(avatar,look,equipped){
  const fit=fits[look.morph]??humanFit;
  const garmentDepth=avatar.garmentPin?Math.max(.022,avatar.garmentPin[2]-fit.chest[2]+.008):0;
  for(const [kind,id] of Object.entries(equipped)){
    const jewel=jewelsById[id];
    if(!jewel||jewel.kind!==kind) continue;
    const metal=jewelMetals[jewel.metal][3];
    switch(kind){
      case 'necklace': necklace(avatar,jewel,fit,metal,garmentDepth);break;
      case 'earrings': earrings(avatar,jewel,fit,metal);break;
      case 'ring':
      case 'bracelet': {
        const isRing=kind==='ring',arm=avatar.arms[isRing?0:1];
        const [x,y,z,rx,rz]=fit[isRing?'ring':'wrist'];
        armBand(arm,metal,[x,y,z,rx,rz],isRing?.008:.011);
        crest(arm,jewel,x,y,z+rz+.015,isRing?.080:.109);
        if(!isRing&&jewel.mount==='stations')for(const side of [-1,1])
          crest(arm,jewel,x+side*rx*.70,y,z+rz*.80,.065,side*.55);
        break;
      }
      case 'brooch': {
        const [x,y,z]=avatar.garmentPin??fit.chest;
        crest(avatar.model,jewel,-Math.abs(x),y,z+.036,.144,-.20);
        break;
      }
      case 'tiara': headpiece(avatar,jewel,fit,metal,false,false);break;
      case 'comb': headpiece(avatar,jewel,fit,metal,true,Boolean(equipped.tiara));break;
    }
  }
  if(look.weddingRing===true)attachWeddingBand(avatar,look.morph);
  return avatar;
}
