// Original garment names, palettes and detailing for Rainbow Roam. References describe real-world cuts and fabric.
export const premiumCollections={
  tailoring:{name:'Modern tailoring',route:'regions',thresholds:[3,7,12,19,27,38,51,66,85,110]},
  denim:{name:'Denim studio',route:'recipes',thresholds:[2,4,6,9,12,16,20,25,30,36]},
  outdoor:{name:'Trail technical',route:'bandits',thresholds:[1,3,5,8,11,15,19,23,28,34]},
  knitwear:{name:'Soft knitwear',route:'friends',thresholds:[1,3,6,10,16,23,32,45,62,85]},
  quilting:{name:'Quilted layers',route:'monsters',thresholds:[2,5,10,18,28,45,65,90,120,160]},
  street:{name:'City sportswear',route:'battles',thresholds:[1,3,6,10,17,26,38,56,80,115]},
  woven:{name:'Woven studio',route:'quests',thresholds:[1,3,6,10,16,25,40,65,100,150]},
  evening:{name:'After dark',route:'vaults',thresholds:[1,2,4,6,9,13,18,24,32,42]},
  ceremony:{name:'Modern occasion',route:'runes',thresholds:[1,2,3,5,7,10,14,19,25,34]},
  couture:{name:'High atelier',route:'level',thresholds:[10,20,25,35,45,55,65,75,90,100]}
};

// Each row specifies its cut, base cloth, trim and surface treatment.
const designs={
  tailoring:[
    ['Canal Stone Trench','trench','#a88164','#e1bf90','belt'],
    ['City Iris Blazer','blazer','#665696','#b7a0d4','double'],
    ['Hazelnut Pea Coat','pea','#72534b','#dfba86','double'],
    ['Milkglass Shawl Coat','shawl','#ddc9ae','#b99077','piping'],
    ['Port Wine Trench','trench','#622d49','#de968f','check'],
    ['Graphite Herringbone Blazer','blazer','#454650','#a9a0a9','herringbone'],
    ['Wisteria Swing Coat','swing','#886fb1','#e6bfdd','buttons'],
    ['Black Tea Wrap Coat','wrapcoat','#503843','#cda07a','belt'],
    ['Porcelain Tuxedo Jacket','blazer','#e3d8c8','#64495e','lapel'],
    ['Juniper Sculpted Coat','pea','#31584c','#aecea6','piping']
  ],
  denim:[
    ['Blue Hour Trucker','trucker','#3d608c','#ddb091','yoke'],
    ['Dusty Peach Chore Coat','chore','#b56e68','#eed09b','pockets'],
    ['Washed Violet Trucker','trucker','#796691','#dcc1d8','stitch'],
    ['Rye Railroad Overshirt','overshirt','#967c61','#ecd6b6','stripe'],
    ['Saltwater Denim Vest','utility','#486d8e','#acd5df','yoke'],
    ['Moss Moleskin Work Jacket','chore','#526349','#c0b27f','pockets'],
    ['Lily Ecru Denim Jacket','trucker','#d4c398','#a58a69','stitch'],
    ['Plum Carpenter Smock','smock','#634462','#d4939f','pockets'],
    ['Indigo Patchwork Work Coat','chore','#414a70','#a4accf','patchwork'],
    ['Midnight Rose Denim Vest','utility','#513750','#dc92a9','stitch']
  ],
  outdoor:[
    ['Fernline Rain Shell','shell','#357a61','#c3d380','taped'],
    ['Marsh Amber Field Vest','utility','#997335','#f0c58e','pockets'],
    ['Tidal Blue Windbreaker','anorak','#306e9b','#a1dddd','colorblock'],
    ['Cinder Red Trail Shell','shell','#9a4252','#f6a575','taped'],
    ['Raincloud Fleece Pullover','fleece','#6d7295','#c6d6f1','yoke'],
    ['Chalk Ridge Softshell','shell','#b3ac9c','#65758b','piping'],
    ['Dusk Packable Anorak','anorak','#4c476f','#f4ac96','pockets'],
    ['Lichen Trail Gilet','utility','#79916a','#dbcf9a','taped'],
    ['Sunburst Half Zip','fleece','#b97839','#fff0ad','colorblock'],
    ['Northlight Expedition Shell','shell','#478484','#c9efe3','zip']
  ],
  knitwear:[
    ['Peony Rib Cardigan','cardigan','#ba7489','#f3c9c4','rib'],
    ['Oat Cable Sweater','sweater','#c6ab83','#ebd6b3','cable'],
    ['Clover Knit Polo','polo','#538578','#deeda8','stripe'],
    ['Cornflower Cashmere Vest','knitvest','#547aae','#ced1ea','rib'],
    ['Cinnamon Brushed Cardigan','cardigan','#99624d','#e9b995','buttons'],
    ['Lemon Boucle Jacket','cardigan','#ccb569','#fff0ae','boucle'],
    ['Aubergine Funnel Knit','sweater','#734b76','#c9a2c6','rib'],
    ['Milk Tea Jacquard Vest','knitvest','#c5a586','#8d6566','check'],
    ['Seabreeze Merino Polo','polo','#588e9c','#c7e4dc','piping'],
    ['Orchid Argyle Cardigan','cardigan','#8f6ea7','#f1b3c0','argyle']
  ],
  quilting:[
    ['Cloudberry Liner','liner','#9e677d','#f6c1a8','diamond'],
    ['Cobalt Channel Puffer','puffer','#41619a','#cad4f2','channel'],
    ['Loam Reversible Gilet','puffvest','#836b58','#e8cda3','patchwork'],
    ['Rosehip Hooded Puffer','puffer','#aa4e63','#fac4ad','channel'],
    ['Pearl Onion Quilt','liner','#d3c7b1','#bfa686','quilt'],
    ['Marshmallow Collar Gilet','puffvest','#b8a8bb','#f6dce9','channel'],
    ['Buttercup Diamond Liner','liner','#b8a148','#f6e5ad','diamond'],
    ['Lagoon Down Jacket','puffer','#327c89','#c7e9dd','colorblock'],
    ['Cranberry Patchwork Liner','liner','#8c4858','#d9989f','patchwork'],
    ['Moon Silk Quilted Gilet','puffvest','#5a507b','#e2c6f4','quilt']
  ],
  street:[
    ['Soda Shop Satin Bomber','bomber','#9b526f','#ffd3b3','varsity'],
    ['Night Bus Track Jacket','track','#414771','#aedad8','piping'],
    ['Citrus Boxy Hoodie','hoodie','#bc8b42','#ffdfae','pockets'],
    ['Lilac Warmup Rugby','rugby','#7968ad','#dfc4e7','stripe'],
    ['Varsity Daybreak Bomber','bomber','#2d675d','#f4e3b2','colorblock'],
    ['Mulberry Zip Hoodie','hoodie','#763c60','#d7a7c7','zip'],
    ['Freesia Racing Track Top','track','#b6747b','#fce0a7','stripe'],
    ['Glacier Collegiate Rugby','rugby','#527488','#d5eddd','yoke'],
    ['Copper Dusk Flight Jacket','bomber','#8d5755','#f1c896','piping'],
    ['Aster Trophy Track Jacket','track','#62568e','#f2d4aa','varsity']
  ],
  woven:[
    ['Salt Linen Overshirt','overshirt','#a7a48a','#e9dcc0','pockets'],
    ['Picnic Check Smock','smock','#b06e80','#f6d1bc','check'],
    ['Rosewood Tie Blouse','wraptop','#925566','#f6c0b9','tie'],
    ['Olive Relaxed Linen Vest','knitvest','#6e7c56','#e5cbaa','piping'],
    ['Apricot Artist Smock','smock','#d19a76','#fae2ad','buttons'],
    ['Cove Poplin Camp Shirt','polo','#62979d','#cce3d6','yoke'],
    ['Parchment Pinstripe Shirt','overshirt','#d4bea3','#9e7f78','stripe'],
    ['Thistle Pleat Blouse','wraptop','#91729e','#e6bfdf','pleat'],
    ['Bluebell Ruffle Smock','smock','#6587a7','#e4ddf2','ruffle'],
    ['Cedar Gold Wrap Blouse','wraptop','#89604e','#fad295','tie']
  ],
  evening:[
    ['Lampblack Sequin Top','halter','#49435c','#dec7ed','sequin'],
    ['Petal Satin Cowl','cowl','#aa647c','#f8c3d7','drape'],
    ['Sea Pearl Draped Top','oneshoulder','#477a84','#c1ece2','pearl'],
    ['Copper Mesh Tunic','mesh','#975b52','#fed29c','mesh'],
    ['Moonstone Velvet Bustier','bustier','#5b5485','#c4bcf1','boning'],
    ['Star Tide Cowl Top','cowl','#3b6b85','#d3efff','sequin'],
    ['Peach Glass Halter','halter','#c98278','#ffe2bc','pearl'],
    ['Plum Mirror Off Shoulder','oneshoulder','#70446d','#f8bce6','mesh'],
    ['Jasmine Velvet Corset','bustier','#7d6859','#efd6b9','boning'],
    ['Northern Opal Mesh Tunic','mesh','#597b99','#d0f7ef','sequin']
  ],
  ceremony:[
    ['Saffron Organza Shrug','shrug','#bc8552','#ffe1a0','ruffle'],
    ['Snow Jasmine Lace Jacket','shrug','#c5acb5','#fff1e0','lace'],
    ['Antique Lilac Peplum','peplum','#98739c','#efd4ee','pleat'],
    ['Seafoam Portrait Cape','cape','#649f93','#c5f3d9','piping'],
    ['Marigold Bow Bolero','shrug','#c59855','#fbe3ab','tie'],
    ['Fuchsia Formal Wrap','wrapcoat','#9f4b77','#f8b8d2','lapel'],
    ['Star Anise Lace Peplum','peplum','#665570','#e0c3e3','lace'],
    ['Glacier Petal Cape','cape','#6484bd','#c4e5f4','petal'],
    ['Strawberry Tiered Peplum','peplum','#a85368','#ffc5ae','ruffle'],
    ['Lilac Moon Sculpted Bolero','shrug','#8067a5','#edd5ff','pearl']
  ],
  couture:[
    ['Pearlescent Drape Bodice','cowl','#8172a2','#f6e5fa','pearl'],
    ['Aurora Column Capelet','cape','#426978','#c6f9e6','sequin'],
    ['Starlit Opera Swing Coat','swing','#4d416d','#f1caea','piping'],
    ['Pollen Silk Peplum','peplum','#b78b54','#ffdda3','petal'],
    ['Magenta Foil Blazer','blazer','#8f3d70','#f0adca','mesh'],
    ['Caspian Velvet Portrait Top','oneshoulder','#38577b','#a6e2eb','drape'],
    ['Opal Filigree Corset','bustier','#72638c','#efd4e7','lace'],
    ['Garnet Petal Cape','cape','#8d3c5a','#ffc0bb','petal'],
    ['Solar Mesh Atelier Tunic','mesh','#97744e','#ffe9b0','mesh'],
    ['Skyglass Tuxedo','blazer','#343b67','#d9f3ff','sequin']
  ]
};

export const premiumClothes=Object.fromEntries(Object.entries(designs).flatMap(([collection,rows])=>
  rows.map(([name,cut,color,trim,detail],index)=>{
    const {route,thresholds}=premiumCollections[collection];
    const id='atelier-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
    return [id,{name,slot:'clothing',premium:true,collection,route,target:thresholds[index],cut,color,trim,detail,...(name==='Rosehip Hooded Puffer'?{hood:true}:{})}];
  })
));
