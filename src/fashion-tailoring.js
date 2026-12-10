import * as T from 'three';
import {part} from './models.js';

const surfaces=new Map();
const mod=(n,d)=>(n%d+d)%d;
const satin=new Set(['bomber','cowl','oneshoulder','cape','shrug','halter','peplum']);
const knitted=new Set(['cardigan','sweater','polo','knitvest','rugby']);
const technical=new Set(['anorak','puffer','puffvest','shell','track','liner','utility']);
const raised=new Set(['cable','rib','sequin','mesh','lace','diamond','channel','quilt','boucle']);
const gold='#ecc884';

function motif(detail,u,v){
  const column=mod(u*8,1)-.5,row=mod(v*10,1)-.5;
  switch(detail){
    case 'check':return (Math.abs(column)>.37?.15:0)+(Math.abs(row)>.35?.15:0)+(Math.abs(column)>.45||Math.abs(row)>.46?.1:0);
    case 'stripe':return Math.abs(column)>.47?.46:Math.abs(column)>.42?.12:0;
    case 'herringbone':return mod(v*51+Math.abs(column)*3,1)<.25?.26:.03;
    case 'cable':return .29*Math.exp(-32*(column+.18*Math.sin(v*53))**2)+.18*Math.exp(-95*(column-.17+.16*Math.cos(v*53))**2);
    case 'rib':return .11+.23*Math.cos(u*46*Math.PI)**10;
    case 'channel':return Math.exp(-((row+.46)**2)/.002)*.45;
    case 'diamond':return mod(u*10+v*12,1)<.085||mod(u*10-v*12,1)<.085?.43:.02;
    case 'quilt':return Math.abs(Math.abs(row)-.33+.27*Math.cos(column*Math.PI))<.055?.36:0;
    case 'patchwork':return .035+mod(Math.floor(u*6)*5+Math.floor(v*4)*7,4)*.105+(Math.abs(column)>.48||Math.abs(row)>.48?.19:0);
    case 'argyle':return Math.abs(column)+Math.abs(row)<.36?.38:Math.abs(Math.abs(column)+Math.abs(row)-.48)<.047?.22:0;
    case 'boucle':return mod(Math.sin(u*791+v*1145)*31847,1)>.75?.39:.02;
    case 'lace':{
      const angle=Math.atan2(row,column),radius=Math.hypot(column,row);
      return Math.abs(radius-.22-.068*Math.cos(angle*5))<.031||Math.abs(radius-.049)<.021?.62:.04;
    }
    case 'mesh':return Math.abs(Math.abs(column)+Math.abs(row)-.25)<.09?.53:Math.hypot(column,row)<.12?.30:.02;
    case 'sequin':{
      const yy=mod(v*28,1)-.5,xx=mod(u*39+(Math.floor(v*28)%2)*.5,1)-.5;
      const jewel=Math.hypot(xx,yy);
      return jewel<.24?.37+(.24-yy)*.40:jewel<.33?.22:0;
    }
    default:return 0;
  }
}

function texture(data,size,colorSpace){
  const map=new T.DataTexture(data,size,size,T.RGBAFormat);
  if(colorSpace)map.colorSpace=colorSpace;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

export function garmentCloth(item){
  if(surfaces.has(item.name))return surfaces.get(item.name);
  const size=192,data=new Uint8Array(size*size*4),relief=new Uint8Array(data.length);
  const base=new T.Color(item.color),trim=new T.Color(item.trim),mixed=new T.Color(),silver=new T.Color('#f7ecd9');
  const knit=knitted.has(item.cut)&&item.collection!=='woven';
  const glossy=satin.has(item.cut)||item.detail==='sequin'||item.detail==='mesh'||item.detail==='pearl';
  const shell=technical.has(item.cut);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,i=(y*size+x)*4;
    const weave=.5+.5*Math.sin((x+y*(knit?.45:1.75))*2.37);
    const grain=(mod(Math.sin(x*12.98+y*78.23)*43758,1)-.5);
    const pattern=motif(item.detail,u,v);
    const folded=.93+.08*Math.sin(u*Math.PI*10+.4*Math.sin(v*6))+.034*Math.cos(v*Math.PI*2);
    mixed.copy(base).lerp(trim,pattern*.84).multiplyScalar(folded+(weave-.5)*(knit?.13:.058)+grain*.045);
    if(glossy)mixed.lerp(silver,.028+pattern*.09+.025*Math.sin(u*18+v*4));
    mixed.convertLinearToSRGB();
    data[i]=T.MathUtils.clamp(mixed.r,0,1)*255;
    data[i+1]=T.MathUtils.clamp(mixed.g,0,1)*255;
    data[i+2]=T.MathUtils.clamp(mixed.b,0,1)*255;
    data[i+3]=255;
    const lift=114+(weave-.5)*18+(raised.has(item.detail)?pattern*120:0)+grain*11;
    relief[i]=relief[i+1]=relief[i+2]=lift;relief[i+3]=255;
  }
  const map=texture(data,size,T.SRGBColorSpace),bumpMap=texture(relief,size);
  const mat=new T.MeshStandardMaterial({color:'#fffaf6',map,bumpMap,
    bumpScale:knit?.012:shell?.006:.008,metalness:glossy?.16:.022,roughness:glossy?.38:shell?.54:.80,side:T.DoubleSide});
  surfaces.set(item.name,mat);
  return mat;
}

export function garmentStroke(root,tone,points,radius){
  const vectors=points.map(point=>new T.Vector3(...point));
  if(vectors.length<2)return;
  const closed=vectors.length>2&&vectors[0].distanceTo(vectors.at(-1))<.0001;
  if(closed)vectors.pop();
  const curve=vectors.length===2?new T.LineCurve3(...vectors):new T.CatmullRomCurve3(vectors,closed,'centripetal');
  const geometry=new T.TubeGeometry(curve,Math.max(4,(vectors.length-1)*3),radius,6,closed);
  geometry.userData.avatarOwned=true;
  root.add(new T.Mesh(geometry,tone));
}

const coatCuts=new Set(['trench','blazer','pea','shawl','swing','wrapcoat']);
const jeanCuts=new Set(['trucker','chore','overshirt']);
const shirtCuts=new Set(['smock','polo','rugby','wraptop']);
const zipCuts=new Set(['track','bomber','shell','puffer','puffvest','liner','utility','anorak','fleece','hoodie']);
const botanical=new Set(['ruffle','petal','lace','pearl']);

export function tailorGarment(root,item,{point,line,panel,band,tones,collar}){
  const {cut,detail}=item,{edge,seam,shade,silk,metal,glint}=tones;
  const pockets=['trench','blazer','pea','shawl','wrapcoat','chore','trucker','shell','utility','track','puffer','puffvest','liner','bomber','hoodie'];
  const mount=(shape,t,a,...scale)=>part(root,shape,metal,...point(t,a,.014),...scale);
  const shaped=(tone,entries,offset)=>panel(tone,entries,offset);
  const seamLine=(entries,r=.0025)=>line(seam,entries,r,.012);
  const button=(t,a,size=.012)=>{
    mount('fine',t,a,size,size,.008);
    const [x,y,z]=point(t,a,.024);
    part(root,'sphere',shade,x-size*.24,y,z,size*.14,size*.15,.003);
    part(root,'sphere',glint,x+size*.24,y,z,size*.14,size*.15,.003);
  };

  band(.974,.004,-3.11,3.11,edge);
  band(.943,.0019,-3.11,3.11,seam);
  if(cut==='vowgown'){
    const sash=.50;
    band(sash,.011,-3.12,3.12,silk);
    band(sash+.022,.003,-3.12,3.12,edge);
    for(let i=0;i<16;i++){
      const angle=Math.PI*i/8;
      mount('diamond',.888,angle,.012,.014,.006);
      line(silk,[[.92,angle-.10],[.898,angle],[.92,angle+.10]],.0025,.020);
    }
  }
  for(const sign of [-1,1]){
    seamLine([[.28,sign*1.52],[.51,sign*1.50],[.76,sign*1.48],[.94,sign*1.49]]);
  }
  seamLine([[.09,3.13],[.38,3.13],[.67,3.13],[.93,3.13]]);
  if(coatCuts.has(cut)||cut==='cardigan'||cut==='chore'){
    const overlap=detail==='double'||cut==='pea'?.16:.035;
    shaped(shade,[[.38,overlap-.08],[.38,overlap+.08],[.96,overlap+.10],[.96,overlap-.06]],.009);
    seamLine([[.39,overlap+.09],[.66,overlap+.09],[.95,overlap+.10]]);
    for(const t of cut==='cardigan'?[.42,.54,.66,.78,.90]:[.45,.59,.78]){
      if(detail==='double'||cut==='pea'){
        button(t,-.28);button(t,.35);
      }else if(detail!=='belt'||t!==.59)button(t,overlap,.010);
    }
    if(cut==='trench'){
      for(const sign of [-1,1]){
        const flap=[[.07,sign*.77],[.095,sign*1.53],[.19,sign*1.35],[.19,sign*.96]];
        shaped(shade,flap,.022);
        seamLine(flap,.0029);
        button(.13,sign*1.14,.010);
      }
    }
  }

  if(pockets.includes(cut)||detail==='pockets'){
    const patch=jeanCuts.has(cut)||detail==='pockets'||cut==='utility'||cut==='hoodie';
    for(const sign of [-1,1]){
      const coords=patch
        ?[[.60,sign*.38],[.59,sign*.94],[.79,sign*.91],[.85,sign*.66],[.82,sign*.39]]
        :[[.64,sign*.54],[.73,sign*1.01],[.784,sign*1.02],[.70,sign*.51]];
      shaped(patch?shade:edge,coords,.019);
      seamLine([...coords,coords[0]],.0024);
      if(!patch)line(shade,[[.666,sign*.55],[.752,sign*.96]],.0033,.029);
    }
  }
  if(jeanCuts.has(cut)){
    for(const side of [-1,1]){
      const flap=[[.35,side*.33],[.34,side*.96],[.41,side*.93],[.47,side*.63],[.42,side*.33]];
      shaped(silk,flap,.029);
      seamLine(flap);
      button(.422,side*.60,.010);
      seamLine([[.24,side*.68],[.52,side*.79],[.90,side*.82]],.0021);
    }
    seamLine([[.20,-2.14],[.28,-2.71],[.31,-3.14]],.004);
    seamLine([[.20,2.14],[.28,2.71],[.31,3.14]],.004);
  }

  if(zipCuts.has(cut)){
    const stop=['anorak','fleece'].includes(cut)?.50:.96;
    line(shade,[[.14,0],[.30,0],[stop,0]],.009,.020);
    line(edge,[[.15,0],[(.15+stop)/2,0],[stop,0]],.0035,.029);
    for(let i=0;i<11;i++)mount('cube',.17+(stop-.17)*i/11,i%2?.012:-.012,.0036,.0032,.005);
    mount('fine',.19,0,.009,.017,.007);
    if(detail==='colorblock'||cut==='track'){
      const stripe=[[.29,-1.62],[.35,-.84],[.41,0],[.35,.84],[.29,1.62],[.36,1.62],[.44,.84],[.49,0],[.44,-.84],[.36,-1.62]];
      shaped(silk,stripe,.012);
    }
    if(collar==='hood'){
      for(const sign of [-1,1]){
        line(edge,[[.11,sign*.34],[.24,sign*.41],[.36,sign*.46]],.0048,.032);
        mount('fine',.36,sign*.46,.006,.013,.008);
      }
    }
  }

  if(detail==='belt'){
    band(.695,.013,-3.10,3.10,shade);
    band(.678,.003,-3.10,3.10,edge);
    band(.711,.003,-3.10,3.10,edge);
    line(metal,[[.642,-.111],[.642,.111],[.745,.111],[.745,-.111],[.642,-.111]],.0052,.041);
    line(metal,[[.694,-.09],[.694,.075]],.0035,.045);
    for(const a of [-1.47,-.74,.81,1.49])line(edge,[[.662,a],[.72,a]],.0053,.032);
  }

  if(cut==='smock'){
    const collarShape=[[.116,-1.16],[.159,-.57],[.186,0],[.159,.57],[.116,1.16]];
    line(silk,collarShape,.0045,.022);
    for(const a of [-.76,-.55,-.34,.34,.55,.76])seamLine([[.16,a],[.24,a*.91],[.32,a*.96]]);
    if(detail==='buttons')for(const t of [.20,.29,.38])button(t,0,.009);
  }
  if(shirtCuts.has(cut)&&collar==='point'){
    shaped(shade,[[.13,-.11],[.13,.11],[.51,.10],[.56,-.11]],.014);
    button(.29,.012,.008);
    button(.45,.012,.008);
  }
  if(detail==='tie'||cut==='wraptop'){
    shaped(silk,[[.48,-.10],[.31,-.61],[.45,-.66],[.63,-.52],[.59,-.13]],.038);
    shaped(silk,[[.51,.01],[.40,.64],[.58,.69],[.66,.48],[.62,.02]],.042);
    shaped(shade,[[.58,-.06],[.72,-.34],[.93,-.33],[.85,-.16],[.60,.09]],.033);
    mount('fine',.59,0,.027,.022,.021);
  }

  if(detail==='boning'||cut==='bustier'){
    for(const side of [-1,1])for(const a of [.28,.71,1.16]){
      seamLine([[.13,side*a],[.47,side*a*.87],[.73,side*a*.94],[.942,side*a*1.05]],.0036);
      if(a<.8)line(silk,[[.13,side*(a+.06)],[.48,side*a*.95],[.94,side*(a+.08)]],.0022,.017);
    }
  }
  if(collar==='drape'||detail==='drape'){
    for(const [i,t] of [.11,.24,.38].entries()){
      const lineShape=[[t,-1.16],[t+.12,-.63],[t+.21,.06],[t+.14,.70],[t-.03,1.17]];
      line(shade,lineShape,.007-i*.0014,.020);
      line(silk,lineShape.map(([y,a])=>[y+.019,a]),.0036,.026);
    }
  }
  if((item.collection==='evening'||item.collection==='couture')&&['halter','cowl','bustier','oneshoulder','mesh'].includes(cut)){
    for(const [index,a] of [-1.06,-.73,-.40,0,.40,.73,1.06].entries()){
      const t=.82+Math.cos(a*2)*.050;
      if(botanical.has(detail)||detail==='sequin'||detail==='mesh'){
        mount(index%2?'sphere':'diamond',t,a,.008,.012,.006);
        if(cut!=='bustier')line(edge,[[t+.025,a],[t+.084,a]],.0019,.015);
      }
    }
  }
  if(cut==='cape'){
    const fold=[[.08,-.13],[.35,-.19],[.62,-.20],[.91,-.26]];
    line(shade,fold,.0043,.016);
    line(silk,fold.map(([t,a])=>[t,a+.047]),.0028,.022);
    mount('fine',.176,-.04,.024,.021,.011);
    mount('diamond',.174,-.04,.013,.017,.016);
    for(const a of [-1.30,1.30,-2.36,2.36])seamLine([[.31,a*.78],[.58,a*.90],[.89,a]],.0033);
  }
  if(detail==='cable'||detail==='rib'){
    for(const a of [-1.13,-.73,-.34,.34,.73,1.13]){
      const start=cut==='cardigan'?.41:.20;
      for(const sign of detail==='cable'?[-1,1]:[1]){
        const ribs=Array.from({length:15},(_,i)=>[start+i*(.94-start)/14,
          a+sign*(detail==='cable'?.044*Math.sin(i*.94)+.018:.025)]);
        line(sign===1?silk:seam,ribs,detail==='cable'?.0044:.0025,.013);
      }
    }
  }
  if(botanical.has(detail)||cut==='cape'){
    const span=cut==='cape'?1.66:1.1,t0=cut==='peplum'?.77:.66;
    for(let n=0;n<9;n++){
      const a=(n-4)*span/4,t=t0+Math.cos(n*.74)*.046;
      const trail=[[t+.12,a-.10],[t+.060,a],[t+.11,a+.12]];
      line(silk,trail,.0027,.021);
      if(detail==='petal'||cut==='cape'){
        shaped(n%2?edge:silk,[[t+.075,a],[t-.037,a-.084],[t-.138,a],[t-.054,a+.081],[t+.075,a]],.024);
      }else mount(n%2?'fine':'diamond',t+.032,a,.009,.012,.008);
    }
  }
  if(detail==='pleat'||cut==='peplum'){
    for(const a of [-1.25,-.91,-.57,-.23,.23,.57,.91,1.25])
      line(silk,[[.65,a*.83],[.79,a],[.94,a*1.08]],.0039,.018);
  }
  if(detail==='varsity'){
    mount('diamond',.39,-.66,.025,.025,.011);
    mount('diamond',.452,-.66,.014,.017,.009);
  }
  if(item.signature==='waves'){
    for(const [i,a] of [-.25,.04,.32].entries()){
      const start=.72+i*.036;
      line(edge,[[start,a-.19],[start-.054,a-.075],[start-.045,a+.075],[start+.015,a+.17]],.0035,.025);
    }
  }else if(item.signature==='holly'){
    for(const side of [-1,1]){
      const [x,y,z]=point(.566,side*.13,.033);
      part(root,'fine','#6da481',x,y,z,.023,.009,.005,0,0,side*.62);
    }
    mount('fine',.55,0,.009,.009,.008);
    mount('fine',.574,.035,.007,.007,.007);
  }else if(item.signature==='sun'||item.signature==='star'){
    const t=item.signature==='sun'?.55:.39,a=item.signature==='sun'?2.9:-.67;
    mount('diamond',t,a,.018,.023,.011);
    for(let i=0;i<8;i++){
      const theta=i*Math.PI*.25;
      const tip=[t+.068*Math.cos(theta),a+.17*Math.sin(theta)];
      line(metal,[[t+.042*Math.cos(theta),a+.093*Math.sin(theta)],tip],.0025,.030);
    }
  }else if(item.signature){
    const a=item.signature==='feathers'?2.6:-.58;
    for(const delta of [-.16,0,.16]){
      const bend=a+delta;
      line(edge,[[.41,bend-.09],[.51,bend],[.61,bend+.073]],.0029,.025);
      line(silk,[[.48,bend-.08],[.52,bend+.021],[.57,bend-.035]],.0025,.027);
    }
  }
}

export function fashionTones(item){
  const base=new T.Color(item.color),tint=new T.Color(item.trim);
  const surface=(color,roughness,metalness=0)=>{
    const mat=new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
    mat.userData.avatarOwned=true;
    return mat;
  };
  return {
    shade:surface(base.clone().multiplyScalar(.64),.8),
    seam:surface(base.clone().lerp(tint,.34),.75),
    silk:surface(base.clone().lerp(tint,.56),.48,.10),
    edge:surface(tint,.57,.08),
    metal:surface(tint.clone().lerp(new T.Color(gold),.29),.39,.35),
    glint:surface(tint.clone().lerp(new T.Color('#fffaf0'),.65),.37,.19)
  };
}
