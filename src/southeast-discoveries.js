// Each stop has a different piece of local history to read at its landmark.
const sights=[
  ['sunglass',-3,-8,'wind','Sunwash Sail Loft','The surveyors stitch a new stripe into the sails after every winter storm.','#f25a27','#1bb4b9'],
  ['sailwash',-21,-11,'signal','Gullwatch Semaphore','Three raised paddles warn the beach crews that the gales have turned inland.','#ed9823','#086a99'],
  ['amberfoam',18,13,'pool','Amberfoam Shell Basins','The shallow bowls let the shell keepers sort empty shells before the flats flood.','#05aebb','#f36b2b'],
  ['coralwalk',10,0,'reef','Coral Walk Fan Garden','The red fans face into the surf. The little holes collect sand for new reef growth.','#ec4a72','#08bdaf'],
  ['petalreef',-20,13,'reef','Petal Reef Nursery','The coral gardeners mark the youngest fans with turquoise ties so visitors step around them.','#f94d55','#17c6a9'],
  ['rosepool',19,-11,'pool','Rosewater Tide Gauge','The pink stones mark where seawater reached during the longest spring tide.','#f13279','#15b9c9'],
  ['glassbar',10,0,'signal','Sandbar Storm Bell','The keeper rings twice when the dry trail to Sunleaf is about to disappear.','#00aa98','#e5a317'],
  ['saltarches',-22,-11,'stone','Salt Cutter’s Arcade','The salt cutters used these little arches to dry their pans clear of the spray.','#6575ae','#15d2b6'],
  ['fanpool',20,12,'pool','Fan Shell Well','The ferrymakers practice reading the winds by watching fan shells drift across this pool.','#087db2','#ea694b'],
  ['sunleaf',10,0,'press','Sunleaf Cider Yard','Neighbors pull the press together on the first orchard day and divide the cider by basket.','#c35022','#efba28'],
  ['sunleaforchard',-16,15,'garden','Windfall Trellis','Apprentices tie a blue ribbon around the trees whose fruit ripens after the first rain.','#77a721','#e77412'],
  ['sunleafspring',13,-19,'pool','Buttercup Springworks','The brass lip takes the first flow out to the orchard so visitors can walk across dry stones.','#148fbd','#e7c31c'],
  ['pearlyquay',10,0,'wharf','Pearlkeeper Tally Dock','Each brass hook stands for one boat. The harbor lightkeeper turns them inward at dusk.','#087c9d','#d9512d'],
  ['harborlight',22,-11,'signal','Beacon Head Flag Rack','The striped pennant means the outer lamps are working and the eastern approach is clear.','#ed5b25','#137cbe'],
  ['coppersails',-23,11,'wind','Copper Sail Frames','Sailmakers dry a test square on each frame before they cut a new sail.','#d45226','#04788e'],
  ['capmarket',10,0,'kitchen','The Coppercap Cookhouse','The cooks warm the copper kettles here before carrying them under the long mushroom caps.','#df302a','#ed9b13'],
  ['sporeterrace',20,-11,'fungi','The Terraced Spore Beds','Red caps grow on the warm ledge. Blue caps take over when the evening shade settles in.','#e23457','#207ace'],
  ['velvetpatch',-24,11,'fungi','Velvetcap Ring','Gardeners use the shallow ring of bark to keep the fine spore dust close to the seedlings.','#a92c9a','#ec7331'],
  ['silkcourt',-1,0,'lantern','Silkwood Ribbon Canopy','Silkwood keepers hang their lanterns low so riders can read the trail without bending the branches.','#8e35cb','#f08726'],
  ['mothsteps',13,-18,'lantern','The Moonmoth Lantern Steps','The violet lamps are shaded at the top so moths can still see the moon.','#5541df','#d84dc9'],
  ['dewgrove',-21,12,'garden','Dew Thread Pavilion','The first ribbon out each morning collects dew for the paper lanterns in the court.','#167f5b','#ef71bd'],
  ['redstair',10,0,'stone','Red Stair Survey Cairns','From the low red slabs, trail keepers line up the taller cairns to find a pass in fog.','#a94c2d','#ed950c'],
  ['copperledge',-19,14,'wharf','Copper Ledge Hoist','With the counterweight lowered, a single worker can bring a basket of ore up the ledge.','#a84a29','#16a6b0'],
  ['windcairn',20,-11,'signal','Windcairn Crossvanes','The two vanes turn independently. When they disagree, the upper path is too gusty for carts.','#b84e28','#e9ab18'],
  ['canalmarket',0,-3,'kitchen','Canal Market Spice Arcade','The jars go out by the canal in the morning. The shaded counter keeps the lime leaves cool.','#d22a25','#167f91'],
  ['redtile',29,-25,'stone','Red Tile Lane Courtyard','Tile makers leave one unfired sample at each corner to check how the sun dries a new batch.','#b72d20','#229f94'],
  ['spicequay',-23,12,'wharf','Spice Quay Weigh House','Basket weights are checked at the red beam before the spice boats arrive.','#d14314','#098184'],
  ['rootgate',-11,0,'root','The Rootgate Watch','The first burrow keepers trained these roots into a bow over the path to the cave.','#61458d','#e68b18'],
  ['amberroot',-21,11,'garden','Amberroot Resin Beds','Warm amber gathers in the small cups while the driller nests stay undisturbed.','#a55a28','#e6a218'],
  ['silenthollow',23,-13,'root','Silentbell Hush Arch','Clappers were wrapped in moss here so the lantern keepers could pass before the hatchlings woke.','#6845bd','#36baa4']
];

export const southeastSights=Object.fromEntries(sights.map(([id,x,z,kind,name,note,primary,accent])=>
  [id,{x,z,kind,name,note,primary,accent}]));

export function sightApproach({x,z},yaw,distance){
  return [x+Math.sin(yaw)*distance,z+Math.cos(yaw)*distance];
}

// Floor art is kept out of the maze's collision grid so existing trips and saves retain their routes.
export const burrowDetails=[
  {motif:'roots',name:'The Root Choir',note:'Root tenders cut a new notch in the copper band each year the warren held through a storm.',colors:['#352521','#715037','#a56222','#ffaf25','#60d49e']},
  {motif:'cistern',name:'The Water Ledger',note:'Turquoise marks are the dry months. The highest brass ring records a year when the passage flooded.',colors:['#132f43','#215368','#147f92','#14d7c6','#68abff']},
  {motif:'fork',name:'The Split Antennae',note:'Listen for a faint reply after the stronger note. The longer fork once called workers home from the far tunnels.',colors:['#322445','#683356','#91476d','#f4558e','#fbc658']},
  {motif:'hoist',name:'The Amber Counterweight',note:'Lantern carriers tied the rope around the lower pulley and let a full amber basket pull the empty one up.',colors:['#412620','#724028','#a45a2a','#ff9d22','#f7db68']},
  {motif:'eggs',name:'The Old Brood Clock',note:'The clay eggs were turned to face a different tunnel at the start of each watch.',colors:['#253734','#375b49','#53724a','#8ae63a','#cabd56']},
  {motif:'loom',name:'The Echo Loom',note:'A strand tied across two frames carries the sound of one bell to the other side of the chamber.',colors:['#302355','#4c3881','#7544a5','#c456f1','#79d4ff']},
  {motif:'sluice',name:'Siltglass Flood Marks',note:'When the lower green stone was covered, the watch moved every basket to the higher wall.',colors:['#123438','#205b5a','#30786b','#1bdba6','#e4c037']},
  {motif:'bells',name:'The Gallery Bells',note:'The old survey paid a bell maker for six different notes so the galleries could signal through thick stone.',colors:['#322938','#60435b','#84556e','#f47730','#f6c484']},
  {motif:'basalt',name:'The Cooled Pillars',note:'The nursery stayed warm long after these columns hardened. Workers laid the coolest stones along the egg beds.',colors:['#202935','#39434d','#4c5d73','#4894fb','#9e71ff']},
  {motif:'fault',name:'The Fault Mirrors',note:'The mirrors were angled so one hand lantern could light both sides of the break.',colors:['#252852','#424a88','#5659b3','#57deff','#f15fc2']},
  {motif:'crown',name:'Fallow Crown Stones',note:'The regent left the smallest stone unlit to remember the year the workers abandoned the lower fields.',colors:['#422b3d','#77425b','#92556d','#ef7c91','#ffbb38']},
  {motif:'heart',name:'The Heart’s Compass',note:'The ring points back toward the surface. The lantern was kept behind it so the last watch could always find its way.',colors:['#24375c','#364d82','#665fa1','#ff7374','#ffd747']}
];
