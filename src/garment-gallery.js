import * as T from 'three';
import {dressTraveler} from './wardrobe-art.js';
import {wardrobeStock} from './adventure-gear.js';
import {defaultLook} from './wardrobe.js';

export function garmentDisplay(id,back=false){
  const item=wardrobeStock[id];
  if(item?.slot!=='clothing')return null;
  const model=new T.Group(),arms=[new T.Group(),new T.Group()];
  for(const [i,arm] of arms.entries()){
    arm.position.set(i===0?-.249:.249,1.407,.005);
    arm.rotation.z=i===0?-.29:.29;
    model.add(arm);
  }
  const stand=dressTraveler({model,arms},{...defaultLook,clothing:id});
  stand.garmentEffect?.(3.71);
  model.rotation.y=(back?Math.PI:0)-.36;
  return {model,item};
}

const rgba=(hex,alpha)=>`rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${alpha})`;

function sparkle(ctx,x,y,r,tint){
  ctx.fillStyle=tint;
  ctx.beginPath();
  ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.16,y-r*.16,x+r,y);
  ctx.quadraticCurveTo(x+r*.16,y+r*.16,x,y+r);ctx.quadraticCurveTo(x-r*.16,y+r*.16,x-r,y);
  ctx.quadraticCurveTo(x-r*.16,y-r*.16,x,y-r);ctx.fill();
}

export function paintGarmentArt(canvas,layer,item,id){
  const {width:w,height:h}=canvas,ctx=canvas.getContext('2d');
  const hash=[...id].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
  let seed=hash;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const a=ctx.createRadialGradient(w*.49,h*.46,0,w*.5,h*.48,w*.65);
  a.addColorStop(0,'#846d89');a.addColorStop(.41,'#49405f');a.addColorStop(1,'#19152d');
  ctx.fillStyle=a;ctx.fillRect(0,0,w,h);
  const shine=ctx.createRadialGradient(w*.74,h*.25,0,w*.75,h*.25,w*.62);
  shine.addColorStop(0,rgba(item.trim,.26));shine.addColorStop(1,rgba(item.trim,0));
  ctx.fillStyle=shine;ctx.fillRect(0,0,w,h);

  ctx.save();
  ctx.translate(w*.5,h*.49);ctx.rotate(-.30);
  ctx.strokeStyle=rgba(item.trim,.27);ctx.lineWidth=Math.max(.65,w/620);
  for(const radius of [.37,.44]){
    ctx.beginPath();ctx.ellipse(0,0,w*radius,h*radius*.61,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();

  const large=w>=500;
  for(let i=0;i<(large?110:52);i++){
    const angle=i*2.39996,spread=.53+.44*random();
    const x=w*(.5+Math.cos(angle)*spread*.49),y=h*(.51+Math.sin(angle)*spread*.51);
    const size=(.6+random()*1.9)*(large?1.52:1);
    ctx.fillStyle=rgba(i%3?item.trim:'#fff7dd',.16+random()*.56);
    ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill();
    if(i%11===0)sparkle(ctx,x,y,size*3,rgba(i%3?'#fff5d8':item.trim,.79));
  }

  ctx.save();
  ctx.shadowColor='#140e22b0';ctx.shadowBlur=large?23:9;ctx.shadowOffsetY=large?7:3;
  ctx.drawImage(layer,0,0,w,h);
  ctx.restore();

  for(let i=0;i<(large?14:7);i++){
    const turn=i*2.39996+.7,spread=.67+(i%3)*.10;
    const x=w*(.5+Math.sin(turn)*spread*.46),y=h*(.49+Math.cos(turn)*spread*.49);
    const size=(large?3.7:2.2)+(i%4)*(large?1.86:.8);
    sparkle(ctx,x,y,size,'#ffe9b6');
    sparkle(ctx,x,y,size*.45,'#fffdfa');
  }
  ctx.strokeStyle=rgba(item.trim,.48);ctx.lineWidth=Math.max(1,w/500);
  ctx.strokeRect(w*.019,h*.022,w*.962,h*.956);
}
