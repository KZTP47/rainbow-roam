import * as T from 'three';
import {seeded} from './map-data.js';
import {vowbellChurches,vowbellPlaces} from './vowbell.js';

const pi2=Math.PI*2;
const wrap=(value,span)=>(value%span+span)%span;

function petalGeometry(){
  const shape=new T.Shape();
  shape.moveTo(0,-1);
  shape.bezierCurveTo(-.56,-.56,-.88,.18,-.56,.63);
  shape.bezierCurveTo(-.30,1.03,-.08,.94,0,.70);
  shape.bezierCurveTo(.12,1.04,.36,1.00,.57,.67);
  shape.bezierCurveTo(.88,.16,.62,-.54,0,-1);
  const geometry=new T.ShapeGeometry(shape,7);
  const vertices=geometry.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const [x,y]=[vertices.getX(i),vertices.getY(i)];
    vertices.setZ(i,.37*x*x+.14*y*y);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function starGeometry(){
  const shape=new T.Shape();
  for(let i=0;i<8;i++){
    const a=pi2*i/8,r=i%2===0?1:.24;
    const point=[Math.sin(a)*r,Math.cos(a)*r];
    if(i===0)shape.moveTo(...point);
    else shape.lineTo(...point);
  }
  shape.closePath();
  return new T.ShapeGeometry(shape);
}

export function vowbellEffects(scene,height,anchors){
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
  const random=seeded(61053),dummy=new T.Object3D();
  const petalColors=['#ff8ebc','#fac0d9','#e9408d','#ffaece','#fff0e7','#f37aaa'];
  const petalCount=reduced?62:244;
  const petals=new T.InstancedMesh(petalGeometry(),
    new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.91,depthWrite:false}),petalCount);
  petals.name='Falling cherry blossom petals';
  petals.instanceMatrix.setUsage(T.DynamicDrawUsage);
  petals.frustumCulled=false;scene.add(petals);
  const flakes=Array.from({length:petalCount},(_,i)=>{
    petals.setColorAt(i,new T.Color(petalColors[i%petalColors.length]));
    return [random()*51,random()*51,random()*11,random()*pi2,random()];
  });
  const layers=Object.entries(anchors).map(([id,positions])=>{
    const glints=new T.InstancedMesh(starGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,
      opacity:.97,depthWrite:false,blending:T.AdditiveBlending}),positions.length*3);
    glints.name=id+' sparkle effects';glints.instanceMatrix.setUsage(T.DynamicDrawUsage);
    glints.frustumCulled=false;
    for(let i=0;i<glints.count;i++)glints.setColorAt(i,new T.Color(['#ffeb9c','#fff2ff','#ff94bf'][i%3]));
    scene.add(glints);
    return {glints,positions};
  });
  const buildings=Object.entries(vowbellChurches).map(([id,p])=>({...p,x:vowbellPlaces[id].x,z:vowbellPlaces[id].z}));
  const covered=(x,y,z)=>buildings.some(b=>Math.abs(x-b.x)<b.half+.52&&z>b.z+b.back-.56&&z<b.z+b.front+.45&&y<height(b.x,b.z)+b.roof+.16);
  return function update(time,player){
    const elapsed=time*(reduced?.37:1),centerX=player?.x??0,centerZ=player?.z??0;
    for(const [i,[ox,oz,oy,phase,scale]] of flakes.entries()){
      const baseX=centerX+wrap(ox-centerX+elapsed*(.62+scale*.49),51)-25.5;
      const baseZ=centerZ+wrap(oz-centerZ+elapsed*.18,51)-25.5;
      const x=baseX+Math.sin(phase+elapsed*1.14)*(.43+scale*.43);
      const z=baseZ+Math.cos(phase+elapsed*.79)*.53;
      const floor=height(x,z),y=floor+.24+wrap(oy-elapsed*(.63+scale*.48),11);
      const visibility=covered(x,y,z)?0:T.MathUtils.smoothstep(y-floor,.18,.53);
      dummy.position.set(x,y,z);
      dummy.rotation.set(phase+elapsed*1.12,phase*.63+elapsed*.96,Math.sin(phase+elapsed)*.32);
      dummy.scale.setScalar(visibility*(.071+scale*.112));
      dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix);
    }
    petals.instanceMatrix.needsUpdate=true;
    const view=scene.userData.vowbellCamera?.quaternion;
    for(const {glints,positions} of layers){
      for(const [index,point] of positions.entries())for(let j=0;j<3;j++){
        const phase=elapsed*(1.12+j*.28)+index*1.98+j*2.35;
        const twinkle=reduced?.67:.28+.72*(.5+.5*Math.sin(phase))**3;
        dummy.position.set(point.x+Math.sin(phase)*.36,point.y+(j-1)*.34+Math.cos(phase)*.21,point.z+Math.sin(phase*.47)*.19);
        if(view)dummy.quaternion.copy(view);
        else dummy.rotation.set(0,0,0);
        dummy.rotateZ(phase*.20+j*.17);
        dummy.scale.setScalar((.077+j*.038)*twinkle);
        dummy.updateMatrix();glints.setMatrixAt(index*3+j,dummy.matrix);
      }
      glints.instanceMatrix.needsUpdate=true;
    }
  };
}
