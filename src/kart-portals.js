import * as T from 'three';
import {part,branch,material} from './models.js';
import {kartPadPoint,kartPortalSites,kartPortalTowns,rankedKartPortalSites,validKartPortalSite} from './kart-portal-layout.js';

export {kartPortalSites,kartPortalTowns};

function layPad(group,gate,height){
  const across=9,depth=8,points=[],colors=[],indices=[];
  const face=new T.Color('#c4aa98'),border=new T.Color('#6e556d'),detail=new T.Color('#d7ba9c');
  for(let row=0;row<=depth;row++)for(let col=0;col<=across;col++){
    const side=3.76*col/across-1.88,front=3.27*row/depth-.72;
    const [x,z]=kartPadPoint(gate,side,front),y=height(x,z)-gate.y;
    points.push(side,y+.029,front);
    const edge=row===0||row===depth||col===0||col===across;
    const swatch=edge?border:(row+col)%3===0?detail:face;
    colors.push(swatch.r,swatch.g,swatch.b);
    if(row>0&&col>0){
      const current=row*(across+1)+col,a=current-1,b=current-across-1,c=b-1;
      indices.push(current,b,a,b,c,a);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.92}));
  mesh.receiveShadow=true;group.add(mesh);
}

function art(gate,height){
  const group=new T.Group();
  group.name='Kart Coast gate '+gate.id;
  group.position.set(gate.x,gate.y,gate.z);group.rotation.y=gate.facing;
  const frame='#512e49',accent='#be4c6b',gold='#ebc282';
  const neon=material('#96ebe0',{emissive:'#25a9a5',emissiveIntensity:.55});
  layPad(group,gate,height);
  for(const side of [-1,1]){
    const x=side*1.41;
    const pad=height(...kartPadPoint(gate,x,0))-gate.y;
    part(group,'cyl',frame,x,pad*.5+.14,0,.39,Math.abs(pad)+.27,.39);
    part(group,'cube',accent,x,1.37,0,.49,2.76,.50);
    part(group,'cube',gold,x,2.58,0,.58,.13,.56);
    part(group,'cyl',neon,x,1.48,.275,.032,1.68,.035);
    part(group,'diamond',neon,x,2.91,0,.19,.28,.19);
    branch(group,frame,[x,2.63,0],[side*.87,3.36,0],.18);
  }
  part(group,'cube',frame,0,3.36,0,1.92,.58,.24);
  for(const side of [-1,1])for(let i=0;i<10;i++)for(let row=0;row<2;row++)
    part(group,'cube',(i+row)%2?'#fff6d8':'#433148',(i-4.5)*.177,3.23+row*.18,side*.137,.174,.178,.038);
  const board=document.createElement('canvas');board.width=512;board.height=114;
  const ctx=board.getContext('2d');
  ctx.fillStyle=frame;ctx.fillRect(0,0,512,114);ctx.strokeStyle=gold;ctx.lineWidth=7;ctx.strokeRect(5,5,502,104);
  ctx.fillStyle='#ffedb4';ctx.font='800 44px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('KART COAST',256,55);
  const texture=new T.CanvasTexture(board);texture.colorSpace=T.SRGBColorSpace;
  part(group,'cube',frame,0,3.72,0,1.94,.45,.12);
  const labelMaterial=new T.MeshBasicMaterial({map:texture});
  for(const side of [1,-1]){
    const label=new T.Mesh(new T.PlaneGeometry(1.86,.42),labelMaterial);
    label.position.set(0,3.72,side*.063);label.rotation.y=side===1?0:Math.PI;group.add(label);
  }
  for(let i=0;i<4;i++)for(const side of [-1,1]){
    const x=side*(.84-i*.18),z=1.73-i*.37;
    part(group,'cube',neon,x,height(...kartPadPoint(gate,x,z))-gate.y+.063,z,.39,.025,.096).rotation.y=side*.51;
  }
  const glaze=new T.Mesh(new T.RingGeometry(.59,.626,40),new T.MeshBasicMaterial({color:'#94ffeb',side:T.DoubleSide,
    transparent:true,opacity:.88}));
  glaze.position.y=1.58;group.add(glaze);
  return {group,glaze};
}

export function installKartPortals(scene,realm,clear,height,placements,planned=[],landRoad){
  const gates=[];
  for(const town of kartPortalTowns(realm)){
    const primary=planned.find(gate=>gate.id===town.id);
    const valid=primary&&validKartPortalSite(realm,primary,clear,height,placements,landRoad)
      &&gates.every(other=>Math.hypot(other.x-primary.x,other.z-primary.z)>=8.7);
    const gate=valid?primary:rankedKartPortalSites(realm,town,clear,height,placements,gates,landRoad)[0];
    if(gate){
      const model=art(gate,height);scene.add(model.group);
      gates.push({...gate,...model});
    }
  }
  const active=gates.length>0;
  return {gates,
    near(x,z){return active?gates.find(gate=>Math.hypot(x-gate.x,z-gate.z)<2.55):null;},
    blocks(x,z){
      return active&&gates.some(gate=>[-1.41,1.41].some(side=>
        Math.hypot(x-gate.x-Math.cos(gate.facing)*side,z-gate.z+Math.sin(gate.facing)*side)<.48));
    },
    update(time){
      for(const {glaze} of gates){
        const phase=time*2.35;
        glaze.material.opacity=.55+Math.sin(phase)*.31;
        glaze.rotation.y=Math.sin(phase*.67)*.32;
        glaze.scale.setScalar(1+Math.sin(phase)*.12);
      }
    }
  };
}
