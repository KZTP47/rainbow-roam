export const christmasTreats={
  christmasGingerbread:{name:'Gingerbread Star',icon:'gingerbread',bonus:2,detail:'A ginger biscuit with a snowy icing edge.'},
  christmasCocoa:{name:'Peppermint Cocoa',icon:'cocoa',bonus:2,detail:'Dark cocoa topped with crushed candy cane.'},
  christmasCane:{name:'Ribbon Candy Cane',icon:'candy-cane',bonus:2,detail:'Red and white peppermint tied with a little green ribbon.'},
  christmasStollen:{name:'Snowdrift Stollen',icon:'stollen',bonus:2,detail:'A slice of fruit bread dusted with sugar.'},
  christmasPudding:{name:'Hollyberry Pudding',icon:'pudding',bonus:3,detail:'A steamed holiday pudding with a sprig of sugar holly.'},
  christmasTruffle:{name:'Midnight Cocoa Truffle',icon:'truffle',bonus:3,detail:'Dark chocolate rolled in powdered sugar and gold sprinkles.'},
  christmasOrange:{name:'Clove Orange',icon:'clove-orange',bonus:2,detail:'A candied orange spiced with clove and cinnamon.'}
};

export const christmasFurnishings={
  christmasWreath:{name:'Holly Hearth Wreath',icon:'sprout',color:'#397858',detail:'A pine wreath with red berries and a velvet bow.'},
  christmasRug:{name:'Candy Stripe Rug',icon:'heart',color:'#b94a54',detail:'A soft rug woven in cranberry and vanilla stripes.'},
  christmasLantern:{name:'Frostlight Lantern',icon:'lamp',color:'#d89148',detail:'Amber glass set into a dark iron lantern.'},
  christmasStockings:{name:'Patchwork Stocking Rack',icon:'armchair',color:'#a74b49',detail:'Three tiny stockings hang from a carved wooden rack.'},
  christmasSleigh:{name:'Cranberry Sleigh Bench',icon:'armchair',color:'#a34854',detail:'A red settee with polished brass runners.'},
  christmasTree:{name:'Tinsel Fir',icon:'trees',color:'#3a805a',detail:'A Christmas fir with baubles, gifts, and a gold star.'},
  christmasSnowglobe:{name:'Snowglobe Side Table',icon:'sparkles',color:'#7eb9b5',detail:'A miniature snow-covered cottage sits beneath a glass dome.'},
  christmasMantel:{name:'Yule Log Mantel',icon:'lamp',color:'#a66e54',detail:'A little brick hearth with glowing logs and pine garland.'},
  christmasCushions:{name:'Silent Night Cushions',icon:'moon',color:'#4e6284',detail:'A stack of indigo cushions embroidered with stars.'},
  christmasClock:{name:'New Year Cuckoo Clock',icon:'house',color:'#b99159',detail:'A carved chalet clock with a gold pendulum.'}
};

function christmasPet(name,family,kind,color,accent,favorite,festive,lore){
  return {name,family,kind,color,accent,favorite,festive,lore,trust:1,place:'Santa’s Christmas Calendar'};
}

export const christmasPets={
  christmasMintwhisk:christmasPet('Mintwhisk','Peppermint hare','hare','#fff1e0','#d45061','christmasCane','scarf','Its peppermint scarf leaves a zigzag in the snow when it hops.'),
  christmasCinder:christmasPet('Cinder Claus','Stocking fox','fox','#ca6954','#fff4dc','christmasStollen','cap','Every Christmas Eve it waits on the hearth rug for a biscuit.'),
  christmasBell:christmasPet('Jinglewing','Sleigh-bell owl','owl','#dbad70','#fff0d3','christmasOrange','bell','It answers each distant sleigh bell with one soft hoot.'),
  christmasPrancer:christmasPet('Crimson Prancer','Mistletoe unicorn','unicorn','#ead8bb','#a93554','christmasCocoa','holly','It drapes its mane in holly and leaves red and gold sparks in fresh snow.'),
  christmasNoel:christmasPet('Noelglow','Candlelight sprite','sprite','#f4bd65','#fff0b0','christmasPudding','halo','It lights the last candle after everyone has gone to bed.'),
  christmasPine:christmasPet('Pinepuff','Tinsel hedgehog','hedgehog','#88704f','#a6ca77','christmasTruffle','tinsel','It gives its tinsel a little shake before taking its first step into a snowy clearing.')
};

export const christmasEvolutions={
  christmasMintwhisk:['petal',
    ['Ribbonwhisk','ribbon','#eb4d69','Long ribbons stream behind its ears when it hops through powder.'],
    ['Peppermint Snowbound','frost','#aae3e2','Its peppermint scarf freezes into a crown of candy-colored frost.']],
  christmasCinder:['wood',
    ['Emberstock Fox','berry','#ed725b','A sprig of bright hearthberries takes root in its warm tail.'],
    ['Cinder Hearthkeeper','lantern','#f6a05d','Its brush carries amber lanterns home through the dusk.']],
  christmasBell:['crystal',
    ['Carolsweep Owl','bell','#e8b464','Small brass bells grow along its feathers and ring in flight.'],
    ['Yuletide Bellwarden','chime','#ffc96d','A whole peal swings from its wings while it circles the rooftops.']],
  christmasPrancer:['charm',
    ['Hollycrest Courser','leaf','#49a36a','Sprigs of holly gather around the horn of this spirited unicorn.'],
    ['Evergreen Parade','star','#f5cd70','Golden stars glint above its holly mane when the evening parade begins.']],
  christmasNoel:['crystal',
    ['Candlehalo Sprite','sun','#f5af64','Its halo warms into a bright ring of little candle flames.'],
    ['Christmas Dawnlight','flare','#fbd997','A pair of golden flares spreads the first light of Christmas morning.']],
  christmasPine:['stone',
    ['Gilded Needleback','cone','#ba984d','Golden pinecones poke out between its gleaming needles.'],
    ['Everglitter Hedgehog','orbit','#83bf84','Rings of bright tinsel drift around its back like a wreath.']]
};

function christmasJewel(id,name,kind,metal,stone,mount,motif){
  return {id,name,kind,metal,stone,mount,motif,source:'christmas'};
}

export const christmasJewels=[
  christmasJewel('christmas-snowflake','Snowflake Star Earrings','earrings','platinum','diamond','drop','snowflake'),
  christmasJewel('christmas-holly','Hollyberry Pendant','necklace','gold','ruby','pendant','holly'),
  christmasJewel('christmas-cane','Candy Cane Earrings','earrings','rose','ruby','drop','candycane'),
  christmasJewel('christmas-wreath','Evergreen Wreath Necklace','necklace','gold','emerald','pendant','wreath'),
  christmasJewel('christmas-bells','Sleigh Bell Earrings','earrings','gold','citrine','drop','sleighbell'),
  christmasJewel('christmas-star','Bethlehem Star Necklace','necklace','gold','diamond','pendant','winterstar'),
  christmasJewel('christmas-bauble','Glass Bauble Earrings','earrings','platinum','sapphire','drop','bauble'),
  christmasJewel('christmas-mistletoe','Mistletoe Kiss Necklace','necklace','rose','pearl','pendant','mistletoe')
];

const jewelGifts=Object.fromEntries(christmasJewels.map(jewel=>[jewel.id,jewel]));
const giftSchedule=[
  ['item','christmasGingerbread'],['furniture','christmasWreath'],['earrings','christmas-snowflake'],
  ['pet','christmasMintwhisk'],['item','christmasCocoa'],['furniture','christmasRug'],
  ['necklace','christmas-holly'],['furniture','christmasLantern'],['item','christmasCane'],
  ['earrings','christmas-cane'],['pet','christmasCinder'],['furniture','christmasStockings'],
  ['necklace','christmas-wreath'],['item','christmasStollen'],['furniture','christmasSleigh'],
  ['pet','christmasBell'],['earrings','christmas-bells'],['furniture','christmasSnowglobe'],
  ['item','christmasPudding'],['necklace','christmas-star'],['furniture','christmasMantel'],
  ['earrings','christmas-bauble'],['furniture','christmasTree'],['pet','christmasPrancer'],
  ['pet','christmasNoel'],['item','christmasTruffle'],['necklace','christmas-mistletoe'],
  ['furniture','christmasCushions'],['pet','christmasPine'],['item','christmasOrange'],
  ['furniture','christmasClock']
];
const giftCatalog={item:christmasTreats,furniture:christmasFurnishings,pet:christmasPets,earrings:jewelGifts,necklace:jewelGifts};

export const christmasGifts=giftSchedule.map(([kind,id],index)=>({
  ...giftCatalog[kind][id],day:index+1,kind,id,count:kind==='item'?3:1
}));

export const christmasPetDays=Object.fromEntries(christmasGifts.filter(gift=>gift.kind==='pet').map(gift=>[gift.id,gift.day]));

export function christmasDate(now=new Date()){
  return {year:now.getFullYear(),day:now.getDate(),active:now.getMonth()===11};
}

// Each year uses one bit per door. Retaining past years also handles clock changes.
export function normalizeChristmas(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)) return {};
  return Object.fromEntries(Object.entries(raw).filter(([year,mask])=>
    /^\d{4}$/.test(year)&&Number.isInteger(mask)&&mask>0&&mask<=0x7fffffff));
}

export function christmasClaimed(state,year,day){
  return Boolean((state.christmas?.[year]??0)&(1<<(day-1)));
}

export function claimChristmasGift(state,day,now=new Date()){
  const date=christmasDate(now);
  if(!date.active||!Number.isInteger(day)||day<1||day>date.day) return null;
  const gift=christmasGifts[day-1];
  if(christmasClaimed(state,date.year,day)) return {gift,status:'opened'};
  let status='received';
  if(gift.kind==='pet'){
    status=state.companions.includes(gift.id)?'owned':'invitation';
  }else if(gift.source==='christmas'){
    if(state.jewelry.includes(gift.id)) status='owned';
    else state.jewelry.push(gift.id);
  }else state.inventory[gift.id]=(state.inventory[gift.id]??0)+gift.count;
  const claims=state.christmas??={};
  claims[date.year]=(claims[date.year]??0)|(1<<(day-1));
  return {gift,status};
}
