const stores={
  cos:['COS','https://www.cos.com/en-eu/women/coats-and-jackets?materials=wool'],
  trench:['COS','https://www.cos.com/en-eu/women/coats-and-jackets/trench_coat'],
  quilt:['COS','https://www.cos.com/en-eu-e/women/womenswear/coatsjackets/padded/product/quilted-jacket-off-white-1014874002'],
  down:['COS','https://www.cos.com/en-eu-e/women/coats-and-jackets?product_features=puffer'],
  levis:['Levi’s','https://levi-nordic.com/sv/dam/jackor/jeansjackor'],
  carhartt:['Carhartt WIP','https://us.carhartt-wip.com/en-gb/products/michigan-coat-summer-wip-h-brown-wip-h-brown-destroy-wash-1591'],
  trail:['Patagonia','https://eu.patagonia.com/se/en/shop/womens/s/ripstop'],
  fleece:['Patagonia','https://eu.patagonia.com/se/en/shop/womens/fleece'],
  cardi:['ARKET','https://www.arket.com/en-eu/women/clothing/knitwear/cardigans/'],
  knit:['ARKET','https://www.arket.com/en-eu/women/clothing/knitwear/crew-neck-jumpers/'],
  merino:['ARKET','https://www.arket.com/en-eu/women/clothing/knitwear/merino-collection/'],
  linen:['ARKET','https://www.arket.com/en-eu/women/clothing/linen-collection/'],
  shirts:['ARKET','https://www.arket.com/en-eu/women/clothing/shirts-and-blouses/shirts/'],
  blouses:['ARKET','https://www.arket.com/en-eu/women/clothing/shirts-and-blouses/blouses/'],
  alpha:['Alpha Industries','https://app-es.alphaindustries.eu/hombre/chaquetas/chaquetas-bomber/'],
  hoodie:['Alpha Industries','https://app-de.alphaindustries.eu/maenner/sweats-hoodies/'],
  adidas:['adidas','https://www.adidas.com/us/adicolor'],
  rugby:['Polo Ralph Lauren','https://www.ralphlauren.eu/se/en/men/clothing/polo-shirts/rugby-shirts/102033'],
  rabanne:['Rabanne','https://fashion.rabanne.com/fr/collections/shirts-and-tops'],
  drape:['& Other Stories','https://www.stories.com/en-eu/clothing/tops/red-tops/'],
  corset:['House of CB','https://app.houseofcb.com/corset?p=1'],
  portrait:['Self-Portrait','https://www.self-portrait.com/collections/tops']
};

// Shopping references compare the named fabric or cut with the game's original designs.
const byCut={
  trench:['trench','Belted trench coats'],blazer:['cos','Tailored wool blazers'],pea:['cos','Wool-blend A-line pea coat'],
  shawl:['cos','Double-faced wool shawl coats'],swing:['cos','A-line wool outerwear'],wrapcoat:['cos','Belted double-faced wool coats'],
  trucker:['levis','Denim trucker jackets'],chore:['carhartt','Michigan chore coat and patch pockets'],
  overshirt:['shirts','Relaxed cotton and denim overshirts'],utility:['trail','Hiking and windproof vests'],
  smock:['blouses','Smocked and gathered blouses'],shell:['trail','Torrentshell and Granite Crest rain jackets'],
  anorak:['trail','Houdini packable wind layers'],fleece:['fleece','Fleece pullovers and quarter-zips'],
  cardigan:['cardi','Ribbed and bouclé cardigans'],sweater:['knit','Cable-knit and textured jumpers'],
  polo:['merino','Merino knit polos'],knitvest:['knit','Wool and cashmere-blend sweater vests'],
  liner:['quilt','Quilted zip-front liner'],puffer:['down','Sculpted down and quilted puffer jackets'],puffvest:['trail','Down Sweater Vest'],
  bomber:['alpha','MA-1 bomber jackets'],track:['adidas','Adicolor Firebird and SST track jackets'],
  hoodie:['hoodie','Pullover and zip hoodies'],rugby:['rugby','Striped cotton rugby shirts'],
  wraptop:['linen','Linen-blend wrap blouses'],halter:['drape','Open-back halter necklines'],
  cowl:['drape','Draped cowl-neck tops'],oneshoulder:['drape','One-shoulder and asymmetric tops'],
  mesh:['rabanne','Metal mesh tops and embroidered sequins'],bustier:['corset','Boned velvet and lace corsets'],
  shrug:['corset','Corset-and-bolero sets'],peplum:['portrait','Lace and jacquard peplum tops'],cape:['cos','Sculpted wool capes and capelets']
};

const selections={
  'atelier-canal-stone-trench':['trench','Wrap-over wool twill and belted trench coats'],
  'atelier-port-wine-trench':['Check-detail belted cotton trench','COS','https://www.cos.com/en-eu/women/womenswear/coatsjackets/coats/product/check-detail-belted-cotton-trench-coat-beige-checked-1350912001'],
  'atelier-graphite-herringbone-blazer':['cos','Herringbone wool and notch-lapel tailoring'],
  'atelier-porcelain-tuxedo-jacket':['cos','Satin-lapel wool blazer'],
  'atelier-lampblack-sequin-top':['rabanne','Dark tops with hand-applied sequins and metal mesh'],
  'atelier-copper-mesh-tunic':['rabanne','Copper mesh with crystal embellishments'],
  'atelier-caspian-velvet-portrait-top':['Textured asymmetric top with ruching','Rabanne','https://fashion.rabanne.com/fr/products/textured-asymmetrical-black-top-with-ruched-details-26ajto290vi0630-m157'],
  'atelier-solar-mesh-atelier-tunic':['Gold mesh tank top','Rabanne','https://fashion.rabanne.com/fr/products/25pito054mh0006-p794'],
  'atelier-moonstone-velvet-bustier':['Omari velvet corset top','House of CB','https://app.houseofcb.com/omari-black-velvet-strapless-corset-top'],
  'atelier-rosewood-tie-blouse':['shirts','Tie-detail Pima cotton shirts'],
  'atelier-cove-poplin-camp-shirt':['shirts','Soft-collar cotton poplin shirts'],
  'atelier-olive-relaxed-linen-vest':['linen','Relaxed linen tailoring'],
  'atelier-thistle-pleat-blouse':['blouses','Pima cotton pleated blouses'],
  'atelier-snow-jasmine-lace-jacket':['portrait','Layered lace and scalloped edges'],
  'atelier-skyglass-tuxedo':['cos','Structured tuxedo-style blazers with satin lapels'],
  'atelier-blue-hour-trucker':['Original Trucker Jacket in dark denim','Levi’s','https://levi-nordic.com/sv/p/original-trucker-jacket-morkbla-ytterplagg-jackor-dam/7377409_F552'],
  'atelier-saltwater-denim-vest':['levis','Denim outerwear and trucker seams'],
  'atelier-midnight-rose-denim-vest':['levis','Denim outerwear with contrast topstitching'],
  'atelier-apricot-artist-smock':['blouses','Gathered sleeves and button-front blouses'],
  'atelier-marigold-bow-bolero':['corset','Short boleros and occasion tops'],
  trailCape:['cos','Short wool cape and capelet shapes'],
  velvetCoat:['quilt','Quilted jacket and bound hems'],
  frostWrap:['cos','Scarf coats and wrap layers'],
  tideSash:['linen','Wrap ties on linen blouses'],
  sunMantle:['cos','Double-faced cape with contrast edging'],
  nightVest:['knit','Fitted sweater vests']
};

export function fashionReference(id,item){
  const [key,example,url]=selections[id]??byCut[item.cut];
  if(url)return {example:key,brand:example,url};
  const [brand,shop]=stores[key];
  return {example,brand,url:shop};
}

export function fashionReferenceCard(id,item,compact=false){
  const {example,brand,url}=fashionReference(id,item);
  const link=`<a href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Shop similar ${item.name} at ${brand} (opens in a new tab)">${brand} ↗</a>`;
  return compact
    ?`<div class="fashion-reference compact"><small>${example}</small>${link}</div>`
    :`<div class="fashion-reference"><div><small>Real-world style</small><span>${example}</span></div>${link}</div>`;
}
