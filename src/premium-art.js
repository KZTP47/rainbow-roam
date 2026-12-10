import * as T from 'three';
import {part} from './models.js';
import {fashionTones,garmentCloth,garmentStroke,tailorGarment} from './fashion-tailoring.js';

// Top and hem are fractions of the avatar's torso. Collar, sleeves and sweep define the silhouette.
export const premiumCuts={
  trench:[0,1.44,1.22,'lapel','long'],blazer:[0,.90,1.04,'lapel','long'],pea:[0,1.23,1.12,'lapel','long'],
  shawl:[0,1.29,1.19,'shawl','long'],swing:[0,1.38,1.30,'round','wide'],wrapcoat:[0,1.26,1.16,'shawl','long'],
  trucker:[0,.79,1.02,'point','long'],chore:[0,.97,1.07,'point','long'],overshirt:[.03,.86,1.07,'point','rolled'],
  utility:[.05,.86,1.03,'zip','bare'],smock:[.09,.93,1.19,'round','wide'],shell:[0,.94,1.06,'hood','long'],
  anorak:[-.01,.84,1.08,'hood','wide'],fleece:[-.04,.88,1.06,'funnel','long'],cardigan:[.04,.89,1.05,'v','long'],
  sweater:[-.04,.84,1.09,'funnel','wide'],polo:[.04,.81,1.03,'point','short'],knitvest:[.04,.86,1.02,'v','bare'],
  liner:[.05,.91,1.08,'round','long'],puffer:[0,.94,1.17,'funnel','padded'],puffvest:[-.04,.89,1.13,'funnel','bare'],
  bomber:[.02,.82,1.02,'crew','padded'],track:[-.02,.85,1.04,'zip','long'],hoodie:[0,.91,1.10,'hood','wide'],
  rugby:[.04,.89,1.07,'point','long'],wraptop:[.12,.77,1.05,'wrap','wide'],halter:[.08,.76,1.01,'halter','bare'],
  cowl:[.14,.86,1.03,'drape','short'],oneshoulder:[.05,.82,1.02,'asym','bare'],mesh:[.06,.96,1.19,'drape','short'],
  bustier:[.26,.78,1.00,'sweetheart','bare'],shrug:[.01,.60,1.06,'round','short'],peplum:[.09,1.00,1.28,'crew','rolled'],
  cape:[-.01,.73,1.25,'cape','bare'],vowgown:[.13,1.77,1.48,'sweetheart','short']
};

const necklines={lapel:.15,shawl:.12,v:.17,wrap:.15,halter:.18,cape:.076,point:.075,hood:.08,drape:.20,round:.09,crew:.09};

const torsoLengths=[
  [1.525,.96,.095], [1.525,.98,.093], [1.525,.99,.095],
  [1.18,.66,.044], [1.055,.56,.054], [1.525,1.09,.093]
];
const sleeveLengths=[
  [.167,.437], [.167,.437], [.167,.437], [.196,.391], [.153,.315], [.167,.437]
];
const armRings=[
  [-.45,.059,.059,.015],[-.383,.066,.061,.016],[-.266,.072,.069],
  [-.198,.086,.081],[-.075,.098,.090],[.019,.092,.081],[.073,.039,.042]
];

function sectionAt(rings,y){
  const end=rings.length-1;
  if(y<=rings[0][0])return rings[0].slice(1);
  if(y>=rings[end][0])return rings[end].slice(1);
  const index=rings.findIndex(ring=>y<ring[0]);
  const [a,...base]=rings[index-1], [b,...above]=rings[index];
  return [0,1,2].map(i=>T.MathUtils.lerp(base[i]??0,above[i]??0,(y-a)/(b-a)));
}

function torsoSection(morph,fullBeard){
  if(morph===3||morph===4){
    const [center,height,width,depth]=morph===3?[.82,.57,.43,.32]:[.77,.47,.34,.26];
    return y=>{
      const ratio=Math.sqrt(1-Math.min(.94,Math.abs((y-center)/height))**2);
      return [width*ratio,depth*ratio,0];
    };
  }
  const feminine=morph===1||morph===5;
  const shoulder=(feminine?.248:.278)+(fullBeard?.045:0);
  const waist=(feminine?.157:.184)+(fullBeard?.025:0);
  const hem=morph===5
    ?[[.94,.220,.174,-.013],[1.022,.207,.161,-.005]]
    :[[.60,feminine?.273:.289,.251],[.81,feminine?.247:.259,.208],[.92,.224,.170,-.005]];
  const rings=[...hem,[1.108,waist+.013,.139],[1.256,shoulder-.051,.146,.009],
    [1.407,shoulder,.151],[1.49,shoulder-.054,.115],[1.525,.095,.086],[1.60,.085,.081]];
  return y=>sectionAt(rings,y);
}

function sleeveSection(morph,side,y){
  if(morph!==3&&morph!==4){
    const [width,depth,z]=sectionAt(armRings,y);
    return [0,width,depth,z??0];
  }
  // The plush and moonling arms are tilted ellipsoids. Solve their cross section
  // in arm-local coordinates, so the fabric follows the same shape in every pose.
  const bear=morph===3;
  const xRadius=bear?.157:.098,yRadius=bear?.32:.25,zRadius=bear?.152:.095;
  const angle=side*(bear?.13:.15),cos=Math.cos(angle),sin=Math.sin(angle);
  const dy=y+(bear?.185:.19);
  const xr=xRadius**2,yr=yRadius**2,variance=sin*sin*xr+cos*cos*yr;
  const scale=Math.sqrt(Math.max(.04,1-dy*dy/variance));
  const x=side*.065+sin*cos*(xr-yr)*dy/variance;
  const width=xRadius*yRadius/Math.sqrt(variance)*scale;
  if(!bear)return [x,width,zRadius*scale,0];
  const paw=Math.sqrt(Math.max(0,1-((y+.34)/.112)**2));
  const front=Math.max(zRadius*scale,.109+.045*paw);
  return [x,width,(front+zRadius*scale)/2,(front-zRadius*scale)/2];
}
const brightPatterns=new Set(['sequin','mesh','pearl','lace','petal']);
const mod=(n,d)=>(n%d+d)%d;

function fabric(root,mat,point,offset=0){
  const data=new T.BufferGeometry(),positions=[],uv=[],indices=[];
  const sides=40,rows=19;
  for(let row=0;row<=rows;row++)for(let i=0;i<=sides;i++){
    const u=i/sides,v=row/rows;
    positions.push(...point(v,(u-.5)*Math.PI*2,offset));
    uv.push(u,v);
    if(row&&i){
      const end=row*(sides+1)+i,prev=end-sides-1;
      indices.push(prev-1,end-1,prev,prev,end-1,end);
    }
  }
  data.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  data.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  data.setIndex(indices);data.computeVertexNormals();data.userData.avatarOwned=true;
  const mesh=new T.Mesh(data,mat);mesh.name='garment fabric';mesh.castShadow=true;root.add(mesh);
}

const sparkPixels=new Uint8Array(24*24*4);
for(let y=0;y<24;y++)for(let x=0;x<24;x++){
  const i=(y*24+x)*4,dx=Math.abs(x-11.5)/12,dy=Math.abs(y-11.5)/12;
  sparkPixels[i]=sparkPixels[i+1]=sparkPixels[i+2]=255;
  sparkPixels[i+3]=Math.floor(255*Math.max(0,1-dx-dy)**1.85*(.37+.63*Math.max(0,1-Math.min(dx,dy)*4)));
}
const sparkMap=new T.DataTexture(sparkPixels,24,24,T.RGBAFormat);
sparkMap.magFilter=T.LinearFilter;sparkMap.needsUpdate=true;

function sparks(root,item,point){
  const amount=brightPatterns.has(item.detail)?4:2;
  const accents=[];
  const sequins=item.detail==='sequin'||item.detail==='mesh';
  for(let i=0;i<amount;i++){
    const location=point(.34+(i%3)*.17,(-1)**i*(.43+.17*i),.016);
    accents.push(location);
    if(sequins||item.detail==='pearl'){
      const bead=part(root,'diamond',item.trim,...location,.015,.017,.007);
      bead.castShadow=false;
    }
  }
  if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const geometry=new T.BufferGeometry();
  geometry.userData.avatarOwned=true;
  const position=new T.Float32BufferAttribute(accents.flat(),3);
  geometry.setAttribute('position',position);
  const surface=new T.PointsMaterial({color:new T.Color(item.trim).lerp(new T.Color('#fff5e3'),.68),
    map:sparkMap,size:amount===4?.057:.039,transparent:true,opacity:.48,depthWrite:false,alphaTest:.025});
  surface.userData.avatarOwned=true;
  const points=new T.Points(geometry,surface);
  root.add(points);
  return function animate(time){
    const phase=mod(time+1.5,4.7);
    points.visible=phase<1.10;
    if(!points.visible)return;
    const age=phase/1.10;
    surface.opacity=Math.sin(age*Math.PI)**1.6*.60;
    for(const [i,[x,y,z]] of accents.entries())position.setXYZ(i,x+Math.sin(i+time*2)*.018*age,y+age*.068,z+age*.023);
    position.needsUpdate=true;
  };
}

export function buildPremiumGarment(avatar,look,item){
  const [cutTop,cutHem,sweep,defaultCollar,sleeve]=premiumCuts[item.cut];
  const morph=look.morph??0;
  const [high,low,shoulderDrop]=torsoLengths[morph];
  const section=torsoSection(morph,morph===0&&look.beard===2);
  const collar=item.hood?'hood':defaultCollar;
  const longCoat=['trench','pea','shawl','swing','wrapcoat'].includes(item.cut);
  const fitted=['wraptop','bustier','oneshoulder','halter','peplum','vowgown'].includes(item.cut);
  const quilted=['puffer','puffvest','liner'].includes(item.cut);
  const cape=collar==='cape';
  const compact=morph===3||morph===4;
  const root=new T.Group();root.name='garment-'+item.cut;avatar.model.add(root);
  const smooth=T.MathUtils.smoothstep,tones=fashionTones(item);
  const cloth=garmentCloth(item);

  function point(t,angle,offset=0){
    const side=Math.abs(Math.sin(angle));
    const front=Math.max(0,Math.cos(angle));
    const asymmetry=collar==='asym'?Math.sin(angle)*.18:0;
    const neckline=necklines[collar]??0;
    const sweet=collar==='sweetheart'?.14*front**13-.042*Math.exp(-55*(Math.abs(angle)-.55)**2):0;
    const upper=cutTop+asymmetry+front**(collar==='drape'?1.5:5)*neckline+sweet;
    const maxHem=morph===5?1.07:morph===3?1.13:morph===4?1.04:Infinity;
    const lower=Math.min(cutHem,maxHem);
    const hem=cape?lower*(.30+.7*(1-side**5))-.055*front:lower;
    const shoulder=sleeve==='bare'?0:side**4*shoulderDrop;
    const hemWave=longCoat?.014*Math.cos(angle*2)*t**4:0;
    const y=T.MathUtils.lerp(high+(low-high)*upper-shoulder,high+(low-high)*hem,t)+hemWave;
    const [width,depth,z=0]=section(y);
    const drape=(collar==='drape'||item.detail==='drape')?.017*Math.sin(angle*5+t*18)*(1-t)**2:0;
    const quilt=quilted?.013*(.5+.5*Math.sin(t*35)):0;
    const fold=quilt+Math.sin(angle*8+t*4)*.004+drape;
    const ease=(fitted?.026:.034)+quilt+Math.max(-.010,fold-quilt)+offset;
    const flare=smooth(t,.54,1);
    const halfWidth=width*(1+(sweep-1)*flare);
    const halfDepth=depth*(1+(sweep-1)*flare*.72);
    return [
      Math.sin(angle)*(halfWidth+ease),y,Math.cos(angle)*(halfDepth+ease)+z
    ];
  }
  fabric(root,cloth,point);
  const line=(tone,entries,size=.004,offset=.018)=>{
    const samples=[entries[0]];
    for(let i=1;i<entries.length;i++){
      const [a,b]=entries[i-1],[c,d]=entries[i];
      const length=Math.max(1,Math.ceil(Math.hypot((c-a)*2,d-b)*6));
      for(let j=1;j<=length;j++)samples.push([T.MathUtils.lerp(a,c,j/length),T.MathUtils.lerp(b,d,j/length)]);
    }
    garmentStroke(root,tone,samples.map(([height,angle])=>point(height,angle,offset)),size);
  };
  function band(at,size=.006,from=-3.13,to=3.13,tone=tones.edge){
    line(tone,Array.from({length:25},(_,i)=>[at,T.MathUtils.lerp(from,to,i/24)]),size);
  }
  function panel(tone,coordinates,offset=.026){
    const geometry=new T.BufferGeometry();
    const outline=coordinates.map(([t,a])=>new T.Vector2(a,t));
    const faces=T.ShapeUtils.triangulateShape(outline,[]),positions=[];
    function patch(a,b,c,depth){
      if(!depth){
        for(const v of [a,b,c])positions.push(...point(v.y,v.x,offset));
        return;
      }
      const ab=a.clone().lerp(b,.5),bc=b.clone().lerp(c,.5),ca=c.clone().lerp(a,.5);
      patch(a,ab,ca,depth-1);patch(ab,b,bc,depth-1);patch(ca,bc,c,depth-1);patch(ab,bc,ca,depth-1);
    }
    for(const face of faces){
      const [a,b,c]=face.map(index=>outline[index]);
      const span=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a));
      patch(a,b,c,span>.62?3:span>.24?2:1);
    }
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.computeVertexNormals();geometry.userData.avatarOwned=true;
    const mesh=new T.Mesh(geometry,tone);root.add(mesh);
  }

  if(['lapel','shawl','v','wrap','point'].includes(collar)){
    for(const side of [-1,1]){
      const facing=collar==='lapel'||collar==='shawl',target=collar==='wrap'?side*-.42:side*.03;
      const shape=collar==='point'
        ?[[.004,side*.86],[.028,side*.28],[.154,side*.23],[.21,side*.47],[.10,side*.69]]
        :facing
          ?[[.005,side*.75],[.07,side*.92],[.237,side*.69],[.217,side*.98],[.46,side*.57],[.54,target],[.24,side*.365],[.046,side*.43]]
          :[[.01,side*.84],[.16,side*.66],[.48,target],[.35,side*.13],[.15,side*.46]];
      panel(facing?tones.silk:tones.shade,shape,.034);
      line(tones.seam,[...shape,shape[0]],facing?.003:.0028,.043);
    }
  }else if(collar==='hood'){
    const [,,z]=point(0,Math.PI);
    const [width,depth]=section(high-.09);
    const hoodHeight=compact?.086:.108;
    const fabricHood=part(root,'fine',tones.shade,0,high-.060,z-.061,width*.74,hoodHeight,depth*.70,-.22);
    fabricHood.castShadow=false;
    const hoodCenter=[0,high-.078,z-.109];
    const hoodEdge=Array.from({length:14},(_,i)=>{
      const a=i/13*Math.PI;
      return [Math.cos(a)*width*.59,hoodCenter[1]+Math.sin(a)*hoodHeight,hoodCenter[2]+Math.sin(a)*.041];
    });
    garmentStroke(root,tones.edge,hoodEdge,.006);
    band(.056,.008,-1.62,1.62);
  }else{
    band(collar==='funnel'?.105:.029,collar==='cape'?.009:.006,-2.10,2.10,tones.silk);
    if(collar==='funnel')band(.068,.0025,-2.32,2.32,tones.seam);
  }

  if(collar==='halter'||collar==='asym'){
    const [width]=section(high-.09);
    const rise=compact?.011:.028;
    for(const side of collar==='asym'?[-1]:[-1,1]){
      const [x,y,z]=point(.018,side*.77,.011);
      const back=point(.018,side*(Math.PI-.77),.011);
      const strap=[[x,y,z],[side*width*.70,high+rise,z*.83],[side*width*.84,high+rise*1.4,.01],
        [side*width*.71,high+rise,-z*.83],back];
      garmentStroke(root,tones.silk,strap,collar==='asym'?.017:.011);
      garmentStroke(root,tones.edge,strap.map(([a,b,c])=>[a+side*.010,b,c+.004]),.003);
    }
  }

  if(sleeve!=='bare'){
    avatar.arms?.forEach((arm,i)=>{
      const side=i===0?-1:1;
      const short=sleeve==='short'||sleeve==='rolled',wide=sleeve==='wide'||sleeve==='padded';
      const [shortReach,longReach]=sleeveLengths[morph];
      const reach=short?shortReach:longReach;
      const top=morph===3?.106:morph===4?.055:.065;
      function sleevePoint(t,angle,offset=0){
        const y=T.MathUtils.lerp(top,-reach,t);
        const [x,width,depth,z]=sleeveSection(morph,side,y);
        const ease=.012+(wide?.027:.008)*smooth(t,0,.33)+offset;
        const flare=wide?.018*smooth(t,.62,1):0;
        return [x+Math.sin(angle)*(width+ease+flare),y,z+Math.cos(angle)*(depth+ease+flare)];
      }
      fabric(arm,cloth,sleevePoint);
      for(const [t,tone,radius] of [[.935,tones.shade,.009],[.895,tones.seam,.003],[.967,tones.edge,.004]]){
        const points=Array.from({length:16},(_,i)=>sleevePoint(t,i/15*6.28,.001));
        garmentStroke(arm,tone,points,radius);
      }
      const sideSeam=Array.from({length:7},(_,i)=>sleevePoint(.17+i*.12,side*1.27,.005));
      garmentStroke(arm,tones.seam,sideSeam,.0027);
      if(longCoat||item.cut==='trucker'||item.cut==='blazer'){
        const [x,y,z]=sleevePoint(.88,side*.34,.006);
        part(arm,'fine',tones.metal,x,y,z,.009,.010,.006);
      }
    });
  }
  tailorGarment(root,item,{point,line,panel,band,tones,collar});
  avatar.garmentEffect=sparks(root,item,point);
  avatar.garmentPin=point(.43,.58,.045);
  return root;
}
