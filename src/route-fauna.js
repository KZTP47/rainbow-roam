import {routeDistricts,routeMaps} from './southeast-routes.js';

// Each line follows an actual trail in order, starting with the district junction.
// The rig identifies an anatomy; the name is the creature at that stop.
const roster={
  sunwash:[
    'heron:Sunspit Sentry',
    'crab:Canvas Clipper|kite:Clothline Skimmer|hare:Needlejack|drake:Red Sailskink',
    'hermit:Whelk Porter|newt:Saffron Rill|turtle:Pearl Wader|frog:Plover Puddlehop|urchin:Amber Pinpod',
    'shrimp:Carmine Snipper|nautilus:Thimble Nautil|skate:Breakwater Glide|gull:Last Rock Auk'
  ],
  coralsteps:[
    'seahorse:Causeway Halter',
    'anemone:Pink Comb Bloom|shrimp:Thread Shrimplet|star:Tangerine Starlet|octopus:Bristle Inkling|skate:Crimson Fanray',
    'clam:Stair Snapper|newt:Ribbonrill|puffer:Rosesalt Balloon|otter:Halfmoon Paddler|heron:Waterline Stilt',
    'lobster:Ropegate Spanner|turtle:Buoyback|gull:Coral Watch Gull|lantern:Nightkeeper Lamp'
  ],
  tideglass:[
    'eel:Glasswire Eel',
    'beetle:Saltpan Roller|moth:White Kettle Moth|clam:Brinecup|hermit:Basket Shellpacker|turtle:Mirrorback',
    'frog:Reedglass Hopper|seahorse:Trifan Courser|newt:Greenslip Ribbon|jelly:Foam Curtain|skate:Bluewash Ray',
    'crab:Footbridge Pincher|lantern:Glass Knell|bat:Drylamp Bat|heron:Beacon Stilt'
  ],
  sunseedisle:[
    'goat:Sunleaf Orchard Ram',
    'cap:Quince Cupcap|hare:Buttercup Bounds|finch:Lemonleaf Pip|cat:Plumwall Prowler|bat:Seedloft Hanger|beetle:Sillplate|fox:Ashgold Brush|otter:Kettlefoot Paws',
    'wisp:Pipwheel Wisp|dormouse:Crib Apple Dozer|bulb:Honey Press Beetbud|quill:Windfall Prickle|tortoise:Ciderback|mole:Quincebank Burrower|leaf:Cradle Leafwalker|ram:Last Basket Ram',
    'newt:Primrose Springskink|frog:Buttercup Reedhopper|jelly:Rainbowl Drifter|heron:Fordstone Wader|shrimp:Sunspoke Snips|turtle:Frostmint Terrapin|seahorse:Millpond Curler',
    'kite:Saffron Kitewing|owl:Mapwise Owl|hermit:Pearbasket Hermit|gull:Lemonlight Tern|ibex:Hillgoat Stepper|lantern:Dry Edge Glowtail|drake:Golden Slipdrake|moth:Canvas Looper|skate:Orchard Pier Sole'
  ],
  pearlyharbor:[
    'otter:Quay Ledger Otter',
    'lobster:Tarpitch Boiler|crab:Bronze Cleat Claws|turtle:Longbeam Ferryman|beetle:Clinker Plate|fox:Copper Tie Vixen|heron:Crane Stilt|seahorse:Loft Rigging Pony|hermit:Rigger’s Keg',
    'owl:Pearl Gate Screech|kite:Dawnflag Swoop|lantern:Trilamp Courier|gull:Bar Lookout Tern|eel:Pearlwire|puffer:Gullkeeper’s Puffer|bat:Foamlatch Bat|jelly:The Wick Float',
    'clam:Silt Ledger Clam|anemone:Sandbar Brush|octopus:Lowbell Inkpot|newt:Pearly Rill|shrimp:Scalehook Shrimp|star:Stormwater Star|skate:Blue Mooring Skate|nautilus:Oysterbank Compass',
    'crane:Red Canvas Foldwing|tortoise:Sailmaker’s Boltback|moth:Indigo Slater|seal:Linen Patch Sleeper|finch:Gaff Loft Chirp|drake:Coppersail Needle|bulb:Wind Ledger Pod|frog:Rope Corner Peeper'
  ],
  mushytown:[
    'cap:Market Kettlecrown',
    'mole:Plumcap Delver|clam:Kettle Latch|cat:Buttercap Pouncer|newt:Ginger Shelf Frill|shrimp:Saffron Skillet|hare:Poppy Bun Jack|beetle:Charcoal Cinderplate|frog:Clover Ladle Leap|ram:Warmcap Curler',
    'lantern:Brightgill Lamp|moth:Peacock Gillwing|snail:Two-Tone Whorlshell|frog:Dewcap Puddlehop|quill:Copper Button Bristle|owl:Spore Rook Owl|leaf:Tallcap Stiltleaf|jelly:Raingill Veil|hare:Pink Spore Lope|bulb:Bluecap Seedling',
    'fox:Moss Whistle Brush|wisp:Softcap Glimmer|hermit:Fiddleneck Basketcase|tortoise:Teacap Terrapin|leaf:Dill Bark Leafling|badger:Feltbed Digger|drake:Velvet Hedge Drake|kite:Sporewind Skipper|dormouse:Umberseed Snoozer',
    'cat:Red Moss Stalker|quill:Pinecap Spine|snail:Earthroot Coiler|seahorse:Spindlecoil|finch:Milkcap Pippit|bat:Sleeping Gill Bat|otter:Crooked Trunk Otter|scarab:Ambercap Scarab|goat:Foxcap Grazer'
  ],
  fairycity:[
    'kirin:Silkwood Ribbon Kirin',
    'moth:Wild Silk Moonwing|newt:Blue Thread Lacer|crane:Glass Loom Foldbeak|bat:Falling Ribbon Bat|eel:Bower Knot Eel|lantern:Lantern Comb Glow|seahorse:Reed Chime Steed|kite:Silkwind Glider|spider:Tailor’s Stiltweaver',
    'bulb:Mothsilk Blossom|frog:Droopbell Peeper|anemone:Foxglove Crown|hermit:Satin Briar Porter|tapir:Lilac Pollen Tapir|leaf:Seven Petal Walker|owl:Hollow Loom Owl|jelly:Dew Ribbon Drift|finch:Pollen Nest Finch',
    'hart:Briar Nave Stag|ibex:Alder Ring Ibex|gryphon:Silver Root Gryphon|longneck:Loopwood Longneck|newt:Fern Bow Branchfrill|bigcat:Green Stair Leopard|ram:Mothkeeper Ram|goat:Weftwood Goat|elk:High Lantern Elk',
    'skate:Veilwater Veilray|turtle:Hushwater Shellback|clam:Dripping Bower Latch|heron:Sunglint Heron|star:Brocade Pool Star|otter:Cedar Spring Swimmer|octopus:Mothglass Inkling|seal:Night Basin Seal'
  ],
  rockymountains:[
    'ibex:Red Stair Ibex',
    'mole:Iron Dust Digger|beetle:Terracotta Borer|ram:Three Cairns Ram|drake:Furnace Ledge Drake|cat:Ochre Rest Cat|kite:Surveyor’s Glider|tortoise:Slabcut Plateback|hare:Zigzag Jumper|goat:Dustbell Goat',
    'hermit:Ore Basket Porter|lobster:Copper Pulley Claws|crane:Iron Trestle Crane|eel:Coppercoil Eel|badger:Steep Hoist Badger|snail:Ember Scale Coil|fox:South Ore Fox|quill:Crimson Cart Bristle',
    'heron:Needle Summit Stilt|gull:Copper Vane Gull|jelly:Widow’s Bell Float|bat:Spinewind Bat|lantern:Rust Beacon Glow|moth:Brasswind Moth|finch:Cairn Pipit|owl:Red Crown Owl',
    'frog:Orange Seep Frog|newt:Watermark Frill|turtle:Gravel Bath Terrapin|seahorse:Bluestone Curler|clam:Spill Cup Bivalve|skate:Shelfwater Ray|puffer:Pumice Puff|shrimp:Emberwash Cutter'
  ],
  jakartacity:[
    'lantern:Canal Signal Glow',
    'dormouse:Clovecourt Cuddler|cat:Ginger Awning Lynx|bulb:Lime Basket Sprout|leaf:Pandan Arcade Walker|drake:Pepper Step Drake|clam:Oyster Cart Snapper|fox:Cinnamon Passage Kitsune|hare:Tamarind Jack',
    'scarab:Brick Kiln Scarab|tortoise:Glaze Tile Shell|moth:Indigo Shutter Moth|beetle:Red Clay Borer|otter:Potter’s Bridge Otter|lobster:Terracotta Clamp|kite:Lampwright’s Kite|bat:Kiln Door Bat',
    'hermit:Spice Boat Porter|puffer:Coconut Rack Puff|shrimp:Saffron Scale Shrimp|heron:Needle Quay Stilt|eel:Barge Wire Eel|skate:Rattan Slip Skate|turtle:Tin Barge Back|seahorse:Basket Court Curler',
    'owl:Banyan Shade Owl|spider:Pandan Trellis Weaver|frog:Limebed Peeper|quill:Rambutan Bristle|octopus:Canal Garden Inkling|anemone:Lotus Walk Bloom|finch:Nutmeg Finch|crane:Red Bridge Foldwing'
  ],
  darkdungeonforest:[
    'spider:Rootgate Cradleweaver',
    'lantern:Blue Lamp Watcher|owl:Warden’s Tawny Owl|bat:Dim Bell Bat|elk:Old Watch Elk|moth:Moss Lantern Moth|badger:Deepwick Rootdigger|scorpion:Amber Watch Stinger',
    'mole:Old Kindling Mole|wisp:Rope Root Shade|quill:Hush Oak Prickle|leaf:Rootglass Walker|fox:Spirit Bark Fox|snail:Lanternroot Coil|drake:Bitterthorn Lizard',
    'tortoise:Fossil Drip Shellback|scarab:Resin Sill Scarab|clam:Amber Dish Snapper|cap:Sporekeeper Inktruffle|beetle:Fallow Amber Pillbug|dormouse:Resin Shed Sleeper',
    'frog:Dark Fern Toad|eel:Glow Reed Eel|newt:Nightwater Frill|skate:Murkbell Glider|otter:Quiet Run Otter|jelly:Last Water Ghost'
  ]
};

const palettes={
  citrus:['#e59742','#ffdf93','#684649','#f8efd1'],
  kelp:['#4b9178','#e5b46d','#354357','#f3e7ad'],
  nocturne:['#51528f','#df8fb0','#28314a','#f7eedc'],
  coral:['#ce6779','#fbd4a8','#7c3e61','#fff0d6'],
  glass:['#368d9f','#92e2d4','#325675','#e5fbef'],
  plum:['#96527a','#edb371','#4a3659','#fbe6b8'],
  bark:['#99715d','#ded08d','#444154','#f3e1bc'],
  moss:['#758945','#ebca64','#39574a','#e9edc9'],
  dusk:['#6d78ac','#efba7f','#3e3a65','#e6e9f4'],
  pearl:['#ccacc0','#9fd3b8','#595773','#fff2dd']
};
// Family, habitat behavior, and color sets matched to the character's materials.
const families={
  crab:['Shore crab','sifts grit between its uneven pincers','coral citrus glass'],
  hermit:['Shell carrier','tests hollows for a better portable shelter','bark citrus plum'],
  lobster:['Rock lobster','taps patterns along the pilings with its claws','coral plum nocturne'],
  shrimp:['Spray shrimp','flicks its fan tail whenever the water moves','glass coral pearl'],
  nautilus:['Chambered shell','uses its spiral shell to keep level against the tide','glass coral pearl'],
  snail:['Trail snail','leaves looping tracks in damp soil','moss plum bark'],
  clam:['Bivalve','peeks out when the ground is quiet','pearl glass coral'],
  turtle:['Pond terrapin','warms its broad shell beside the water','kelp moss citrus'],
  tortoise:['Land tortoise','munches on the low plants beneath its domed shell','bark moss pearl'],
  urchin:['Tide urchin','collects tiny bright objects between its spines','plum glass coral'],
  star:['Sea star','grips rock ledges with its five arms','coral citrus glass'],
  octopus:['Reef octopus','samples stones with the tips of its curling arms','plum glass coral'],
  anemone:['Anemone spirit','folds its crown when a shadow passes overhead','coral moss pearl'],
  jelly:['Bell drifter','rides air currents with its loose tendrils','glass pearl nocturne'],
  puffer:['Puffer fish','puffs into a round shield when startled','citrus coral glass'],
  skate:['Shallow-water ray','glides in long arcs beneath the tide line','dusk plum glass'],
  eel:['Ribbon eel','zigzags through gaps too narrow for other creatures','nocturne glass kelp'],
  newt:['Frilled newt','flicks its branch gills at the edge of a pool','coral glass moss'],
  seahorse:['Curltail seahorse','hooks its tail around reeds to rest','citrus glass pearl'],
  frog:['Reed frog','waits for the ground to vibrate before it hops','moss glass kelp'],
  otter:['River otter','rolls pebbles between its paws','bark kelp dusk'],
  seal:['Shore seal','dozes with its back flippers tucked together','pearl dusk glass'],
  gull:['Harbor gull','leans into the wind to take off','pearl dusk citrus'],
  heron:['Stilt bird','stands on the shallows on long jointed legs','pearl dusk kelp'],
  finch:['Seed finch','hops twice before stopping to crack a seed','citrus moss coral'],
  owl:['Night owl','turns its face to follow distant sounds','bark plum dusk'],
  moth:['Silk moth','fans broad wings when light passes overhead','plum dusk pearl'],
  bat:['Cavern bat','folds its pointed wings tightly against its shoulders','nocturne plum bark'],
  kite:['Kite glider','steers with a long rudder tail','citrus glass nocturne'],
  crane:['Foldwing bird','unfurls stiff folded wings before it leaps','pearl coral glass'],
  drake:['Trail drake','tests warm ground with its belly','moss coral dusk'],
  cap:['Mushroom sprite','raises its cap to catch drips from the canopy','coral citrus plum'],
  bulb:['Seedling spirit','stores rain in its swollen trunk','moss citrus kelp'],
  leaf:['Leaf walker','sways on thin legs among the larger plants','kelp moss pearl'],
  wisp:['Trail wisp','trails little lights over the ground','dusk plum glass'],
  lantern:['Lantern familiar','carries a steady glow that helps it find a path','citrus nocturne glass'],
  hare:['Hare','checks both directions with its tall ears','pearl citrus bark'],
  fox:['Brush fox','sweeps the dirt with its broad tail','citrus plum dusk'],
  cat:['Trail cat','turns its tufted ears before it pounces','dusk bark nocturne'],
  dormouse:['Dormouse','curls up with its tail around its feet','bark pearl citrus'],
  mole:['Burrowing mole','pushes earth aside with its shovel paws','bark nocturne plum'],
  badger:['Root badger','digs just beneath old wood looking for insects','bark dusk kelp'],
  quill:['Quilled runner','lowers its quills when something approaches slowly','bark moss plum'],
  beetle:['Plate beetle','folds its feelers into a seam before it rolls','kelp citrus bark'],
  scarab:['Scarab','sets aside chips of stone against its shell','glass nocturne moss'],
  spider:['Stilt spider','tests the tension of its lines with two front legs','plum dusk bark'],
  scorpion:['Amber scorpion','arches its segmented tail as it walks','citrus coral nocturne'],
  goat:['Short-horned goat','balances on ledges it could step around','moss bark pearl'],
  ram:['Bighorn ram','rubs its curled horns against smooth posts','bark moss dusk'],
  ibex:['Long-horned ibex','climbs up the exposed side of the trail','bark citrus pearl'],
  hart:['Canopy hart','brushes wet leaves with its branched antlers','kelp dusk pearl'],
  elk:['Lantern elk','carries its flat antler fans low through the trees','bark plum moss'],
  kirin:['Silk kirin','shakes loose fine strands from its tail','pearl glass dusk'],
  tapir:['Pollen tapir','turns over leaves with its flexible snout','plum bark pearl'],
  gryphon:['Root gryphon','spreads its feather fans when it crosses a gap','citrus dusk pearl'],
  longneck:['Canopy browser','reaches up to nip shoots from low branches','moss kelp citrus'],
  bigcat:['Canopy leopard','uses its long tail to balance across roots','citrus dusk coral']
};

export const routeFauna={};
export const routeFriendTile=112;
export const routeFriendColumns=24;
const occurrences={};
for(const [group,lines] of Object.entries(roster)){
  const {junction,routes}=routeDistricts[group];
  const stops=[[junction],...routes.map(route=>route.stops)];
  if(stops.length!==lines.length)throw new Error('Invalid friend roster for '+group);
  for(const [branch,line] of lines.entries()){
    const entries=line.split('|');
    if(entries.length!==stops[branch].length)throw new Error('Invalid friend roster for '+group+' branch '+branch);
    for(const [i,entry] of entries.entries()){
      const id=stops[branch][i],[rig,name]=entry.split(':'),[family,behavior,colors]=families[rig];
      const serial=occurrences[rig]=(occurrences[rig]??0)+1;
      const choices=colors.split(' '),palette=palettes[choices[(serial-1)%choices.length]];
      const [color,accent,shade,cream]=palette;
      routeFauna[id]={name,family,color,accent,behavior,design:{rig,serial,shade,cream,mark:routeMaps[id].seed}};
    }
  }
}
