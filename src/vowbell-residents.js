import {Group} from 'three';
import {part,branch} from './models.js';
import {vowbellRealm} from './vowbell.js';

const staff=[
  {
    id:'fenn-shorebell',name:'Fenn Shorebell',role:'Wedding usher',place:'vowbellQuay',prop:'ribbon',
    colors:['#925e4e','#db3c7c','#442b46'],portrait:[0,1,1,2],stops:[[2.17,23.96],[2.98,25.30],[2.13,27.08]],
    shifts:['Greeting new arrivals','Setting out ribbons','Watching for the last guests'],
    delivery:['A ribbon for the quay','petal',2,{treat:1}],
    lines:['If you’re meeting someone, give them a little while at the quay. Nobody wants to find a chapel alone in their fancy shoes. Could I have two petals for the welcome ribbon?',
      'There. A bit of pink at each end, so the first thing they see is a small celebration.',
      'The wedding shops are straight along the lane. The musicians are west of Mulberry Grove.']
  },
  {
    id:'marn-topaz',name:'Marn Topaz',role:'Ring polisher',place:'vowbellRings',prop:'case',
    colors:['#e4ad85','#8d49bd','#705041'],portrait:[1,6,3,3],stops:[[-11.36,14.01],[-9.87,14.8],[-11.4,15.2]],
    shifts:['Laying out ring boxes','Checking the little clasps','Wrapping a keepsake'],
    delivery:['A glint in the velvet','crystal',1,{pearlBrooch:1}],
    lines:['I’ve a wishbox to finish, but the clasp has gone dull. Would you bring me a little crystal to polish it with?',
      'It catches the light now. Here, the spare brooch is yours.',
      'I always tuck the opening of a ring box toward the person it’s for. It saves a lot of fumbling.']
  },
  {
    id:'ione-hemlace',name:'Ione Hemlace',role:'Wedding dressmaker',place:'vowbellAtelier',prop:'ribbon',
    colors:['#d49c7a','#f16eae','#583c62'],portrait:[1,7,3,3],stops:[[10.42,15.19],[8.93,15.73],[10.45,16.98]],
    shifts:['Comparing trim','Checking hems in daylight','Taking one last measurement'],
    delivery:['The pocket nobody sees','wood',2,{petal:3}],
    lines:['You can sew a proper pocket in a wedding dress if you mind which seam you use. Will you bring me two pieces of wood for a little pocket pattern?',
      'Just the right size. Big enough for a handkerchief and a small, emergency cake.',
      'Try on the formalwear under Wardrobe after you buy it. There’s an easier way to check the hem than doing a spin in the shop.']
  },
  {
    id:'luma-fiddleleaf',name:'Luma Fiddleleaf',role:'Wedding fiddler',place:'vowbellPavilion',prop:'fiddle',
    colors:['#ad7255','#713ec4','#352339'],portrait:[1,4,0,3],stops:[[-49.28,-24.76],[-48.35,-23.89],[-49.56,-22.81]],
    shifts:['Tuning the wedding fiddle','Practicing the first dance','Playing for the late dancers'],
    delivery:['Fiddlewood','wood',2,{berryCompote:1}],
    lines:['The wind’s loosening my pegs. A bit of dry wood will put it right. Would you bring me two pieces?',
      'Hear the little note at the end? That’s the sound I’ve been looking for all morning.',
      'My rule for a first dance is to play it twice. The second time, they usually remember to look up.']
  },
  {
    id:'perrin-pearlstep',name:'Perrin Pearlstep',role:'First-dance teacher',place:'vowbellPavilion',prop:'dance',
    colors:['#d08469','#3b9bad','#aa5349'],portrait:[0,5,0,2],stops:[[-45.58,-21.38],[-46.02,-23.01],[-44.35,-22.25]],
    shifts:['Marking the dance steps','Rehearsing a turn','Dancing the final waltz'],
    delivery:['A flower for the downbeat','petal',3,{berry:4}],
    lines:['My students keep turning the wrong way. I’ll mark the floor with petals instead. Could you spare three?',
      'Petal, petal, turn. It’s almost impossible to forget when you can see it.',
      'A slow dance still counts if you both spend it laughing.']
  },
  {
    id:'saffi-sugarbell',name:'Saffi Sugarbell',role:'Wedding baker',place:'vowbellSweets',prop:'cake',
    colors:['#d69a72','#e64b75','#7d3b50'],portrait:[1,4,1,3],stops:[[-40.68,24.00],[-39.5,23.80],[-40.78,25.49]],
    shifts:['Setting out cake samples','Checking the sugar roses','Saving a last slice'],
    delivery:['The little top tier','berry',3,{berryCompote:2}],
    lines:['The top tier should taste different from the rest. Will you bring three berries? I’ve promised the couple a surprise.',
      'I’ll put one in the icing and eat the other two for quality control.',
      'The first thing I tell a nervous couple is to eat something. It takes both hands and gives them a minute.']
  },
  {
    id:'fleur-tideflower',name:'Fleur Tideflower',role:'Bouquet florist',place:'vowbellPromenade',prop:'bouquet',
    colors:['#875e48','#2b9f82','#4a3041'],portrait:[1,8,7,3],stops:[[49.17,-20.4],[48.52,-21.34],[48.90,-19.09]],
    shifts:['Choosing ribbon colors','Offering a bridal bouquet','Collecting petals from the path'],
    delivery:['Flowers that last','petal',3,{berryCompote:1}],
    lines:['I’m making a bouquet that can take a long trip across the island. Could you find three petals for the inner flowers?',
      'The small flowers can ride inside the big ones. They’ll stay lovely all the way to the chapel.',
      'Put your flowers in water while you get dressed. Busy people forget the obvious things.']
  },
  {
    id:'clove-lilykin',name:'Clove Lilykin',role:'Garden attendant',place:'vowbellPromenade',prop:'can',
    colors:['#b97f65','#2c9b9f','#492d5b'],portrait:[0,6,4,2],stops:[[44.81,-21.03],[45.23,-19.81],[44.33,-18.95]],
    shifts:['Tending plants','Clearing the garden path','Tending plants'],
    delivery:['A good dry edge','stone',2,{petal:4}],
    lines:['The pool spills onto one corner of the walk. Two little stones would save a lot of fancy shoes.',
      'That’ll keep the water where it belongs. I’d leave the poolside seat to anyone who can do without dry hems.',
      'We cut the last lilies after sunset. You can hear the pavilion fiddle from here if the wind is right.']
  },
  {
    id:'tansy-starlace',name:'Tansy Starlace',role:'Wedding photographer',place:'vowbellPortraits',prop:'camera',
    colors:['#bc8261','#8a59c9','#51324c'],portrait:[1,2,3,2],stops:[[46.6,22.75],[46.01,21.21],[46.37,20.36]],
    shifts:['Checking the portrait light','Taking a wedding photograph','Packing the little camera'],
    delivery:['Portrait light','crystal',1,{lantern:1}],
    lines:['A clear crystal makes a better flash than the old smoky lamp. Will you bring me one? I’m down to my last picture.',
      'Perfect. Stand by the flower frame when you take a picture with someone. The petals come through behind your shoulders.',
      'I like the photos just after the pose. That’s when all the cousins start laughing.']
  },
  {
    id:'aurelia-twirl',name:'Aurelia Twirl',role:'Flower attendant',place:'vowbellPortraits',prop:'bouquet',
    colors:['#e8b99a','#d064a3','#88553b'],portrait:[1,4,6,3],stops:[[42.82,22.31],[43.41,23.4],[42.62,24.73]],
    shifts:['Carrying a basket of flowers','Holding the practice bouquet','Collecting the little ribbons'],
    delivery:['Practice petals','petal',2,{berry:3}],
    lines:['The trick is to throw the petals low, so they don’t land inside anyone’s hat. Could we practice with two?',
      'That worked. I only hit the photographer once.',
      'The flower frame in the garden is for everyone. You can take a picture even if you aren’t here for a wedding.']
  },
  {
    id:'helio-lanternveil',name:'Helio Lanternveil',role:'Wedding lamplighter',place:'vowbellOverlook',prop:'lamp',
    colors:['#ad795e','#d97555','#513246'],portrait:[0,7,5,2],stops:[[-12.24,-49.16],[-13.65,-48.55],[-11.99,-50.73]],
    shifts:['Checking the overlooking lamps','Polishing the lantern panes','Carrying a light to the railing'],
    delivery:['A lamp on the headland','crystal',1,{lantern:1}],
    lines:['After the last dance, some people come up here to watch the water. My spare lamp needs a crystal so they can find the steps.',
      'Now it should stay lit all the way until morning. Have the other one for the road.',
      'I’ve seen whole wedding parties climb this path just to watch the last light change.']
  },
  {
    id:'coral-tideknot',name:'Coral Tideknot',role:'Harbor ribbon keeper',place:'vowbellHarbor',prop:'ribbon',
    colors:['#ab6a57','#4b9db5','#652f56'],portrait:[1,6,0,3],stops:[[31.04,40.2],[31.01,41.47],[30.97,42.66]],
    shifts:['Tying ribbons to the pier','Waving the boats in','Tying up for the night'],
    delivery:['The knots hold','wood',2,{berryCompote:1}],
    lines:['The little boats look too good with ribbons to ever put them away. Two pieces of wood will mend the last cleat. Can you spare them?',
      'There it is. That knot could hold the moon to the pier.',
      'I’d walk down here just before sunset if you want to see the sails catch the light.']
  },
  {
    id:'otto-sailheart',name:'Otto Sailheart',role:'Wedding boat decorator',place:'vowbellHarbor',prop:'lamp',
    colors:['#d99a70','#3397a5','#502f4d'],portrait:[0,3,3,2],stops:[[24.4,38.97],[23.82,38.42],[24.87,37.64]],
    shifts:['Checking the mooring ropes','Ready at the harbor','Raising the dock lantern'],
    delivery:['A flower for the sail','petal',3,{treat:2}],
    lines:['Those sails need something small that still shows from shore. Could you bring me three petals for the bow?',
      'Now the couple can tell their boat from here, right down to the little pink bow.',
      'We tie up both boats when the tide comes in. The breeze is part of the decoration.']
  },
  {
    id:'imogen-honeytoast',name:'Imogen Honeytoast',role:'Reception host',place:'vowbellTable',prop:'cake',
    colors:['#a66752','#ed995b','#442a41'],portrait:[1,5,1,3],stops:[[19.05,-27.9],[20.26,-27.51],[18.88,-26.91]],
    shifts:['Setting the wedding table','Serving the reception cakes','Saving the last place at the table'],
    delivery:['A seat at the table','wood',2,{honeyStew:1}],
    lines:['Did you see the benches? I’m adding a little one at the end in case somebody comes alone. Can you share two pieces of wood?',
      'Now there’s room for one more. Have a bowl of stew for doing me a favor.',
      'There’s always a spare seat on the terrace. Especially after the speeches.']
  }
];

const supplies={petal:'bloom petals',crystal:'piece of starglass',wood:'pieces of wood',berry:'sunberries',stone:'river stones'};

export const vowbellResidents=staff.map(({place,portrait,stops,delivery,lines,...person})=>{
  const [morph,style,accessory,outfit]=portrait;
  const [quest,item,count,reward]=delivery;
  return {...person,realm:vowbellRealm,region:place,portrait:{morph,style,accessory,outfit},
    x:stops[0][0],z:stops[0][1],weddingStops:stops,quest,goal:{item,count},reward,
    find:'Bring '+person.name+' '+count+' '+supplies[item],
    intro:lines[0],done:lines[1],after:lines[2]};
});

export function vowbellRoutine(data){
  return [...data.weddingStops,data.weddingStops[0]].map(([x,z],i)=>({x,z,activity:data.shifts[i]??data.shifts[2]}));
}

function smallBouquet(group){
  for(let i=0;i<5;i++){
    const x=(i-2)*.071,y=.11+Math.cos(i*1.1)*.059,z=Math.sin(i*2.7)*.069;
    branch(group,'#4e8d5c',[0,-.17,0],[x,y,z],.017);
    for(let j=0;j<5;j++){
      const a=2*Math.PI*j/5;
      part(group,'soft',['#f087b4','#c57ee8','#ffcb92'][i%3],x+.061*Math.cos(a),y+.025,z+.054*Math.sin(a),.048,.033,.043);
    }
    part(group,'soft','#ffd35d',x,y+.045,z,.032,.027,.032);
  }
  part(group,'soft','#fff0b0',0,-.074,0,.113,.034,.052);
}

function propShape(group,kind,tint){
  if(kind==='bouquet')smallBouquet(group);
  if(kind==='ribbon'||kind==='dance'){
    part(group,'cube','#f5bc80',0,-.07,0,.026,.31,.027);
    for(const s of [-1,1])part(group,'soft',tint,s*.075,.11,0,.103,.057,.044,0,0,s*.60);
    part(group,'diamond','#fff0bb',0,.112,.037,.036,.034,.032);
    for(const s of [-1,1])part(group,'cube',tint,s*.065,-.005,0,.041,.19,.018,0,0,s*.40);
  }
  if(kind==='case'){
    part(group,'cube','#772e66',0,0,0,.244,.089,.192);
    part(group,'cube','#efc075',0,.053,0,.247,.023,.20);
    part(group,'cube','#823663',0,.104,-.055,.245,.023,.121,1.05);
    part(group,'diamond','#fff2c6',0,.096,.019,.053,.081,.055);
  }
  if(kind==='fiddle'){
    part(group,'soft','#a65363',0,-.01,0,.105,.148,.051);
    part(group,'soft','#ec9770',0,.073,.01,.079,.092,.032);
    part(group,'cube','#8b4d51',0,.147,0,.036,.27,.030);
    for(const s of [-1,1])branch(group,'#f3d9a6',[s*.011,-.078,.051],[s*.011,.283,.027],.004);
  }
  if(kind==='cake'){
    part(group,'cyl','#e9ba68',0,-.055,0,.188,.035,.15);
    for(let i=0;i<2;i++){
      const y=.004+i*.071,r=.12-i*.027;
      part(group,'cyl',i?'#eed3a5':'#e681b3',0,y,0,r,.069,r);
      part(group,'cyl','#fff2ca',0,y+.031,0,r+.008,.017,r+.008);
    }
    part(group,'diamond','#ffb96f',0,.149,0,.029,.045,.029);
  }
  if(kind==='camera'){
    part(group,'cube','#725270',0,0,0,.246,.146,.119);
    part(group,'cyl','#dfbf80',0,.009,.093,.062,.105,.062,Math.PI/2);
    part(group,'cyl','#68a5ba',0,.009,.156,.051,.035,.051,Math.PI/2);
    part(group,'cube','#eed394',.051,.105,.017,.087,.039,.049);
  }
  if(kind==='lamp'){
    part(group,'cube','#ffc96f',0,-.11,0,.105,.15,.105);
    for(const a of [-1,1])for(const b of [-1,1])part(group,'cube','#874e5f',a*.056,-.11,b*.055,.018,.159,.017);
    part(group,'cone','#a34d78',0,-.001,0,.081,.101,.081);
    part(group,'cyl','#8c5651',0,-.197,0,.078,.04,.078);
    branch(group,'#e7b661',[0,.046,0],[0,.105,0],.021);
  }
}

export function vowbellPerformance(look,data){
  const kind=data.prop;
  if(kind==='can')return null;
  const prop=new Group();
  prop.name='Wedding prop for '+data.name;
  prop.position.set(.03,-.52,.083);
  look.arms[0].add(prop);
  propShape(prop,kind,data.colors[1]);
  if(kind==='fiddle'){
    prop.rotation.z=.53;
    const bow=new Group();
    bow.position.set(.012,-.51,.086);
    bow.rotation.z=-.37;
    branch(bow,'#a85e54',[0,-.211,0],[0,.225,0],.011);
    branch(bow,'#ffecb4',[.015,-.202,0],[.018,.216,0],.004);
    look.arms[1].add(bow);
  }
  const hold={ribbon:-.50,case:-.86,fiddle:-1.17,cake:-1.02,bouquet:-.76,camera:-1.09,lamp:-.68,dance:-.66}[kind];
  return (time,moving,near)=>{
    if(moving){look.model.rotation.z=0;return;}
    const swing=Math.sin(time*(kind==='fiddle'?5.2:1.75));
    look.arms[0].rotation.x=hold+(near?.06:.14)*swing;
    if(kind==='fiddle')look.arms[1].rotation.x=-1.05+swing*.44;
    if(kind==='dance'){
      look.arms[1].rotation.x=-.58+Math.sin(time*1.73+1.2)*.20;
      look.model.rotation.z=Math.sin(time*1.75)*.055;
    }
    if(kind==='camera'&&!near)look.head.rotation.x=.15+swing*.073;
  };
}
