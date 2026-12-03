import * as T from 'three';
import {branch,part} from './models.js';

const bronze='#b27636', parchment='#ffe5ad';
const light=color=>new T.MeshBasicMaterial({color,toneMapped:false});
const tau=Math.PI*2;

function frame(parent,x,y,z){
  const group=new T.Group();
  group.position.set(x,y,z);
  parent.add(group);
  return group;
}

function hoop(root,radius,width,color,x=0,y=0,z=0){
  const mesh=new T.Mesh(new T.TorusGeometry(radius,width,5,44),color);
  mesh.position.set(x,y,z);
  mesh.userData.undergroundOwned=true;
  root.add(mesh);
  return mesh;
}

function facets(root,a,b,num,rx,rz){
  for(let i=0;i<num;i++){
    const turn=i/num*tau,x=Math.cos(turn)*rx,z=Math.sin(turn)*rz;
    part(root,'diamond',i%2?a:b,x,.16,z,.13,.31,.14,0,turn,.28);
  }
}

const motifs={
  roots(root,a,b){
    for(let i=0;i<8;i++){
      const t=i/8*tau,x=Math.sin(t),z=Math.cos(t);
      branch(root,'#8e4a29',[x*1.72,.60,z*1.72],[x*1.33,.13,z*1.32],.113);
      branch(root,bronze,[x*1.33,.13,z*1.32],[x*.69,-.08,z*.70],.075);
      part(root,'diamond',i%2?a:b,x*.68,-.08,z*.70,.14,.23,.13,0,t);
    }
  },
  cistern(root,a,b){
    for(let i=0;i<4;i++){
      hoop(root,1.30-i*.22,.043,i%2?a:b,0,.49-i*.20).rotation.x=Math.PI*.5;
      part(root,'diamond',a,-.54+i*.36,.35-i%2*.25,0,.10,.39,.11);
    }
  },
  fork(root,a,b){
    for(const s of [-1,1]){
      branch(root,bronze,[s*.25,.24,0],[s*1.22,.53,0],.082);
      for(const z of [-.30,.30]){
        branch(root,s>0?a:b,[s*.61,.41,0],[s*1.24,.53,z],.05);
        part(root,'diamond',s>0?b:a,s*1.26,.55,z,.12,.19,.12);
      }
    }
  },
  hoist(root,a,b){
    hoop(root,.62,.086,b,0,.58);
    part(root,'cyl',bronze,0,.57,0,.49,.11,.49,Math.PI*.5);
    for(const x of [-.62,.62]){
      branch(root,parchment,[x,.61,0],[x,.10,0],.025);
      part(root,'cube',bronze,x,.06,0,.36,.15,.34);
      part(root,'diamond',a,x,.17,0,.13,.12,.14);
    }
  },
  eggs(root,a,b){
    for(let i=0;i<6;i++){
      const t=i/6*tau,x=Math.cos(t)*.95,z=Math.sin(t)*.95;
      part(root,'low',i%2?a:b,x,.29,z,.20,.35,.20,0,t);
      part(root,'cyl',bronze,x,.01,z,.29,.12,.28);
    }
    hoop(root,1.21,.041,a).rotation.x=Math.PI*.5;
  },
  loom(root,a,b){
    for(const z of [-.45,.45]){
      part(root,'cube',bronze,0,.50,z,2.50,.11,.13);
      for(let i=0;i<9;i++){
        const x=(i-4)*.26;
        branch(root,i%2?a:b,[x,.44,z],[x+.09,.07,-z],.024);
      }
    }
    part(root,'diamond',b,.13,.31,0,.19,.12,.40);
  },
  sluice(root,a,b){
    for(let i=0;i<5;i++){
      const y=.18+i*.105;
      part(root,'cube',bronze,0,y,.72-i*.29,2.30-i*.20,.10,.28);
      part(root,'cube',i%2?a:b,0,y+.061,.72-i*.29,1.10+i*.09,.027,.175);
    }
  },
  bells(root,a,b){
    for(let i=0;i<6;i++){
      const t=i/6*tau,x=Math.cos(t),z=Math.sin(t);
      branch(root,bronze,[x,.70,z],[x,.45,z],.030);
      part(root,'cone',i%2?a:b,x,.29,z,.20+i*.018,.36,.22+i*.012);
      part(root,'cyl',bronze,x,.11,z,.25,.07,.25);
    }
    hoop(root,1.07,.043,a,0,.67).rotation.x=Math.PI*.5;
  },
  basalt(root,a,b){
    for(let i=0;i<8;i++){
      const t=i/8*tau,x=Math.sin(t)*1.06,z=Math.cos(t)*.76,w=.16+i%3*.065;
      part(root,'cyl','#374458',x,.26,z,w,.53+i%3*.12,w,0,t);
      part(root,'cyl',i%2?a:b,x,.60+i%3*.055,z,w,.060,w,0,t);
    }
  },
  fault(root,a,b){
    for(let i=0;i<5;i++){
      const x=(i-2)*.44;
      part(root,'diamond',i%2?a:b,x,.33,Math.sin(i*1.4)*.34,.33,.52,.163,.22,i,.24);
      part(root,'diamond',parchment,x+.19,.42,-.07,.067,.167,.105,0,i,.21);
    }
  },
  crown(root,a,b){
    for(let i=0;i<7;i++){
      const turn=i/7*tau,x=Math.cos(turn)*.92,z=Math.sin(turn)*.92;
      const color=i===0?'#472b36':i%2?a:b;
      part(root,'cube',bronze,x,.11,z,.31,.20,.36,0,turn);
      part(root,'diamond',color,x,.32,z,.16,i===0?.12:.29,.17,0,turn);
    }
    hoop(root,.85,.047,b,0,.25).rotation.x=Math.PI*.5;
  },
  heart(root,a,b){
    hoop(root,.99,.064,b,0,.42);
    hoop(root,.77,.033,a,0,.42).rotation.y=Math.PI*.5;
    part(root,'diamond',a,0,.43,0,.42,.51,.37);
    for(const s of [-1,1])part(root,'diamond',b,s*1.06,.43,0,.24,.14,.13);
  }
};

export function burrowWallDetail(parent,layout,cx,cz,dx,dz,noise){
  const {motif,colors}=layout.inscription;
  const root=frame(parent,cx,2.18,cz);
  root.rotation.y=Math.atan2(-dx,-dz);
  const [,rim,face,accent,secondary]=colors;
  if(motif==='roots'||motif==='eggs'||motif==='basalt'){
    for(let i=0;i<5;i++){
      const x=(i-2)*.24,y=Math.sin(i*2.7+noise)*.27;
      branch(root,rim,[x,-.15,0],[x-.14,y+.37,.055],.045);
      part(root,'diamond',i%2?secondary:accent,x-.14,y+.40,.10,.079,.13,.06,0,0,i*.16);
    }
  }else if(motif==='cistern'||motif==='sluice'||motif==='hoist'){
    part(root,'cube',face,0,.03,.03,1.30,.63,.1);
    for(let i=0;i<4;i++){
      const y=i*.13-.20;
      part(root,'cube',i%2?accent:secondary,0,y,.10,.93-i*.15,.028,.052);
      part(root,'diamond',bronze,-.56+i*.11,y,.11,.041,.046,.039);
    }
  }else{
    for(let i=0;i<5;i++){
      const x=(i-2)*.24,y=Math.cos(i*.72)*.23;
      part(root,'cube',rim,x,y,.028,.145,.51,.09,0,0,i*.27-.55);
      part(root,'diamond',i%2?accent:secondary,x,y+.10,.084,.085,.16,.048,0,0,i*.27-.55);
    }
  }
}

export function mountBurrowArt(scene,layout){
  const {motif,colors,cell}=layout.inscription;
  const [stone,rim,face,accent,secondary]=colors;
  const a=light(accent),b=light(secondary);
  const entry=frame(scene,layout.entry.wx,0,layout.entry.wz);
  // Arch and trim sit above the entrance lane. The floor keeps its original clearance.
  part(entry,'cube',face,0,2.89,-.72,2.2,.19,.44);
  part(entry,'cube',a,0,2.77,-.72,1.79,.042,.41);
  for(const s of [-1,1]){
    part(entry,'cube',rim,s*.94,2.63,-.72,.34,.36,.41,0,0,s*.32);
    part(entry,'diamond',s<0?a:b,s*.67,2.98,-.53,.125,.17,.13);
  }
  part(entry,'diamond',b,0,2.91,-.44,.27,.15,.04);

  const chamber=frame(scene,cell.wx,0,cell.wz);
  const floor=hoop(chamber,1.16,.038,a,0,.022);
  floor.rotation.x=Math.PI*.5;
  part(chamber,'cyl',stone,0,.012,0,1.04,.018,1.04);
  for(let i=0;i<8;i++){
    const angle=i/8*tau;
    part(chamber,'diamond',i%2?a:b,Math.cos(angle)*1.32,.031,Math.sin(angle)*1.32,.108,.021,.108,0,angle);
  }
  const hanging=frame(chamber,0,2.83,0);
  const supports=frame(chamber,0,3.54,0);
  for(const x of [-1.56,1.56]){
    branch(supports,rim,[x,0,-1.47],[x,0,1.47],.076);
    part(supports,'cube',face,x,0,0,.16,.13,3.01);
  }
  branch(supports,face,[-1.60,0,0],[1.60,0,0],.086);
  branch(supports,bronze,[0,0,0],[0,-.23,0],.045);
  motifs[motif](hanging,a,b);
  facets(supports,a,b,8,1.46,1.08);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  return time=>{
    if(reduce)return;
    hanging.rotation.y=Math.sin(time*.67)*.17;
    hanging.position.y=2.83+Math.sin(time*1.33)*.044;
  };
}
