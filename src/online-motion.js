import {Raycaster,Vector2} from 'three';

export function stepOnlinePose(group,pose,dt,{snap=false,limit=12}={}){
  const at=group.position,heading=group.rotation;
  const dx=pose.x-at.x,dz=pose.z-at.z,gap=Math.hypot(dx,dz);
  const factor=snap||gap>limit?1:-Math.expm1(-12*dt);
  const angle=pose.facing-heading.y;
  heading.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*factor;
  at.x+=dx*(gap<.006?1:factor);
  at.y+=(pose.y-at.y)*(Math.abs(pose.y-at.y)<.006?1:factor);
  at.z+=dz*(gap<.006?1:factor);
  return factor<1?gap*factor:0;
}

export function onlineWalking(actor,travel,reported,dt){
  if(reported||travel>dt*.28)actor.walkTime=.14;
  else actor.walkTime=Math.max(0,(actor.walkTime??0)-dt);
  return actor.walkTime>0;
}

export function makePlayerPicker(canvas,camera){
  const ray=new Raycaster(),point=new Vector2(),hits=[];
  return (event,actors,getGroup)=>{
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return null;
    point.set((event.clientX-rect.left)*2/rect.width-1,1-(event.clientY-rect.top)*2/rect.height);
    ray.layers.mask=camera.layers.mask;
    ray.setFromCamera(point,camera);
    let id=null,nearest=Infinity;
    for(const [key,actor] of actors){
      const group=getGroup(actor);
      if(!group.visible)continue;
      hits.length=0;
      ray.intersectObject(group,true,hits);
      const hit=hits.find(entry=>entry.object.isMesh&&entry.object.visible);
      if(hit&&hit.distance<nearest){nearest=hit.distance;id=key;}
    }
    return id;
  };
}
