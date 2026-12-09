import {part as partAt,branch as twig} from './models.js';

const cream='#fff1da', red='#b23043', spruce='#2c7355', gold='#efbb5c', brass='#ad7539', wood='#794839';
const box=(root,color,x,y,z,w,h,d,rz=0)=>partAt(root,'cube',color,x,y,z,w,h,d,0,0,rz);

function wreath(root,x,y,z,radius){
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9;
    const px=x+Math.sin(a)*radius,py=y+Math.cos(a)*radius;
    partAt(root,'fine',i%3===0?'#4a9068':spruce,px,py,z,.12,.19,.085,0,0,-a+1);
    if(i%4===0) partAt(root,'sphere',red,px,py,z+.083,.048,.045,.04);
  }
  for(const s of [-1,1])partAt(root,'fine',red,x+s*.087,y-radius+.016,z+.12,.105,.044,.038,0,0,s*.49);
  partAt(root,'sphere',gold,x,y-radius,z+.151,.043,.037,.036);
}

function fir(root,x,y,z,scale){
  partAt(root,'cyl',wood,x,y+.18*scale,z,.067*scale,.36*scale,.067*scale);
  for(let i=0;i<4;i++){
    const r=(.49-i*.096)*scale,py=y+(.42+i*.24)*scale;
    partAt(root,'cone',i%2?'#3b8464':spruce,x,py,z,r,.57*scale,r);
    for(let j=0;j<5;j++){
      const a=j*2.399+i*.6;
      partAt(root,'sphere',[gold,cream,red][(i+j)%3],x+Math.sin(a)*r*.82,py-.11*scale,z+Math.cos(a)*r*.82,
        .043*scale,.043*scale,.043*scale);
    }
  }
  partAt(root,'diamond',gold,x,y+1.43*scale,z,.105*scale,.14*scale,.085*scale);
}

function parcel(root,x,y,z,w,h,d,color,ribbon){
  box(root,color,x,y+h*.5,z,w,h,d);
  box(root,ribbon,x,y+h*.5,z,w*.18,h+.014,d+.013);
  box(root,ribbon,x,y+h*.5,z,w+.015,h+.019,d*.18);
  for(const side of [-1,1]) partAt(root,'fine',ribbon,x+side*w*.17,y+h+.035,z,w*.17,.036,w*.096,0,0,side*.4);
}

export function decorateSanta(actor){
  const {head,model,arms}=actor;
  partAt(head,'fine',cream,0,.313,.047,.39,.093,.37);
  partAt(head,'cone',red,.069,.514,.034,.323,.48,.305,.03,0,-.31);
  partAt(head,'sphere',cream,.162,.757,.034,.112,.112,.106);
  partAt(head,'fine',cream,0,-.225,.285,.283,.239,.167);
  partAt(head,'fine','#fdf8ed',.012,-.362,.281,.169,.196,.137,0,0,-.15);
  for(const s of [-1,1]){
    partAt(head,'fine','#fff9ec',s*.088,-.086,.397,.131,.053,.058,0,0,s*.2);
    partAt(head,'fine',cream,s*.149,.137,.329,.064,.033,.044,0,0,s*.16);
  }
  partAt(model,'fine',red,0,1.034,.122,.367,.408,.257);
  partAt(model,'fine',cream,0,.736,.091,.343,.072,.237);
  partAt(model,'fine','#412e32',0,.936,.12,.365,.071,.259);
  box(model,gold,0,.941,.382,.154,.139,.038);
  box(model,'#4a3132',0,.94,.406,.089,.073,.018);
  for(const [i,arm] of arms.entries()){
    const s=i===0?-1:1;
    partAt(arm,'fine',cream,s*.068,-.351,.004,.119,.076,.113);
    partAt(arm,'fine',spruce,s*.072,-.421,.032,.091,.094,.087);
  }
  partAt(model,'fine','#895a43',-.25,.96,-.27,.245,.385,.218,0,0,-.21);
  partAt(model,'fine','#bc8a50',-.23,1.283,-.28,.157,.146,.125);
}

export function christmasGiftDisplay(root){
  parcel(root,-.31,0,0,.36,.25,.32,red,gold);
  parcel(root,.05,0,.16,.29,.43,.33,spruce,cream);
  parcel(root,.28,0,-.17,.41,.30,.32,'#bc7b46',cream);
}

export function makeChristmasFurniture(root,id,mounted=false){
  switch(id){
    case 'christmasWreath':
      if(!mounted) box(root,wood,0,.06,0,.55,.12,.38);
      if(!mounted) box(root,brass,0,.41,-.09,.067,.75,.062);
      wreath(root,0,mounted?0:.74,0,.28);
      break;
    case 'christmasRug':
      box(root,cream,0,.027,0,1.55,.053,1.02);
      for(let i=0;i<7;i++){
        box(root,i%2?cream:red,(i-3)*.204,.06,0,.205,.018,.95);
        for(const z of [-.54,.54]) box(root,cream,(i-3)*.204,.027,z,.13,.024,.10);
      }
      break;
    case 'christmasLantern':
      box(root,'#4c4542',0,.11,0,.42,.22,.38);
      box(root,'#f2cd84',0,.46,0,.31,.60,.29);
      for(const x of [-.17,.17]) for(const z of [-.16,.16]) box(root,'#504645',x,.45,z,.036,.66,.037);
      partAt(root,'cone','#4c4542',0,.83,0,.32,.28,.32,0,Math.PI/4);
      partAt(root,'sphere',brass,0,1.01,0,.10,.085,.043);
      break;
    case 'christmasStockings':
      for(const x of [-.53,.53]) box(root,wood,x,.52,0,.10,1.04,.31);
      box(root,wood,0,1.02,0,1.28,.11,.32);
      for(let i=0;i<3;i++){
        const x=(i-1)*.35,color=[red,spruce,'#a35153'][i];
        partAt(root,'fine',color,x,.73,.11,.104,.227,.072,0,0,.14);
        partAt(root,'fine',color,x-.053,.54,.11,.144,.085,.071,0,0,-.14);
        partAt(root,'fine',cream,x+.021,.883,.11,.113,.054,.083);
      }
      break;
    case 'christmasSleigh':
      box(root,red,0,.43,0,1.28,.22,.57);
      box(root,'#a03849',0,.68,-.26,1.22,.43,.15);
      box(root,cream,0,.563,.007,1.05,.075,.49);
      for(const x of [-.55,.55]){
        box(root,brass,x,.125,0,.082,.08,.72);
        box(root,brass,x,.23,.27,.078,.36,.08);
        partAt(root,'fine',brass,x,.315,.38,.068,.14,.12);
        box(root,red,x,.637,.04,.11,.18,.51);
      }
      break;
    case 'christmasTree':
      fir(root,0,0,0,1);
      christmasGiftDisplay(root);
      break;
    case 'christmasSnowglobe':
      box(root,'#789994',0,.44,0,.78,.11,.69);
      for(const x of [-.29,.29])for(const z of [-.25,.25])box(root,'#597b77',x,.21,z,.092,.42,.093);
      partAt(root,'cyl',brass,0,.56,0,.22,.13,.22);
      partAt(root,'fine','#a5d7d4',0,.78,0,.248,.251,.248);
      box(root,cream,0,.723,.207,.19,.124,.045);
      partAt(root,'cone',red,0,.827,.202,.15,.13,.071,0,Math.PI/4);
      box(root,gold,-.039,.739,.236,.044,.043,.012);
      break;
    case 'christmasMantel':
      box(root,'#985f4e',0,.09,0,1.23,.18,.68);
      for(const x of [-.47,.47]) box(root,'#b2765c',x,.48,-.07,.23,.79,.51);
      box(root,'#b2765c',0,.79,-.08,.84,.19,.5);
      box(root,wood,0,.93,-.06,1.29,.11,.62);
      box(root,'#694340',0,.42,-.28,.87,.61,.09);
      for(const x of [-.11,.12]){
        twig(root,wood,[x-.15,.23,.24],[x+.16,.32,-.05],.066);
        partAt(root,'cone','#ea8844',x,.42,.04,.092,.31,.089,0,0,x);
        partAt(root,'cone',gold,x,.37,.11,.052,.21,.062);
      }
      for(let i=0;i<7;i++){
        const x=(i-3)*.16;
        partAt(root,'fine',i%2?spruce:'#459274',x, .825+.48*x*x,.271,.13,.08,.059,0,0,x*.7);
      }
      break;
    case 'christmasCushions':
      for(let i=0;i<3;i++){
        partAt(root,'fine',['#53688f','#8095bc','#515578'][i],(i-1)*.07,.13+i*.155,0,.54-i*.056,.13,.378-i*.031,0,i*.22-.2);
        for(let j=0;j<3;j++) partAt(root,'diamond',gold,(j-1)*.18+(i-1)*.07,.15+i*.155,.32-i*.034,.028,.039,.018);
      }
      break;
    case 'christmasClock':
      box(root,wood,0,.08,0,.53,.16,.33);
      box(root,'#a06c45',0,.50,0,.40,.83,.26);
      box(root,'#613c39',0,.73,0,.50,.53,.29);
      for(const s of [-1,1]) box(root,red,s*.143,1.04,0,.34,.081,.36,-s*.64);
      partAt(root,'cyl',cream,0,.738,.163,.147,.036,.147,Math.PI/2);
      box(root,wood,-.022,.78,.183,.022,.093,.019,.44);
      box(root,wood,.04,.74,.183,.081,.018,.02,-.16);
      box(root,brass,0,.38,.148,.021,.24,.018);
      partAt(root,'sphere',gold,0,.29,.168,.088,.077,.034);
      break;
  }
}
