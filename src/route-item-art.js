// The collection uses the same lighting across the set. Each role has its own objects and materials.
const themes={
  sunwash:['#d78939','#e4b85e','#418d9c','#4f3747','kite'],
  coralsteps:['#bd5277','#f2a89c','#54a99d','#51364e','coral'],
  tideglass:['#238e9f','#92d2e0','#987bd0','#364263','wave'],
  sunseedisle:['#737d38','#d3c15f','#ba6039','#483b32','leaf'],
  pearlyharbor:['#2c6e7d','#ecbd68','#5386bd','#3e354e','anchor'],
  mushytown:['#a34750','#e7a65a','#829648','#643749','cap'],
  fairycity:['#6d55a0','#cd91d0','#58b28f','#413d65','bloom'],
  rockymountains:['#8e5c54','#c59b67','#577c83','#493938','peak'],
  jakartacity:['#214c9b','#54c9e8','#d950ad','#242443','pulse'],
  darkdungeonforest:['#456e66','#d1944d','#8b66aa','#35354b','moon']
};
const tau=Math.PI*2;
const p2=s=>new Path2D(s);

function tools(canvas,item){
  const c=canvas.getContext('2d');
  if(!c)return null;
  const theme=themes[item.group]??themes.sunwash;
  const [ink,shine,secondary,dark,sigil]=theme;
  const size=Math.min(canvas.width,canvas.height)/118;
  c.setTransform(1,0,0,1,0,0);
  c.clearRect(0,0,canvas.width,canvas.height);
  c.setTransform(size,0,0,size,canvas.width/2,canvas.height/2);
  c.lineCap=c.lineJoin='round';
  const linear=(stops,x=-28,y=-41,u=33,v=39)=>{
    const gradient=c.createLinearGradient(x,y,u,v);
    for(const [at,color] of stops)gradient.addColorStop(at,color);
    return gradient;
  };
  const metal=linear([[0,dark],[.14,'#ffe9b6'],[.31,'#af7647'],[.43,'#fff6d8'],[.66,'#cfa065'],[.84,'#694456'],[1,'#e3b57c']]);
  const silver=linear([[0,'#2e435e'],[.23,'#bfd0dc'],[.43,'#f9edf2'],[.57,'#7289aa'],[.77,'#cad7e5'],[1,'#445677']]);
  const glaze=linear([[0,'#f4fcff'],[.19,shine],[.36,item.color],[.64,ink],[.77,item.trim],[1,dark]]);
  const painted=linear([[0,shine],[.29,item.color],[.71,ink],[1,dark]]);
  const fabric=linear([[0,shine],[.20,item.color],[.52,ink],[1,dark]],-25,-35,31,37);
  const lumber=linear([[0,'#f1bc86'],[.24,'#ae6f54'],[.57,dark],[.79,'#865753'],[1,'#473248']],-40,-22,35,36);
  const path=(d,fill=null,stroke=null,width=1)=>{
    const outline=typeof d==='string'?p2(d):d;
    if(fill){c.fillStyle=fill;c.fill(outline);}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(outline);}
  };
  const oval=(x,y,w,h,fill,stroke,width=1)=>{
    const d=new Path2D();d.ellipse(x,y,w,h,0,0,tau);path(d,fill,stroke,width);
  };
  const box=(x,y,w,h,r,fill,stroke,width=1)=>{
    const d=new Path2D();d.roundRect(x,y,w,h,r);path(d,fill,stroke,width);
  };
  const at=(x,y,scale,angle,draw)=>{
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore();
  };
  const clip=(d,draw)=>{c.save();c.clip(typeof d==='string'?p2(d):d);draw();c.restore();};
  const face=(d,fill)=>{path(d,fill,dark,1.9);path(d,null,'#fff5d441',.60);};
  const sparkle=(x,y,r,s='#fff5cf')=>{
    path(`M${x-r} ${y} Q${x-.8} ${y-.8} ${x} ${y-r} Q${x+.9} ${y-.8} ${x+r} ${y} Q${x+.9} ${y+.8} ${x} ${y+r} Q${x-.8} ${y+.8} ${x-r} ${y}Z`,s);
  };
  const shadow=c.createRadialGradient(0,40,0,0,40,35);
  shadow.addColorStop(0,dark+'4b');shadow.addColorStop(1,dark+'00');
  oval(0,40,45,7,shadow);
  return {c,ink,shine,secondary,dark,sigil,metal,silver,glaze,painted,fabric,lumber,path,face,oval,box,at,clip,sparkle,linear};
}

function emblem(p,name,stroke,fill=null){
  const {path,oval}=p;
  const symbols={
    kite:'M0 -21 L17 0 0 21 -17 0Z M0 -20 L0 21 M-17 0 L17 0',
    coral:'M0 21 C-3 10 1 4 0 -19 M-1 7 Q-16 0 -14 -12 M-6 2 L-20 -2 M2 -3 Q14 -6 15 -18 M7 -8 L20 -10',
    wave:'M-19 6 Q-9 -10 3 -8 Q9 -7 8 0 Q7 7 0 4 Q10 15 21 3 M-19 14 Q-9 10 0 15 Q10 19 19 11',
    leaf:'M-15 17 Q-26 -13 14 -21 Q23 15 -15 17Z M-18 20 L12 -14 M-9 8 L-13 -6 M0 -1 L13 3',
    anchor:'M0 -16 L0 19 M-11 -7 L11 -7 M-20 1 Q-16 20 0 19 Q17 19 20 1 M-22 6 L-20 1 -14 5 M22 6 L20 1 14 5',
    cap:'M-22 0 Q-18 -20 1 -22 Q17 -20 22 0 Q4 8 -22 0Z M-5 5 Q-8 12 -9 18 Q2 24 11 18 L7 4',
    bloom:'M0 -5 C-9 -28 19 -29 8 -4 C32 -16 35 13 9 10 C18 33 -10 34 -7 11 C-34 19 -35 -10 -10 -5 C-23 -29 5 -34 0 -5Z',
    peak:'M-22 15 L-5 -19 6 1 12 -8 23 15Z M-10 -9 L-5 -5 1 -9 M9 -2 L13 3 16 0',
    pulse:'M-23 4 L-11 4 -5 -12 4 12 10 -12 14 0 23 0 M-16 -19 L17 -19 M-16 18 L17 18',
    moon:'M12 -19 C-15 -27 -30 20 -1 22 Q14 22 20 10 C-2 17 -8 -9 12 -19Z'
  };
  path(symbols[name]??symbols.kite,fill,stroke,2.4);
  if(name==='anchor')oval(0,-18,4,4,null,stroke,2.2);
  if(name==='bloom'||name==='cap')oval(0,name==='cap'?-9:3,4,4,stroke);
}

function facets(p,body,points){
  const {path,face,glaze,clip,shine}=p;
  face(body,glaze);
  clip(body,()=>{
    points.forEach(([d,bright],i)=>path(d,bright?shine+'8b':'#24264648','#fff7db65',i%2?.65:1.04));
    path('M-34 -18 L38 12 M-27 -25 L23 -7',null,'#ffffff6b',.72);
  });
}

function stoneGroup(p,style){
  const {face,path,at,oval,clip,metal,lumber,shine,secondary,glaze,ink,dark,painted}=p;
  if(style==='pulse'){
    face('M-43 0 L-14 -34 44 -15 22 27 -21 38 -43 10Z',metal);
    face('M-43 0 L-14 -34 44 -15 21 23 -20 32Z',painted);
    face('M-37 0 L-12 -28 38 -13 17 20 -20 26Z',glaze);
    for(let n=0;n<6;n++){
      const x=-25+n*8,y=5+n*1.35;
      path(`M${x} ${y} l9 -7 5 -1 7 -9`,null,n%3?shine:'#f1eea0',1.65);
      oval(x,y,1.6,1.6,metal);
    }
    boxSocket(p,-1,-8);
    path('M-17 22 L19 11 29 -6',null,'#c4f4ffa8',.8);
    return;
  }
  if(style==='coral'){
    face('M-13 30 Q-21 7 -10 -16 L-12 -26 11 -29 10 -15 Q28 5 17 30 Q-1 39 -13 30Z',glaze);
    face('M-14 -28 L-13 -39 13 -39 14 -28Z',lumber);
    at(0,8,.69,.14,()=>emblem(p,'coral',shine));
    path('M-9 -15 Q-16 -4 -13 12 M-9 24 Q3 29 13 23',null,'#fff1c8b3',1.8);
    return;
  }
  if(style==='cap'){
    face('M-32 -19 L21 -27 37 -17 32 19 -15 34 -36 24Z',lumber);
    for(let i=0;i<7;i++){
      path(`M-28 ${-16+i*5} Q-4 ${-4+i*5} 32 ${-14+i*4.8}`,null,i%2?shine:secondary,4.2);
    }
    oval(-9,-17,21,8,metal,dark);
    oval(-10,-17,8,3,dark);
    path('M29 15 Q47 14 42 27 Q34 39 15 27',null,shine,2.1);
    return;
  }
  if(style==='bloom'){
    face('M-32 -21 L24 -32 40 -16 18 2 38 20 -10 37 -39 14 -22 -1Z',painted);
    face('M-32 -21 L24 -32 40 -16 -12 -3 -22 -1Z',glaze);
    path('M-14 -2 Q3 2 20 2 M-33 14 L-9 13 27 3 M-8 29 L16 20 35 20',null,shine,1.75);
    for(const [x,y] of [[5,-17],[-12,10],[13,19]])oval(x,y,3.8,4.6,metal);
    return;
  }
  if(style==='anchor'){
    oval(0,13,35,23,lumber,dark,1.8);
    oval(0,5,34,21,metal,dark,1.7);
    oval(0,5,28,16,glaze,dark,1.15);
    path('M-24 8 Q-9 -10 21 1 M-23 13 Q-1 -2 23 8',null,shine,1.05);
    face('M-8 11 L24 -34 Q28 -37 32 -33 L36 -28 3 14Z',lumber);
    face('M-18 14 L-9 7 5 14 -2 26Z',painted);
    return;
  }
  if(style==='leaf'){
    face('M-39 14 Q-32 -14 -3 -33 L10 -25 28 -21 37 2 28 24 3 38 -24 34Z',glaze);
    clip('M-39 14 Q-32 -14 -3 -33 L10 -25 28 -21 37 2 28 24 3 38 -24 34Z',()=>{
      path('M-25 16 C-9 6 -10 -13 12 -18 Q5 1 24 5 Q12 29 -15 27Z',secondary+'a7');
      path('M-25 16 Q1 13 18 -13 M-6 8 L-12 -4 M3 3 L16 12',null,dark+'9a',1.7);
    });
    path('M-31 13 Q-25 -9 -6 -22',null,'#fff4c2b9',2.2);
    return;
  }
  if(style==='moon'){
    face('M-44 19 Q-32 10 -21 9 L-10 5 0 -7 18 -13 Q26 -27 40 -25 L43 -16 Q34 -2 19 1 Q8 18 -11 23 L-27 31 -43 26Z',lumber);
    path('M-39 21 Q-24 19 -16 17 Q0 16 7 3 M8 10 Q22 -2 34 -9 M23 -9 L36 -18',null,'#f3bb948e',1.8);
    face('M-26 13 Q-33 -5 -17 -11 Q-9 -15 -10 -23 Q-5 -39 7 -30 L18 -15 Q28 -19 32 -8 Q38 3 26 9 Q26 20 18 24 Q10 26 5 18 Q2 10 -4 17 Q-15 28 -26 13Z',glaze);
    const amber=p.linear([[0,'#fff1c0'],[.27,'#edba57'],[.51,'#aa682e'],[.72,'#e1a953'],[1,'#603b59']]);
    face('M-23 13 Q-30 -3 -15 -10 Q-6 -15 -7 -23 Q-3 -33 6 -28 L16 -13 Q26 -16 29 -6 Q34 3 23 8 Q22 24 15 21 Q10 21 6 14 Q1 8 -5 16 Q-12 24 -23 13Z',amber);
    path('M-21 -1 Q-15 -8 -9 -7 M-3 -22 Q0 -29 6 -26 M12 11 Q18 18 19 13',null,'#fff6ceba',1.7);
    for(const [x,y,r] of [[-13,5,2.4],[2,-10,2.7],[21,-4,2.1],[-3,8,1.3]])oval(x,y,r,r*.75,secondary,dark,.72);
    return;
  }
  if(style==='peak'){
    face('M-44 12 L-29 -19 -3 -32 28 -22 43 -2 37 22 12 37 -25 32Z',lumber);
    face('M-33 13 L-14 -16 5 -23 28 -16 34 3 16 23 -8 29Z',glaze);
    for(const [x,y] of [[-21,17],[-7,-1],[17,-8],[13,18]])oval(x,y,4.4,2.8,secondary,dark,.72);
    path('M-40 12 L-23 5 -13 -14 5 -23 12 -15 30 -9 34 6',null,metal,2.5);
    return;
  }
  for(const [x,y,s,a] of [[-22,12,.57,-.31],[19,12,.60,.36],[-11,8,1.03,-.20],[11,-6,.90,.25]]){
    at(x,y,s,a,()=>facets(p,'M-17 21 L-20 -7 -8 -31 8 -26 16 -9 12 20Z',[
      ['M-8 -31 L1 -12 16 -9 8 -26Z',true],['M1 -12 L-5 22 -17 21 -20 -7Z',false],
      ['M1 -12 L16 -9 12 20 -5 22Z',true]
    ]));
  }
  oval(25,27,6,3,painted,ink);
}

function boxSocket({box,dark,silver,ink,path},x,y){
  box(x-8,y-5,16,10,2,dark,silver,1.12);
  for(let i=0;i<4;i++)path(`M${x-6+i*4} ${y-5} v-4 M${x-6+i*4} ${y+5} v4`,null,ink+'cd',1.6);
}

function trophy(p,style){
  const {path,face,oval,box,at,metal,silver,painted,lumber,glaze,shine,dark,secondary}=p;
  if(style==='pulse'){
    at(0,0,1,-.28,()=>{
      face('M-34 -23 L21 -23 34 -14 34 16 22 24 -34 24Z',silver);
      face('M-27 -20 L21 -20 29 -14 29 16 19 21 -27 21Z',painted);
      for(let i=0;i<8;i++){
        const x=-25+i*6.4;
        path(`M${x} -21 Q${x+17} 0 ${x} 23`,null,'#42304b',6.9);
        path(`M${x} -21 Q${x+17} 0 ${x} 23`,null,metal,5.3);
        path(`M${x} -17 Q${x+12} -3 ${x+6} 9`,null,'#fcebb4',.85);
      }
      oval(25,0,12,22,silver,dark,1.9);
      oval(26,0,8.5,15,dark,shine,1.35);
      oval(26,0,5,10,glaze);
      path('M-30 6 L-41 6 -44 19 -36 25 M28 -20 Q39 -30 45 -21',null,shine,2.55);
    });
    return;
  }
  if(style==='kite'){
    at(0,0,1,-.24,()=>{
      face('M-44 5 L-28 -8 33 -8 44 3 25 14 -23 14Z',metal);
      face('M-16 27 L-17 2 16 1 20 25Z',silver);
      face('M-38 -13 L-26 -24 27 -24 42 -10 25 -4 -25 -4Z',metal);
      for(const x of [-21,16])oval(x,20,5,4,dark,metal,1.3);
      path('M-30 -15 Q-16 -34 8 -24 Q24 -22 20 -3 Q14 8 -1 -4 Q-9 -8 -7 -21',null,'#675053',7.4);
      path('M-30 -15 Q-16 -34 8 -24 Q24 -22 20 -3 Q14 8 -1 -4 Q-9 -8 -7 -21',null,'#d7c698',4.6);
    });
    return;
  }
  if(style==='wave'){
    face('M-38 -19 L-20 -34 -3 -25 17 -32 40 -9 33 12 17 18 21 30 -2 35 -17 24 -35 29 -43 9Z',silver);
    face('M-28 -11 L-15 -22 -2 -17 14 -24 28 -10 19 12 6 16 -6 12 -21 19 -29 7Z',painted);
    at(0,0,.65,.25,()=>emblem(p,'wave',shine));
    for(const [x,y] of [[-30,-6],[29,-6],[12,26]])oval(x,y,3.8,3.8,dark,metal,1.1);
    return;
  }
  if(style==='bloom'){
    at(0,0,1,.48,()=>{
      face('M-14 -36 L14 -36 15 -23 10 -17 11 18 18 26 15 37 -15 37 -18 26 -11 18 -10 -16 -16 -23Z',lumber);
      for(let i=-5;i<6;i++)path(`M-13 ${i*3.4} Q0 ${i*3.4+5} 12 ${i*3.4+1}`,null,i%2?shine:secondary,2.3);
      oval(0,-26,13,4,metal,dark);
      oval(0,28,15,4,metal,dark);
      path('M6 4 Q39 -6 33 19 Q22 28 36 32',null,shine,1.8);
    });
    return;
  }
  if(style==='coral'||style==='cap'){
    face('M-40 13 C-37 -13 -23 -33 0 -34 C28 -34 40 -15 42 11 Q18 39 0 38 Q-22 39 -40 13Z',painted);
    face('M-33 10 Q-20 -13 0 -15 Q21 -14 34 11 Q15 30 0 31 Q-17 31 -33 10Z',lumber);
    for(let i=0;i<14;i++){
      const a=i/13*Math.PI, x=Math.cos(a)*33,y=9+Math.sin(a)*21;
      path(`M0 0 Q${(x*.69).toFixed(1)} 4 ${x.toFixed(1)} ${y.toFixed(1)}`,null,i%2?shine:secondary,1.8);
    }
    path('M-34 4 Q-18 -30 2 -29 Q21 -29 32 -14',null,'#fce4c68e',2.5);
    return;
  }
  if(style==='anchor'){
    for(const [x,y,a] of [[-14,4,-.23],[10,10,.34],[-3,-7,.14]])
      at(x,y,.8,a,()=>{
        face('M-22 -13 Q-16 -23 15 -22 Q26 -16 22 4 Q17 22 0 25 Q-18 18 -22 -13Z',metal);
        path('M-17 -12 Q0 -3 19 -14 M-15 -5 Q0 5 17 -6 M-11 4 Q0 13 13 3',null,dark+'8d',1.1);
      });
    return;
  }
  if(style==='leaf'){
    face('M-36 4 Q-31 -26 -7 -29 Q20 -24 34 0 Q37 30 0 40 Q-29 36 -36 4Z',lumber);
    face('M-27 4 Q-20 -16 -7 -22 Q13 -18 24 3 Q25 21 5 31 Q-20 28 -27 4Z',glaze);
    path('M-9 28 Q-16 5 -4 -17 M0 29 Q20 6 13 -11',null,dark,2.6);
    oval(-3,4,4,7,metal,dark,1.05);
    oval(9,8,3.6,5.8,metal,dark,1.05);
    return;
  }
  if(style==='moon'){
    face('M-33 25 L-22 4 -25 -5 -4 -16 9 -34 29 -39 36 -29 28 -10 14 1 11 15 -7 25 -19 38Z',lumber);
    face('M-31 22 L-18 3 -22 -5 -2 -15 12 -33 29 -38 33 -29 24 -11 10 -2 7 12 -10 22 -21 34Z',glaze);
    path('M-23 24 L-12 12 -15 8 -1 -3 1 -12 23 -30 M-19 18 L-6 15 6 3 M4 -9 L16 -10 23 -19',
      null,shine,1.8);
    path('M-17 30 L-4 23 9 15 13 3 28 -9',null,'#211d37bd',2);
    return;
  }
  facets(p,'M-41 27 L-21 -10 -10 -34 24 -26 39 -9 27 27 -14 37Z',[
    ['M-24 9 L-10 -29 12 -16 35 -5 7 5Z',true],
    ['M-24 9 L7 5 19 27 -14 34Z',false]
  ]);
  at(0,7,.6,.15,()=>emblem(p,style,metal));
}

function keepsake(p,style){
  const {face,path,oval,at,metal,silver,glaze,painted,shine,secondary,dark}=p;
  if(style==='kite'){
    face('M-13 -38 L33 -32 39 16 -12 32 -42 12 -27 -27Z',painted);
    path('M-13 -38 L-10 33 M-28 -26 L34 -30 M-22 26 Q-32 31 -29 41',null,metal,2.5);
    at(-2,-4,.59,-.34,()=>emblem(p,'kite',shine));
    path('M-29 2 L-14 3 M23 -20 L30 7',null,'#fff1cead',1.65);
    return;
  }
  if(style==='pulse'){
    face('M-39 25 L-39 -2 -28 -2 -28 -15 -16 -15 -16 -24 -6 -24 0 -37 6 -24 18 -24 18 -13 29 -13 29 -3 39 -3 39 25 21 36 -21 36Z',metal);
    face('M-34 22 L-34 2 -23 2 -23 -10 -11 -10 -11 -19 -3 -19 0 -29 3 -19 13 -19 13 -8 24 -8 24 2 34 2 34 22 20 30 -20 30Z',glaze);
    for(let i=0;i<5;i++){
      const x=-23+i*10,h=6+(i%3)*5;
      face(`M${x} 15 v-${h} l5 -2 v${h+2}Z`,i%2?secondary:shine);
    }
    at(0,-9,.30,0,()=>emblem(p,'pulse',shine));
    path('M-29 21 Q0 32 29 21 M-9 24 L9 24',null,'#eaf6ff',1.0);
    return;
  }
  const strap=style==='cap'||style==='peak'||style==='moon';
  if(strap){
    face('M-16 -37 L-2 -37 12 -17 25 -39 39 -34 23 -9 -8 -6Z',painted);
    path('M-11 -36 L0 -18 M26 -37 L14 -16',null,shine,2.7);
  }else{
    oval(0,-35,8.5,8,null,metal,4.5);
    oval(0,-35,5.1,5.1,null,dark,1.15);
  }
  const rim=style==='coral'||style==='leaf'?'M0 -30 Q31 -22 32 5 Q30 28 3 36 Q-31 27 -34 6 Q-31 -22 0 -30Z':
    'M0 -27 Q31 -27 32 5 Q31 34 0 36 Q-32 34 -33 5 Q-33 -27 0 -27Z';
  face(rim,metal);
  oval(0,4,26,26,glaze,dark,1.65);
  oval(0,4,22,22,painted,shine,.95);
  at(0,5,.80,.08,()=>emblem(p,style,shine));
  for(let i=0;i<9;i++){
    const a=i*tau/9;
    oval(Math.sin(a)*27,4+Math.cos(a)*27,1.7,1.7,shine,dark,.65);
  }
}

function fitting(p,item){
  const {path,face,at,oval,metal,silver,glaze,painted,dark,shine,secondary,sigil}=p;
  const city=sigil==='pulse';
  const base=city?'M-40 -9 L-25 -27 26 -27 42 -12 37 19 20 29 -24 29 -41 15Z':
    item.cut==='crest'?'M-31 -17 L0 -29 32 -17 26 11 0 35 -25 11Z':
      'M-36 2 Q-32 -27 0 -29 Q31 -27 37 2 Q31 31 0 32 Q-31 31 -36 2Z';
  face(base,city?silver:metal);
  if(city){
    face('M-30 -11 L-19 -19 20 -19 30 -11 26 12 17 19 -19 19 -28 11Z',painted);
    at(0,0,.93,0,()=>emblem(p,'pulse',shine));
    for(const x of [-33,33])oval(x,3,4.6,4.6,dark,shine,1.2);
    return;
  }
  path('M-26 9 Q-12 -21 0 -17 Q14 -20 27 10 Q17 25 0 20 Q-17 26 -26 9Z',glaze,dark,1.55);
  if(item.cut==='bells'){
    for(const [x,y] of [[-12,7],[12,8]]){
      oval(x,y+3,10,12,metal,dark,1.0);
      oval(x,y+11,11,3,shine,dark,1.05);
      oval(x,y+15,2.5,2.5,secondary);
    }
  }else if(item.cut==='pearl'){
    oval(0,2,13,13,glaze,shine,1.5);
    oval(-3,-2,4.1,3.6,'#fff7dd');
  }else at(0,2,.77,0,()=>emblem(p,sigil,shine));
  path('M-26 -2 Q-13 -25 2 -25 Q13 -25 24 -15',null,'#fffcecac',1.9);
}

function garment(p,item){
  const {path,face,oval,at,clip,fabric,metal,painted,silver,shine,secondary,dark,sigil}=p;
  const cape=item.cut==='cape',wrap=item.cut==='wraptop';
  const design=cape?'M-15 -39 L-29 -27 Q-37 -5 -48 32 Q-32 39 -16 38 Q4 43 47 33 Q36 10 29 -27 L15 -39 0 -24Z':
    wrap?'M-14 -36 L-29 -27 -45 6 -31 16 -24 6 -24 37 25 37 26 8 36 14 48 2 30 -28 14 -36 0 -19Z':
    'M-15 -38 L-31 -29 -48 5 -35 15 -24 3 -24 38 24 38 25 4 36 15 47 5 30 -28 16 -38 1 -22Z';
  face(design,fabric);
  clip(design,()=>{
    path('M-40 27 Q-16 13 -21 -34 L-28 -28 -52 35Z',dark+'61');
    path('M16 -34 Q12 -2 35 38 L48 37 Q33 -2 20 -36Z',secondary+'8b');
    path('M-36 30 Q-9 34 38 32 L47 36 Q0 44 -42 37Z',metal);
    path('M-30 -21 Q-34 5 -37 28 M25 -22 Q28 7 40 29 M-4 -12 Q-12 9 -7 35',null,'#fff6dd55',1.1);
    for(let i=0;i<9;i++){
      const x=-33+i*7.7;
      path(`M${x} 30 l3 -4 3 3`,null,i%2?shine:secondary,1.4);
    }
    for(let i=0;i<45;i++){
      const x=(i*41+item.mark%23)%91-46,y=(i*71)%82-41;
      oval(x,y,.46,.39,'#fff5dc44');
    }
  });
  face('M-15 -38 L0 -24 15 -38 11 -26 0 -15 -10 -26Z',painted);
  path(cape?'M-16 -35 L-1 -17 15 -35 M-1 -18 L-2 12':
    wrap?'M14 -35 L-14 8 13 33 M16 -32 L-4 3':
      'M-14 -32 L-2 -18 0 34 M16 -32 L4 -18 4 34',null,metal,2.3);
  if(!cape&&!wrap){
    path('M-20 9 Q-13 5 -7 8 L-10 18 Q-16 20 -21 17Z M21 9 Q14 5 8 8 L11 18 Q17 20 22 17Z',secondary+'66',shine,1.1);
  }
  at(cape?0:12,cape?-12:-5,.28,0,()=>emblem(p,sigil,shine));
  oval(cape?0:2,cape?-15:8,3.6,3.8,silver,dark,.74);
}

function furniture(p,item){
  const {face,path,oval,at,metal,silver,painted,lumber,glaze,fabric,dark,shine,sigil,secondary}=p;
  const urban=sigil==='pulse',construction=urban?silver:lumber;
  if(item.cut==='lantern'){
    face('M-24 25 L-9 19 -6 -2 6 -2 10 19 25 24 23 32 -20 37Z',construction);
    const flame=p.linear([[0,'#ffffe8'],[.32,shine],[.73,item.color],[1,dark]]);
    face('M-24 -28 L-16 -34 21 -31 27 -5 22 0 -26 0Z',flame);
    face('M-27 -30 L-10 -41 19 -36 27 -27 -3 -24Z',construction);
    for(const x of [-18,0,18])path(`M${x} -27 L${x+Math.sign(x)*2} -1`,null,construction,2.3);
    path('M-24 -4 L23 -3 M-15 22 L17 20',null,metal,2.1);
    at(3,-14,.30,0,()=>emblem(p,sigil,'#fff5da'));
    return;
  }
  if(item.cut==='cabinet'){
    for(const [x,y] of [[-31,20],[13,25],[30,18]])face(`M${x} ${y} l7 1 -2 12 -5 1Z`,construction);
    face('M-34 -25 L-13 -38 37 -29 19 -17Z',construction);
    face('M19 -17 L37 -29 36 20 19 32Z',urban?painted:lumber);
    face('M-34 -25 L19 -17 19 31 -33 24Z',painted);
    for(let i=0;i<3;i++){
      const y=-18+i*14;
      face(`M-29 ${y} l43 6 v11 l-43 -6Z`,construction);
      path(`M-25 ${y+4} l33 4`,null,shine,1.02);
      oval(-6,y+7,2.4,2.6,metal,dark,.85);
    }
    if(urban){
      path('M20 -14 L34 -24 33 17 20 26Z',null,secondary,2.7);
      path('M20 -14 L34 -24 33 17 20 26Z',null,'#f6c0ff',.85);
    }
    at(-5,-28,.24,.13,()=>emblem(p,sigil,shine));
    return;
  }
  if(item.cut==='display'){
    face('M-37 16 L-11 9 37 17 22 29 -34 24Z',construction);
    face('M-34 22 L-11 14 36 21 23 33 -32 28Z',painted);
    face('M-20 13 L-21 -28 15 -32 26 -22 27 18Z',construction);
    face('M-16 8 L-17 -23 14 -27 21 -19 22 12Z',glaze);
    at(1,-6,.55,-.13,()=>emblem(p,sigil,urban?shine:metal));
    path('M-15 8 L20 13 M-30 23 L20 29',null,secondary,1.38);
    return;
  }
  if(item.cut==='stool'){
    face('M-26 4 L-16 7 -23 34 -33 32Z',construction);
    face('M20 3 L29 1 34 26 25 30Z',construction);
    face('M-3 11 L9 11 7 38 -3 40Z',construction);
    path('M-23 26 L1 32 29 24',null,dark,2.3);
    face('M-35 -1 Q-33 12 -10 15 Q18 20 35 6 L35 -5 -33 -7Z',construction);
    face('M-34 -8 Q-29 -26 5 -26 Q33 -25 35 -8 Q36 4 15 9 Q-13 14 -33 2Z',fabric);
    path('M-28 -9 Q-21 -22 4 -22 Q26 -22 29 -12 M-24 1 Q-2 12 20 2',null,shine,1.25);
    at(2,-7,.42,-.19,()=>emblem(p,sigil,metal));
    return;
  }
  face('M-33 -10 L-25 -9 -27 28 -34 29Z',construction);
  face('M29 -15 L36 -16 34 19 27 23Z',construction);
  face('M14 -2 L22 -2 19 37 11 39Z',construction);
  face('M-31 16 L15 24 31 16 32 21 17 29 -31 21Z',construction);
  face('M-41 -17 L-13 -32 40 -21 20 -3 -38 -9Z',painted);
  face('M-39 -11 L20 -4 41 -21 41 -14 21 4 -38 -4Z',construction);
  path('M-32 -10 L17 -3 37 -20',null,shine,1.4);
  at(0,-18,.54,-.26,()=>emblem(p,sigil,metal));
}

export function paintRouteItem(canvas,item){
  const p=tools(canvas,item);
  if(!p)return;
  const {c,sigil,shine,sparkle}=p;
  if(item.role==='material')stoneGroup(p,sigil);
  else if(item.role==='trophy')trophy(p,sigil);
  else if(item.role==='ornament')keepsake(p,sigil);
  else if(item.role==='gear')fitting(p,item);
  else if(item.role==='clothing')garment(p,item);
  else furniture(p,item);
  if(item.role!=='furniture'||item.cut==='lantern'){
    sparkle(36,-31,3+item.mark%4);
    sparkle(-38,-13,2.8,shine);
    if(sigil==='pulse')sparkle(40,18,3.9,'#b0faff');
  }
  c.resetTransform();
}
