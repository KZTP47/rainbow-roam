import * as T from 'three';
import {part,branch,person,material} from './models.js';
import {batchStatic,sky} from './landscape.js';
import {seeded} from './map-data.js';
import {vowbellPlaces,vowbellPaths,vowbellLanterns} from './vowbell.js';

const cream='#ffe5af',stone='#dfaa8e',wood='#61354f',pink='#e8449c',gold='#f3b841';
const leaf='#278b5b';
const petals=['#ff7abe','#f54d9d','#a258da','#ffe1a0'];
const petalAccents=['#ffc338','#ff6d9d','#9e67eb','#f74e78','#6f76df'];
const blossomColors=['#ed3ba5','#ff70b6','#f52d85','#a744cc','#f889c5'];
const ta=Math.PI*2;
const smooth=T.MathUtils.smoothstep;
const coast=(x,z)=>Math.hypot(x/49,z/46)+.026*Math.sin(x*.19+z*.10)+.03*Math.cos(z*.27);

export function vowbellTerrain(places){
  const height=(x,z)=>{
    const r=coast(x,z);
    const hills=smooth(Math.abs(x),22,48)*(.60+.25*Math.cos(x*.17+z*.24));
    return T.MathUtils.lerp(1.48+hills,-1.7,smooth(r,.84,1.10));
  };
  return {places,height,level:()=>1.48,waterLine:.43,walkable:(x,z)=>height(x,z)>.64};
}

function box(g,color,x,y,z,width,height,depth){
  return part(g,'cube',color,x,y,z,width,height,depth);
}

function slab(g,color,x,y,z,width,depth){
  box(g,color,x,y+.012,z,width,.064,depth);
}

function label(g,text,x,y,z,width=3.0){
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
  board.position.set(x,y,z);board.name='vowbell sign';g.add(board);
  box(g,wood,x,y,z-.045,width,width*112/512,.082);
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
  vowbellGifts:['#a93d56','#d8535d','#ec7669']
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
  if(glass){
    const pane=material('#61d6d1',{transparent:true,opacity:.30,depthWrite:false,roughness:.27,side:T.DoubleSide});
    for(const s of [-1,1])for(const v of [-1,1]){
      const xx=x+s*4.62,zz=z-1.6+v*2.05;
      box(g,cream,xx,y+2.70,zz,.31,5.42,.31);
      box(g,'#9b69b6',xx,y+.13,zz,.57,.24,.52);
      box(g,gold,xx,y+4.91,zz,.42,.12,.42);
      part(g,'diamond','#e68bfb',xx,y+5.51,zz,.24,.39,.24);
      branch(g,gold,[xx,y+4.32,zz],[xx-s*.65,y+5.12,zz],.048);
      block(x+s*4.62,z-1.6+v*2.05,.24,.24);
    }
    for(const s of [-1,1]){
      for(let beam=0;beam<5;beam++){
        const zz=z-3.72+beam*1.07;
        branch(g,'#8e51ae',[x+s*4.65,y+5.05,zz],[x,y+6.13,zz],.071);
      }
      for(let seam=0;seam<4;seam++){
        const t=(seam+.5)/4,xx=x+s*4.64*t,yy=y+T.MathUtils.lerp(6.11,5.05,t);
        part(g,'cube',pane,xx,yy,z-1.57,1.20,.045,4.30,0,0,-s*.226);
        box(g,cream,xx,yy+.06,z-1.57,.061,.084,4.36);
      }
      box(g,'#9a4ac5',x+s*4.62,y+5.052,z-1.62,.16,.18,4.50);
    }
    box(g,gold,x,y+6.11,z-1.6,.105,.15,4.58);
    bunting(g,x,y+3.75,z+.34,9.0,['#ffe8ad','#d5caed','#ffe0d7']);
  }else{
    floralArch(g,x,y,z+5.0,2.15,3.53);
    block(x-2.15,z+5,.35,.34);block(x+2.15,z+5,.35,.34);
    bunting(g,x,y+3.5,z-3.8,9.2);
    for(const s of [-1,1]){
      planter(g,x+s*3.96,y,z-4.1,[petals[1],petals[3]]);
      block(x+s*3.96,z-4.1,1.1,.52);
      for(let i=0;i<4;i++){
        const bz=z-3.8+i*1.90;
        part(g,'cyl','#fff0b5',x+s*5.35,y+.64,bz,.072,1.28,.072);
        part(g,'diamond',gold,x+s*5.35,y+1.36,bz,.106,.157,.106);
        if(i>0)branch(g,'#c397a5',[x+s*5.35,y+.73,bz-1.9],[x+s*5.35,y+.73,bz],.052);
        block(x+s*5.35,bz,.12,.12);
      }
    }
  }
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
  }else{
    for(let i=0;i<8;i++){
      const offset=(i-3.5)*.32;
      box(g,['#dd427e','#7c4daf','#e87b45','#55a357'][i%4],x+offset,y+1.79+i%2*.055,z+.02,.235,.22+(i%2)*.14,.27);
      box(g,gold,x+offset,y+1.98+(i%2)*.059,z+.02,.055,.027,.29);
    }
  }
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
  const terrain=new T.PlaneGeometry(112,106,112,106).rotateX(-Math.PI/2);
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
  const art=new T.Group(),blockers=[];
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
    fountain(art,s*5.7,height(s*5.7,-10.1),-10.1);
    block(s*5.7,-10.1,1.51,1.51);
    for(const [x,z] of [[4.7,30.2],[5.8,24.3],[9.3,19.5],[6.1,1.9],[5.9,-28.0],[10.6,-34.2]]){
      const xx=x*s;
      for(let i=0;i<10;i++){
        const step=i*2.4,dist=.33+Math.sqrt(i)*.45;
        const xf=xx+Math.sin(step)*dist,zf=z+Math.cos(step)*dist*.8;
        if(placement.clearScenery(xf,zf,.3))stemFlower(art,xf,height(xf,zf),zf,.53+i%4*.19,petalAccents[i%5],s);
      }
    }
  }
  for(const id of ['vowbellRings','vowbellAtelier','vowbellSalon','vowbellStudio','vowbellGifts']){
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
    vowStage(art,x,y,z,theme,block);
    label(art,name,x,y+4.05,z+5.18,2.88);
    for(const s of [-1,1])blossomTree(art,x+s*6.2,y,z-3.6,.88,s+2);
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
  vowbellLanterns.forEach(([x,z])=>{lamp(art,x,height(x,z),z,1.08);block(x,z,.22,.22);});
  const random=seeded(49701);
  for(let i=0;i<610;i++){
    const x=(random()-.5)*94,z=(random()-.5)*83;
    const tree=i%8===0&&Math.abs(x)>21&&i<490;
    if(!land.walkable(x,z)||!placement.clearScenery(x,z,tree?3.8:.65))continue;
    if(vowbellPaths.some(path=>{
      const [[ax,az],[bx,bz]]=path,dx=bx-ax,dz=bz-az;
      const t=T.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
      return Math.hypot(x-ax-dx*t,z-az-dz*t)<(tree?4.7:1.64);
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
  return {ground,setDay,update(){},isClear:(x,z)=>blockers.every(([px,pz,w,d])=>Math.abs(x-px)>w+.12||Math.abs(z-pz)>d+.12)};
}
