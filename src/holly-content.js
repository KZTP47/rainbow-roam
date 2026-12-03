export const hollyPets = {
  rudolf:{name:'Rudolf',kind:'reindeer',family:'Red-nosed sleigh reindeer',color:'#b17348',accent:'#e33b49',nose:'#ff192c',favorite:'treat',trust:1,
    lore:'On the foggiest nights, the sleigh crew leaves the last lantern unlit. They know Rudolf will find the way.'},
  'juniper-doe':{name:'Juniper',kind:'reindeer',family:'Woodland reindeer',color:'#b69b79',accent:'#81cdaa',favorite:'berry',trust:2,
    lore:'She combs spruce needles from her antlers on low branches. The sap smells of the forest after snow.'},
  'candyfloss-hare':{name:'Candyfloss',kind:'hare',family:'Peppermint snow hare',color:'#f9e9ea',accent:'#ec95a2',favorite:'berry',trust:1,
    lore:'She nests under the peppermint stall and stamps a new trail through the snow before breakfast.'},
  'snowpocket-fox':{name:'Snowpocket',kind:'fox',family:'Snowbank fox',color:'#e4edf4',accent:'#abc9de',favorite:'treat',trust:2,
    lore:'When the paths ice over, Snowpocket puts one paw down at a time and waits for you to follow.'},
  'parcel-owl':{name:'Parcelwing',kind:'owl',family:'Snowpost owl',color:'#c6d9e8',accent:'#bc9083',favorite:'treat',trust:2,
    lore:'It sleeps over the letterbox and wakes the moment someone drops a postcard through the slot.'},
  'ginger-sprite':{name:'Gingersnap',kind:'sprite',family:'Gingerbread lantern sprite',color:'#bb7841',accent:'#fff2d6',favorite:'petal',trust:1,
    lore:'A warm cinnamon smell follows it through the snow. It hides among the bakery decorations when it wants a nap.'}
};
export const hollyWildlife = [
  ['rudolf',-17.5,8.9,1.4,'holly'],['juniper-doe',-25.7,7.2,1.2,'holly'],
  ['candyfloss-hare',-8.3,6.7,1.3,'holly'],['snowpocket-fox',10.7,-9.6,1.9,'holly'],
  ['parcel-owl',3.9,-21.5,1.4,'holly'],['ginger-sprite',15.8,5.1,.9,'holly']
];
export const hollyEvolutions = {
  rudolf:['crystal',['Beacon Rudolf','lantern','#ff8876','Its bright nose guides sleds through drifting snow.'],
    ['North Star Rudolf','star','#ffc16d','Golden star points glow at the tips of its broad antlers.']],
  'juniper-doe':['petal',['Juniper Wreath','leaf','#8bd6b3','Fresh sprigs wind around her ivory antlers.'],
    ['Evergreen Juniper','leaf','#55b99b','Blue-green boughs curl into a mantle across her shoulders.']],
  'candyfloss-hare':['petal',['Peppermint Hop','ribbon','#eb99a7','Striped ribbons unfurl from its longer ears.'],
    ['Sugarplume Hare','bloom','#ffe6f4','Powder-pink blossoms gather in the folds of its springy coat.']],
  'snowpocket-fox':['crystal',['Rimepocket','frost','#b3dcf9','Long frost crystals grow from its tail and ears.'],
    ['Snowdrift Tail','wave','#a3e8f4','A blue sheen follows each sweep of its thick winter tail.']],
  'parcel-owl':['wood',['Ribbonpost Owl','ribbon','#cda7ad','Rosy ribbons trail from the tips of its postmarked wings.'],
    ['Midnight Post Owl','seal','#816dbe','Purple seals mark its broad wings for the last delivery.']],
  'ginger-sprite':['charm',['Cinnamon Glow','lantern','#ffcf9f','Warm lights shine in its curling sugar wings.'],
    ['Marzipan Star','weave','#ffe3b4','Ivory lace edges its wide, confection-colored wings.']]
};

const descriptions=[
  ['holly-toyworks','Tinwhistle Toyworks',-16,-11,7.8,6.3,'#b63453','#e4a270','toys','Assemble a wind-up toy','treat',
    'The wind-up hare is assembled from a spring, two wheels, and a winding key.',
    [['What goes inside the body first?',['The spring','The ribbon','The price tag'],0],['What turns the spring from the outside?',['A bell','The winding key','A paintbrush'],1]],
    'The little hare rolls across the bench and turns right around. There’s an extra biscuit on the worktop.'],
  ['holly-bakery','Sugarpine Bakery',18,0,8.5,6.4,'#c05939','#daaf7e','bread','Finish the gingerbread batch','berryCompote',
    'The gingerbread houses have just come out of the oven. Help the baker get them ready to pack.',
    [['What needs to happen before icing?',['Add the labels','Cool the gingerbread','Close the oven door'],1],
      ['Which part holds the roof in place?',['A dab of thick icing','A whole sunberry','The paper box'],0]],
    'The houses are standing. The baker gives you a warm berry compote for the walk back.'],
  ['holly-post','North Star Post Office',1,-23,7.3,6,'#355894','#b8c5e0','post','Sort the sleigh mail','caveLight',
    'Sleigh mail goes into a ground or a sky sack. The crew leaves a light in the tower for the last delivery.',
    [['A letter for Sailsong Island goes in which sack?',['Ground sack','Sky sack','Cottage bin'],1],
      ['What goes up to the tower when the fog rolls in?',['The empty mail sack','A fresh signal light','The spare roof tiles'],1]],
    'The two sacks are ready by the door. Take a spare signal flare with you.'],
  ['holly-stables','Rednose Stables',-24,15,9.2,6.4,'#237657','#dfa570','stable','Ready the sleigh harness','treat',
    'Rudolf and Juniper can be found on the trail outside. The sleigh team asked for help getting their tack ready.',
    [['What should you check before fitting a harness?',['The stitching','The room bell','The window latch'],0],
      ['Which fit is safest for a reindeer?',['Loose enough to slip off','So tight it cannot move','Snug with room to breathe'],2]],
    'The harness is ready. Rudolf will smell the biscuit before you get back outside.']
];

export const hollyRooms=descriptions.map(([id,name,x,z,width,depth,roof,wall,style,label,item,brief,questions,done],index)=>{
  const features={toys:['counter','shelf','table'],bread:['counter','hearth','table'],post:['shelf','counter','bench'],stable:['bench','shelf','table']};
  const [left,right,rear]=features[style];
  return {id,name,realm:'holly',place:'hollyworkshop',kind:'regional',town:'Hollybell Country',service:style==='bread'?'market':null,
    x,z,yaw:0,width,depth,layer:index+1,doorWidth:2.08,style:style==='bread'?'bakery':'wares',design:style,
    roof,wall,rug:roof,carpet:index%2?'runner':'stars',floorStyle:'timber',joinery:'#8e6557',stockTone:roof,stockAccent:'#f6c784',
    note:brief,reward:[item],activity:{title:label,label,brief,done,steps:questions.map(([instruction,choices,correct])=>
      ({instruction,choices,answer:choices[correct],retry:'Try again. '+instruction}))},
    fixtures:[[left,-width*.30,-.45,1.34,.73],[right,width*.31,-.85,1.26,.68],[rear,.16,-depth*.31,1.30,.72]],
    stations:[{id:'activity',kind:'activity',x:.16,z:-depth*.31+.84,label,hint:'Hollybell activity'},
      {id:'notes',kind:'read',x:width*.18,z:-.85,label:'Read the work note',hint:name},
      ...(style==='bread'?[{id:'stock',kind:'market',x:-width*.17,z:-.45,label:'Browse the bakery counter',hint:'Biscuits and warm compote'}]:[])],
    people:[[-width*.31,-1.30,'#dca585',roof]]
  };
});
