const hm=(name,article)=>[name,'H&M','https://www2.hm.com/sv_se/productpage.'+article+'.html'];
const arket=(name,slug)=>[name,'ARKET','https://www.arket.com/sv-se/product/'+slug+'/'];
const stories=(name,slug)=>[name,'& Other Stories','https://www.stories.com/sv-se/product/'+slug+'/'];
const cos=(name,slug)=>[name,'COS','https://www.cos.com/sv-se/women/womenswear/coatsjackets/'+slug];
const patagonia=(name,slug)=>[name,'Patagonia','https://eu.patagonia.com/se/en/product/'+slug];
const adidas=(name,slug)=>[name,'adidas','https://www.adidas.se/'+slug];
const portrait=(name,slug)=>[name,'Self-Portrait','https://shop.eu.self-portrait.com/products/'+slug];

const products={
  woolTrench:cos('Wrap-over wool-twill trench coat','coats/product/wrap-over-wool-twill-trench-coat-beige-1328185001'),
  checkedTrench:hm('COS check-detail belted cotton trench coat','1350912001'),
  woolBlazer:hm('Double-breasted wool-blend blazer','1360380001'),
  velvetBlazer:hm('Double-breasted velvet blazer','1365061001'),
  peaCoat:hm('COS wool-blend bouclé A-line pea coat','1376834001'),
  shawlCoat:hm('COS oversized double-faced wool shawl coat','1353925001'),
  swingCoat:hm('A-line wool coat','1289062001'),
  wrapCoat:cos('Belted double-faced wool-blend coat','coats/product/belted-double-faced-wool-blend-long-coat-brown-1350646002'),
  scarfCoat:cos('Belted herringbone wool funnel-neck coat','coats/product/belted-herringbone-wool-funnel-neck-coat-beige-herringbone-1366512002'),
  trucker:hm('Dark denim trucker jacket','1353705002'),
  chore:['Women’s OG Michigan Coat','Carhartt WIP','https://www.carhartt-wip.com/en-fr/p/w-og-michigan-coat-black-destroy-wash-splatter-661'],
  overshirt:arket('Wool-blend doublé overshirt','wool-blend-doubl-overshirt-dark-brown-1359882003'),
  denimVest:hm('Dark denim waistcoat','1305857002'),
  utility:patagonia('Women’s Better Sweater fleece vest','womens-better-sweater-fleece-vest/25887.html'),
  smock:arket('Cotton smocked shirt','cotton-smocked-shirt-dark-brown-1370468002'),
  gathered:arket('Gathered cotton blouse','gathered-cotton-blouse-black-1370809001'),
  shell:patagonia('Women’s Torrentshell 3L rain jacket','womens-torrentshell-3-layer-rain-jacket/85246.html'),
  graniteShell:patagonia('Women’s Granite Crest rain jacket','womens-granite-crest-waterproof-rain-jacket/85420.html'),
  windbreaker:patagonia('Women’s Houdini windbreaker jacket','womens-houdini-windbreaker-jacket/24147.html'),
  fleece:patagonia('Women’s Better Sweater ¼-zip fleece pullover','womens-better-sweater-quarter-zip-fleece/25618.html'),
  cardigan:arket('Merino wool cardigan','merino-wool-cardigan-mole-1360445005'),
  sweater:arket('Soft merino wool jumper','merino-wool-jumper-navy-1357765001'),
  polo:arket('Merino polo shirt','merino-polo-shirt-grey-1338546004'),
  knitVest:stories('Brushed cashmere vest','brushed-cashmere-vest-grey-1352113001'),
  liner:hm('Quilted cotton jacket','1319852002'),
  puffer:hm('Quilted down jacket with gathered silhouette','1323837003'),
  downVest:patagonia('Women’s Lightweight Reversible Down Sweater Vest','womens-lightweight-reversible-down-sweater-vest/31920.html?cgid=shop-all'),
  bomber:hm('Reversible bomber jacket','1315814001'),
  track:adidas('Adicolor Classics Firebird Loose track top','adicolor-classics-firebird-loose-traningsjacka/KH1593.html'),
  sst:adidas('SST 2.0 Adicolor track top','sst-2.0-adicolor-tracktop/KD5839.html'),
  hoodie:adidas('Trefoil Essentials Loose hoodie','trefoil-essentials-loose-hoodie/JV6056.html'),
  zipHoodie:adidas('Essentials Fleece 3-Stripes full-zip hoodie','essentials-fleece-3-stripes-huvtroja-med-hel-dragkedja/GK9051.html'),
  rugby:hm('Striped oversized rugby shirt','1307425001'),
  wrapTop:hm('Linen-blend wrap blouse','1354123001'),
  pleatTop:hm('Pleated wrap blouse','1369524001'),
  tieTop:arket('Tie-detail Pima cotton shirt','tie-detail-pima-cotton-shirt-white-1365775001'),
  poplin:arket('Cotton poplin shirt','cotton-poplin-shirt-sage-1351176005'),
  linenVest:stories('Linen waistcoat','linen-waistcoat-dark-brown-1349172001'),
  halter:hm('Draped halterneck top','1350347001'),
  cowl:stories('Cowl-neck sleeveless top','cowl-neck-sleeveless-top-pink-1360252001'),
  gatheredCowl:stories('Cowl-neck gathered top','cowl-neck-gathered-top-yellow-1358549004'),
  oneShoulder:hm('Draped one-shoulder top','1347262002'),
  drapedVelvet:hm('Draped velvet top','1364902001'),
  mesh:hm('Jacquard mesh halterneck top','1357189001'),
  sequin:hm('Crêpe top with sequined fringe','1372671001'),
  velvetCorset:['Omari velvet corset top','House of CB','https://app.houseofcb.com/omari-black-velvet-strapless-corset-top'],
  laceCorset:['Calliope embellished lace corset top','House of CB','https://app.houseofcb.com/calliope-cabernet-embellished-lace-corset-top'],
  knitBolero:hm('Rib-knit bolero cardigan','1365192002'),
  fittedBolero:hm('Fitted jersey bolero','1353107005'),
  laceJacket:portrait('Mint lace crystal-embellished jacket','pf26-mint-lace-crystal-embellished-jacket'),
  peplum:portrait('Pink lace peplum top','aw26-pink-lace-peplum-top'),
  woolCape:hm('Double-faced wool-blend cape','1319364001'),
  redCape:hm('Handmade wool-blend cape','1309293001'),
  sequinCape:hm('Sequined fringe cape','1374328001')
};

// Colorways and finishes can select a closer in-stock style than the default cut.
const byCut={
  trench:'woolTrench',blazer:'woolBlazer',pea:'peaCoat',shawl:'shawlCoat',swing:'swingCoat',wrapcoat:'wrapCoat',
  trucker:'trucker',chore:'chore',overshirt:'overshirt',utility:'utility',smock:'smock',shell:'shell',anorak:'windbreaker',fleece:'fleece',
  cardigan:'cardigan',sweater:'sweater',polo:'polo',knitvest:'knitVest',liner:'liner',puffer:'puffer',puffvest:'downVest',
  bomber:'bomber',track:'track',hoodie:'hoodie',rugby:'rugby',wraptop:'wrapTop',halter:'halter',cowl:'cowl',oneshoulder:'oneShoulder',
  mesh:'mesh',bustier:'velvetCorset',shrug:'knitBolero',peplum:'peplum',cape:'woolCape'
};

const selections={
  'atelier-port-wine-trench':'checkedTrench',
  'atelier-saltwater-denim-vest':'denimVest',
  'atelier-midnight-rose-denim-vest':'denimVest',
  'atelier-chalk-ridge-softshell':'graniteShell',
  'atelier-northlight-expedition-shell':'graniteShell',
  'atelier-mulberry-zip-hoodie':'zipHoodie',
  'atelier-night-bus-track-jacket':'sst',
  'atelier-rosewood-tie-blouse':'tieTop',
  'atelier-olive-relaxed-linen-vest':'linenVest',
  'atelier-apricot-artist-smock':'gathered',
  'atelier-cove-poplin-camp-shirt':'poplin',
  'atelier-thistle-pleat-blouse':'pleatTop',
  'atelier-lampblack-sequin-top':'sequin',
  'atelier-star-tide-cowl-top':'gatheredCowl',
  'atelier-northern-opal-mesh-tunic':'sequin',
  'atelier-snow-jasmine-lace-jacket':'laceJacket',
  'atelier-marigold-bow-bolero':'fittedBolero',
  'atelier-magenta-foil-blazer':'velvetBlazer',
  'atelier-caspian-velvet-portrait-top':'drapedVelvet',
  'atelier-opal-filigree-corset':'laceCorset',
  'atelier-aurora-column-capelet':'sequinCape',
  'atelier-garnet-petal-cape':'redCape',
  'atelier-solar-mesh-atelier-tunic':'sequin',
  trailCape:'woolCape',velvetCoat:'liner',frostWrap:'scarfCoat',
  tideSash:'wrapTop',sunMantle:'sequinCape',nightVest:'knitVest'
};

export function fashionReference(id,item){
  const product=products[selections[id]??byCut[item.cut]];
  if(!product)return null;
  const [example,brand,url]=product;
  return {example,brand,url};
}

export function fashionReferenceCard(id,item,compact=false){
  const reference=fashionReference(id,item);
  if(!reference)return '';
  const {example,brand,url}=reference;
  const link=`<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="View ${example} at ${brand} (opens in a new tab)">View at ${brand} <span aria-hidden="true">↗</span></a>`;
  return `<div class="fashion-reference${compact?' compact':''}">
    <div>${compact?'':'<small>Similar real-world garment</small>'}<span>${example}</span></div>${link}</div>`;
}
