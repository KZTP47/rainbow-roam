import {routeFriends,routeItemDetails} from './route-epics.js';
import {routeFriendColumns,routeFriendTile} from './route-fauna.js';
import {paintRouteItem} from './route-item-art.js';
export {paintRouteItem};

const portraitIndices=new Map(Object.keys(routeFriends).map((id,index)=>[id,index]));
let portraitSheet;
function routePortraits(){
  return portraitSheet??=new Promise(resolve=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>resolve(null);
    image.src=typeof __ROAM_ROUTE_FRIEND_PICTURES__==='string'?__ROAM_ROUTE_FRIEND_PICTURES__:
      new URL(import.meta.env.BASE_URL+'route-friends.webp',document.baseURI).href;
  });
}

export async function paintRouteFriend(canvas,id,stage=0){
  if(!portraitIndices.has(id))return;
  const image=await routePortraits();
  if(!image)return;
  const index=portraitIndices.get(id)*3+stage;
  const x=index%routeFriendColumns*routeFriendTile,y=Math.floor(index/routeFriendColumns)*routeFriendTile;
  const c=canvas.getContext('2d');
  if(!c)return;
  c.clearRect(0,0,canvas.width,canvas.height);
  c.drawImage(image,x,y,routeFriendTile,routeFriendTile,0,0,canvas.width,canvas.height);
  canvas.dataset.painted='true';
}

let watcher;
export function paintRouteArtwork(container){
  watcher?.disconnect();
  const canvases=container.querySelectorAll('canvas[data-route-art],canvas[data-route-friend]');
  function draw(canvas){
    const {routeArt,routeFriend,form}=canvas.dataset;
    if(routeArt)paintRouteItem(canvas,routeItemDetails[routeArt]);
    if(routeFriend){void paintRouteFriend(canvas,routeFriend,Number(form??0));return;}
    canvas.dataset.painted='true';
  }
  if(typeof IntersectionObserver==='undefined'){canvases.forEach(draw);return;}
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      draw(entry.target);observer.unobserve(entry.target);
    }
  },{rootMargin:'140px'});
  watcher=observer;
  canvases.forEach(canvas=>observer.observe(canvas));
}
