import {atlas} from './horizons.js';
import {icon} from './icons.js';
import {seeded} from './map-data.js';
import {burrows,burrowNames,southeast,southeastLinks} from './southeast.js';
import {routeDistricts,routeLinks,routeMaps} from './southeast-routes.js';

export const tidesName='Tides of SunLeaf';
export const beachApproach=['sunwash','coralsteps','tideglass'];
const districts=Object.keys(routeDistricts);
const centers={
  starward:[103,84],sunwash:[246,135],coralsteps:[398,165],tideglass:[554,205],
  sunseedisle:[708,258],pearlyharbor:[890,327],mushytown:[729,421],fairycity:[912,532],
  rockymountains:[454,527],jakartacity:[499,350],darkdungeonforest:[668,562],
  lanternburrows:[571,644]
};
const overviewSize=[1040,712];
const floorId=index=>burrows+'-'+(index+1);
export const tidesMaps={
  starward:{name:atlas.starward.name,district:'starward'},
  ...Object.fromEntries(districts.map(id=>[id,{name:southeast[id].name,district:id}])),
  ...Object.fromEntries(Object.values(routeMaps).map(({id,name,group})=>[id,{name,district:group}])),
  ...Object.fromEntries(burrowNames.map((name,index)=>[floorId(index),{name,district:burrows,floor:index+1}]))
};
export const tidesMapCount=Object.keys(tidesMaps).length-1;
export const tidesEdges=[
  ...southeastLinks.map(([a,,,b])=>[a,b,'coast']),
  ...routeLinks.map(([a,,,b])=>[a,b,'trail']),
  ['darkdungeonforest',floorId(0),'entrance'],
  ...burrowNames.slice(1).map((_,index)=>[floorId(index),floorId(index+1),'depth']),
  [floorId(burrowNames.length-1),'darkdungeonforest','return']
];

const coastIcons={sunwash:'sun',coralsteps:'droplet',tideglass:'gem',sunseedisle:'sprout',pearlyharbor:'wind',
  mushytown:'flower-2',fairycity:'trees',rockymountains:'mountain',jakartacity:'sparkles',darkdungeonforest:'trees',
  starward:'compass',lanternburrows:'mountain'};
const caption=id=>id===burrows?'Lantern Burrows':tidesMaps[id].name;
const escape=value=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const button=(command,label,symbol='',klass='tides-button',extra='')=>
  `<button type="button" class="${klass}" data-action="${command}" ${extra}>${symbol?icon(symbol,16):''}<span>${escape(label)}</span></button>`;
const tagPosition=(x,y,w,h)=>`--tide-x:${x/w*100}%;--tide-y:${y/h*100}%`;
const isShortcut=([a,b,kind])=>kind==='trail'&&routeMaps[a]&&routeMaps[b]&&
  (routeMaps[a].branchIndex!==routeMaps[b].branchIndex||routeMaps[a].group!==routeMaps[b].group)&&
  ![routeMaps[a].branchIndex,routeMaps[b].branchIndex].includes(-1);

function overviewPoints(){
  const points={...centers};
  for(const [district,{junction,routes}] of Object.entries(routeDistricts)){
    const [x,y]=centers[district],flip=['pearlyharbor','fairycity'].includes(district)?-1:1;
    points[junction]=[x-42*flip,y+2];
    routes.forEach(({stops},row)=>stops.forEach((id,index)=>{
      points[id]=[x+(-27+index*9.4)*flip,y+21+row*8.6];
    }));
  }
  burrowNames.forEach((_,index)=>{
    points[floorId(index)]=[centers[burrows][0]+39+index%6*7,centers[burrows][1]+11+Math.floor(index/6)*8];
  });
  return points;
}

export const tidesOverviewPoints=overviewPoints();

export function tidesDistrictLayout(district){
  if(district===burrows){
    const points={darkdungeonforest:[104,69]};
    burrowNames.forEach((_,index)=>{
      const row=Math.floor(index/4),col=index%4;
      points[floorId(index)]=[105+(row%2?3-col:col)*193,145+row*84];
    });
    return {points,titles:[],width:792,height:379};
  }
  const {junction,routes}=routeDistricts[district];
  const middle=72+(routes.length-1)*53;
  const points={[district]:[96,middle],[junction]:[267,middle]};
  routes.forEach(({stops},row)=>stops.forEach((id,index)=>{points[id]=[444+index*153,72+row*106];}));
  const titles=routes.map(({label},index)=>({label,x:379,y:31+index*106}));
  return {points,titles,width:525+(Math.max(...routes.map(({stops})=>stops.length))-1)*153,
    height:123+(routes.length-1)*106};
}

function overview(route,here){
  const [width,height]=overviewSize;
  return `<div class="tides-overview" aria-label="Southeast expansion chart">
    <canvas data-tides-overview data-tides-route="${route}" width="${width}" height="${height}"
      role="img" aria-label="The beaches run from Arcanum Heights in the northwest to Sunleaf Island in the southeast. Trail branches spread out from the island and harbor."></canvas>
    ${['starward',...districts,burrows].map(id=>{
      const [x,y]=centers[id];
      return button(id==='starward'?'map-tab:world':'route-district:'+id,caption(id),coastIcons[id],
        'tides-pin'+(id===burrows?' tides-pin-deep':''),
        `style="${tagPosition(x,y,width,height)}" aria-label="${id==='starward'?'Back to world atlas':'Open '+caption(id)+' district chart'}" ${id===here?'aria-current="location"':''}`);
    }).join('')}
  </div>
  <div class="tides-legend"><span>Solid line <b>Trail</b></span><span class="tides-legend-dashed">Dashed line <b>Shortcut</b></span>
    <span class="tides-legend-burrow">Purple line <b>Cave passage</b></span></div>
  <div class="tides-district-index" aria-label="District charts">
    ${[...districts,burrows].map(id=>button('route-district-list:'+id,caption(id),coastIcons[id])).join('')}
  </div>`;
}

function crossings(district){
  if(district===burrows)return `<p class="tides-floor-note">Enter at Rootgate Clearing in Dark Dungeon Forest. Solve the seal and defeat the warden to reach the next floor. The final passage returns to the forest.</p>`;
  const edges=tidesEdges.flatMap(([a,b,kind])=>{
    const first=tidesMaps[a].district,second=tidesMaps[b].district;
    if(first===second||kind==='return')return [];
    if(first===district)return [[a,b]];
    if(second===district)return [[b,a]];
    return [];
  });
  return `<section class="tides-crossings"><h4>Trails out of ${caption(district)}</h4><ul>${edges.map(([a,b])=>{
    const other=tidesMaps[b], command=other.floor?'route-find:'+b:b==='starward'?'inspect-map:starward':'route-find:'+b;
    return `<li><strong>${escape(tidesMaps[a].name)}</strong> ${icon('arrow-right',14)}
      ${button(command,other.name,'','tides-button')}${other.district!==b?`<small>${caption(other.district)}</small>`:''}</li>`;
  }).join('')}</ul></section>`;
}

function districtChart(district,state,focus,route){
  const {points,width,height,titles}=tidesDistrictLayout(district);
  return `<h3 class="tides-district-title">${caption(district)}</h3>
  <div class="tides-scroll" tabindex="0" role="region" aria-label="${caption(district)} connections. Scroll horizontally to explore all stops.">
    <div class="tides-detail" style="--chart-width:${width}px;--chart-height:${height}px">
      <canvas data-tides-detail="${district}" data-tides-route="${route}" width="${width}" height="${height}" aria-hidden="true"></canvas>
      ${titles.map(({label,x,y})=>`<h4 class="tides-branch-title" style="${tagPosition(x,y,width,height)}">${escape(label)}</h4>`).join('')}
      ${Object.entries(points).map(([id,[x,y]])=>{
        const {name,floor}=tidesMaps[id],known=state.discoveries.includes(atlas[id]?.entry);
        const here=state.realm===id&&!floor;
        if(floor) return `<button type="button" data-action="track-map:${id}" aria-label="Track ${escape(name)}" class="tides-node tides-depth" data-tides-node="${id}" tabindex="-1"
          ${focus===id?'data-tides-focus':''} style="${tagPosition(x,y,width,height)}"><small>Floor ${floor}</small><strong>${escape(name)}</strong></button>`;
        return button('inspect-map:'+id,name,here||known?'pin':'lock','tides-node',
          `aria-label="View map of ${escape(name)}" data-tides-node="${id}" ${focus===id?'data-tides-focus':''}
          ${here?'aria-current="location"':''} style="${tagPosition(x,y,width,height)}"`);
      }).join('')}
    </div>
  </div>
  <div class="tides-detail-note">${icon('map',15)} <span>${district===burrows?
    'The dashed passage returns from the deepest floor to the forest. Scroll across to see all floors.':
    'Scroll across the chart to see each branch. Select a stop for its local map.'}</span></div>
  ${crossings(district)}`;
}

export function tidesSearchResults(query){
  const search=query.toLowerCase().trim();
  if(!search)return '';
  const matches=Object.entries(tidesMaps).filter(([,map])=>map.name.toLowerCase().includes(search));
  if(!matches.length)return '<p>No matching maps.</p>';
  return matches.slice(0,9).map(([id,map])=>
    `<button type="button" data-action="route-find:${id}"><strong>${escape(map.name)}</strong>
      <small>${map.floor?'Lantern Burrows · Floor '+map.floor:caption(map.district)}</small></button>`).join('')+
    (matches.length>9?'<p>Type more of the name to narrow the results.</p>':'');
}

export function tidesAtlasPanel(state,district,focus,legs=[]){
  const current=tidesMaps[state.realm];
  const location=current?caption(current.district):atlas[state.realm].name;
  const route=legs.length?[legs[0].from.realm,...legs.map(({to})=>to.realm)].join(' '):'';
  return `<section class="tides-atlas">
    <div class="tides-atlas-tools">
      ${button(district?'route-overview':'map-tab:world',district?'Full expansion chart':'Back to world atlas','chevron-left')}
      <div class="tides-search">
        <label for="tides-find">Find a map</label><input id="tides-find" type="search" placeholder="Search ${tidesMapCount} maps" autocomplete="off">
        <div class="tides-results" aria-live="polite"></div>
      </div>
    </div>
    <p class="tides-current">${icon('pin',16)} <strong>You are here</strong>
      ${current&&current.district!=='starward'?button('route-district:'+current.district,location,'','tides-button'):escape(location)}
      ${current&&current.district!==state.realm?' · '+escape(current.name):''}</p>
    ${district?districtChart(district,state,focus,route):overview(route,current?.district)}
  </section>`;
}

function line(c,a,b,color,width,dash=[]){
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath();
  c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([]);
}

function paintTrackedRoute(canvas,c,points){
  const realms=(canvas.dataset.tidesRoute??'').split(' ');
  for(let i=1;i<realms.length;i++){
    const a=points[realms[i-1]],b=points[realms[i]];
    if(!a||!b)continue;
    line(c,a,b,'#fdf2d5',7);
    line(c,a,b,'#65468c',3.6);
  }
}

function island(c,x,y,rx,ry,palette,phase){
  const [light,mid,dark]=palette;
  const land=c.createLinearGradient(x-rx,y-ry,x+rx,y+ry);
  land.addColorStop(0,light);land.addColorStop(1,mid);
  c.beginPath();
  for(let i=0;i<36;i++){
    const a=i/36*Math.PI*2,r=1+Math.sin(a*3+phase)*.077+Math.sin(a*5-phase)*.055;
    const u=x+Math.cos(a)*rx*r,v=y+Math.sin(a)*ry*r;
    if(i===0)c.moveTo(u,v);else c.lineTo(u,v);
  }
  c.closePath();c.fillStyle=land;c.fill();c.strokeStyle='#fae3ac';c.lineWidth=4;c.stroke();
  return dark;
}

function paintOverview(canvas){
  const c=canvas.getContext('2d'),[w,h]=overviewSize;
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  c.lineCap=c.lineJoin='round';
  const sea=c.createLinearGradient(0,0,w,h);
  sea.addColorStop(0,'#c7e4ca');sea.addColorStop(.51,'#87c6c7');sea.addColorStop(1,'#589fae');
  c.fillStyle=sea;c.fillRect(0,0,w,h);
  const random=seeded(71);
  for(let i=0;i<174;i++){
    const x=random()*w,y=random()*h,s=3+random()*8;
    c.beginPath();c.moveTo(x-s,y);c.quadraticCurveTo(x,y-3,x+s,y);
    c.strokeStyle=i%3?'#fbf5d378':'#43788756';c.lineWidth=1.3;c.stroke();
  }
  for(const [index,id] of ['starward',...districts].entries()){
    const [x,y]=centers[id],palette=southeast[id]?.palette??['#c4ab70','#efdbab','#647952'];
    const compact=beachApproach.includes(id)||id==='starward';
    const dark=island(c,x,y+16,compact?67:76,compact?42:52,[palette[1],palette[0],palette[2]],index*.86);
    c.fillStyle=dark;
    for(let i=0;i<8;i++){
      const u=x-51+i*14,v=y+45+Math.sin(i*.9+index)*8;
      if(i===0||i===7)continue;
      c.beginPath();c.moveTo(u-3,v);c.lineTo(u,v-8);c.lineTo(u+3,v);c.fill();
    }
  }
  for(const edge of tidesEdges){
    const [a,b,kind]=edge,from=tidesOverviewPoints[a],to=tidesOverviewPoints[b];
    const main=kind==='coast',cave=['entrance','depth','return'].includes(kind);
    if(main)line(c,from,to,'#fff0c3',8);
    line(c,from,to,main?'#81563d':cave?'#654a79':isShortcut(edge)?'#375e73ab':'#4056459c',
      main?2.3:cave?1.4:1,isShortcut(edge)||cave?[3,4]:[]);
  }
  paintTrackedRoute(canvas,c,tidesOverviewPoints);
  for(const [id,[x,y]] of Object.entries(tidesOverviewPoints)){
    if(!tidesMaps[id])continue;
    c.beginPath();c.arc(x,y,tidesMaps[id].floor?2.1:routeMaps[id]?2.2:5.7,0,Math.PI*2);
    c.fillStyle=tidesMaps[id].floor?'#785488':'#fff0bf';c.fill();
    c.strokeStyle='#476767';c.lineWidth=routeMaps[id]?0.6:1.2;c.stroke();
  }
  c.save();
  c.translate(w-58,63);c.textAlign='center';c.font='bold 17px Georgia';c.fillStyle='#2c5757';c.fillText('N',0,-27);
  c.beginPath();c.arc(0,0,19,0,Math.PI*2);c.fillStyle='#f6e8be';c.fill();c.strokeStyle='#4e7472';c.lineWidth=1.5;c.stroke();
  c.beginPath();c.moveTo(0,-17);c.lineTo(5,2);c.lineTo(0,16);c.lineTo(-5,-2);c.closePath();c.fillStyle='#956140';c.fill();
  c.restore();
}

function paintDistrict(canvas){
  const district=canvas.dataset.tidesDetail,c=canvas.getContext('2d');
  const {points,width,height}=tidesDistrictLayout(district);
  const paper=c.createLinearGradient(0,0,width,height);
  paper.addColorStop(0,'#f3edda');paper.addColorStop(1,district===burrows?'#e7dce5':'#e5e9d8');
  c.fillStyle=paper;c.fillRect(0,0,width,height);
  c.strokeStyle='#6b796b2c';c.lineWidth=.75;
  for(let x=19;x<width;x+=27)for(let y=19;y<height;y+=27){
    c.beginPath();c.moveTo(x-1,y);c.lineTo(x+1,y);c.stroke();
  }
  c.lineCap=c.lineJoin='round';
  for(const edge of tidesEdges){
    const [a,b,kind]=edge;
    if(!points[a]||!points[b])continue;
    const from=points[a],to=points[b],shortcut=isShortcut(edge);
    if(kind==='return'){
      const way=[from,[from[0],height-20],[18,height-20],[18,to[1]],to];
      c.beginPath();c.moveTo(...way[0]);way.slice(1).forEach(point=>c.lineTo(...point));
      c.setLineDash([5,5]);c.strokeStyle='#76547a';c.lineWidth=1.8;c.stroke();c.setLineDash([]);
      continue;
    }
    line(c,from,to,'#fff9e6',shortcut?5:7);
    line(c,from,to,district===burrows?'#76547a':shortcut?'#667e8a':'#78654d',shortcut?1.8:2.1,shortcut?[5,5]:[]);
  }
  paintTrackedRoute(canvas,c,points);
}

export function paintTidesCharts(root){
  for(const canvas of root.querySelectorAll('canvas[data-tides-overview]'))paintOverview(canvas);
  const detail=root.querySelector('canvas[data-tides-detail]');
  if(detail)paintDistrict(detail);
}

export function tidesTitleCard(){
  return `<button type="button" class="tides-cover-card" data-action="tides-news">
    <span><small>New expansion</small><strong>${tidesName}</strong><span>See what’s new</span></span>
    <span class="tides-cover-seal" aria-hidden="true">${icon('compass',37)}${icon('arrow-right',17)}</span>
  </button>`;
}

export function tidesNewsPage(){
  const [width,height]=overviewSize;
  return `<section class="tides-news" id="tides-news" aria-labelledby="tides-news-title" hidden>
    <div class="tides-news-content">
      ${button('tides-news-back','Back to title','chevron-left','tides-news-back')}
      <div class="tides-news-hero">
        <div>
          <p>What’s new</p><h1 id="tides-news-title" tabindex="-1">${tidesName}</h1>
          <p>Follow the beaches from Arcanum Heights to Sunleaf Island. Beyond its orchards, the trails split into harbor towns, lantern forests and neon canals.</p>
        </div>
        <div class="tides-news-chart"><canvas data-tides-overview width="${width}" height="${height}" aria-hidden="true"></canvas></div>
      </div>
      <dl class="tides-news-features">
        <div><dt>${icon('map',19)} The southeast atlas</dt><dd>${tidesMapCount} maps linked by beaches, local trails and district crossings.</dd></div>
        <div><dt>${icon('paw',19)} New friends and quests</dt><dd>Befriend local creatures, help the people you meet and collect regional keepsakes.</dd></div>
        <div><dt>${icon('mountain',19)} The Lantern Burrows</dt><dd>Solve seals and face wardens across ${burrowNames.length} underground floors.</dd></div>
        <div><dt>${icon('wind',19)} A score for each district</dt><dd>Hear the soundtrack change between sunlit shores, wooded trails and ${escape(tidesMaps.jakartacity.name)}’s canals.</dd></div>
      </dl>
      <div class="tides-news-route"><strong>Where to begin</strong><p>Find the beach trail in Arcanum Heights. Cross Sunwash Beach, Coralstep Beach and Tideglass Beach to reach Sunleaf Island.</p></div>
    </div>
  </section>`;
}
