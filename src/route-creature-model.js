import {Box3,Group} from 'three';
import {inkSilhouette} from './cel.js';

const sides=[-1,1];
const pi=Math.PI;
const eyeshine='#fff7e2', pupil='#28223c';
const swimmers=new Set(['skate','puffer','eel','newt','seahorse','seal']);
const oceanBottom=new Set(['star','urchin','octopus','anemone','jelly']);
const shells=new Set(['hermit','snail','nautilus','clam','turtle','tortoise']);
const crustaceans=new Set(['crab','shrimp','lobster']);
const wingspan=new Set(['gull','heron','finch','owl','moth','bat','kite','crane']);
const insects=new Set(['beetle','scarab','spider','scorpion']);
const spirits=new Set(['cap','bulb','leaf','wisp','lantern']);
const hooves=new Set(['goat','ram','ibex','hart','elk','kirin','tapir','gryphon','longneck','bigcat']);

export function routeCreature(spec,part,branch){
  const {color,accent,route}=spec,{rig,serial,shade,cream,mark}=route,stage=spec.evolution?.stage??0;
  const model=new Group(),group=new Group(),head=new Group(),tail=new Group(),legs=[],wings=[];
  group.add(model);model.add(head,tail);
  const wide=.88+(serial%5)*.064,long=.84+((serial*3)%7)*.056;
  const tall=.86+((serial*5)%7)*.052,plume=1+Math.floor(serial/3)%3;
  const growth=1+stage*.18,tint=stage===2?accent:color;
  const body=(shape,paint,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,on=model)=>
    part(on,shape,paint,x,y,z,sx,sy,sz,rx,ry,rz);
  const oval=(paint,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,on=model)=>
    body('soft',paint,x,y,z,sx,sy,sz,rx,ry,rz,on);
  const spike=(paint,a,b,r,on=model)=>branch(on,paint,a,b,r,.20);
  const eyeballs=(x,y,z,sz=.053,wideEye=1,on=head)=>{
    for(const s of sides){
      oval(shade,x*s,y,z,sz*1.35*wideEye,sz*1.47,sz*.59,0,s*.29,0,on);
      oval(pupil,x*s,y+.002,z+sz*.25,sz*wideEye,sz*1.16,sz*.55,0,s*.27,0,on);
      oval(eyeshine,x*s-sz*.22,y+sz*.42,z+sz*.67,sz*.29,sz*.32,sz*.18,0,0,0,on);
    }
  };
  const leg=(x,y,z,height,r=.073,paint=color,foot=shade)=>{
    const limb=new Group();limb.position.set(x,y,z);model.add(limb);legs.push(limb);
    oval(paint,0,-height*.42,0,r,height*.49,r,0,0,0,limb);
    oval(foot,0,-height*.88,r*.34,r*1.13,r*.63,r*1.37,0,0,0,limb);
    return limb;
  };
  const markOn=(x,y,z,r,paint=accent,on=model)=>
    body('diamond',paint,x,y,z,r*.78,r,r*.18,0,0,.2,on);
  const banded=(count,x,y,z,width,height,depth)=>{
    for(let i=0;i<count;i++){
      const a=i/Math.max(1,count-1);
      oval(i%2?accent:cream,x+(a-.5)*width,y-(a-.5)**2*.14,z,.048+stage*.008,height,depth,0,0,a-.5);
    }
  };
  const tailAt=(y,z)=>tail.position.set(0,y,z);
  const wing=(s,x,y,z,span,rise,depth,angled,paint=color)=>{
    const joint=new Group();joint.position.set(s*x,y,z);model.add(joint);wings.push(joint);
    oval(paint,s*span*.44,rise*.23,-depth*.19,span*.59,.074,depth,angled,0,s*rise,joint);
    oval(accent,s*span*.56,rise*.30,-depth*.18,span*.41,.036,depth*.79,angled,0,s*rise,joint);
    return joint;
  };

  if(swimmers.has(rig)){
    if(rig==='eel'){
      head.position.set(-.35,.67,.40);
      oval(tint,0,.015,0,.25,.23,.26,0,0,0,head);eyeballs(.095,.038,.213,.042);
      for(let i=0;i<8;i++){
        const x=-.37+i*.118,z=.28-i*.13,y=.62+Math.sin(i*.65)*.12;
        oval(i%2===0?color:tint,x,y,z,(.235-i*.012)*wide,.17-i*.009,.239-i*.013,0,-.52);
        oval(accent,x-.012,y+.13,z,.068,.07+i*.004+stage*.020,.11,0,0,.44);
      }
      tailAt(.56,-.56);body('diamond',accent,.38,.07,-.24,.18,.26*growth,.36,0,-.7,.28,tail);
    }else if(rig==='skate'){
      oval(tint,0,.59,.04,.45*wide,.16,.63*long);
      head.position.set(0,.62,.48);eyeballs(.18,.05,.11,.044);
      for(const s of sides){
        const fin=wing(s,.22,.59,.03,.72*wide*growth,.45,.37,-.10,tint);
        body('diamond',accent,s*.54,.17,-.05,.27,.078,.32,0,s*.43,s*.22,fin);
      }
      tailAt(.57,-.48);spike(shade,[0,0,0],[.13,.14,-.73*long],.059,tail);
      if(stage)body('diamond',accent,.13,.14,-.66,.08,.15,.23,0,0,.18,tail);
    }else if(rig==='seahorse'){
      oval(tint,0,.68,-.08,.25*wide,.40*tall,.25);
      head.position.set(0,1.00*tall,.11);
      oval(color,0,.08,0,.222,.241,.205,0,0,0,head);
      oval(accent,0,.016,.25,.115,.104,.22,.16,0,0,head);eyeballs(.145,.10,.118,.043);
      tailAt(.37,-.08);
      for(let i=0;i<7;i++){
        const a=i*.68;oval(i%2?accent:color,Math.sin(a)*.23,-Math.cos(a)*.23+.01,-i*.023,.123-i*.009,.126-i*.008,.117,0,0,-a,tail);
      }
      for(let i=0;i<3+stage;i++)spike(i%2?accent:cream,[0,.64+i*.14,-.24],[0,.79+i*.14,-.37-i*.021],.064);
    }else if(rig==='puffer'){
      oval(color,0,.70,.02,.44*wide,.40*tall,.38);
      oval(cream,0,.57,.13,.38,.20,.27);
      head.position.set(0,.73,.36);eyeballs(.153,.09,.028,.052);
      oval(accent,0,-.061,.059,.096,.081,.081,0,0,0,head);
      for(let i=0;i<10+stage*5;i++){
        const a=i*2.4,y=.17+Math.sin(i*1.1)*.18;
        const x=.38*Math.cos(a),z=.34*Math.sin(a)-.07;
        spike(i%3?accent:shade,[x,.73+y*.8,z],[x*1.27,.73+y*1.5,z*1.32],.057+stage*.013);
      }
      tailAt(.68,-.28);body('diamond',accent,0,0,-.26,.105,.23*growth,.25,0,0,0,tail);
    }else if(rig==='seal'){
      oval(tint,0,.44,-.15,.42*wide,.32,.61*long,-.17);
      oval(cream,0,.37,.09,.33,.23,.39);
      head.position.set(0,.63,.40);
      oval(color,0,.015,.014,.268,.252,.248,0,0,0,head);
      oval(cream,0,-.06,.192,.178,.113,.113,0,0,0,head);eyeballs(.116,.055,.194,.044);
      oval(shade,0,-.039,.29,.058,.040,.026,0,0,0,head);
      for(const s of sides){
        oval(accent,s*.34,.27,.17,.27,.09,.23,0,s*.5,s*.16);
        oval(accent,s*.14,.25,-.70,.22*growth,.08,.32*growth,0,s*.42);
      }
      banded(2+plume,0,.69,-.27,.55,.033,.08,stage?accent:cream);
    }else{
      oval(tint,0,.47,-.15,.33*wide,.24,.52*long);
      head.position.set(0,.59,.35);
      oval(color,0,.004,.046,.34*wide,.233,.267,0,0,0,head);eyeballs(.17,.074,.214,.054);
      oval(cream,0,-.11,.146,.231,.054,.188,0,0,0,head);
      for(const s of sides){
        for(let i=0;i<2+plume;i++){
          spike(i%2?cream:accent,[s*.22,0,-.05-i*.065],[s*(.47+i*.022)*growth,.12+i*.045,-.19-i*.082],.063,head);
        }
        for(const z of [-.41,.21])leg(s*.25,.36,z,.24,.065,color,accent);
      }
      tailAt(.47,-.43);
      oval(tint,0,0,-.24,.105,.12,.32*long,0,0,0,tail);
      oval(accent,0,.07,-.37,.063,.20*growth,.28*long,0,0,0,tail);
    }
  }else if(oceanBottom.has(rig)){
    if(rig==='star'){
      head.position.set(0,.46,.075);
      body('low',tint,0,.01,0,.304,.215,.23,0,0,0,head);
      for(let i=0;i<5;i++){
        const a=i*2*pi/5,x=Math.sin(a),y=Math.cos(a);
        spike(i%2?accent:tint,[x*.17,y*.17,0],[x*.69*wide*growth,y*.54*growth,-.07],.158,head);
        oval(cream,x*.30,y*.29,.104,.042,.036,.034,0,0,0,head);
      }
      eyeballs(.11,.072,.191,.047);model.position.y=.12;
    }else if(rig==='urchin'){
      head.position.set(0,.51,0);oval(tint,0,0,0,.35*wide,.33,.325,0,0,0,head);
      for(let i=0;i<17+stage*4;i++){
        const a=i*2.39996,x=Math.cos(a),z=Math.sin(a),y=.15+Math.cos(i*.77)*.28;
        const span=.57+i%3*.065;
        spike(i%3===0?cream:i%3===1?accent:shade,[x*.23,y*.78,z*.22],
          [x*span*growth,y*1.54,z*span*growth],.060,head);
      }
      eyeballs(.14,.02,.304,.053);
    }else if(rig==='anemone'){
      head.position.set(0,.45,.03);oval(tint,0,-.06,0,.31,.29*tall,.29,0,0,0,head);
      oval(cream,0,.10,.01,.367,.141,.35,0,0,0,head);eyeballs(.111,.032,.279,.05);
      for(let i=0;i<8+plume+stage*2;i++){
        const a=i*2.4,x=Math.cos(a),z=Math.sin(a),h=.34+(i%4)*.067;
        oval(i%3===0?cream:accent,x*.30*wide,h,z*.27,.066,.247*growth,.065,z*.42,0,-x*.42,head);
        oval(i%2?accent:color,x*.39*wide,h+.20*growth,z*.33,.081,.078,.081,0,0,0,head);
      }
    }else{
      const jelly=rig==='jelly',span=(jelly?.43:.31)*wide;
      head.position.set(0,jelly?.94:.65,0);
      oval(tint,0,.07,0,span,jelly?.285:.38*tall,span*.90,0,0,0,head);
      oval(accent,0,-.09,.01,span*1.04,.115,span*.96,0,0,0,head);eyeballs(.14,.026,span*.86,.047);
      for(let i=0;i<8;i++){
        const a=i*pi/4,x=Math.sin(a),z=Math.cos(a);
        const reach=(.22+i%3*.045+stage*.05)*growth;
        const arm=new Group();arm.position.set(x*span*.60,-.16,z*span*.62);head.add(arm);legs.push(arm);
        if(jelly){
          oval(i%2?cream:accent,0,-reach*.38,0,.036,reach,.045,0,0,x*.30,arm);
          oval(accent,x*.043,-reach*1.21,z*.043,.055,.075,.052,0,0,0,arm);
        }else{
          oval(i%2?accent:tint,x*.13,-.22,z*.13,.097,.25,.083,z*.55,0,-x*.49,arm);
          oval(color,x*reach,-.40,z*reach,.14,.079,.13,z*.65,0,-x*.46,arm);
          oval(cream,x*reach*.95,-.329,z*reach*.95,.052,.033,.055,0,0,0,arm);
        }
      }
    }
  }else if(shells.has(rig)){
    const turtle=rig==='turtle'||rig==='tortoise',clam=rig==='clam',spiral=rig==='snail'||rig==='nautilus';
    const radius=(turtle?.37:clam?.39:.35)*wide,y=turtle?.52:clam?.29:.56;
    oval(tint,0,y,-.13,radius,clam?.15:(rig==='tortoise'?.41:.29)*tall,(turtle?.48:.40)*long);
    if(clam){
      head.position.set(0,.38,.10);
      for(let i=0;i<6;i++)oval(i%2?accent:color,(i-2.5)*.09,.49,-.02,.087,.11+i%2*.027,.41,-.36,0,(i-2.5)*.08);
      oval(cream,0,.02,.185,.21,.128,.187,0,0,0,head);eyeballs(.124,.035,.311,.042);
    }else{
      head.position.set(0,turtle?.40:.36,.39);
      oval(turtle?color:cream,0,.02,.035,turtle?.194:.236,.177,.22,0,0,0,head);eyeballs(.101,.060,.218,.048);
      if(turtle){
        for(const s of sides)for(const z of [-.39,.24])leg(s*.34,.33,z,.24,rig==='tortoise'?.080:.107,color,accent);
        for(let i=0;i<6+stage*2;i++){
          const a=i*2.4;
          body('diamond',i%2?accent:shade,Math.sin(a)*.25,y+.24+stage*.04,-.13+Math.cos(a)*.30,.117,.053+stage*.03,.125,0,a);
        }
      }else if(rig==='hermit'){
        body('cone',accent,-.11,.89,-.30,.34*wide,.59*growth,.31,.22,0,.24);
        for(const s of sides)for(let i=0;i<3;i++)leg(s*.30,.31,.10-i*.12,.21,.052,color,accent);
        for(const s of sides)oval(color,s*.28,.29,.49,.108,.13,.15,0,0,s*.46);
      }else{
        for(let i=0;i<15+stage*3;i++){
          const a=i*.53,r=(.030+i*.014)*growth;
          oval(i%4?accent:cream,r*Math.sin(a),y+.08+r*Math.cos(a),.18,.042+stage*.008,.046,.07);
        }
        if(rig==='nautilus'){
          for(let i=0;i<6+stage*2;i++)spike(i%2?cream:accent,[(i-2.5)*.058,.29,.48],[(i-2.5)*.085,.10,.72],.036);
        }else{
          oval(accent,0,.20,.11,.28,.13,.61);
          for(const s of sides)spike(color,[s*.14,.02,.11],[s*.23,.293,.08],.044,head);
        }
      }
    }
    if(stage&&clam)for(const s of sides)oval(accent,s*.32,.23,.05,.185,.060,.40*growth,.18,0,s*.32);
    if(stage===2)body('diamond',cream,0,y+(turtle?.44:.42),-.19,.095,.15,.091,0,.2);
  }else if(crustaceans.has(rig)){
    const shrimp=rig==='shrimp',lobster=rig==='lobster',width=(shrimp?.23:.39)*wide;
    oval(tint,0,.46,-.08,width,.26*tall,(lobster?.47:.33)*long);
    if(shrimp||lobster){
      tailAt(.40,-.26);
      for(let i=0;i<5;i++)oval(i%2?accent:color,0,.16*Math.sin(i*.5),-i*.12,.24-i*.023,.16-i*.012,.15,0,0,0,tail);
      for(const s of sides)body('diamond',accent,s*.115,.09,-.58,.15*growth,.06,.24,0,s*.40,0,tail);
    }
    head.position.set(0,.53,.27);eyeballs(.139,.028,.082,.054);
    for(const s of sides){
      for(let i=0;i<3;i++){
        const root=s*width*.71,z=.07-i*.18;
        const limb=leg(root,.37,z,.23,.046,color,shade);
        branch(limb,accent,[0,-.08,0],[s*.23,-.16,-.05],.047);
      }
      const claw=(shrimp?.10:lobster?.19:.16)*(1+(s===1?serial%3*.16:0))*growth;
      oval(accent,s*(width+.17),.37,.31,claw,claw*.65,claw*1.44,.14,0,s*-.17);
      for(const f of [-1,1])spike(f===s?cream:color,[s*(width+.17)+f*.051,.40,.39],
        [s*(width+.16)+f*claw*.54,.50+stage*.033,.45+claw],claw*.42);
      if(shrimp||stage)spike(accent,[s*.09,.03,.07],[s*.43,(shrimp?.39:.22)+stage*.07,-.07],.029,head);
    }
    banded(2+plume,0,.67,-.10,width*1.52,.038,.089);
  }else if(wingspan.has(rig)){
    const stilt=rig==='heron'||rig==='crane',big=rig==='gull'||rig==='kite',owl=rig==='owl',bat=rig==='bat',moth=rig==='moth';
    const y=stilt?.70:big?.51:.43,w=owl?.34:moth?.17:.245;
    oval(tint,0,y,-.06,w*wide,(owl?.36:stilt?.24:.27)*tall,stilt?.38:.31);
    if(!moth)oval(cream,0,y-.045,.18,(owl?.27:.185)*wide,owl?.257:.206,.126);
    if(stilt)oval(color,0,y+.23,.12,.118,.32,.13,.25);
    head.position.set(0,y+(stilt?.57:owl?.26:.22),stilt?.29:.16);
    oval(color,0,.04,.02,(owl?.309:moth?.19:.218)*wide,owl?.242:.202,.19,0,0,0,head);
    if(owl)for(const s of sides)oval(cream,s*.123,.065,.150,.132,.141,.062,0,0,0,head);
    eyeballs(owl?.135:.106,.068,.17,owl?.066:.044);
    if(moth||bat){
      for(const s of sides){
        spike(accent,[s*.06,.155,0],[s*(bat?.19:.20),bat?.43:.35,-.10],bat?.074:.036,head);
        if(moth)oval(cream,s*.194,.35,-.096,.034,.045,.034,0,0,0,head);
      }
    }else{
      spike(accent,[0,.013,.151],[0,stilt?-.015:.001,stilt?.55:owl?.27:.35],stilt?.067:.085,head);
    }
    for(const s of sides){
      if(!moth&&!bat)leg(s*.118,y-.15,.035,stilt?.46:.20,stilt?.036:.044,accent,shade);
      const spread=(moth?.59:bat?.62:stilt?.44:owl?.31:.48)*growth*wide;
      const tilt=moth?.86:bat?.48:rig==='kite'?-.08:rig==='crane'?.67:.27;
      const fin=wing(s,w*.75,y+.055,-.05,spread,tilt,bat?.32:moth?.35:.23,-.24,tint);
      for(let f=0;f<(moth?3:2+stage);f++){
        const x=spread*(.30+f*.23);
        if(bat)spike(shade,[s*x,tilt*.19,-.04],[s*(x+.10),-.17-f*.062,-.36],.053,fin);
        else if(rig==='crane')body('diamond',f%2?accent:cream,s*x,.11+f*.09,-.055,.15,.19,.12,0,s*.45,s*.26,fin);
        else oval(f%2?cream:accent,s*x,.078+tilt*f*.095,-.17,spread*.23,.066,moth?.143:.088,0,.18,s*.74,fin);
      }
    }
    if(!moth&&!bat){
      tailAt(y-.08,-.24);
      const fork=rig==='kite'?2:3;
      for(let i=0;i<fork+stage;i++)oval(i%2?accent:shade,(i-(fork+stage-1)/2)*.077,.04,-.24,.052,.057,
        (rig==='kite'?.44:.28)*long*growth,-.17,0,0,tail);
    }
  }else if(insects.has(rig)){
    const crawler=rig==='spider'||rig==='scorpion',w=crawler?.29:.36;
    oval(tint,0,.41,-.20,w*wide,crawler?.27:.33,.43*long);
    head.position.set(0,.40,.23);
    body(crawler?'low':'soft',color,0,.025,.02,.22,.182,.205,0,0,0,head);eyeballs(.093,.053,.189,.044);
    for(const s of sides){
      for(let i=0;i<(rig==='spider'?4:3);i++){
        const limb=new Group();limb.position.set(s*.23,.36,.15-i*.17);model.add(limb);legs.push(limb);
        const span=(crawler?.49:.27)*wide;
        branch(limb,color,[0,0,0],[s*span*.5,.13,-.05],.051);
        branch(limb,accent,[s*span*.5,.13,-.05],[s*span,-.31,-.04],.041,.44);
      }
      if(!crawler){
        oval(shade,s*.14,.49,-.19,.234,.272,.363,0,0,s*.12);
        for(let i=0;i<2+stage;i++)markOn(s*(.19+i%2*.061),.693-i*.071,-.18-i*.13,.069,i%2?cream:accent);
        spike(accent,[s*.11,.11,.02],[s*(rig==='scarab'?.22:.29),rig==='scarab'?.31:.235,.24],.046,head);
      }else if(stage||rig==='scorpion'){
        oval(accent,s*.23,.291,.49,.123,.082,.197,0,.47,s*.27);
        if(rig==='spider'&&stage===2){
          spike(cream,[s*.14,.55,-.37],[s*.36,.76,-.60],.082);
          spike(accent,[s*.19,.49,-.41],[s*.44,.56,-.63],.064);
        }
      }
    }
    if(rig==='scorpion'){
      tailAt(.36,-.45);
      for(let i=0;i<6+stage;i++)oval(i%2?tint:shade,0,i*.135,-Math.sin(i*.39)*.36,.102-i*.005,.12,.122,0,0,0,tail);
      spike(cream,[0,(5+stage)*.135,-.21],[0,(6+stage)*.135,.038],.072,tail);
    }else if(rig==='spider')eyeballs(.16,.095,.12,.030,.8,head);
  }else if(spirits.has(rig)){
    const leaf=rig==='leaf',cap=rig==='cap',bulb=rig==='bulb',lantern=rig==='lantern';
    const y=leaf?.66:lantern?.78:.48;
    head.position.set(0,y+.13,.103);
    if(cap){
      oval(cream,0,.37,0,.25,.33*tall,.23);
      const stemY=y+.27;
      oval(tint,0,stemY,0,.54*wide*growth,.255*tall,.45);
      oval(accent,0,stemY-.10,0,.49*wide*growth,.085,.418);
      for(let i=0;i<5+plume+stage*2;i++){
        const a=i*2.4;
        oval(cream,Math.cos(a)*.28*growth,stemY+.21-i%3*.04,Math.sin(a)*.27,.087,.039,.096,0,0,a);
      }
      if(stage)for(const s of sides)oval(accent,s*.47,y+.12,-.12,.166,.119,.19,0,0,s*.41);
      head.position.set(0,.48,.21);eyeballs(.102,.039,.036,.047);
    }else if(leaf){
      oval(tint,0,y-.11,-.04,.12,.36,.196,0,0,-.12);
      for(const s of sides){
        leg(s*.12,.47,.03,.43,.037,accent);
        oval(color,s*.18,y+.23,-.17,.23,.41*growth,.059,-.13,0,s*.51);
        spike(cream,[s*.17,y+.12,-.10],[s*.31,y+.51,-.14],.022);
      }
      oval(accent,0,y+.01,.10,.17,.19,.141);eyeballs(.078,.06,.097,.043);
    }else if(lantern){
      body('diamond',tint,0,y,0,.34*wide,.42*tall,.30);
      body('diamond',accent,0,y,.09,.278,.34,.277,0,.18);
      oval(cream,0,y,.24,.16,.205,.099);
      body('cone',shade,0,y+.39,0,.31*growth,.19+stage*.045,.28*growth);
      body('cyl',shade,0,y-.38,0,.21,.10,.21);
      for(const s of sides){
        spike(shade,[s*.19,y-.33,.17],[s*.19,y+.34,.17],.033);
        if(stage)oval(accent,s*(.29+stage*.055),y-.08,.09,.082,.151*growth,.093);
      }
      eyeballs(.098,-.095,.201,.039);
    }else{
      oval(tint,0,y,.02,(bulb?.33:.27)*wide,.36*tall,.287);
      oval(cream,0,y-.085,.17,.222,.206,.148);
      eyeballs(.104,-.055,.176,.045);
      const top=y+.32*tall;
      for(let i=0;i<2+plume+stage*2;i++){
        const a=i*2.39996,x=Math.cos(a),z=Math.sin(a);
        oval(i%2?accent:cream,x*.22,top+.15*growth,z*.20,.104,.267*growth,.086,z*.73,0,-x*.69);
      }
      if(!bulb)for(let i=0;i<4+stage*2;i++){
        const a=i*2.4,r=.43+i%2*.065;
        body('diamond',i%2?cream:accent,r*Math.sin(a),y-i*.063,-.08+r*Math.cos(a),.048,.081,.049,0,a);
      }else for(const s of sides)leg(s*.16,.296,.14,.23,.078,color,accent);
    }
  }else if(hooves.has(rig)){
    const cat=rig==='bigcat',bird=rig==='gryphon',tapir=rig==='tapir',loft=rig==='longneck',elk=rig==='elk';
    const h=loft?1.77:tapir?1.15:cat?1.22:elk?1.49:1.55,stretch=(cat?.71:loft?.67:.55)*long;
    oval(tint,0,1.00,-.17,.388*wide,cat?.32:.40,stretch);
    oval(cream,0,.919,.19,.256,.256,.275);
    oval(color,0,1.16,.33,.265,(loft?.62:tapir?.28:.37),.254,-.31);
    head.position.set(0,h,.52);
    oval(color,0,.033,.021,.256*wide,.222,.261,0,0,0,head);
    oval(cream,0,-.07,tapir?.33:.254,tapir?.143:.183,.133,tapir?.243:.148,.32,0,0,head);
    eyeballs(.157,.071,.213,.059);
    oval(shade,0,-.071,tapir?.52:.365,.102,.056,.042,0,0,0,head);
    for(const s of sides){
      for(const z of [-.46,.36])leg(s*.24,.87,z,.78,cat?.108:.079,color,shade);
      oval(accent,s*.20,.154,-.03,.095,.151,.077,0,0,-s*.55,head);
      if(rig==='hart'||elk){
        spike(shade,[s*.136,.13,-.075],[s*.36,.50*growth,-.18],.062,head);
        for(let i=0;i<3+stage;i++){
          spike(i%2?accent:cream,[s*(.203+i*.030),.28+i*.063,-.151],
            [s*(.40+i*.063),.38+i*.08,-.17-i*.075],elk?.066:.040,head);
        }
      }else if(rig==='ram'){
        for(let i=0;i<7+stage;i++){
          const a=i*.58;
          oval(i%2?accent:cream,s*(.196+Math.sin(a)*.179),.13+Math.cos(a)*.177,-.06-i*.012,
            .082-i*.004,.088-i*.005,.065,0,0,-s*a,head);
        }
      }else if(rig==='ibex'||rig==='goat'){
        const rise=rig==='ibex'?.59:.31;
        spike(shade,[s*.13,.16,-.03],[s*.20,.23+rise*tall*growth,-.26],.086,head);
        for(let f=0;f<3+stage;f++)oval(cream,s*(.135+f*.013),.18+f*rise*.16,-.05-f*.034,.083-f*.010,.035,.083-f*.010,0,0,0,head);
      }else if(bird){
        wing(s,.302,1.14,-.16,.48*growth,.62,.21,-.19,accent);
      }else if(cat){
        for(let f=0;f<5;f++)markOn(s*.373,1.00+(f%2)*.10,-.50+f*.11,.062,shade);
      }
    }
    if(rig==='kirin')spike(accent,[0,.16,.108],[0,.61*growth,.06],.079,head);
    if(bird)spike(accent,[0,-.056,.29],[0,-.13,.47],.112,head);
    if(stage||rig==='kirin')for(let i=0;i<3+stage*2;i++)oval(
      i%2?cream:accent,0,1.22+i*.067,.178-i*.038,.099,.098,.106,0,0,.22);
    tailAt(1.09,-.62);
    oval(color,0,cat?.11:.13,-.29,(cat?.063:.115),cat?.062:.104,(cat?.54:.27)*long*growth,-.24,0,0,tail);
    oval(accent,0,.22,-(cat?.69:.45),.109,.117,.16,0,0,0,tail);
  }else{
    const frog=rig==='frog',hare=rig==='hare',sleepy=rig==='dormouse',mole=rig==='mole',quill=rig==='quill';
    const fox=rig==='fox',cat=rig==='cat',badger=rig==='badger',drake=rig==='drake',otter=rig==='otter';
    const torso=(frog?.34:sleepy?.38:hare?.24:otter?.28:.30)*wide;
    const y=hare?.61:quill||frog?.28:.40;
    oval(tint,0,y,-.10,torso,(sleepy?.31:hare?.32:.26)*tall,(drake?.51:fox||badger?.47:sleepy?.35:.38)*long,.05);
    oval(cream,0,y-.047,.14,torso*.77,.172,.214);
    head.position.set(0,y+(hare?.35:frog?.17:.22),frog?.30:.282);
    oval(color,0,.03,0,(frog?.34:badger?.28:quill?.22:.256)*wide,frog?.172:.222,.228,0,0,0,head);
    const face=mole?.242:fox||drake?.22:badger?.18:.135;
    oval(cream,0,-.069,.170,frog?.225:.178,.108,face,0,0,0,head);
    if(!frog)oval(mole?'#e4afb4':shade,0,-.049,.172+face*.89,mole?.092:.056,mole?.081:.040,.041,0,0,0,head);
    for(const s of sides){
      for(const z of [badger?-.37:-.28,.19])leg(s*(frog?.29:.205),y-.07,z,frog?.14:hare?.28:.24,mole?.102:.078,color,accent);
      if(frog)oval(tint,s*.28,.116,.06,.101,.118,.103,0,0,0,head);
      else if(hare||cat||fox){
        const ear=(hare?.278:fox?.206:.148)*tall*growth;
        spike(color,[s*.13,.143,0],[s*((fox?.27:.18)+serial%3*.03),.203+ear*1.32,-.04],hare?.087:.103,head);
        oval(accent,s*.17,.17+ear*.37,.024,.054,ear*.70,.036,0,0,s*(fox?-.33:-.11),head);
        if(cat&&stage)spike(shade,[s*.168,.223,.031],[s*.215,.35+stage*.067,.005],.038,head);
      }else if(!quill&&!drake&&!mole){
        oval(color,s*.184,.179,-.061,sleepy?.118:.095,sleepy?.117:.10,.082,0,0,-s*.52,head);
        oval(accent,s*.203,.184,-.006,.065,.071,.041,0,0,0,head);
      }
      if(mole||badger)for(let toe=0;toe<3;toe++)
        spike(cream,[s*.207+(toe-1)*.042,.125,.31],[s*.214+(toe-1)*.042,.076,.42],.031);
      if(otter)for(let i=0;i<3;i++)oval(shade,s*(.11+i*.020),-.043-i*.019,.292,.014,.012,.014,0,0,0,head);
      if(badger)oval(shade,s*.126,.075,.121,.092,.211,.082,0,s*.31,-s*.44,head);
    }
    eyeballs(frog?.217:.125,frog?.137:.055,frog?.146:.195,mole?.033:.052);
    if(quill||drake){
      for(let i=0;i<(quill?14:7)+stage*3;i++){
        const a=i*2.39996,x=quill?.28*Math.sin(a):i%2*.095-.042,z=-.49+(i%7)*.085;
        spike(i%3?shade:accent,[x,y+.12,z],[x*1.56,y+.32+stage*.07,z-.09],quill?.059:.085);
      }
      if(drake&&stage)for(const s of sides)wing(s,.19,y+.14,-.20,.27*growth,.51,.17,-.21,accent);
    }
    tailAt(y,-.39);
    if(!frog&&!quill){
      oval(fox?accent:tint,0,.07,-.17,(fox?.172:otter?.13:.075)*wide,(fox?.16:.09),(fox?.46:otter||drake?.37:.25)*long*growth,-.27,0,0,tail);
      oval(fox?cream:accent,0,.11,-.24*growth,(fox?.137:.065),fox?.102:.068,fox?.21:.109,-.25,0,0,tail);
    }
    if(stage&&!drake&&!quill)for(const s of sides)
      oval(accent,s*.19,y+.15,-.06,stage===2?.18:.105,stage===2?.11:.075,.19,.13,0,s*.53);
    if(rig==='frog')for(let i=0;i<2+plume+stage;i++)markOn((i-(1+plume+stage)*.5)*.09,y+.19,-.09,.058,accent);
  }

  if(spec.flight&&!wings.length)for(const s of sides)wing(s,.25,.68,-.20,.55,.39,.25,-.12,accent);
  const airy=['jelly','wisp','lantern','skate','eel','seahorse','moth','bat','kite','nautilus'].includes(rig);
  const scale=(hooves.has(rig)?1:.94+(serial%4)*.027)*(1+stage*.062);
  model.scale.setScalar(scale);
  const bounds=new Box3().setFromObject(model);
  inkSilhouette(model);
  return {group,model,head,tail,legs,wings,kind:rig,flying:airy,labelHeight:bounds.max.y+(airy?.72:.24),
    pose(time,moving){
      if(airy)model.position.y=.23+Math.sin(time*(moving?4.3:2.6)+mark%19)*.072;
      if(rig==='jelly')head.scale.set(1+.036*Math.sin(time*4),1-.071*Math.sin(time*4),1+.036*Math.sin(time*4));
      if(rig==='crab'&&moving)model.rotation.z=Math.sin(time*8)*.047;
    }};
}
