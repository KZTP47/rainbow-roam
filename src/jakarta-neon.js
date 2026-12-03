import * as T from 'three';
import {seeded} from './map-data.js';
import {southeastStructures} from './southeast.js';
import {routeMaps} from './southeast-routes.js';

const colors=['#48e2ff','#fc69ea','#696dff','#66ffde'];
const neighborhoods=[
  ['PASAR MALAM','KOPI BULAN','JALAN BIRU','TOKO REMPAH','PASAR KACA'],
  ['LORONG KACA','TATA LAMPU','SENI BIRU','KIOS UBIN','BENGKEL CAHAYA'],
  ['DERMAGA BIRU','ARUS MALAM','PERAHU BULAN','JALUR AIR','PINTU KANAL'],
  ['TAMAN KANAL','KIOS PANDAN','JEMBATAN BULAN','LAMPU LOTUS','JALAN POHON']
];

function signTexture(text,color,tall){
  const canvas=document.createElement('canvas');
  canvas.width=tall?360:768;
  canvas.height=tall?702:266;
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const words=tall?text.split(' '):[text];
  const frame=(margin,lineColor,width,blur)=>{
    c.beginPath();c.roundRect(margin,margin,w-margin*2,h-margin*2,tall?34:27);
    c.strokeStyle=lineColor;c.lineWidth=width;c.shadowColor=color;c.shadowBlur=blur;c.stroke();
  };
  c.fillStyle='#071431';
  c.beginPath();c.roundRect(51,48,w-102,h-96,30);c.fill();
  frame(45,color,15,37);
  frame(45,color,6,16);
  frame(45,'#ccfcff',2,1);
  c.textAlign='center';c.textBaseline='middle';
  c.font='900 '+(tall?43:68)+'px Nunito, sans-serif';
  words.forEach((word,index)=>{
    const y=h/2+(index-(words.length-1)*.5)*(tall?90:0);
    c.shadowBlur=35;c.fillStyle=color;c.fillText(word,w*.5,y,w-146);
    c.shadowBlur=7;c.fillStyle='#ebfdff';c.fillText(word,w*.5,y,w-146);
  });
  c.shadowBlur=0;
  if(tall){
    for(let i=0;i<5;i++){
      const y=95+i*15;
      c.fillStyle=i%2?color:'#e4ffff';
      c.fillRect(w*.35,y,w*.30,3);
      c.fillRect(w*.35,h-y,w*.30,3);
    }
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

function streetGlints(scene,land,rand,time){
  const positions=[],tints=[],phases=[],sizes=[];
  for(let i=0;i<208;i++){
    const a=rand()*Math.PI*2,r=4+rand()*53,x=Math.sin(a)*r,z=Math.cos(a)*r;
    const height=land.height(x,z);
    positions.push(x,Math.max(height,.48)+.33+rand()*8,z);
    const col=new T.Color(colors[i%colors.length]);
    tints.push(col.r,col.g,col.b);
    phases.push(rand()*Math.PI*8);
    sizes.push(2.2+rand()*7.8);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('hue',new T.Float32BufferAttribute(tints,3));
  geometry.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
  geometry.setAttribute('size',new T.Float32BufferAttribute(sizes,1));
  const material=new T.ShaderMaterial({
    uniforms:{time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`
      uniform float time;
      attribute vec3 hue;
      attribute float phase,size;
      varying vec3 vHue;
      varying float glint;
      void main(){
        float shift=phase+time*.53;
        vec3 p=position+vec3(sin(shift)*1.25,cos(shift*1.35)*.45,cos(shift)*.9);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        glint=pow(.5+.5*sin(time*(1.9+fract(phase)) + phase*12.),3.);
        glint*=1.-smoothstep(41.,126.,-mv.z);
        vHue=hue;
        gl_PointSize=clamp(size*(.88+glint*.81)*25./max(4.,-mv.z),2.,18.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 vHue;
      varying float glint;
      void main(){
        vec2 p=abs(gl_PointCoord-.5)*2.;
        float halo=pow(max(0.,1.-length(p)),2.8);
        float cross=(exp(-p.x*16.)+exp(-p.y*16.))*pow(max(0.,1.-max(p.x,p.y)),2.);
        gl_FragColor=vec4(mix(vHue,vec3(.82,.94,1.),halo*.72),glint*(halo*.53+cross*.40));
        #include <colorspace_fragment>
      }`
  });
  scene.add(new T.Points(geometry,material));
}

function streetGlow(scene,x,y,z,color,scale,time,phase){
  const material=new T.ShaderMaterial({
    uniforms:{time,tint:{value:new T.Color(color)},phase:{value:phase}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide,
    vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 p;uniform vec3 tint;uniform float time,phase;
      void main(){
        float r=length((p-.5)*2.);
        float glow=pow(max(0.,1.-r),2.);
        float waves=.88+.12*sin(time*2.7+phase+p.y*8.);
        gl_FragColor=vec4(tint,glow*waves*.49);
        #include <colorspace_fragment>
      }`
  });
  const patch=new T.Mesh(new T.PlaneGeometry(7.5*scale,5.1*scale),material);
  patch.rotation.x=-Math.PI*.5;patch.position.set(x,y,z);
  scene.add(patch);
}

export function mountJakartaNeon(scene,realm,land){
  const map=routeMaps[realm],seed=map?.seed??98133;
  const rand=seeded(seed),time={value:0},art=[];
  const signs=neighborhoods[Math.max(0,map?.branchIndex??0)];
  const skyline=['STARLING LINE','BIRU TOWER','KOTA LINK','CANAL EXPRESS'];
  for(const [i,[kind,x,z]] of southeastStructures[realm].entries()){
    const y=land.height(x,z);
    const color=colors[(i+seed%colors.length)%colors.length];
    const stand=kind==='awning',wide=kind==='pasar';
    const text=signs[(i+(map?.order??0))%signs.length];
    const zFace=z+(stand?1.13:wide?2.54:2.28);
    const w=wide?5.8:stand?3.5:4.15;
    const sign=new T.Mesh(new T.PlaneGeometry(w,1.46),new T.MeshBasicMaterial({
      map:signTexture(text,color,false),transparent:true,side:T.DoubleSide,toneMapped:false,depthWrite:false
    }));
    sign.position.set(x,y+(stand?2.96:wide?3.22:4.05),zFace);
    const phase=rand()*6.28;
    scene.add(sign);art.push([sign.material,phase]);
    if(!stand&&i%2===0){
      const tag=new T.Mesh(new T.PlaneGeometry(1.47,2.89),new T.MeshBasicMaterial({
        map:signTexture(skyline[i%skyline.length],colors[(i+1)%colors.length],true),
        transparent:true,side:T.DoubleSide,toneMapped:false,depthWrite:false
      }));
      tag.position.set(x+(wide?3.71:1.72),y+(wide?2.1:2.61),zFace+.075);
      scene.add(tag);art.push([tag.material,phase+.8]);
    }
    streetGlow(scene,x,land.height(x,zFace)+.04,zFace-.20,color,wide?1.2:.88,time,phase);
  }
  streetGlints(scene,land,rand,time);
  return elapsed=>{
    time.value=elapsed;
    for(const [material,phase] of art){
      const flicker=Math.sin(elapsed*8.9+phase)*Math.sin(elapsed*3.1+phase);
      material.opacity=.90+.091*Math.sin(elapsed*1.8+phase)-Math.max(0,flicker-.81)*.43;
    }
  };
}
