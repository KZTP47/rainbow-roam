import {christmasJewels} from './christmas.js';

const cartier='https://www.quality.cartier.com/en-gb';
const vanCleef='https://www.vancleefarpels.com/en/collections/jewelry/flora.html';
const vcaGifts='https://www.vancleefarpels.com/en/e-boutique/gifts/engravable-creations.html';
const tiffany='https://www.tiffany.com/world-of-tiffany/collections.html';
const peretti='https://www.tiffany.com/designers-collections/elsa-peretti/';
const bulgari='https://www.bulgari.com/en-us/jewelry';
const chaumet='https://www.chaumet.com/en-int/collections/emblematic-creations';

export const jewelKinds={
  necklace:'Necklaces',earrings:'Earrings',ring:'Rings',bracelet:'Bracelets',
  brooch:'Brooches',tiara:'Tiaras',comb:'Hair combs'
};

export const jewelSources={
  pet:{label:'Pet battles',hint:'Win a wild challenge or a Pet Arena match.'},
  dungeon:{label:'Dungeon chests',hint:'Explore beyond the entrance and open treasure chests.'},
  bandit:{label:'Bandit spoils',hint:'Defeat a bandit and pick up the sparkling loot bundle.'},
  christmas:{label:'Santa’s gifts',hint:'Open Christmas Calendar doors in December.'}
};

export const jewelMetals={
  gold:['Yellow gold','#4e260e','#ba8035','#ffdc91','#fff6cf'],
  platinum:['Platinum','#353b56','#8799b2','#dbeaf3','#ffffff'],
  rose:['Rose gold','#652e32','#be7364','#f8b49b','#fff1d2'],
  tricolor:['Three-tone gold','#4d301b','#b67560','#f6cd88','#fff4da']
};
export const jewelStones={
  diamond:['Diamonds','#283a6b','#85b6df','#e3ffff','#ffffff'],
  emerald:['Emerald','#032d29','#1b9f6b','#8cf3bd','#e7fff3'],
  sapphire:['Blue sapphire','#12144e','#354bc9','#83bdff','#eef4ff'],
  ruby:['Ruby','#3c0d26','#b31e52','#fa6786','#ffe5ee'],
  opal:['Opal','#4e3e7d','#9e9ad6','#9bf5e9','#fff1df'],
  pink:['Pink sapphire','#5c1e49','#c7508d','#ffacd0','#fff2e4'],
  pearl:['Mother-of-pearl','#776474','#c9adb8','#fff3d4','#ffffff'],
  moonstone:['Moonstone','#424775','#8298bb','#c5ccff','#ffffff'],
  aquamarine:['Aquamarine','#1e4765','#4ea8ba','#a5f8ee','#f1fff8'],
  onyx:['Onyx','#0c0a23','#282238','#564764','#beb5cd'],
  citrine:['Citrine','#713920','#b77425','#ffce62','#fff4be'],
  amethyst:['Amethyst','#301450','#7943b6','#c895ef','#f9e3ff'],
  carnelian:['Carnelian','#611e25','#b84c36','#ff9761','#fff4bc'],
  malachite:['Malachite','#07392d','#227a51','#73c47d','#defcb4'],
  coral:['Coral','#69243a','#be4e67','#ff9d98','#fff1c8'],
  turquoise:['Turquoise','#0d3e56','#13999c','#7ce0d4','#e7fff1'],
  garnet:['Garnet','#350b26','#791e4d','#d2556f','#ffd5d1'],
  lapis:['Lapis lazuli','#14193d','#263b9c','#657fe6','#e6e9ff'],
  gold:['Polished gold','#61310f','#bc8237','#ffcf80','#ffface']
};

// The named product anchors each motif. Every entry specifies its own mounting.
const ateliers=[
  ['fan','Bvlgari · Divas’ Dream earrings','https://www.bulgari.com/en-us/jewelry/earrings/divas-dream-earrings-rose-gold-green-359018',[
    ['auroral-fans','Auroral Fan Earrings','earrings','rose','opal','drop','pet'],
    ['peacock-mosaic','Peacock Mosaic Collar','necklace','rose','malachite','bib','dungeon'],
    ['saffron-fan','Saffron Fan Ring','ring','gold','citrine','shoulders','bandit'],
    ['velvet-fans','Velvet Fan Bracelet','bracelet','rose','carnelian','stations','pet']]],
  ['clover','Van Cleef & Arpels · Vintage Alhambra pendant','https://www.vancleefarpels.com/en/collections/jewelry/alhambra/vcaro9va00---vintage-alhambra-pendant.html',[
    ['cloverlight','Cloverlight Necklace','necklace','gold','malachite','pendant','dungeon'],
    ['winter-clovers','Winter Clover Studs','earrings','platinum','pearl','stud','pet'],
    ['onyx-quatrefoil','Midnight Quatrefoil','ring','gold','onyx','signet','bandit'],
    ['luck-in-five','Five Wishes Bracelet','bracelet','gold','coral','stations','dungeon']]],
  ['aigrette','Chaumet · Joséphine Aigrette head ornament','https://www.chaumet.com/en-int/collections/jewellery-josephine-aigrette',[
    ['moonwater-aigrette','Moonwater Aigrette','tiara','platinum','aquamarine','coronet','dungeon'],
    ['icecourt','Icecourt Teardrops','earrings','platinum','sapphire','chandelier','pet'],
    ['rain-sovereign','Rain Sovereign Ring','ring','platinum','diamond','crown','bandit'],
    ['dawn-aigrette','Dawn Aigrette Necklace','necklace','rose','pink','y','dungeon']]],
  ['butterfly','Van Cleef & Arpels · Two Butterfly Between the Finger ring',vcaGifts,[
    ['orchid-wings','Orchidwing Brooch','brooch','rose','pink','pin','bandit'],
    ['blue-morpho','Blue Morpho Drops','earrings','platinum','sapphire','drop','pet'],
    ['meadow-pair','Meadow Pair Ring','ring','gold','citrine','bypass','bandit'],
    ['silkwing','Silkwing Comb','comb','gold','opal','spray','dungeon']]],
  ['serpent','Bvlgari · Serpenti Viper bracelet','https://www.bulgari.com/en-us/jewelry/serpenti',[
    ['verdigris-viper','Verdigris Viper Cuff','bracelet','gold','emerald','coil','bandit'],
    ['night-viper','Night Viper Ring','ring','platinum','onyx','wrap','bandit'],
    ['copper-adder','Copper Adder Torque','necklace','rose','garnet','torque','dungeon'],
    ['ice-serpents','Ice Serpent Hoops','earrings','platinum','diamond','hoop','pet']]],
  ['lotus','Van Cleef & Arpels · Lotus clip pendant',vanCleef,[
    ['first-light-lotus','First Light Lotus','brooch','platinum','diamond','pin','dungeon'],
    ['starglass-lotus','Starglass Lotus Pendant','necklace','platinum','amethyst','pendant','dungeon'],
    ['lake-lotus','Lake Lotus Studs','earrings','gold','turquoise','stud','pet'],
    ['spring-lotus','Spring Lotus Comb','comb','rose','pink','spray','dungeon']]],
  ['panther','Cartier · Panthère de Cartier half-pavé ring','https://denali-development.cartier.com/en-ae/jewellery/collections/panth%C3%A8re-de-cartier/',[
    ['gilded-panther','Gilded Panther Ring','ring','gold','emerald','wrap','bandit'],
    ['mooncat','Mooncat Bangle','bracelet','platinum','diamond','bangle','bandit'],
    ['watchful-cat','Watchful Cat Brooch','brooch','rose','garnet','pin','bandit'],
    ['night-paws','Night Paws','earrings','gold','onyx','stud','pet']]],
  ['rose','Van Cleef & Arpels · Rose de Noël clip',vanCleef,[
    ['noel-bloom','Snowberry Rose Clip','brooch','gold','pearl','pin','dungeon'],
    ['ember-rose','Ember Rose Earrings','earrings','gold','carnelian','stud','pet'],
    ['rose-tide','Rose Tide Pendant','necklace','rose','coral','pendant','dungeon'],
    ['winter-garden','Winter Garden Tiara','tiara','platinum','moonstone','wreath','dungeon']]],
  ['heart','Tiffany & Co. · Elsa Peretti Open Heart lariat',peretti,[
    ['heart-tide','Heart Tide Lariat','necklace','platinum','pearl','y','pet'],
    ['roseheart','Roseheart Loop','ring','rose','pink','signet','bandit'],
    ['little-heartlines','Little Heartlines','earrings','gold','diamond','drop','pet'],
    ['held-close','Held Close Bangle','bracelet','rose','carnelian','bangle','pet']]],
  ['nail','Cartier · Juste un Clou bracelet',cartier,[
    ['gilt-pin','Gilt Pin Cuff','bracelet','gold','diamond','coil','bandit'],
    ['twin-rivets','Twin Rivet Hoops','earrings','rose','gold','hoop','pet'],
    ['forge-curl','Forge Curl Ring','ring','platinum','sapphire','wrap','bandit'],
    ['golden-line','Golden Line Collar','necklace','gold','gold','torque','bandit']]],
  ['pearl','Van Cleef & Arpels · Perlée pearls of gold hoop earrings',vcaGifts,[
    ['sun-beads','Sun Bead Hoops','earrings','gold','gold','hoop','pet'],
    ['dew-bangle','Dewdrop Bead Bangle','bracelet','rose','pearl','bangle','pet'],
    ['frost-rosary','Frost Bead Collar','necklace','platinum','moonstone','bib','dungeon'],
    ['rosy-orbit','Rosy Orbit Ring','ring','rose','pink','shoulders','bandit']]],
  ['zip','Van Cleef & Arpels · Zip Antique Conte de Fée necklace','https://www.vancleefarpels.com/jp/en/the-maison/articles/the-zip-necklace.html',[
    ['ruby-zip','Ruby Zipper Necklace','necklace','rose','ruby','y','dungeon'],
    ['zip-after-dark','After Dark Zip Bracelet','bracelet','platinum','sapphire','tassel','bandit'],
    ['gilt-zip','Gilded Zip Tassels','earrings','gold','citrine','chandelier','pet'],
    ['crown-zip','Twilight Zip Brooch','brooch','platinum','amethyst','pin','dungeon']]],
  ['trinity','Cartier · Trinity ring',cartier,[
    ['three-dawns','Three Dawns Ring','ring','tricolor','gold','stack','bandit'],
    ['orbit-ribbon','Orbit Ribbon Pendant','necklace','tricolor','diamond','pendant','pet'],
    ['three-moons','Three Moons Earrings','earrings','tricolor','pearl','drop','pet'],
    ['threefold','Threefold Bangle','bracelet','tricolor','citrine','bangle','bandit']]],
  ['screw','Cartier · LOVE bracelet','https://int.cartier.com/en/services/care-adjust-repair/jewellery/instructions/love-bracelet.html',[
    ['sunkist-signet','Sunfast Screw Ring','ring','gold','gold','signet','bandit'],
    ['oath-cuff','Oath Cuff','bracelet','rose','diamond','bangle','bandit'],
    ['oath-hoops','Oath Hoops','earrings','platinum','diamond','hoop','pet'],
    ['sealed-promise','Sealed Promise Pendant','necklace','gold','ruby','pendant','dungeon']]],
  ['gauge','Tiffany & Co. · HardWear Large Link necklace','https://press.tiffany.com/the-collections/tiffany-hardwear/',[
    ['harbor-links','Harbor Link Necklace','necklace','gold','gold','chain','bandit'],
    ['anchor-pair','Anchor Link Drops','earrings','platinum','diamond','chandelier','pet'],
    ['foundry-links','Foundry Link Bracelet','bracelet','rose','garnet','links','bandit'],
    ['westward-link','Westward Link Ring','ring','platinum','onyx','stack','pet']]],
  ['honeycomb','Chaumet · Bee de Chaumet pavé bracelet',chaumet,[
    ['honeycomb-cuff','Honeycomb Cuff','bracelet','gold','citrine','bangle','bandit'],
    ['hive-lantern','Hive Lantern Pendant','necklace','gold','citrine','pendant','dungeon'],
    ['queen-cell','Queen Cell Ring','ring','rose','pearl','signet','pet'],
    ['honeycomb-comb','Apiary Comb','comb','gold','citrine','spray','dungeon']]],
  ['frivole','Van Cleef & Arpels · Frivole clip pendant',vanCleef,[
    ['glint-blossom','Glint Blossom Pin','brooch','gold','gold','pin','dungeon'],
    ['golden-petals','Golden Petal Studs','earrings','gold','emerald','stud','pet'],
    ['mirror-petals','Mirror Petal Ring','ring','rose','pink','bypass','bandit'],
    ['floret-ribbon','Floret Ribbon Bracelet','bracelet','platinum','diamond','stations','pet']]],
  ['spiral','Bvlgari · B.zero1 four-band ring',bulgari,[
    ['sundial-spiral','Sundial Spiral Ring','ring','tricolor','gold','stack','bandit'],
    ['plaza-spiral','Plaza Spiral Pendant','necklace','platinum','diamond','pendant','dungeon'],
    ['spiral-towers','Twin Spiral Towers','earrings','rose','gold','hoop','pet'],
    ['forum-spiral','Forum Spiral Cuff','bracelet','gold','onyx','coil','bandit']]],
  ['lock','Tiffany & Co. · Lock bracelet in yellow gold with diamonds','https://www.tiffany.com/designers-collections/tiffany-lock/',[
    ['vault-lock','Vault Lock Bangle','bracelet','gold','diamond','bangle','bandit'],
    ['keepsake-lock','Keepsake Lock Pendant','necklace','rose','ruby','pendant','dungeon'],
    ['silver-padlocks','Little Silver Padlocks','earrings','platinum','diamond','drop','pet'],
    ['locksmith','Locksmith Ring','ring','gold','sapphire','wrap','bandit']]],
  ['knot','Tiffany & Co. · Knot double-row bracelet',tiffany,[
    ['fate-knot','Fate Knot Bracelet','bracelet','rose','diamond','bangle','pet'],
    ['sailors-vow','Sailor’s Vow Ring','ring','gold','gold','bypass','bandit'],
    ['ribbon-vows','Ribbon Vow Earrings','earrings','rose','opal','drop','pet'],
    ['gordian-bow','Gordian Bow Brooch','brooch','platinum','sapphire','pin','dungeon']]],
  ['feather','Tiffany & Co. · Elsa Peretti Feather pendant',peretti,[
    ['falling-feather','Falling Feather Pendant','necklace','gold','gold','pendant','pet'],
    ['magpie-quill','Magpie Quill Brooch','brooch','platinum','sapphire','pin','dungeon'],
    ['silver-quills','Silver Quill Earrings','earrings','platinum','opal','chandelier','pet'],
    ['golden-plume','Golden Plume Comb','comb','gold','citrine','spray','dungeon']]],
  ['bird','Tiffany & Co. · Jean Schlumberger Bird on a Rock brooch',tiffany,[
    ['sunbird-citrine','Sunbird on Citrine','brooch','gold','citrine','pin','dungeon'],
    ['kingfishers','Kingfisher Drops','earrings','platinum','aquamarine','chandelier','pet'],
    ['garnet-perch','Garnet Perch Pendant','necklace','rose','garnet','pendant','dungeon'],
    ['palace-aviary','Palace Aviary Diadem','tiara','gold','emerald','coronet','dungeon']]],
  ['cross','Tiffany & Co. · Jean Schlumberger Sixteen Stone ring',tiffany,[
    ['cross-stitch','Cross-Stitch Ring','ring','platinum','diamond','stack','bandit'],
    ['tapestry','Tapestry Bracelet','bracelet','gold','ruby','stations','pet'],
    ['needlemakers','Needlemaker’s Studs','earrings','gold','emerald','stud','pet'],
    ['frostwork','Frostwork Collar','necklace','platinum','sapphire','bib','dungeon']]],
  ['key','Tiffany & Co. · Tiffany Keys crown key pendant',tiffany,[
    ['lapis-key','Lapis Crown Key','necklace','gold','lapis','pendant','dungeon'],
    ['archive-keys','Archive Key Earrings','earrings','platinum','moonstone','drop','bandit'],
    ['gatekeepers','Gatekeeper’s Key Brooch','brooch','gold','emerald','pin','bandit'],
    ['curator-keys','Curator’s Chain','bracelet','rose','pink','tassel','pet']]],
  ['starfish','Tiffany & Co. · Elsa Peretti Starfish pendant',peretti,[
    ['shoal-star','Shoal Star Pendant','necklace','platinum','turquoise','pendant','dungeon'],
    ['shore-stars','Shore Star Studs','earrings','gold','gold','stud','pet'],
    ['deepwater-star','Deepwater Star Brooch','brooch','platinum','aquamarine','pin','dungeon'],
    ['tidepool-wreath','Tidepool Wreath','tiara','platinum','pearl','wreath','dungeon']]],
  ['cabochon','Bvlgari · Bvlgari Cabochon ring','https://www.bulgari.com/en-us/jewelry/bvlgari-cabochon',[
    ['sunstone-dome','Sunstone Dome Ring','ring','gold','citrine','signet','bandit'],
    ['rose-dome','Rose Dome Earrings','earrings','rose','gold','stud','pet'],
    ['jadesilk','Jadesilk Bangle','bracelet','gold','malachite','bangle','bandit'],
    ['amethyst-dome','Amethyst Dome Pendant','necklace','rose','amethyst','pendant','dungeon']]],
  ['pique','Cartier · Clash de Cartier bracelet',cartier,[
    ['pique-collar','Rose Piqué Collar','necklace','rose','onyx','bib','bandit'],
    ['dusk-spikes','Dusk Piqué Hoops','earrings','rose','diamond','hoop','pet'],
    ['duel-band','Duel Band','ring','gold','garnet','stack','bandit'],
    ['pique-cuff','Golden Piqué Cuff','bracelet','gold','citrine','bangle','bandit']]],
  ['ribbon','Chaumet · Jeux de Liens pendant',chaumet,[
    ['crossed-paths','Crossed Paths Pendant','necklace','rose','turquoise','pendant','pet'],
    ['ribbon-thaw','Ribbon Thaw Ring','ring','platinum','aquamarine','shoulders','bandit'],
    ['pink-crossings','Pink Crossings','earrings','rose','pink','stud','pet'],
    ['oath-ribbons','Oath Ribbon Comb','comb','gold','ruby','spray','dungeon']]]
];

const featured=['auroral-fans','cloverlight','moonwater-aigrette','orchid-wings','verdigris-viper','first-light-lotus',
  'gilded-panther','winter-clovers','noel-bloom','heart-tide','ruby-zip','three-dawns','sunbird-citrine',
  'peacock-mosaic','tidepool-wreath','lapis-key','icecourt','vault-lock'];

const catalog=ateliers.flatMap(([motif,reference,url,entries])=>entries.map(([id,name,kind,metal,stone,mount,source])=>
  ({id,name,kind,metal,stone,mount,source,motif,reference,url})));

export const jewelsById=Object.fromEntries([...catalog,...christmasJewels].map(jewel=>[jewel.id,jewel]));
const curated=new Set(featured);
const routeStarters={pet:'auroral-fans',dungeon:'cloverlight',bandit:'gilded-panther'};
export const jewels=[...featured.map(id=>jewelsById[id]),...catalog.filter(jewel=>!curated.has(jewel.id)),...christmasJewels];

export function normalizeJewels(raw){
  if(!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(id=>typeof id==='string'&&Object.hasOwn(jewelsById,id)))];
}

export function normalizeWornJewels(raw,collected){
  const owned=new Set(normalizeJewels(collected));
  return Object.fromEntries(Object.keys(jewelKinds).flatMap(kind=>{
    const id=raw?.[kind];
    return owned.has(id)&&jewelsById[id].kind===kind?[[kind,id]]:[];
  }));
}

export function toggleWornJewel(state,id){
  const jewel=Object.hasOwn(jewelsById,id)?jewelsById[id]:null;
  if(!jewel||!state.jewelry.includes(id)) return false;
  const worn=state.wornJewels??={};
  if(worn[jewel.kind]===id) delete worn[jewel.kind];
  else worn[jewel.kind]=id;
  return true;
}

export function awardJewel(state,source,random=Math.random){
  const owned=new Set(state.jewelry??=[]);
  const remaining=jewels.filter(jewel=>jewel.source!=='christmas'&&!owned.has(jewel.id));
  const preferred=remaining.filter(jewel=>jewel.source===source);
  const pool=preferred.length?preferred:remaining;
  if(!pool.length) return null;
  const firstInRoute=preferred.length&&!jewels.some(jewel=>jewel.source===source&&owned.has(jewel.id));
  const starter=firstInRoute&&pool.find(piece=>piece.id===routeStarters[source]);
  const jewel=starter||pool[Math.floor(random()*pool.length)];
  state.jewelry.push(jewel.id);
  return jewel;
}
