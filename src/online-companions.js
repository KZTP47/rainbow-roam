import {Group} from 'three';
import {species} from './content.js';
import {displayedFriendStage,friendForm} from './evolutions.js';
import {inheritedPet} from './pet-club.js';
import {animate,creature,part} from './models.js';
import {disposeHuman} from './human.js';
import {onlineWalking,stepOnlinePose} from './online-motion.js';

export function onlineCompanionFrame(state,pose){
  const id=state.transit?.mount??state.active;
  if(!id)return null;
  return {id,stage:displayedFriendStage(state,id),parents:state.petClub?.offspring[id],pose};
}

export function cleanOnlineCompanion(raw){
  if(!raw||typeof raw.id!=='string'||raw.id.length>95)return null;
  const {id,pose}=raw;
  const stage=Number.isInteger(raw.stage)&&raw.stage>=0&&raw.stage<=2?raw.stage:0;
  const parents=Array.isArray(raw.parents)&&raw.parents.length===2&&raw.parents[0]!==raw.parents[1]&&
    raw.parents.every(parent=>typeof parent==='string'&&Object.hasOwn(species,parent))&&
    id==='nest-'+[...raw.parents].sort().join('~')?[...raw.parents]:null;
  if(!Object.hasOwn(species,id)&&!parents)return null;
  const position=pose&&[pose.x,pose.z,pose.y,pose.facing].every(Number.isFinite)&&
    Math.abs(pose.x)<=500&&Math.abs(pose.z)<=500&&Math.abs(pose.y)<=160&&Math.abs(pose.facing)<=1e6
    ?{x:pose.x,z:pose.z,y:pose.y,facing:pose.facing,moving:pose.moving===true}:null;
  return {id,stage,parents,pose:position};
}

export function createRideModel(data,id,flying){
  const mount=creature({...data,flight:flying});
  const reindeer=id==='rudolf';
  const saddle=new Group();
  saddle.position.set(0,reindeer?1.26:1.31,reindeer?-.23:-.34);
  if(reindeer)saddle.scale.set(.76,.80,.83);
  mount.model.add(saddle);
  part(saddle,'fine','#923c58',0,.006,0,.53,.105,.43);
  part(saddle,'fine','#e5b377',0,.048,0,.462,.093,.37);
  part(saddle,'fine','#6e414b',0,.099,-.034,.39,.083,.310);
  for(const side of [-1,1]){
    part(saddle,'fine','#d6ae77',side*.472,-.093,-.035,.045,.147,.072);
    part(saddle,'fine','#733b55',side*.487,-.217,-.035,.061,.041,.092);
  }
  return mount;
}

export function poseRide(mount,rider,id,stage,flying,morph,pose,time,moving,dt,travel){
  const reindeer=id==='rudolf',dolphin=morph===5;
  const scale=(flying?1.92:1.55)+stage*.06;
  const {x,y,z}=pose,heading=rider.group.rotation.y;
  mount.group.scale.setScalar(scale);
  mount.group.position.set(x,flying?y-1.42:y,z);
  mount.group.rotation.y=heading;
  animate(mount,time*(flying?1.7:1.1),moving||flying,reindeer?{dt,distance:travel/scale}:undefined);
  const back=reindeer?.264*scale:flying?.35:.49,side=dolphin?.29:0;
  const seat=mount.group.position.y+((reindeer?1.38:1.46)+mount.model.position.y)*scale;
  rider.group.position.set(x-Math.sin(heading)*back+Math.cos(heading)*side,
    seat-(morph===3?.48:morph===4?.43:.87),z-Math.cos(heading)*back-Math.sin(heading)*side);
  rider.model.position.y=0;
  rider.model.rotation.y=dolphin?.48:0;
  for(const [index,leg] of rider.legs.entries()){
    leg.rotation.x=morph===3?-.84:-.68;
    leg.rotation.z=index===0?-.67:.67;
  }
  if(dolphin){
    rider.tailRig.rotation.x=.87;
    rider.tailRig.rotation.z=.92;
  }
  for(const arm of rider.arms)arm.rotation.x=-.58;
}

export function removePeerCompanion(actor){
  if(!actor.petModel)return;
  actor.petModel.group.removeFromParent();
  disposeHuman(actor.petModel.group);
  actor.petModel=null;actor.petKey=null;actor.petWalk={};
}

export function syncPeerCompanion(actor,peer,scene,time,dt,{
  rider=null,travel=0,walking=false,point=null,show=true,regionLayers
}={}){
  const pet=peer.pet,riding=rider?peer.riding:null,flying=riding==='fly';
  const mount=Boolean(riding);
  const key=pet?JSON.stringify([pet.id,pet.stage,pet.parents,riding]):null;
  const changed=key!==actor.petKey;
  if(changed){
    removePeerCompanion(actor);
    actor.petKey=key;
    if(pet){
      const {id,stage,parents}=pet;
      const data=parents?inheritedPet({petClub:{offspring:{[id]:parents}}},species,id):friendForm(id,stage);
      actor.petModel=mount?createRideModel(data,id,flying):creature(data);
      actor.petModel.group.name=mount?'Online mount':'Online companion';
      if(parents&&!mount)actor.petModel.group.scale.multiplyScalar(.76);
      scene.add(actor.petModel.group);
      regionLayers?.(actor.petModel.group);
      actor.petWalk={};
    }
  }
  if(!actor.petModel)return;
  const model=actor.petModel,pose=point??pet.pose;
  const visible=show&&(mount||Boolean(pose));
  const wasVisible=model.group.visible;
  model.group.visible=visible;
  if(!visible)return;
  if(mount){
    poseRide(model,rider,pet.id,pet.stage,flying,peer.look?.morph,rider.group.position,time,walking,dt,travel);
  }else{
    const distance=stepOnlinePose(model.group,pose,dt,{snap:changed||!wasVisible});
    animate(model,time,onlineWalking(actor.petWalk,distance,pose.moving,dt),{dt,distance:distance/model.group.scale.z});
  }
}
