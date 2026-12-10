import * as T from 'three';
import {part,branch,person,material} from './models.js';
import {batchStatic,sky} from './landscape.js';
import {seeded} from './map-data.js';
import {vowbellBounds,vowbellPlaces,vowbellPaths,vowbellLanterns,vowbellChurches} from './vowbell.js';
import {drawVowbellChurch} from './vowbell-venues.js';
import {vowbellEffects} from './vowbell-effects.js';

const cream='#ffe5af',stone='#dfaa8e',wood='#61354f',pink='#e8449c',gold='#f3b841';
const leaf='#278b5b';
const petals=['#ff7abe','#f54d9d','#a258da','#ffe1a0'];
const petalAccents=['#ffc338','#ff6d9d','#9e67eb','#f74e78','#6f76df'];
const blossomColors=['#ed3ba5','#ff70b6','#f52d85','#a744cc','#f889c5'];
const ta=Math.PI*2;
const smooth=T.MathUtils.smoothstep;
const coast=(x,z)=>Math.hypot(x/69,z/62)+.026*Math.sin(x*.19+z*.10)+.03*Math.cos(z*.27);
const harborCove=(x,z)=>1-smooth(Math.hypot((Math.abs(x-30)-5.25)/3.65,(z-48.15)/8),.49,1);
const levelSites=['vowbellPavilion','vowbellPromenade','vowbellSweets','vowbellPortraits','vowbellOverlook']
  .map(id=>vowbellPlaces[id]);

export function vowbellTerrain(places){
  const relief=(x,z)=>{
    const r=coast(x,z);
    const hills=smooth(Math.abs(x),22,56)*(.38+.24*Math.cos(x*.17+z*.24));
    const headland=smooth(-z,34,52)*(.50+.15*Math.sin(x*.14));
    return T.MathUtils.lerp(1.48+hills+headland,-1.7,smooth(r,.84,1.10));
  };
  const levels=levelSites.map(({x,z})=>[x,z,relief(x,z)]);
  const height=(x,z)=>{
    let ground=relief(x,z);
    for(const [px,pz,level] of levels){
      const gap=Math.max(Math.abs(x-px),Math.abs(z-pz));
      if(gap<9)ground=T.MathUtils.lerp(level,ground,smooth(gap,6.45,9));
    }
    return T.MathUtils.lerp(ground,-.62,harborCove(x,z));
  };
  return {places,height,level:()=>1.48,waterLine:.43,walkable:(x,z)=>height(x,z)>.64};
}

function box(g,color,x,y,z,width,height,depth){
  return part(g,'cube',color,x,y,z,width,height,depth);
}

function slab(g,color,x,y,z,width,depth){
  box(g,color,x,y+.012,z,width,.064,depth);
}

function label(g,text,x,y,z,width=3.0,direction=1){
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=112;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#68264c';ctx.fillRect(0,0,512,112);
  ctx.strokeStyle='#ffcb73';ctx.lineWidth=7;ctx.strokeRect(7,7,498,98);
  ctx.fillStyle='#fff0dc';ctx.font='bold 46px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,256,57,478);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.PlaneGeometry(width,width*112/512),new T.MeshBasicMaterial({map}));
  board.position.set(x,y,z);board.rotation.y=direction<0?Math.PI:0;board.name='vowbell sign';g.add(board);
  box(g,wood,x,y,z-direction*.045,width,width*112/512,.082);
}

function bunch(g,x,y,z,scale,tint){
  for(let i=0;i<5;i++){
    const a=ta*i/5;
    part(g,'soft',tint,x+Math.cos(a)*scale*.42,y+Math.sin(a)*scale*.40,z,.44*scale,.36*scale,.27*scale,0,0,a);
  }
  part(g,'sphere',gold,x,y,z+scale*.21,.24*scale,.24*scale,.175*scale);
}

function stemFlower(g,x,y,z,size,tint,lean=1){
  branch(g,'#377b45',[x,y,z],[x+.09*size*lean,y+.55*size,z],.020*size,.52);
  for(const s of [-1,1])part(g,'soft',s<0?'#64b73e':'#279353',x+s*.083*size,y+(.23+.09*s)*size,z,.142*size,.040*size,.065*size,0,s*.42,s*.50);
  bunch(g,x+.09*size*lean,y+.61*size,z,.123*size,tint);
  part(g,'sphere','#ffc663',x+.09*size*lean,y+.65*size,z,.035*size,.036*size,.036*size);
}

function fern(g,x,y,z,s,index){
  for(let branchIndex=0;branchIndex<5;branchIndex++){
    const a=branchIndex*1.257+index*.8,dx=Math.sin(a)*s,dz=Math.cos(a)*s;
    const top=[x+dx*.53,y+s*.58,z+dz*.53];
    branch(g,leaf,[x,y,z],top,.017*s);
    for(let i=0;i<4;i++){
      const d=(i+1)/6;
      for(const side of [-1,1]){
        part(g,'soft',(i+branchIndex)%3===0?'#62b43d':'#3aa14d',
          x+dx*d+Math.cos(a)*side*s*.11,y+s*(.13+d*.63),z+dz*d-Math.sin(a)*side*s*.11,
          s*.15*(1-d*.5),.035*s,s*.080,0,-a+side*.37,side*.44);
      }
    }
  }
}

function roseRail(g,x,y,z,scale=1){
  part(g,'cyl',cream,x,y+.55*scale,z,.082*scale,1.1*scale,.082*scale);
  part(g,'soft',leaf,x,y+.91*scale,z,.42*scale,.23*scale,.32*scale);
  bunch(g,x,y+1.05*scale,z,.29*scale,petals[1]);
}

function lamp(g,x,y,z,size=1){
  part(g,'cyl',wood,x,y+.72*size,z,.058*size,1.44*size,.058*size);
  part(g,'cyl',wood,x,y+.10*size,z,.16*size,.20*size,.16*size);
  for(const h of [.20,.39,1.37,1.48,1.83]){
    const r=h<1?.105:.19;
    part(g,'cyl',gold,x,y+h*size,z,r*size,.059*size,r*size);
  }
  box(g,'#ffb955',x,y+1.67*size,z,.27*size,.34*size,.27*size);
  for(const a of [-1,1])for(const b of [-1,1]){
    box(g,wood,x+a*.135*size,y+1.67*size,z+b*.135*size,.025*size,.35*size,.025*size);
  }
  part(g,'cone','#b71b72',x,y+1.95*size,z,.29*size,.30*size,.29*size,0,Math.PI/4);
  part(g,'diamond',gold,x,y+2.10*size,z,.068*size,.105*size,.068*size);
}

function blossomTree(g,x,y,z,size,index){
  branch(g,wood,[x,y,z],[x+.32*size,y+3.06*size,z-.15*size],.23*size,.66);
  for(let j=0;j<8;j++){
    const a=j*2.39996,x2=x+Math.sin(a)*size*(1.08+j%2*.25),z2=z+Math.cos(a)*size*.96;
    const top=y+(2.64+(j%3)*.52)*size;
    branch(g,wood,[x,y+1.64*size,z],[x2,top,z2],.09*size,.43);
    const tint=blossomColors[(index+j)%blossomColors.length];
    part(g,'fine',tint,x2,top+.30*size,z2,1.11*size,.79*size,.96*size,0,a,.13);
    for(let k=0;k<3;k++){
      const xx=x2+(k-1)*.52*size, zz=z2+Math.cos(a+k)*.62*size;
      part(g,'soft',blossomColors[(index+j+k+2)%blossomColors.length],xx,top+size*(.15+k*.20),zz,.62*size,.45*size,.65*size,0,a+k,.18);
      if(j%2===0)bunch(g,xx,top+size*(.20+k*.20),zz+.43*size,.104*size,petals[(k+j)%4]);
    }
  }
  for(let i=0;i<4;i++){
    const angle=i*ta/4;
    branch(g,wood,[x,y+.24*size,z],[x+Math.sin(angle)*.45*size,y+.035,z+Math.cos(angle)*.45*size],.079*size,.38);
  }
}

function bunting(g,x,y,z,width,tint=petals){
  let point;
  for(let i=0;i<=12;i++){
    const t=i/12,xx=x+(t-.5)*width,yy=y-Math.sin(t*Math.PI)*.52;
    if(point)branch(g,gold,point,[xx,yy,z],.018,.98);
    if(i>0&&i<12)part(g,'diamond',tint[i%tint.length],xx,yy-.20,z,.24,.31,.043,0,0,.12*Math.sin(i));
    point=[xx,yy,z];
  }
}

function floralArch(g,x,y,z,width,height,glass=false){
  const primary=glass?'#c5bbeb':cream;
  for(const s of [-1,1]){
    box(g,stone,x+s*width,y+.08,z,.67,.16,.68);
    part(g,'cyl',primary,x+s*width,y+height*.31,z,.105,height*.62,.105);
  }
  let last;
  for(let i=0;i<=24;i++){
    const a=i/24*Math.PI,xx=x+width*Math.cos(a),yy=y+height*.62+height*.38*Math.sin(a);
    if(last)branch(g,primary,last,[xx,yy,z],.12);
    if(i%2===0){
      part(g,'soft',leaf,xx,yy,z+.055,.33,.23,.21,0,0,a);
      bunch(g,xx,yy+.075,z+.28,i%4===0?.34:.24,petals[(i/2)%4]);
    }
    last=[xx,yy,z];
  }
}

function bench(g,x,y,z){
  box(g,'#bb5a55',x,y+.44,z,2.1,.12,.48);
  box(g,'#e39768',x,y+.77,z-.23,2.1,.34,.11);
  box(g,cream,x,y+.926,z-.24,2.14,.073,.15);
  for(const s of [-1,1]){
    box(g,wood,x+s*.73,y+.20,z,.13,.43,.40);
    box(g,gold,x+s*.94,y+.58,z,.12,.075,.49);
    part(g,'cyl',accentSeat,x+s*.94,y+.51,z+.18,.042,.20,.042);
  }
}
const accentSeat='#9f3c58';

function planter(g,x,y,z,tint){
  box(g,'#ca735a',x,y+.20,z,2.1,.42,.90);
  box(g,cream,x,y+.39,z,2.17,.085,.95);
  for(const s of [-1,1])box(g,'#9b4860',x+s*.91,y+.14,z+.457,.073,.27,.030);
  for(let i=0;i<5;i++){
    const dx=(i-2)*.38;
    part(g,'soft',leaf,x+dx,y+.52,z-.05,.32,.23,.33);
    stemFlower(g,x+dx,y+.41,z+.10,.72+(i%2)*.25,tint[i%tint.length],i%2?1:-1);
    bunch(g,x+dx+.10,y+.63,z+.30,.14,tint[(i+1)%tint.length]);
  }
}

function windowBox(g,x,y,z,tint,front=1){
  box(g,'#713859',x,y,z,1.44,.95,.15);
  box(g,'#32548a',x,y,z+front*.089,1.14,.72,.034);
  for(const s of [-1,1]){
    box(g,tint,x+s*.31,y+.019,z+front*.11,.41,.58,.020);
    box(g,'#ffb762',x+s*.79,y,z+front*.042,.23,.86,.077);
  }
  box(g,cream,x,y,z+front*.14,.06,.75,.05);
  box(g,cream,x,y+.10,z+front*.14,1.19,.055,.05);
  box(g,gold,x,y-.48,z+front*.17,1.52,.11,.39);
}

const roofTiles={
  vowbellRings:['#94395f','#b84e77','#c66b74'],
  vowbellAtelier:['#ce2573','#ec3789','#f9659f'],
  vowbellSalon:['#703fa9','#8850be','#a865d4'],
  vowbellStudio:['#087f9a','#24a6be','#52c1c6'],
  vowbellGifts:['#a93d56','#d8535d','#ec7669'],
  vowbellSweets:['#ac3870','#df5196','#ff79b1']
};
const emblemRing=new T.TorusGeometry(1,.098,8,36);
function goldRing(g,x,y,z,r,rotation=0){
  const ring=new T.Mesh(emblemRing,material(gold));
  ring.position.set(x,y,z);ring.scale.setScalar(r);ring.rotation.z=rotation;
  g.add(ring);
}

function gableRoof(g,x,y,z,half,depth,rise,colors){
  const slope=Math.atan2(rise,half);
  for(const side of [-1,1]){
    part(g,'cube',colors[0],x+side*half*.52,y+rise*.48,z,
      Math.hypot(half,rise)*1.10,.18,depth,0,0,-side*slope);
    for(let row=0;row<5;row++){
      const step=(row+.52)/5;
      for(let col=0;col<8;col++){
        part(g,'cube',colors[(row*2+col)%colors.length],x+side*half*step,y+rise*(1-step)+.133,
          z+(col-3.5)*depth*.121,Math.hypot(half,rise)*.224,.058,depth*.13,0,0,-side*slope);
      }
    }
    branch(g,cream,[x,y+rise+.06,z+depth*.509],[x+side*half*1.03,y+.019,z+depth*.509],.085);
  }
  branch(g,gold,[x,y+rise+.143,z-depth*.511],[x,y+rise+.143,z+depth*.511],.072);
  for(const s of [-1,1])part(g,'diamond',gold,x,y+rise+.205,z+s*depth*.49,.14,.29,.145);
}

export function vowStage(g,x,y,z,theme,block=()=>{}){
  const glass=theme==='glass',rug=glass?'#7265d1':'#df5395';
  slab(g,'#ffdeae',x,y,z,10.4,10.9);
  slab(g,rug,x,y+.033,z+1.1,2.24,8.4);
  for(const s of [-1,1]){
    box(g,gold,x+s*1.07,y+.069,z+1.1,.055,.012,8.39);
    box(g,'#e4ab83',x+s*5.12,y+.059,z,.116,.047,10.9);
    for(let i=0;i<5;i++){
      const tz=z+(i-2)*1.58;
      part(g,'cube',i%2===0?'#fac876':'#f093aa',x+s*1.81,y+.045,tz,.31,.016,.31,0,Math.PI/4);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const bz=z+1.0+i*1.52;
      bench(g,x+s*3.1,y+.035,bz);block(x+s*3.1,bz,1.14,.31);
      roseRail(g,x+s*1.43,y+.035,bz,.78);
      block(x+s*1.43,bz,.22,.21);
    }
    lamp(g,x+s*4.85,y,z+4.4,1.15);block(x+s*4.85,z+4.4,.31,.31);
    for(let i=0;i<7;i++){
      const xx=x+s*(3+i%3*.45),zz=z-3.1+(i%4)*.36;
      part(g,'soft',leaf,xx,y+.28,zz,.42,.29,.45);
      bunch(g,xx,y+.5,zz,.24,petals[i%4]);
      stemFlower(g,xx-.16,y,zz-.26,.98,petalAccents[(i+2)%5],s);
    }
  }
  floralArch(g,x,y,z-2.2,2.28,4.0,glass);
  block(x-2.28,z-2.2,.37,.38);block(x+2.28,z-2.2,.37,.38);
  bunting(g,x,y+3.46,z-3.68,8.80);
}

function boutique(g,x,y,z,tint,sign,id){
  const accent=roofTiles[id][0];
  slab(g,'#f3bb93',x,y,z,8.6,5.84);
  box(g,'#f2ba8b',x,y+1.66,z-1.72,7.25,3.32,1.85);
  box(g,'#f9d496',x,y+2.01,z-.827,6.91,2.41,.097);
  box(g,accent,x,y+.29,z-1.72,7.43,.58,1.97);
  box(g,tint,x,y+1.10,z+.02,5.3,.92,.72);
  box(g,stone,x,y+1.59,z+.02,5.53,.13,.95);
  box(g,cream,x,y+1.39,z+.40,5.26,.085,.05);
  for(let i=0;i<15;i++)box(g,accent,x+(i-7)*.352,y+.96,z+.394,.032,.48,.034);
  box(g,wood,x,y+2.93,z-.806,7.3,.16,.137);
  box(g,wood,x,y+3.28,z-1.72,7.65,.18,2.05);
  for(const s of [-1,1]){
    box(g,wood,x+s*3.54,y+1.57,z+.9,.15,3.10,.15);
    box(g,gold,x+s*3.54,y+.17,z+.9,.25,.25,.25);
    branch(g,wood,[x+s*3.54,y+2.42,z+.91],[x+s*2.89,y+3.15,z+.91],.069);
    for(const edge of [-.80,-2.62])box(g,wood,x+s*3.56,y+1.66,z+edge,.12,3.33,.16);
    windowBox(g,x+s*2.06,y+2.23,z-.755,tint);
    windowBox(g,x+s*2.40,y+1.91,z-2.689,tint,-1);
  }
  gableRoof(g,x,y+3.32,z-1.66,4.27,3.06,1.39,roofTiles[id]);
  box(g,accent,x,y+3.23,z+.09,7.93,.19,2.32);
  for(let i=0;i<12;i++){
    const shade=i%2?tint:'#ffe9b1',xx=x+(i-5.5)*.64;
    part(g,'cube',shade,xx,y+3.29,z+.47,.639,.13,2.11,.20);
    box(g,shade,xx,y+3.00,z+1.50,.637,.25,.105);
    part(g,'soft',shade,xx,y+2.88,z+1.545,.31,.16,.061);
  }
  label(g,sign,x,y+3.68,z+1.65,4.69);
  if(id==='vowbellRings'){
    goldRing(g,x-.19,y+2.22,z-.67,.33);goldRing(g,x+.21,y+2.17,z-.62,.28);
    for(const s of [-1,1]){
      box(g,'#8e345d',x+s*1.02,y+1.659,z+.07,.72,.11,.50);
      for(let i=0;i<3;i++)goldRing(g,x+s*1.02+(i-1)*.172,y+1.82,z+.14,.077);
    }
  }else if(id==='vowbellAtelier'){
    for(const s of [-1,1]){
      part(g,'cyl',gold,x+s*1.1,y+1.97,z-.26,.030,.62,.030);
      const cloth=s<0?'#f787bc':'#7641b2';
      part(g,'cone',cloth,x+s*1.1,y+2.08,z-.21,.24,.33,.13);
      part(g,'soft',cloth,x+s*1.1,y+2.29,z-.20,.15,.23,.09);
      box(g,cream,x+s*1.1,y+2.17,z-.11,.28,.044,.032);
    }
  }else if(id==='vowbellSweets'){
    displayCake(g,x-.89,y+1.66,z+.09,.60);
    displayCake(g,x+1.13,y+1.66,z+.27,.37);
    for(let i=0;i<5;i++){
      const xx=x-.34+i*.29;
      part(g,'cyl','#ce756b',xx,y+1.73,z+.24,.11,.14,.11);
      part(g,'soft',petals[i%4],xx,y+1.854,z+.24,.105,.087,.11);
    }
  }else{
    for(let i=0;i<8;i++){
      const offset=(i-3.5)*.32;
      box(g,['#dd427e','#7c4daf','#e87b45','#55a357'][i%4],x+offset,y+1.79+i%2*.055,z+.02,.235,.22+(i%2)*.14,.27);
      box(g,gold,x+offset,y+1.98+(i%2)*.059,z+.02,.055,.027,.29);
    }
  }
}

function displayCake(g,x,y,z,size){
  part(g,'cyl',gold,x,y+.087*size,z,size*.77,.17*size,size*.77);
  for(let tier=0;tier<3;tier++){
    const step=.23*tier,r=(.63-step)*size,base=y+(.24+tier*.33)*size;
    part(g,'cyl',petals[tier],x,base,z,r,.32*size,r);
    part(g,'cyl',cream,x,base+.126*size,z,r+.016,.080*size,r+.016);
    for(let i=0;i<12;i++){
      const a=i/12*ta;
      part(g,'soft',i%2?'#f9a5c3':'#fff4c9',x+r*Math.cos(a),base+.047*size,z+r*Math.sin(a),.046*size,.064*size,.046*size);
    }
  }
  goldRing(g,x-.10*size,y+1.22*size,z,.133*size,.31);
  goldRing(g,x+.10*size,y+1.23*size,z+.023,.113*size,-.30);
}

function column(g,x,y,z,height,color=cream){
  box(g,'#cb849c',x,y+.10,z,.62,.20,.62);
  box(g,cream,x,y+.24,z,.46,.095,.46);
  part(g,'cyl',gold,x,y+.30,z,.18,.08,.18);
  const shaft=height-.56;
  part(g,'cyl',color,x,y+.33+shaft/2,z,.135,shaft,.135);
  box(g,gold,x,y+height-.21,z,.43,.115,.43);
  box(g,cream,x,y+height-.09,z,.60,.14,.60);
}

function heartMosaic(g,x,y,z,width,count=36){
  for(let i=0;i<count;i++){
    const a=ta*i/count;
    const s=Math.sin(a),d=(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(a*3)-Math.cos(a*4))/17;
    part(g,'diamond',petals[i%4],x+width*s*s*s,y,z-d*width,.12,.02,.12,0,-a);
  }
}

function moonblossom(g,x,y,z,height,block){
  part(g,'cyl','#7245b3',x,y+.014,z,5.25,.080,5.25);
  part(g,'cyl','#fbe3ab',x,y+.061,z,5,.029,5);
  part(g,'cyl','#d36aab',x,y+.086,z,4.78,.024,4.78);
  heartMosaic(g,x,y+.112,z+.83,1.82);
  for(let i=0;i<20;i++){
    const a=ta*i/20;part(g,'diamond',i%2?cream:gold,x+Math.sin(a)*4.66,y+.117,z+Math.cos(a)*4.66,.15,.020,.15,0,-a);
  }
  const stage=z-3.22;
  box(g,'#9673c7',x,y+.15,stage,8.4,.29,2.4);
  box(g,cream,x,y+.30,stage,8.1,.10,2.27);
  block(x,stage,4.20,1.2);
  floralArch(g,x,y,stage-1.11,4.65,4.72,true);
  for(const s of [-1,1]){
    const xx=x+s*4.85;
    column(g,xx,y,z+1.4,4.63,'#d4a0f4');
    column(g,xx,y,stage-1.06,4.63,'#d4a0f4');
    block(xx,z+1.4,.35,.35);block(xx,stage-1.06,.40,.39);
    planter(g,x+s*5.60,height(x+s*5.60,z+3.03),z+3.03,['#d84bbd',cream]);block(x+s*5.60,z+3.03,1.12,.51);
    branch(g,cream,[xx,y+4.48,z+1.45],[xx,y+4.55,stage-1.11],.14);
    for(let i=0;i<4;i++){
      const zz=z+1.25-i*1.52;
      branch(g,i%2?gold:'#f392d4',[xx,y+4.51,zz],[x,y+5.02,zz],.082);
      if(i%2===0)part(g,'diamond','#fffbb4',x+s*3.35,y+4.0,zz,.17,.34,.17);
    }
  }
  bunting(g,x,y+4.43,z+1.4,9.5,['#fca6d4','#753fba','#ffcd67']);
  branch(g,cream,[x-4.85,y+4.59,z+1.42],[x+4.85,y+4.59,z+1.42],.105);
  label(g,'Moonblossom Pavilion',x,y+4.65,z+1.56,3.83);
}

function reflectingPool(g,x,y,z,block){
  box(g,'#ca6eb0',x,y+.14,z,3.54,.28,5.42);
  box(g,'#317c9c',x,y+.30,z,3.25,.032,5.14);
  box(g,'#59d3c8',x,y+.326,z,2.98,.022,4.93);
  for(const side of [-1,1]){
    box(g,cream,x+side*1.66,y+.35,z,.20,.16,5.45);
    box(g,cream,x,y+.35,z+side*2.59,3.49,.16,.18);
  }
  for(let i=0;i<7;i++){
    const xx=x+Math.sin(i*2.4)*1.13,zz=z+Math.cos(i*2.4)*1.96;
    part(g,'soft','#5cb866',xx,y+.354,zz,.32,.022,.28,0,i*1.3);
    bunch(g,xx,y+.425,zz,.13,petals[i%4]);
    branch(g,'#a8faed',[xx-.26,y+.345,zz+.31],[xx+.19,y+.345,zz+.37],.011);
  }
  block(x,z,1.78,2.73);
}

function promisePromenade(g,x,y,z,height,block){
  slab(g,'#e5afc6',x,y,z,13.2,9.1);
  heartMosaic(g,x,y+.074,z-2.6,.81,26);
  for(const side of [-1,1]){
    const px=x+side*4.07;
    reflectingPool(g,px,y,z-1.31,block);
    for(const dir of [-1,1]){
      const xx=x+side*5.75,zz=z+dir*4.18,ground=height(xx,zz);
      column(g,xx,ground,zz,3.77,'#cd83c4');
      block(xx,zz,.37,.37);
      for(let i=0;i<3;i++)bunch(g,xx+(i-1)*.24,ground+3.77+(i%2)*.11,zz,.20,petals[(i+2)%4]);
    }
    branch(g,gold,[x+side*5.75,y+3.70,z-4.18],[x+side*5.75,y+3.70,z+4.18],.08);
    planter(g,x+side*4.58,y,z+3.66,[petals[0],'#aa72f1']);
    block(x+side*4.58,z+3.66,1.13,.53);
  }
  for(let i=0;i<5;i++){
    const zz=z-3.6+i*1.85,dip=.39-i%2*.16;
    branch(g,'#f8d4a4',[x-5.73,y+3.75,zz],[x,y+3.75-dip,zz],.028);
    branch(g,'#f8d4a4',[x,y+3.75-dip,zz],[x+5.73,y+3.75,zz],.028);
    part(g,'soft','#ffd387',x,y+3.53-dip,zz,.17,.23,.17);
    part(g,'diamond','#ec9bda',x,y+3.31-dip,zz,.071,.11,.071);
  }
  branch(g,'#f8d4a4',[x-5.75,y+3.74,z+4.18],[x+5.75,y+3.74,z+4.18],.081);
  label(g,'Promise Promenade',x,y+3.82,z+4.29,3.81);
}

function portraitGarden(g,x,y,z,height,block){
  part(g,'cyl','#f1c7d7',x,y+.017,z,5.85,.073,5.85);
  part(g,'cyl','#e8a9d8',x,y+.060,z,4.63,.024,4.63);
  const backdrop=z-2.39;
  floralArch(g,x,y,backdrop,3.45,4.31,true);
  for(const side of [-1,1]){
    const xx=x+side*2.23;
    box(g,'#9863bf',xx,y+1.53,backdrop,.26,3.04,.22);
    box(g,gold,xx-side*.19,y+1.5,backdrop+.09,.09,2.84,.12);
    block(xx,backdrop,.26,.23);block(x+side*3.45,backdrop,.40,.39);
    for(let i=0;i<6;i++)bunch(g,xx+(i%2)*side*.21,y+.27+i*.42,backdrop+.24,.20,petals[(i+1)%4]);
    const gx=x+side*4.97;
    blossomTree(g,gx,height(gx,z-2.01),z-2.01,1.10,side+2);
    block(gx,z-2.01,.57,.53);
    planter(g,x+side*4.48,y,z+2.67,[petals[0],cream]);block(x+side*4.48,z+2.67,1.12,.53);
  }
  for(const [dy,w,h] of [[.070,4.21,.13],[3.07,4.46,.23]]){
    box(g,'#9b69bf',x,y+dy,backdrop,w,h,.24);
    box(g,gold,x,y+dy+h*.35,backdrop+.14,w+.04,.05,.07);
  }
  heartMosaic(g,x,y+.093,z+.70,1.97);
  const cx=x+2.48,cz=z+3.16,cy=height(cx,cz);
  for(let i=0;i<3;i++){
    const a=ta*i/3;
    branch(g,wood,[cx,cy+1.55,cz],[cx+Math.sin(a)*.47,cy,cz+Math.cos(a)*.47],.038);
  }
  box(g,'#754264',cx,cy+1.53,cz,.51,.30,.32);
  part(g,'cyl','#d5a5d5',cx,cy+1.55,cz-.20,.15,.22,.15,Math.PI/2);
  part(g,'cyl','#42b3b8',cx,cy+1.55,cz-.32,.121,.064,.121,Math.PI/2);
  block(cx,cz,.45,.43);
  label(g,'Starlace Portrait Garden',x,y+3.38,backdrop+.13,3.68);
}

function lanternOverlook(g,x,y,z,height,block){
  slab(g,'#e0ad90',x,y,z,12.88,7.36);
  const edge=z-3.13;
  for(const side of [-1,1]){
    for(const distance of [2.4,5.23]){
      const xx=x+side*distance;
      column(g,xx,y,edge,4.25,'#f0aa9a');
      block(xx,edge,.38,.38);
      part(g,'diamond','#ffe082',xx,y+4.45,edge,.23,.44,.23);
    }
    bench(g,x+side*3.1,y,z-.87);block(x+side*3.1,z-.87,1.14,.33);
    planter(g,x+side*4.95,height(x+side*4.95,z+2.6),z+2.6,[petals[0],cream]);
    block(x+side*4.95,z+2.6,1.14,.53);
  }
  for(let i=0;i<15;i++){
    const xx=x+(i-7)*.75;
    part(g,'cyl',cream,xx,y+.48,edge,.065,.96,.065);
    if(i%2===0)part(g,'diamond','#ffe9b0',xx,y+1.14,edge,.093,.14,.093);
  }
  box(g,gold,x,y+.92,edge,11.50,.12,.21);block(x,edge,5.75,.18);
  bunting(g,x,y+4.15,edge,10.48,[cream,pink,'#b783d2']);
  label(g,'Lanternveil Overlook',x,y+4.36,edge+.28,3.31);
}

function weddingBoat(x,z,side){
  const boat=new T.Group();
  boat.name='Moored Vowbell wedding sailboat';
  boat.position.set(x,.43,z);
  boat.rotation.y=side*.16;
  part(boat,'soft',side>0?'#ab69cf':'#f46b9f',0,.1,0,.66,.28,1.72);
  part(boat,'soft','#ffcf86',0,.277,0,.585,.092,1.50);
  for(const dz of [-.61,.64])box(boat,'#b57b83',0,.34,dz,.93,.091,.18);
  const mast=[0,2.17,-.13];
  branch(boat,cream,[0,.29,-.13],mast,.043);
  for(let i=0;i<16;i++){
    const t=i/16,yy=.52+t*1.59,depth=(1-t)*1.12;
    box(boat,i%3===0?'#ffebc1':side>0?'#c298ef':'#ffc5d4',0,yy,-.13+depth/2,.055,.107,depth);
  }
  part(boat,'diamond',gold,...mast,.079,.12,.079);
  return boat;
}

function harbor(g,x,y,z,height,block){
  const boats=[];
  const entrance=z-2.42;
  const gateHeight=y+3.42;
  for(let i=0;i<12;i++){
    const zz=z+(i-4)*.52;
    box(g,i%2?'#c46e68':'#de9582',x,height(x,zz)+.04,zz,3.56,.075,.49);
  }
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const zz=z-1.8+i*1.48,px=x+side*1.86,ground=height(px,zz);
      box(g,wood,px,ground+.45,zz,.17,.90,.17);
      part(g,'diamond',cream,px,ground+.96,zz,.083,.15,.083);
      block(px,zz,.17,.15);
      if(i>0){
        const last=zz-1.48;
        branch(g,'#d8a980',[px,height(px,last)+.67,last],[px,ground+.67,zz],.042);
        block(px,zz-.74,.12,.74);
      }
    }
    boats.push(weddingBoat(x+side*5.25,z+7.13,side));
    branch(g,'#f4bc93',[x+side*1.88,height(x+side*1.88,z+4.14)+.46,z+4.14],
      [x+side*5.15,.72,z+5.81],.024);
    const bx=x+side*4.2,bz=z-.77;
    bench(g,bx,height(bx,bz),bz);block(bx,bz,1.12,.34);
    const tx=x+side*2.77,ground=height(tx,entrance);
    column(g,tx,ground,entrance,gateHeight-ground,'#7fc5c3');
    block(tx,entrance,.34,.33);
    part(g,'diamond',gold,tx,gateHeight+.25,entrance,.14,.31,.14);
  }
  branch(g,cream,[x-2.77,gateHeight-.05,entrance],[x+2.77,gateHeight-.05,entrance],.095);
  label(g,'Honeymoon Harbor',x,gateHeight+.12,entrance-.12,3.52,-1);
  bunting(g,x,gateHeight-.15,entrance,5.55,['#f8b7d2','#fae2ad','#63daca']);
  return boats;
}

function pavedPath(g,height,points,wide,layer){
  const positions=[],colors=[];
  const colorsByStone=['#ecc096','#f4cb9e','#d57f7e','#d89383'].map(color=>new T.Color(color));
  for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1],[bx,bz]=points[i];
    const length=Math.hypot(bx-ax,bz-az),steps=Math.ceil(length/.90);
    const yaw=Math.atan2(bx-ax,bz-az);
    function corner(t,across){
      const x=T.MathUtils.lerp(ax,bx,t)+(bz-az)/length*wide*across;
      const z=T.MathUtils.lerp(az,bz,t)-(bx-ax)/length*wide*across;
      return [x,height(x,z)+.034+layer*.002,z];
    }
    for(let j=0;j<steps;j++){
      const t=(j+.5)/steps,x=T.MathUtils.lerp(ax,bx,t),z=T.MathUtils.lerp(az,bz,t);
      const edge=j%3===0?2:3;
      for(const [left,right,tint] of [[-.5,-.443,edge],[-.443,.443,j%4===0?0:1],[.443,.5,edge]]){
        const a=corner(j/steps,left),b=corner(j/steps,right),c=corner((j+1)/steps,left),d=corner((j+1)/steps,right);
        for(const vertex of [a,c,b,b,c,d]){
          positions.push(...vertex);
          const color=colorsByStone[tint];
          colors.push(color.r,color.g,color.b);
        }
      }
      if(j%5===1)part(g,'cube','#e3a8a2',x,height(x,z)+.052,z,.22,.010,.22,0,yaw+Math.PI/4);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  g.add(new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
}

function fountain(g,x,y,z){
  part(g,'cyl','#b85c71',x,y+.12,z,1.58,.26,1.58);
  part(g,'cyl','#f5bd84',x,y+.33,z,1.48,.23,1.48);
  part(g,'cyl','#2fc0d1',x,y+.452,z,1.32,.031,1.32);
  part(g,'cyl',cream,x,y+.70,z,.20,.56,.20);
  part(g,'cyl','#e39777',x,y+1.01,z,.64,.20,.64);
  part(g,'cyl','#36c6d9',x,y+1.115,z,.51,.034,.51);
  part(g,'diamond','#ffb748',x,y+1.59,z,.19,.32,.19);
  for(let i=0;i<16;i++){
    const a=ta*i/16,xx=x+Math.sin(a)*1.47,zz=z+Math.cos(a)*1.47;
    part(g,'soft',i%2===0?'#ffc999':'#dc8b83',xx,y+.451,zz,.235,.09,.221,0,a);
    if(i%2===0){
      stemFlower(g,x+Math.sin(a)*1.89,y,z+Math.cos(a)*1.87,.9,petalAccents[i%5]);
      branch(g,'#92f3f1',[x+Math.sin(a)*.11,y+1.46,z+Math.cos(a)*.11],
        [x+Math.sin(a)*.44,y+1.17,z+Math.cos(a)*.44],.026);
    }
  }
}

export function populateVowbell(scene,land,preview,placement,gateArt){
  const setDay=preview?()=>{}:sky(scene,{colors:['#278dcf','#6cddd8','#ffd693'],rainbow:true});
  const height=land.height;
  const wide=vowbellBounds.rx*2,deep=vowbellBounds.rz*2;
  const terrain=new T.PlaneGeometry(wide,deep,wide,deep).rotateX(-Math.PI/2);
  const positions=terrain.attributes.position,colors=new Float32Array(positions.count*3);
  const grass=new T.Color('#70b93b'),freshGrass=new T.Color('#48a648');
  const sand=new T.Color('#f6b977'),heather=new T.Color('#bd6dc8'),mix=new T.Color();
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),z=positions.getZ(i),y=height(x,z);
    const patch=.44+.28*Math.sin(x*.31)*Math.cos(z*.27)+.14*Math.sin(x*.71+z*.46);
    mix.copy(grass).lerp(freshGrass,patch).lerp(heather,smooth(Math.abs(x),24,47)*(.47+.28*Math.sin(z*.29+x*.16)))
      .lerp(sand,smooth(coast(x,z),.80,.97));
    positions.setY(i,y);mix.toArray(colors,i*3);
  }
  terrain.setAttribute('color',new T.BufferAttribute(colors,3));terrain.computeVertexNormals();
  const ground=new T.Mesh(terrain,new T.MeshLambertMaterial({vertexColors:true}));ground.receiveShadow=true;scene.add(ground);
  const art=new T.Group(),blockers=[],anchors={};
  const boats=[];
  const block=(x,z,w,d)=>blockers.push([x,z,w,d]);
  for(const [index,path] of vowbellPaths.entries())pavedPath(art,height,path,2.46,index);
  gateArt(art,height,...vowbellPlaces.vowbellQuay.gate);
  bunting(art,0,height(0,22)+3.7,22,7.4);
  for(const s of [-1,1]){
    lamp(art,s*3.8,height(s*3.8,22),22,1.4);
    box(art,cream,s*3.8,height(s*3.8,22)+1.88,21.87,.13,3.8,.13);
    block(s*3.8,22,.29,.29);
  }
  branch(art,cream,[-3.8,height(0,22)+3.71,22],[3.8,height(0,22)+3.71,22],.043);
  label(art,'Ribbon Quay',0,height(0,22)+3.85,22.07,2.86);
  for(const s of [-1,1]){
    for(const [x,z] of [[5.6,17.4],[5.3,7.3],[5.5,-4.5],[5.3,-24.3]]){
      const xx=x*s;
      planter(art,xx,height(xx,z),z,[petals[(s+1)%4],petals[1]]);
      block(xx,z,1.09,.49);
    }
    blossomTree(art,s*8.6,height(s*8.6,18.3),18.3,1.10,s+2);
    block(s*8.6,18.3,.57,.45);
    fountain(art,s*4.7,height(s*4.7,-12.2),-12.2);
    block(s*4.7,-12.2,1.51,1.51);
    for(const [x,z] of [[4.7,30.2],[5.8,24.3],[9.3,19.5],[6.1,1.9],[5.9,-28.0],[10.6,-34.2]]){
      const xx=x*s;
      for(let i=0;i<10;i++){
        const step=i*2.4,dist=.33+Math.sqrt(i)*.45;
        const xf=xx+Math.sin(step)*dist,zf=z+Math.cos(step)*dist*.8;
        if(placement.clearScenery(xf,zf,.3))stemFlower(art,xf,height(xf,zf),zf,.53+i%4*.19,petalAccents[i%5],s);
      }
    }
  }
  for(const id of ['vowbellRings','vowbellAtelier','vowbellSalon','vowbellStudio','vowbellGifts','vowbellSweets']){
    const {x,z,color,name}=vowbellPlaces[id],y=height(x,z);
    boutique(art,x,y,z,color,name,id);
    block(x,z-.89,3.66,1.36);
    block(x-3.54,z+.90,.19,.19);block(x+3.54,z+.90,.19,.19);
    for(const s of [-1,1]){
      planter(art,x+s*3.11,y,z+1.70,[petals[1],color]);
      block(x+s*3.11,z+1.70,1.13,.53);
    }
  }
  for(const id of ['vowbellChapel','vowbellHall']){
    const {x,z,theme,name}=vowbellPlaces[id],y=height(x,z);
    anchors[id]=drawVowbellChurch(art,scene,id,y,block);
    vowStage(art,x,y,z,theme,block);
    label(art,name,x+(theme==='glass'?0:-.78),y+(theme==='glass'?4.99:4.30),z+vowbellChurches[id].front+.42,theme==='glass'?3.18:2.55);
    for(const s of [-1,1]){
      const tx=x+s*9.15,tz=z-4.9;
      blossomTree(art,tx,height(tx,tz),tz,.88,s+2);
      block(tx,tz,.47,.40);
    }
    const officiant=person(theme==='glass'?['#b2785a','#7773a2','#432d43']:['#e1aa86','#8b668a','#784957'],false,3);
    officiant.group.position.set(x+2.2,y+.04,z-.67);officiant.group.rotation.y=-.43;
    art.add(officiant.group);block(x+2.2,z-.67,.38,.35);
  }
  for(const id of ['vowbellTable','vowbellWalk','vowbellGames','vowbellWest','vowbellEast','vowbellGrove','vowbellOrchard']){
    const {x,z,name}=vowbellPlaces[id],y=height(x,z);
    const sx=x-2.5;
    part(art,'cyl',wood,sx,y+.74,z+.48,.08,1.5,.08);
    label(art,name,sx,y+1.58,z+.58,3.1);
    if(id==='vowbellTable'){
      slab(art,'#e5c4ad',x,y,z,10,5.3);
      for(const s of [-1,1]){
        bench(art,x+s*3.55,y,z-.32);block(x+s*3.55,z-.32,1.2,.31);
      }
      box(art,wood,x,y+.43,z-.88,3.8,.83,.88);block(x,z-.88,2.02,.52);
      box(art,cream,x,y+.87,z-.88,4.1,.12,1.05);
      for(let i=0;i<3;i++)part(art,'cyl',i%2===0?cream:'#e59db7',x,y+1.10+i*.18,z-.85,.48-i*.106,.18,.48-i*.106);
      bunch(art,x,y+1.64,z-.78,.28,pink);
      for(const s of [-1,1]){
        box(art,wood,x+s*4.72,y+1.56,z-.32,.145,3.10,.145);
        for(let i=0;i<4;i++){
          const xx=x+s*(i+.48)*1.155;
          part(art,'cube',i%2?'#fca8bb':'#ffe6ad',xx,y+3.15,z-.52,1.15,.095,3.78,0,0,s*.04);
        }
        block(x+s*4.72,z-.32,.17,.17);
      }
      bunting(art,x,y+3.04,z+1.36,9.32);
    }else if(id==='vowbellGames'){
      part(art,'cyl',gold,x,y+2.3,z-1.35,.105,4.6,.105);block(x,z-1.35,.28,.28);
      part(art,'soft',pink,x,y+4.62,z-1.35,.29,.32,.29);
      for(let i=0;i<9;i++){
        const a=i/9*ta,x2=x+Math.sin(a)*2.65,z2=z-1.35+Math.cos(a)*2.65;
        branch(art,petals[i%4],[x,y+4.46,z-1.35],[x2,y+.68,z2],.05,.98);
      }
    }else if(id==='vowbellWalk'){
      for(const s of [-1,1])blossomTree(art,x+s*2.6,y,z-2,1.10,s+2);
      bench(art,x,y,z-1.6);block(x,z-1.6,1.23,.32);
    }
  }
  for(const [id,draw] of Object.entries({
    vowbellPavilion:moonblossom,vowbellPromenade:promisePromenade,vowbellPortraits:portraitGarden,
    vowbellOverlook:lanternOverlook,vowbellHarbor:harbor
  })){
    const {x,z}=vowbellPlaces[id];
    const newBoats=draw(art,x,height(x,z),z,height,block);
    if(newBoats)boats.push(...newBoats);
  }
  for(const [x,z] of [[-42.3,-18],[-39,25.35],[-3.85,-43.9],[40,-16],[39,18],[17,35.86],[26,38]]){
    lamp(art,x,height(x,z),z,1.15);
    block(x,z,.24,.23);
  }
  vowbellLanterns.forEach(([x,z])=>{lamp(art,x,height(x,z),z,1.08);block(x,z,.22,.22);});
  const random=seeded(49701);
  const pathSegments=vowbellPaths.flatMap(path=>path.slice(1).map(([bx,bz],index)=>{
    const [x,z]=path[index],dx=bx-x,dz=bz-z;
    return {x,z,dx,dz,lengthSquared:dx*dx+dz*dz};
  }));
  for(let i=0;i<1410;i++){
    const outer=i>=610;
    const x=(random()-.5)*(outer?wide-4:94),z=(random()-.5)*(outer?deep-4:83);
    if(outer&&Math.abs(x)<44&&Math.abs(z)<40)continue;
    const tree=i%(outer?10:8)===0&&Math.abs(x)>21;
    if(!land.walkable(x,z)||!placement.clearScenery(x,z,tree?3.8:.65))continue;
    if(pathSegments.some(({x:a,z:b,dx,dz,lengthSquared})=>{
      const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/lengthSquared,0,1);
      return Math.hypot(x-a-dx*t,z-b-dz*t)<(tree?4.7:1.64);
    }))continue;
    const y=height(x,z),scale=.60+random()*.72;
    if(tree){
      blossomTree(art,x,y,z,scale,i);block(x,z,.35,.34);
    }else{
      if(i%17===0)fern(art,x,y,z,scale*.97,i);
      else if(i%5===0)part(art,'fine',i%4===0?'#348a54':'#68a84a',x,y+.16*scale,z,.35*scale,.22*scale,.31*scale);
      else{
        stemFlower(art,x,y,z,scale,petalAccents[i%5],i%2?1:-1);
        if(i%3===0)stemFlower(art,x+.20,y,z-.19,scale*.79,petalAccents[(i+2)%5]);
      }
    }
  }
  batchStatic(scene,art);
  scene.add(...boats);
  const weather=preview?null:vowbellEffects(scene,height,anchors);
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
  function update(time,player){
    if(!weather)return;
    weather(time,player);
    if(!reduced)for(const [i,boat] of boats.entries()){
      const gust=time*1.15+i*2.35;
      boat.position.y=.43+Math.sin(gust)*.043;
      boat.rotation.z=Math.cos(gust)*.038;
    }
  }
  return {ground,setDay,update,
    isClear:(x,z)=>blockers.every(([px,pz,w,d])=>Math.abs(x-px)>w+.12||Math.abs(z-pz)>d+.12)};
}
