import * as T from 'three';
import {part} from './models.js';

const frame=new T.TorusGeometry(1.11,.105,9,38);
const inlay=new T.TorusGeometry(1.015,.021,7,48);
const disc=new T.CircleGeometry(1.02,52);
const vertex=`
  varying vec2 portalUv;
  void main() {
    portalUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`;
const fragment=`
  uniform vec3 tint;
  uniform float seconds;
  varying vec2 portalUv;
  void main() {
    vec2 p = portalUv;
    float r = length(p);
    float angle = atan(p.y,p.x);
    float spin = angle * 3.0 - r * 9.0 + seconds * 0.8;
    float wind = pow(0.5 + 0.5 * sin(spin + sin(p.y * 6.0 - seconds)), 4.0);
    float gauze = 0.5 + 0.5 * cos(p.y * 15.0 + p.x * 6.0 - seconds * 0.7);
    float edge = smoothstep(0.67,0.98,r);
    vec3 pearl = mix(tint,vec3(0.82,0.60,1.0),0.28 + 0.24 * sin(angle + r*6.0));
    vec3 light = mix(pearl,vec3(0.95,1.0,1.0),wind * 0.5 + edge * 0.28);
    float fade = 1.0 - smoothstep(0.93,1.01,r);
    gl_FragColor = vec4(light, (0.32 + wind * 0.24 + gauze * 0.13 + edge * 0.28) * fade);
    #include <colorspace_fragment>
  }
`;

export function mountAeriePortalArt(scene,portals,height){
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const displays=portals.map(({x,z,tint})=>{
    const gate=new T.Group();gate.position.set(x,height(x,z),z);scene.add(gate);
    const metal=new T.MeshStandardMaterial({color:'#756b95',roughness:.43,metalness:.20});
    const gem=new T.MeshStandardMaterial({color:tint,emissive:tint,emissiveIntensity:.7,roughness:.42});
    const magic=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
      uniforms:{seconds:{value:0},tint:{value:new T.Color(tint)}},transparent:true,side:T.DoubleSide,depthWrite:false});
    const ring=new T.Mesh(frame,metal),rim=new T.Mesh(inlay,gem),surface=new T.Mesh(disc,magic);
    ring.position.y=rim.position.y=surface.position.y=1.58;
    rim.position.z=.087;surface.position.z=.009;surface.renderOrder=1;gate.add(ring,rim,surface);
    const rear=rim.clone();rear.position.z=-.087;gate.add(rear);
    part(gate,'cyl','#827b99',0,.025,0,1.42,.16,1.02);
    part(gate,'cyl','#cac0d4',0,.108,0,1.27,.065,.88);
    part(gate,'cyl',gem,0,.142,0,.93,.018,.67);
    for(const side of [-1,1]){
      part(gate,'cube','#968bac',side*.93,.24,0,.38,.28,.59);
      part(gate,'cyl',metal,side*.93,.53,0,.125,.57,.125);
      part(gate,'diamond',gem,side*1.25,2.24,0,.092,.17,.082);
      for(let i=0;i<5;i++){
        const angle=(i-2)*.34+side*Math.PI/2;
        part(gate,'diamond',i%2?gem:'#ffe6b4',Math.sin(angle)*1.12,1.58+Math.cos(angle)*1.12,side*.101,.041,.067,.043,0,0,-angle);
      }
    }
    const crown=part(gate,'diamond',gem,0,2.89,0,.15,.23,.102);
    for(const [offset,color] of [[-.23,'#f8eabd'],[.23,'#e1e6ff']])part(gate,'diamond',color,offset,2.69,0,.058,.094,.051);
    const motes=Array.from({length:12},(_,i)=>
      part(gate,'diamond',i%3?gem:'#fff1d2',0,0,0,i%3?.025:.043,i%3?.047:.064,.030));
    return {gate,magic,gem,metal,crown,motes};
  });
  function update(seconds){
    const t=reduced?0:seconds;
    for(const {magic,gem,crown,motes} of displays){
      magic.uniforms.seconds.value=t;
      gem.emissiveIntensity=.68+.16*Math.sin(t*1.45);
      crown.rotation.y=t*.66;
      for(const [i,mote] of motes.entries()){
        const a=i*2.39996+t*.36,r=1.22+.22*Math.sin(i*3.1+t*.65);
        mote.position.set(Math.sin(a)*r,1.58+Math.cos(a)*r,.20+.25*Math.sin(a+i));
        mote.rotation.z=-a;
      }
    }
  }
  update(0);
  return {update,destroy(){
    for(const {gate,magic,gem,metal} of displays){gate.removeFromParent();magic.dispose();gem.dispose();metal.dispose();}
  }};
}
