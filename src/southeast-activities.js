// Interactions use the place's work, wildlife and landmarks as clues. Coordinates are
// preferred station positions in local map space and can be nudged to a clear approach.
function station(label,text,answer,other,fx,at,feedback){
  const options=typeof other==='string'?[other]:other;
  return {label,text,fx,at,choices:[{label:answer,correct:true,feedback},
    ...options.map(label=>({label,correct:false,feedback:'Look at the clue again. You can try another choice.'}))]};
}

function outing(title,intro,done,steps,reward){
  return {title,intro,done,steps,reward};
}

const wind=[
  station('Read the windsocks','The red windsock beyond the dune lifts first, then the blue one above the second ridge. The white one hangs slack.','Take the red gust, then cross to blue',['Start over the white pole','Set off toward the wet flats'],'windsail',[-7,-9]),
  station('Land at the sail marker','Two pennants mark the landing. The long tail points downwind. One strip ends beside dry dune grass, the other at a rock ledge.','Glide down to the dune grass','Set down at the rock edge','windsail',[18,9],'Your feet skim the sand below the red sail.')
];
const reef=[
  station('Clear the nursery gate','The protected pink fans face a turquoise inlet. A loose wedge blocks that inlet. The other gate drains toward the sand.','Lift the wedge at the turquoise inlet',['Open the drain','Walk across the pink fans'],'coral-channel',[-8,-12]),
  station('Follow the Tideribbon','A Tideribbon flicks through the new flow. Its ribbon wake bends between two white marker shells.','Step between the white shells','Follow the green rope onto the reef','coral-channel',[-18,9],'A nursery full of tiny fans comes into view.')
];
const flats=[
  station('Read the storm bell','One stroke is a trial ring. Two strokes mean the dry crossing will soon disappear. The keeper rings once and waits. A line of white stones is still dry.','Take the white stepping stones',['Wait on the lowest sand','Follow the dark waterline'],'tide-bell',[-7,-10]),
  station('Watch the Glasshoppers','The white stones lead to a blue pool. Almost invisible feet leave silver rings where the cave mouth reflects in the water.','Look below the reflected arch','Look on the bare sand','glass-pool',[20,12],'A Glasshopper makes a silver ring right in front of you.')
];
const orchard=[
  station('Tap the first barrel','Mira sets out a golden jug from Honey Press Field and an empty oak jug marked “First tasting.” The small red jug holds vinegar for the kitchen.','Serve from the golden jug into the oak jug','Mix the vinegar into the first cup','cider',[-7,-8]),
  station('Set out the village tasting','Three cups are waiting. The farm tag says to leave one cup empty so newcomers can pour for themselves.','Fill two cups and leave one by the tap','Fill all three cups','cider',[12,6],'The first two visitors sit down together at the yard.')
];
const harbor=[
  station('Check the rig at the dry dock','The dock crew has laid a loose jib beside the bronze rail. Its dark corner clips to the bottom stay.','Clip the dark corner to the bottom stay','Hoist the dark corner up the mast','dock-rig',[34,-21]),
  station('Signal the dockmaster','A pearl lantern is steady at the harbor mouth. The gauge now puts the tide above the silver mark.','Open the dock gate',['Wait for the lowest tide','Keep the gate shut and haul the boat'],'dock',[42,-18]),
  station('Meet the boat at the quay','The skipper drops the short forward line beside a bronze cleat. A longer line is already tied aft.','Make the short line fast to the bronze cleat','Untie the aft line first','dock',[8,-12],'The boat you helped rig settles against the fenders.')
];
const breakfast=[
  station('Open the breakfast stall','Orla’s first order is for a Velvetbonnet keeper. The slate shows a biscuit with a purple cap stamp, with no broth beside it.','Serve a softcap biscuit',['Serve the mushroom broth','Send an empty cup'],'breakfast',[-8,-9]),
  station('Serve the second order','The Rookery gardener asks for hot broth and holds out a plain bowl. A blue ribbon on the other bowl means it holds the chilled batch.','Ladle the hot broth into the plain bowl','Fill the blue-ribbon bowl','breakfast',[11,8],'Orla lets you copy the softcap biscuit recipe.')
];
const canopy=[
  station('Rehang Yuna’s lantern','Silkbell moths veer away from exposed light. The lantern left at the bridge has a violet hood and is made to face down into the leaves.','Hang the lantern with its hood facing down',['Strip the hood off','Leave the lantern on the deck'],'lantern-lit',[-6,-10]),
  station('Follow the Silkbell moths','The moths leave the brightest pavilion behind. Their tiny chimes come from beyond a curtain of dew thread.','Go through the dew-thread curtain','Head back toward the bright pavilion','silkbell',[15,12],'There is a Threadfawn curled up beyond the silk curtain.')
];
const mountain=[
  station('Balance the ledge hoist','The crew has chalked eight notches on the loaded basket. The copper block fills five notches. A slate block fills three.','Fit copper and slate together',['Use the copper block alone','Use two copper blocks'],'hoist',[-10,9]),
  station('Open the survey stairs','At the upper landing, a locking wedge holds the folded pedestrian stair. A second wedge locks the loaded hoist.','Pull the stair wedge only','Pull both wedges together','hoist-shortcut',[15,-12],'The stair folds down into a shortcut to the observatory.')
];
const city=[
  station('Read the floating-market waybills','The misplaced spice crate stamped with a cup belongs to the pandan tea stall. The star stamp belongs to the dry clove seller.','Set the cup crate on the east tea float','Send the cup crate to the clove seller','market',[26,-20]),
  station('Find the west-bank order','The west-bank cook’s slip calls for wet ginger. A drop stamp marks ginger, and the scratched shell stamp marks empty packing baskets.','Take the drop crate to the cook','Leave the shell crate at the kitchen','market',[-11,21]),
  station('Clear the barge at Spice Quay','The clove seller has signed the star waybill. Two helpers push the evening delivery barge off when all three stamps are checked.','Give the boat keeper all three waybills','Wave the boat off with only the cup slip','market-boat',[-23,13],'The boat leaves Spice Quay with the next round of orders.')
];
const forest=[
  station('Listen for the Umbrawicks','Violet moths swing around the quiet side of Rootgate. The path lined with white lanterns is empty.','Follow the violet moths under the roots','Take the white lantern path','umbrawick',[-10,-8]),
  station('Read the resin rubbing','A pale groove lies beneath the amber. On the shallow token, a root curls around a lamp of exactly the same shape.','Copy the root and lamp together','Copy only the circular stain','burrow-clue',[17,-8],'Keep the rubbing in mind when you meet the first warden’s seal.')
];

export const districtActivities={
  sunwash:outing('The Run of the Red Sails','The beach riggers set a glider line above the dunes. Read the wind before the landing crew waves you in.','The riggers raise a fresh pennant at Sailwatch Point.',wind),
  coralsteps:outing('The Nursery Behind the Coral','Paz Brine wants to return the flow to a nursery without touching the young pink fans.','The reef keeper can tend the new nursery again.',reef),
  tideglass:outing('Between the Bell and the Tide','The sandbar keeper knows where the Glasshoppers gather in the last stretch of low water.','The keeper records your route under the salt arches.',flats),
  sunseedisle:outing('First Cider in the Village','Bring the trail’s work together at Mira’s tasting table in Sunleaf Village.','Mira leaves the tap open for the next traveler.',orchard,{item:'berry',count:4}),
  pearlyharbor:outing('The Boat on the Evening Tide','Rig the boat on dry land, then signal its passage into the harbor.','The crew hangs the boat’s first flag above the quay.',harbor),
  mushytown:outing('Breakfast Under the Coppercaps','Run two of Orla’s breakfast orders while she checks the ovens under the caps.','Orla names your softcap biscuit after the breakfast shift.',breakfast,{item:'softcapBiscuit',count:3}),
  fairycity:outing('A Threadfawn in Silkwood','Help Yuna coax Silkbell moths back onto the lantern bridge.','The lanterns stay hooded over the secret grove.',canopy),
  rockymountains:outing('The Observatory Shortcut','Bring a stone basket up the red cliff with the crew at Copper Ledge.','The observatory keeper marks the new shortcut on the slate.',mountain),
  jakartacity:outing('Three Crates Before Supper','Three orders have drifted onto the wrong docks. Read the stamps and help Sari straighten out the next sailing.','Sari chalks an on-time departure on the board above the quay.',city),
  darkdungeonforest:outing('Violet Wings at Rootgate','Umbrawicks avoid the warden’s white lamps, but Ivo thinks they still know the original way to the Burrows.','Ivo keeps a copy of the warden’s rubbing beside the cave entrance.',forest)
};

export const namedActivities={
  'trail-pipwheel-lane':outing('Water for the Dry Row','Tamsin keeps the wheel running, but two sluices control where the water goes. Open the dry row in the right order.','Saffronskips come out to jump the newly watered channels.',[
    station('Set the wheel sluice','The lower wheel floats only when water enters from its raised channel. Its upper lever has a waterwheel scratched into the wood.','Lift the wheel-marked lever','Lower the wheel-marked lever','waterwheel',[7,-8],'The wheel catches the current and starts turning.'),
    station('Open the orchard headgate','The pear row is already wet. The quince row has curled leaves and dry clay. Its gate has a quince cut into the handle.','Lift the quince gate',['Open the pear gate','Close the feed to both rows'],'waterwheel',[-9,-5])
  ]),
  'trail-honey-press-field':outing('The First Gold Batch','Mira sets out two fruit bins and asks you to blend the first batch.','Mira sends the golden jug toward the village tasting.',[
    station('Fill the press basket','Mira wrote “sweet first, sharp to finish.” The honey apples smell sweet and the quince bin smells sharp.','Pack honey apples first, with quince on top',['Pack only quince','Start with the bruised windfalls'],'cider',[-8,-5]),
    station('Work the press','The copper gauge reads READY while the wooden catch cup is under the spout.','Pull the handle into the catch cup','Lift the draining tray','cider',[8,-6],'Bright gold juice appears in the cup.')
  ],{item:'berry',count:3}),
  'trail-windfall-shed':outing('The Patter Above the Press','Find out which creature carries the dropped fruit away from the packing shed.','You close the trapdoor softly. The Quincequill keeps its pantry.',[
    station('Listen inside the shed','Something round rolls beneath the floorboards. A small sound then scuttles up the ladder. A larger rustle comes from wind in the door.','Follow the small sound up the ladder','Check the wind outside the door','windfall',[1,-11.2]),
    station('Look into the hayloft','A basket of whole quince sits beside a trail of tiny quill marks. A trough on the other side is full of boot scrapes.','Look under the basket beside the quill marks','Look in the boot-scraped trough','windfall',[1,-16.65],'A Quincequill peeks out from a nest of fruit and straw.')
  ]),
  'trail-the-red-sail-landing':outing('Landing Between the Sails','The riggers have set the narrowest glider course on the coast.','The crew takes your landing mark down to Sunwash.',[
    station('Release the landing sock','The orange landing pennant is bound for storage and the long red tail has its release clasp shut. The first hoop hangs where that red tail points.','Open the clasp on the red tail','Unroll the orange landing pennant','windsail',[-7,-6]),
    station('Give the landing tally','On the finishing board, the blue ring is stamped with a dash and the gold ring with a star. The rigger counts the lights in the order you passed them.','Record dash, then star','Record star, then dash','windsail',[18,9],'The crew turns your tally over on the finishing board.')
  ]),
  'trail-crimson-fan-point':outing('Between the Crimson Fans','The old feeder has washed out alongside the sheltered coral.','The two marker shells stay in place for the next keeper.',[
    station('Set the crimson screen','The exposed nursery loses sand into the surf. The outer fan has a copper tie and the sheltered fan has a blue tie. Only the exposed fan needs a screen.','Set the screen seaward of the copper tie','Place the screen over the sheltered fan','coral-channel',[-8,-7]),
    station('Carry the keeper’s marker','A little Tideribbon swims where the screened water is quiet. Stand well back from the new fan and follow the clear lane.','Place the marker on the sand beside the clear lane','Put the marker straight into the new fan','coral-channel',[10,7])
  ]),
  'trail-mirror-rock':outing('A Pool Made of Sky','Find the Glasshoppers that use Mirror Rock as a shelter in the last hour of low water.','You leave the Glasshopper pool quiet.',[
    station('Find the reflection break','The dark shelf reflects a full arch even at high tide. At low tide the white stepping stones reflect a broken arch in the shallows.','Cross beside the broken reflection','Follow the full arch reflection','tide-bell',[-8,-7]),
    station('Look for a second ripple','The Glasshopper crosses its own wake. Look for an oval silver ripple that splits in two when the little feet land.','Watch the splitting oval ripple','Wait in the center of the unmoving reflection','glass-pool',[12,8])
  ]),
  'trail-dawn-flag-terrace':outing('The Flag Before First Light','A boat at dawn is flying a divided pearl pennant. The apprentice thinks it means the boat is leaving.','The watch writes your correction in the tower log.',[
    station('Compare the flag cards','The pearl pennant divided by a blue stripe is listed under “Incoming. Request approach.” An undivided pearl flag means departure.','Report an inbound request',['Signal a departure','Raise the gale warning'],'flag',[-6,-3]),
    station('Raise the inbound flag','The signal arm takes a small flag on the upper pin and a long pennant on the lower pin. The card for “approach clear” shows the long green pennant.','Clip the long green pennant on the lower pin','Run the long pennant up the upper pin','flag',[8,-4],'The boat turns its bow toward the tower.')
  ]),
  'trail-foamlatch-tower':outing('The Watch Above the Foam','Climb the watch route and line up the three lamps to show the approaching boat where the channel bends.','The crew at the quay can see your beam through the haze.',[
    station('Read the tower log','The flag keeper has entered a divided pearl pennant. It means the vessel is inbound. The log shows a green lamp at the inside bend and amber toward the shoal.','Turn the green lamp toward the bend','Turn the amber lamp toward the bend','beacon',[-7,-4]),
    station('Open the lantern shutter','The upper tower is above the fog. The narrow shutter points at the quay and the wide shutter lights the shallow rocks.','Open the narrow shutter','Open the wide shutter','beacon',[3,-5],'A green light crosses the harbor to the waiting skipper.')
  ]),
  'trail-pearl-lantern-walk':outing('One Pane for the Pearl Lantern','Find a clean light path through the salt on the lantern panes.','The watch can see the channel through the restored pane.',[
    station('Choose the clear panes','The glass on the blue cloth is clean under a candle. The pane on the white cloth splits light into three streaks.','Fit the glass on the blue cloth','Fit the streaked glass','beacon',[-9,-10]),
    station('Align the quay arrow','The arrow at the base points toward the shoal. The clear channel shows two white marks and a bronze buoy.','Turn the arrow between the white marks','Point it at the buoy alone','beacon',[9,8])
  ]),
  'trail-the-last-lantern':outing('The Last Watch Bell','Repeat the incoming watch signal from the far headland before the tide turns.','The watch logs you as the last link in the signal chain.',[
    station('Echo the tower beam','The tower sends one steady green beam. The signal sheet records “hold one lamp against the outer fog.”','Hold the green lamp steady','Flash both lamps three times','beacon',[-8,-9]),
    station('Ring for the quay','A bell sheet gives two short rings for a boat now clear of the headland. One long ring recalls a boat in trouble.','Ring twice, short','Give one long ring','harbor-bell',[8,7])
  ]),
  'trail-warm-cap-steps':outing('Breakfast on the Warm Steps','Help Orla finish service outside under the wide cap roofs.','The market adds the warm steps to its breakfast seating.',[
    station('Find the stair regular’s plate','The cook left a blue saucer that keeps broth warm. The regular on the upper stair has the only mug painted blue.','Serve the blue saucer on the upper stair','Send the saucer to the bottom step','breakfast',[-8,-6]),
    station('Finish the softcap biscuit tray','The evening tray needs three pressed biscuits. The raw dough should stay by the oven, under its cloth.','Bring the three baked biscuits to the table','Set out the covered raw dough','breakfast',[8,9],'Orla hands you three softcap biscuits from the fresh tray.')
  ],{item:'softcapBiscuit',count:3}),
  'trail-the-glass-loom':outing('The Bridge in the Glass Loom','The weaver’s three shuttles feed different ribbons. Weave the bridge that fits between the silver poles.','The silver ribbon stays taut across the gap.',[
    station('Pattern the loom','The left strut has a silver leaf scratched into it. The green shuttle connects the nest poles. The silver leaf shuttle connects the two silver struts.','Thread the silver leaf shuttle',['Try the green shuttle','Cut both ribbons loose'],'loom',[-9,-11]),
    station('Tension the span','The loom hums when both ends carry the same tension. The marks currently read three and two.','Take the second end up one notch','Tighten both ends two notches','loom',[11,-9],'A silver ribbon bridge unfurls across the gap.')
  ]),
  'trail-the-steep-hoist':outing('Stuck Above the Ore Yard','Ride the first lift with the crew, then help when the guide wheel catches above the ravine.','The lift crew puts your shift mark on the board.',[
    station('Load the first ore cart','A diagram puts the heavy end against the inner guide. The empty end is painted white.','Set the white end away from the guide','Put the white end against the guide','hoist',[-9,-10]),
    station('Free the guide wheel','The lift catches above the maintenance ledge. The wheel is jammed against a folded latch. The fall brake has already caught.','Step onto the ledge and clear the latch','Release the fall brake','hoist',[-8,-21]),
    station('Return by the runners’ stairs','The red stair climbs back to the jammed wheel, while the copper steps turn under the gantry toward the yard.','Head down the copper runners’ stairs','Climb the red maintenance stair','hoist-shortcut',[16,11])
  ]),
  'trail-spice-boat-corner':outing('The Late Boat at Spice Boat Corner','Help the quay agent sort early and late baskets for the floating market.','The late boat leaves with its baskets tied above the splash line.',[
    station('Check the late basket','Two baskets are wrapped. Blue ties mean the waterfront has already counted them. Red ties are for the late round.','Load the red-tied basket','Load both wrapped baskets','market',[-10,-7]),
    station('Send the boat into the canal','The board shows a free slip beside the short bridge and an occupied slip next to the stone steps.','Wave the boat into the short-bridge slip','Send it toward the stone steps','market-boat',[13,9])
  ]),
  'trail-the-night-basin':outing('Violet Rings in the Night Basin','The dark pool carries both carved clues and live moths after sundown.','The marker gives the Burrow cartographer another clue.',[
    station('Find the moth crossing','On the west bank the moths rise too high to follow. On the east bank a group of Umbrawicks lands under the same split root in ones and twos.','Watch from beside the split root','Go after the moths flying high','umbrawick',[-6,-8]),
    station('Compare the two ring marks','A high bank mark has three concentric rings. The same mark on the water’s edge is reflected as two half circles.','Take a rubbing of the high bank mark','Trace the reflection from the bank','burrow-clue',[10,7])
  ])
};

const burrowOutings=[
  ['Set the Root Choir’s pitch','Two old root pipes are open. The broad pipe has wax on both ends, and the thin one is clear.','Sound the clear thin pipe','Force wax through the broad pipe','A note passes from root to root.'],
  ['Restore the Water Ledger','A salt ring marks the old chamber flood. Turquoise marks identify the dry months.','Trace the salt ring above the turquoise marks','Copy the lowest turquoise mark','The surveyor adds the flood line to the ledger.'],
  ['Trace the Split Antennae','The longer fork answers faintly after the stronger note. A short hollow passage answers at once.','Follow the delayed note','Follow the immediate echo','The echo reveals an old survey station.'],
  ['Rebalance the Amber Counterweight','A full amber basket returns an empty one using a paired pulley. Both baskets are now on the lower side.','Raise the empty basket first','Raise both baskets on the same side','The counterweight turns smoothly again.'],
  ['Turn the Old Brood Clock','The eggs face the tunnel that led to each watch. The first watch faces a carved shell on the low wall.','Turn the eggs toward the low shell','Face the eggs into the service grate','The keeper records the first watch.'],
  ['Repair a strand of the Echo Loom','A broken strand has silenced the bell on the far frame. The hollow reed chord sounds two notes; only the copper thread matches the low note.','Tie the copper thread between the bell frames','Tie the reed across the central beam','One strike rings from both frames.'],
  ['Lower the Siltglass shelf','The flood mark above the green stone is fresh. The baskets need the high dry shelf while the channel drains.','Move the baskets before lowering the sluice','Drain the sluice with the baskets in the channel','The baskets sit clear of the moving silt.'],
  ['Play the Gallery Bells','The board shows a rising pattern. The round bell rings low, the triangle bell middle, and the long bell high.','Ring round, triangle, long','Ring long, round, triangle','Answering notes carry into the galleries.'],
  ['Warm the Basalt Nursery','The keeper puts smooth warm stones toward the eggs. Fresh pillars are cold and covered with glassy chips.','Use the smooth warm stones','Stack fresh chips next to the eggs','The temperature strip rises gently.'],
  ['Redirect the Fault Mirrors','A fault mirror catches the light on its edge. Turning its bright face inward throws the beam behind the fault.','Turn the bright face inward','Turn the dark back toward the light','The narrow fault line lights up.'],
  ['Leave a crown light dark','Six crown stones still hold lamps. The smallest marks the field crews who walked away, and its cup is clean of soot.','Light the large stones and leave the smallest dark','Light every cup','The crown lights leave a gap in the right place.'],
  ['Set the Heart’s Compass','The compass ring still points toward the surface. The return keeper wants its lantern behind the arrow, where it throws light up the passage.','Put the lantern behind the arrow to the surface','Put the lantern across the arrow','Light gleams along the return passage.']
];

export function burrowActivity(depth){
  const row=burrowOutings[depth];
  if(!row)return null;
  const [title,text,answer,other,done]=row;
  return outing(title,text,done,[station(title,text,answer,other,'burrow-detail')]);
}

// The working detail on smaller stops comes from the actual trail branch and
// feature. A second stage varies the process, clue and local consequence.
const routines={
  wind:[
    ['Trim the test sail','The ribbon streams toward the lee post. The sail’s red seam should face into the moving air.','Turn the red seam upwind','Turn the seam toward the lee post','The cloth fills against its frame.','windsail'],
    ['Retie the gust marker','The pole by the next landing wears a torn ribbon. The dark cord is dry and strong; the pale cord has started to fray.','Fasten the ribbon with the dark cord','Use the frayed pale cord','You can read the fresh ribbon from the trail.','windsail']
  ],
  signal:[
    ['Send a watch signal','The previous keeper logged a clear path. The brass card shows two short pulses for a clear continuation.','Signal twice, short','Hold a single long signal','The next watch replies with a short flash.','flag'],
    ['Tune the lookout bell','A tied wooden clapper gives one dull sound. The spare bronze clapper rings clear and is stamped for outdoor use.','Fit the bronze clapper','Retie the worn wood clapper','A clear note carries beyond the path.','harbor-bell']
  ],
  pool:[
    ['Mark the changing waterline','The old purple tile sits dry. Water creeps across the green tile and stops below white.','Move the wet marker to green','Place the wet marker at white','The gauge now matches the surface.','tide-bell'],
    ['Clear the upstream grate','Leaves cover the upstream bars, but the downstream bars are clear. A school of small fish is holding in the eddy.','Lift leaves from the upstream bars','Close the downstream gate','The eddy relaxes and the fish move through.','coral-channel']
  ],
  reef:[
    ['Guide a new coral fan','Young coral grows on the sheltered back of the rock. The marker stake should stand in sand.','Set the stake in sand behind the rock','Anchor the stake in the live fan','The nursery has a clean boundary again.','coral-channel'],
    ['Bring water into the nursery','The green channel out from the dark pool is blocked by a loose shell. Red tags mark new growth.','Lift the shell in the green channel','Clear the red-tagged rock','The pool fills around the growing reef.','coral-channel']
  ],
  stone:[
    ['Rebuild the survey sightline','Two upright stones face each other. A third has fallen onto the small blue alignment pin.','Keep the blue pin clear and stand the loose stone beside it','Cover the blue pin with the fallen stone','The marker lines up with its neighbor again.','survey'],
    ['Read a record in the stone','A weathered groove follows the old trail, while the sharp square cut holds a replaced bolt.','Take a rubbing of the weathered groove','Take a rubbing of the replaced bolt','The warden can read the old direction from your rubbing.','survey']
  ],
  garden:[
    ['Water the right cuttings','Leaves at the blue tie are upright. The stem with the folded yellow tie is wilting and the soil is dry.','Water beside the folded yellow tie','Water the upright blue-tied plants','The dry soil darkens around the cutting.','waterwheel'],
    ['Match the seed packet','The drawing on the packet shows a long leaf with a single notch. Two planting beds are labeled with alternate leaf shapes.','Plant at the single-notch picture','Plant at the round leaf picture','A wooden name tag now marks the new seeds.','garden']
  ],
  press:[
    ['Work the harvest press','The first batch flows into a shallow copper tray. The rear tray is marked for fruit peel.','Slide the copper tray under the spout','Slide the peel tray under the spout','The first pressing runs gold.','cider'],
    ['Sort the fruit crop','Firm fruit marks the early batch. Soft brown fruit has its own basket at the end of the bench.','Move the firm fruit to the press','Press the soft batch first','The keeper fills a clean basket for the next shift.','cider']
  ],
  wharf:[
    ['Balance the trade scales','The load card reads seven. The weights on the counter read four, three and two.','Put on the four and the three','Put on the four and the two','The beam comes level.','market'],
    ['Rerig a landing line','The long white line reaches the far cleat. The short black one only reaches the side ring.','Use the white line on the far cleat','Use the short black line on the far cleat','The line holds clear of the loading path.','dock-rig']
  ],
  kitchen:[
    ['Finish the cook’s order','The order slip shows two flecks beside the bowl. Crushed seeds make two dark flecks; whole seeds make one.','Serve the bowl with crushed seeds','Use one whole seed','The cook puts out a fresh order slip.','breakfast'],
    ['Check the cool shelf','Tomorrow’s sealed jar is warm. The shaded shelf stays cool; a low metal tray beside the stove is hot.','Move the sealed jar under the shaded shelf','Move the jar onto the metal tray','The jar cools where the next cook can find it.','breakfast']
  ],
  fungi:[
    ['Collect a spore print','The cap with the pale rim drops a fine powder onto a black square. The younger closed cap leaves nothing.','Take the print below the pale rim','Cut the young closed cap','The keeper labels a clean spore print.','spore'],
    ['Air the growing beds','The shaded plank carries wet beads. The fan over the pale caps is still.','Slowly turn the fan above the pale caps','Spray more water across the shaded plank','The hanging beds settle into a drier shade.','spore']
  ],
  lantern:[
    ['Light the turning path','The keeper’s notch points right at the fork. The right-hand light needs the violet pane shown in the margin.','Install the violet pane on the right light','Install a clear pane on the left light','The turning path has a marker again.','lantern-lit'],
    ['Follow the moth guide','The large lantern scatters the moths, but pale signs under a leaf point to a low hooded lamp.','Follow the low hooded lamp','Walk under the brightest lantern','A pair of moths settles along the marked way.','silkbell']
  ],
  root:[
    ['Open the quiet root path','The old bow has a moss wrap that muffles the loose clapper. A bare hook on the other side carries no bell.','Wrap the clapper and pass under the bow','Ring the exposed bell before passing','Nothing stirs in the roots as you pass.','umbrawick'],
    ['Sort the amber drips','Clear resin has set in the cups. Soft dark resin still moves when tipped.','Lift the clear resin cup','Tilt the dark resin into the path','The keeper stores a clear piece safely.','burrow-clue']
  ]
};

const districtWork={
  sunwash:['windsock tally','shell windbreak','glider landing'],
  coralsteps:['nursery marker','tide-pool clearing','coral watch'],
  tideglass:['salt-pan route','fan-shell pool','storm-bell post'],
  sunseedisle:['orchard corner','cider line','spring bank','rim windsock'],
  pearlyharbor:['keel yard','watch station','tide district','canvas yard'],
  mushytown:['cookhouse counter','spore terraces','basket beds','velvet woodland'],
  fairycity:['ribbon bridge','moonmoth garden','woodland arcade','spring glade'],
  rockymountains:['stair terrace','copper works','ridge station','lower springs'],
  jakartacity:['market walk','tile makers’ yard','barge landing','canal garden'],
  darkdungeonforest:['lantern watch','root passage','resin station','wet woodland']
};

// Each branch has a site-specific fixture at every named stop. The colored
// work tag can be read before the local task and has to be matched on return.
const branchFixtures={
  sunwash:[
    'canvas gate latch|clothline roller|needle dune step|red sail landing post',
    'whelk stair rail|saffron tide table|pearl lip catch basin|plover bath overflow|amberback pool grate',
    'carmine shelf ladder|thimble bank sand peg|breakwater rescue ring|last rock gull stake'
  ],
  coralsteps:[
    'pink comb footrail|thread coral nursery net|tangerine finger gate|bristle bed grate|crimson fan screen',
    'clamshell stair rope|ribbonpool sluice|rosesalt basin plug|half-moon stepping tile|waterline watch board',
    'rope gate hinge|buoy keep reel|lookout handbell|nightkeeper mooring ring'
  ],
  tideglass:[
    'salt pan step broom|white kettle condenser|brine house float gauge|salt basket liner|mirror rock sight pole',
    'reedglass intake|middle fan pool grate|green slip handrail|foam stair dry post|blue wash stone',
    'keeper footbridge plank|glass bell bracket|dry-lamp wick cap|last flats beacon shade'
  ],
  sunseedisle:[
    'quince cart brake|buttercup doorstep drain|lemonleaf corner graft|plum wall trellis|seedloft drying hook|stone sill rain cup|ashgold retaining rail|kettlefoot pump',
    'pipwheel headgate|crib apple sorting tray|honey press basket|windfall hayloft ladder|cider run cask chute|quince bank shade net|orchard cradle brace|last basket sling',
    'primrose weir board|buttercup brook stepping stone|rain bowl drain|fordstone peg|sunspoke brook wheel|frostmint hollow pipe|mill pond standpipe',
    'saffron kite reel|wind map arrow|pear basket counterweight|lemonlight vane|hillgoat step handhold|dry lantern clip|golden landing ribbon|canvas ridge peg|orchard pier bumper'
  ],
  pearlyharbor:[
    'tarpitch scraper|bronze cleat eye|longbeam slip rail|clinker yard rivet block|copper tie bar|old crane pawl|low sail quayside stop|rigger basin anchor ring',
    'pearl gate hinge|dawn flag halyard|three lamps lens rack|bar lookout signal cup|pearl lantern shade|gullkeeper spare pole|foamlatch shutter|last lantern bell cord',
    'silt table gauge|sandbar market fish tray|low bell float|pearly creek sluice|weighmaster pool chain|stormwater overflow|blue moorings fender|oysterbank basket rest',
    'red canvas frame|sailmaker court cutting bench|indigo test swatch rail|linen patch chest|gaff loft rack|coppersail reach leech line|wind ledger clip|spun rope twist hook'
  ],
  mushytown:[
    'plumcap oven flue|orange kettle hook|buttercap bench lid|ginger shelf jar|saffron fry pan rest|poppy bun stamp|charcoal stove draft|clover ladle stand|warm cap serving tray',
    'brightgill stair rail|peacock spore trays|two-color bank divider|dewcap watering fan|copper button seed bed|rookery shade screen|tallcap brace|rain gill gutter|pink meadow flag|bluecap nursery lid',
    'moss whistle holes|softcap fence hinge|fiddleneck seed tower|teacap mug rack|dill bark terrace baskets|felt bed edging|velvet hedge shears|sporewind windbreak|umber seed grading board',
    'red moss notch marker|pinecap knoll chime|earthroot barrow lip|spindlecap way guide rail|milkcap clearing cover|sleeping gill shade|crooked trunk cleat|ambercap grove drip trough|foxcap lookout seat'
  ],
  fairycity:[
    'wild silk gate latch|blue thread stair finial|glass loom shuttle|falling ribbon spool|bower knot hoop|lantern comb tine|reed chime frame|silkwind landing tether|tailor bridge drawpin',
    'mothsilk orchard trellis|droopbell lamp hook|foxglove terrace tray|satin briar shade|lilac pollen scoop|seven petal walk lantern|hollow loom reed|dew ribbon stretcher|pollen nest cup',
    'briar nave arch ring|alder ring hook|silver root gallery pin|loopwood arch pennant|fern bow brace|green stair rope|mothkeeper grove stand|weftwood path spool|high lantern screen',
    'veilwater basin lip|hushwater verge grate|dripping bower chain|sunglint nook mirror|middle brocade pool grate|cedar spring spill lip|mothglass pool shield|night basin drip cup'
  ],
  rockymountains:[
    'iron dust step riser|terracotta gate pin|middle cairn cap|furnace ledge retort|ochre rest rail|surveyor rise plumb line|slabcut ridge chalk block|upper zigzag guide rope|dustbell pass bell arm',
    'ore basket axle|copper pulley spindle|iron trestle crosspiece|coppercoil tension wheel|steep hoist brake|ember scale weight|south ore court weigh beam|crimson cart wheel chock',
    'needle summit anchor bolt|copper weathervane tail|widow bell clapper|spinewind tent pin|rust beacon wick|brasswind outlook lens|updraft cairn streamer|red crown cap stone',
    'orange seep filter|watermark cut gauge|gravel bath drain|bluestone spring spout|spill cup rim|shelfwater pool screen|pumice steps bridge|emberwash sluice'
  ],
  jakartacity:[
    'clove court weight tray|ginger awning latch|lime basket rack|pandan arcade tea strainer|pepper steps awning pole|oyster cart catch pan|cinnamon passage load rail|tamarind market scales',
    'kiln steps ember fork|glaze court sample rack|indigo shutter hinge|red clay walk barrow|potter bridge handrail|terracotta stack divider|lampwright shade ring|kiln door draft slot',
    'spice boat mooring ring|coconut rack counterweight|saffron scale basket|needle quay guide hook|barge post tally tag|rattan slip fender|tin barge lantern socket|floating basket net',
    'banyan shade seat|pandan trellis twine|lime bed border|rambutan arcade canopy ring|middle canal garden drip pot|lotus walkway gutter|nutmeg orchard watering lever|red bridge garden gate'
  ],
  darkdungeonforest:[
    'blue-lamp hood|warden walk wicker bell|dim bell muffler|watch tree shutter|moss lantern frame|deepwick gate catch|amber watch recording slate',
    'old kindling arch cap|rope root stair knot|hush oak bell strap|rootglass fork light|spirit bark hollow notch|lanternkeeper root cup|bitterthorn passage wedge',
    'fossil drip shelf|resin sill sampling tray|middle amber dish|sporekeeper shade net|fallow amber floor grate|resin shed cold shelf',
    'dark fern well chain|glow reed cut grate|nightwater shelf peg|murkbell spring pipe|quiet run sluice marker|last water gate leaf trap'
  ]
};

const workTags=['blue shell','green leaf','silver bell','red pennant','amber ring','white feather','purple moth','bronze wheel'];

function workTagStation(map,localWork){
  const fixture=branchFixtures[map.group]?.[map.branchIndex]?.split('|')[map.order-1]??localWork;
  const tag=(map.seed>>>17)%workTags.length;
  const other=(tag+3+(map.seed%3))%workTags.length;
  return {
    notice:'The '+fixture+' bears a '+workTags[tag]+' tag.',
    station:station('File the work tag',
      'The returning keeper clips a mark for the '+fixture+' above the board. Which mark did your crew leave at the site?',
      'Clip the '+workTags[tag],'Clip the '+workTags[other],'trail-tally',undefined,
      'The keeper files a completed card for the '+fixture+'.')
  };
}


const workKind={
  sunwash:['wind','pool','reef'],coralsteps:['reef','pool','signal'],
  tideglass:['stone','pool','signal'],sunseedisle:['garden','press','pool','wind'],
  pearlyharbor:['wharf','signal','pool','wind'],mushytown:['kitchen','fungi','garden','root'],
  fairycity:['lantern','garden','root','pool'],rockymountains:['stone','wharf','signal','pool'],
  jakartacity:['kitchen','stone','wharf','garden'],darkdungeonforest:['lantern','root','garden','pool']
};

export function trailActivity(map){
  if(namedActivities[map.id]) return namedActivities[map.id];
  const {name,group,kind,branchIndex,order,seed}=map;
  const branch=Math.max(0,branchIndex);
  const localWork=districtWork[group][branch];
  const tasks=routines[kind];
  const [label,text,answer,other,done,fx]=tasks[(seed>>>5)%tasks.length];
  const [label2,text2,answer2,other2,done2,fx2]=routines[workKind[group][branch]][(seed>>>10)%2];
  const clip=workTagStation(map,localWork);
  const steps=[station(label,text+' '+clip.notice,answer,other,fx,undefined,done)];
  if(label2!==label&&(order===0||order%3!==1)){
    steps.push(station(label2,text2,answer2,other2,fx2,undefined,done2));
  }
  steps.push(clip.station);
  return outing(name+' · '+label,'The crew at '+name+' needs a hand with the '+localWork+'. '+map.sight.note,
    'The '+localWork+' at '+name+' is ready for its next shift.',steps);
}

export function orderActivityChoices(activity,seed){
  return {...activity,steps:activity.steps.map((step,index)=>{
    const offset=((seed>>>((index*5)%24))+index)%step.choices.length;
    return {...step,choices:[...step.choices.slice(offset),...step.choices.slice(0,offset)]};
  })};
}

