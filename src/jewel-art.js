import {jewelMetals,jewelStones,jewelsById} from './jewelry.js';
import {weddingJewel} from './vowbell-ring.js';

const tau=Math.PI*2;
const fanPath='M0,-18 C-3,-7 -13,6 -23,12 Q0,38 23,12 C13,6 3,-7 0,-18 Z';
const pearPath='M0,-25 C-7,-11 -17,-1 -17,11 A17,16 0 0,0 17,11 C17,-1 7,-11 0,-25 Z';
const cloverPath='M0,-16 C12,-30 29,-13 16,0 C30,12 12,29 0,16 C-12,29 -29,12 -16,0 C-29,-13 -12,-30 0,-16 Z';
const heartPath='M1,23 C-3,13 -28,5 -26,-10 C-25,-27 -8,-32 0,-18 C11,-31 27,-24 27,-9 C26,6 11,17 1,23 Z';
const marquisePath='M0,-22 Q24,0 0,22 Q-24,0 0,-22 Z';
const wingPath='M0,4 C-18,-1 -42,-27 -35,-34 C-30,-42 -13,-38 -4,-23 Z';
const hindwingPath='M0,4 C-15,0 -28,-12 -30,1 C-35,12 -16,31 -8,23 Q0,18 0,4 Z';
const caches=new Map();

export function paintJewel(canvas,jewel,motifOnly=false){
  const c=canvas.getContext('2d');
  if(!c||!jewel) return;
  const scale=Math.min(canvas.width/246,canvas.height/173);
  c.save();
  c.clearRect(0,0,canvas.width,canvas.height);
  c.translate(canvas.width/2,canvas.height/2);
  c.scale(scale,scale);
  c.lineCap=c.lineJoin='round';
  const metal=jewelMetals[jewel.metal];
  const stone=jewelStones[jewel.stone];
  const diamond=jewelStones.diamond;

  function gradient(y0,y1,stops){
    const g=c.createLinearGradient(-18,y0,21,y1);
    stops.forEach(([at,color])=>g.addColorStop(at,color));
    return g;
  }
  function metalColor(p=metal){
    return gradient(-39,40,[[0,p[1]],[.17,p[3]],[.29,p[4]],[.49,p[2]],[.66,p[3]],[.82,p[4]],[1,p[1]]]);
  }
  function path(shape){return typeof shape==='string'?new Path2D(shape):shape;}
  function oval(x,y,rx,ry,angle=0,start=0,end=tau){
    const shape=new Path2D();shape.ellipse(x,y,rx,ry,angle,start,end);return shape;
  }
  function fill(shape,color){
    c.fillStyle=color;c.fill(path(shape));
  }
  function line(shape,width,color){
    c.lineWidth=width;c.strokeStyle=color;c.stroke(path(shape));
  }
  function metalLine(shape,width=4,p=metal){
    line(shape,width+2.3,p[1]);line(shape,width,metalColor(p));line(shape,.55,p[4]+'aa');
  }
  function mountShape(shape){
    fill(shape,metalColor());line(shape,1.3,metal[1]);line(shape,.5,metal[4]+'bd');
  }
  function point(x,y,r,p=metal){
    const g=c.createRadialGradient(x-r*.32,y-r*.38,0,x,y,r*1.1);
    g.addColorStop(0,p[4]);g.addColorStop(.21,p[3]);g.addColorStop(.68,p[2]);g.addColorStop(1,p[1]);
    fill(oval(x,y,r,r),g);
  }
  function at(x,y,s,angle,draw){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);draw();c.restore();
  }
  function stud(x,y,r,p=diamond){
    point(x,y,r*1.22,metal);
    const shape='M0,-1 L.71,-.71 1,0 .71,.71 0,1 -.71,.71 -1,0 -.71,-.71Z';
    at(x,y,r,0,()=>{
      fill(shape,gradient(-1,1,[[0,p[3]],[.5,p[1]],[.75,p[3]],[1,p[2]]]));
      fill('M0,-1 L.71,-.71 .37,-.08 -.36,-.28Z',p[4]);
      fill('M1,0 L.71,.71 0,1 .37,-.08Z',p[3]);
      fill('M-.71,-.71 L-.36,-.28 -.14,.35 -1,0Z',p[2]);
      line('M-.36,-.28 L.37,-.08 -.14,.35Z',.06,p[4]+'b0');
    });
  }
  function stoneFill(shape,p=stone,rad=24,faceted=true){
    const s=path(shape);
    const g=c.createLinearGradient(-rad*.75,-rad,rad*.66,rad);
    [[0,p[2]],[.24,p[4]],[.42,p[2]],[.65,p[1]],[.87,p[2]],[1,p[3]]].forEach(([a,b])=>g.addColorStop(a,b));
    fill(s,g);
    c.save();c.clip(s);
    if(faceted){
      const triangles=[
        [[-1,-1],[-.25,-.6],[-.59,.23]], [[-.25,-.6],[.51,-.82],[.23,-.09]],
        [[.51,-.82],[1,.09],[.23,-.09]], [[-1,-.28],[-.59,.23],[-.2,.89]],
        [[-.59,.23],[.23,-.09],[-.2,.89]], [[.23,-.09],[1,.09],[.58,.81]],
        [[-.2,.89],[.58,.81],[.23,-.09]], [[.15,.42],[.96,1],[1,.09]]
      ];
      triangles.forEach((v,i)=>{
        const t=new Path2D();
        v.forEach(([x,y],j)=>j?t.lineTo(x*rad,y*rad):t.moveTo(x*rad,y*rad));t.closePath();
        fill(t,[p[3]+'56',p[4]+'9d',p[1]+'77',p[2]+'99',p[4]+'42',p[3]+'b1',p[2]+'66',p[1]+'55'][i]);
        line(t,.22,p[4]+'48');
      });
    }
    if(jewel.stone==='malachite'){
      for(let i=-5;i<6;i++) line('M-28,'+(i*4)+' Q-3,'+(i*5-15)+' 29,'+(i*4+10),1.6,i%2?p[1]+'82':p[4]+'4f');
    }
    if(jewel.stone==='opal'){
      for(let i=0;i<14;i++){
        const x=Math.sin(i*12.7)*rad,y=Math.sin(i*4.68)*rad;
        fill(oval(x,y,1.2+(i%3)*1.1,.55+(i%4)*.52,i),
          ['#fcebb4a8','#aa90ffc5','#6efcdbc9','#ff92b59d','#8ef4ffc7'][i%5]);
      }
    }
    c.restore();
  }
  function inset(shape,p=stone,rad=24,faceted=true,width=2.2){
    line(shape,width+2.8,metal[1]);stoneFill(shape,p,rad,faceted);
    line(shape,width,metalColor());line(shape,.42,metal[4]);
  }
  function row(n,points,draw){
    for(let i=0;i<n;i++){const [x,y,a=0]=points(n===1?.5:i/(n-1));draw(x,y,a,i);}
  }
  function rim(rx,ry,x=0,y=0,start=0,end=tau){
    return t=>{const a=start+t*(end-start);return [x+rx*Math.cos(a),y+ry*Math.sin(a),a];};
  }
  function glint(x,y,r){
    c.save();c.translate(x,y);
    const g=c.createRadialGradient(0,0,0,0,0,r*1.6);
    g.addColorStop(0,'#fff9d9a8');g.addColorStop(1,'#ffeeaa00');
    fill(oval(0,0,r*1.6,r*1.6),g);
    const star='M0,-'+r+' Q.75,-.7 '+r*.7+',0 Q.75,.65 0,'+r+' Q-.75,.65 -'+r*.7+',0 Q-.75,-.7 0,-'+r+'Z';
    fill(star,'#ffffe9e9');c.restore();
  }

  const motifs={
    snowflake(){
      for(let arm=0;arm<6;arm++) at(0,0,1,arm*tau/6,()=>{
        metalLine('M0,0 V-30 M0,-17 L-7,-24 M0,-17 L7,-24',3.4);
        stud(0,-29,2.4,diamond);
      });
      stud(0,0,6,diamond);
    },
    holly(){
      for(const s of [-1,1]) at(s*8,-6,.90,s*.78,()=>{
        inset('M0,21 L-11,9 -8,1 -15,-8 -8,-12 0,-25 8,-12 15,-8 8,1 11,9Z',jewelStones.emerald,22,true,1.2);
        metalLine('M0,15 V-19',1.25);
      });
      for(const x of [-7,7])stud(x,10,5.6,stone);
      stud(0,18,5.9,stone);
    },
    candycane(){
      const hook='M-10,23 V-11 C-10,-33 20,-34 20,-12';
      metalLine(hook,10);
      line(hook,5.3,stone[2]);
      for(const y of [-12,0,12,22])line('M-13,'+y+' l6,-4',2.4,diamond[3]);
      line('M-4,-23 l5,4 M7,-26 l0,5 M16,-23 l-4,4 M20,-16 l-4,2',2.2,diamond[3]);
    },
    wreath(){
      metalLine(oval(0,0,22,22,0),4.4);
      for(let i=0;i<14;i++){
        const a=i*tau/14;
        at(22*Math.cos(a),22*Math.sin(a),.34,a+.65,()=>inset(pearPath,stone,23,true,2.15));
        if(i%3===0)stud(17*Math.cos(a),17*Math.sin(a),2.5,jewelStones.ruby);
      }
      metalLine('M0,20 Q-18,9 -13,22 Q-9,28 0,20 Q15,11 13,21 Q9,28 0,20 L-7,30 M0,20 L7,30',2.25);
    },
    sleighbell(){
      mountShape('M-20,12 Q-12,7 -12,-7 A12,12 0 0 1 12,-7 Q12,7 20,12 Q0,23 -20,12Z');
      metalLine('M-14,4 Q0,12 14,4 M-16,12 Q0,17 16,12',1.75);
      stud(0,-9,4.6,stone);
      stud(0,20,3.8,stone);
      metalLine(oval(0,-21,5,5,0),2.2);
    },
    winterstar(){
      inset('M0,-33 5,-8 21,-19 12,-4 29,0 12,5 20,17 5,11 0,33 -5,11 -20,17 -12,5 -29,0 -12,-4 -21,-19 -5,-8Z',stone,31);
      stud(0,0,6,diamond);
    },
    bauble(){
      inset(oval(0,4,20,22,0),stone,21);
      mountShape('M-8,-21 H8 L7,-15 H-7Z');
      metalLine('M-18,-1 Q0,6 18,-1 M-18,9 Q0,18 18,9',1.65);
      for(const x of [-9,0,9]) stud(x,7-Math.abs(x)*.2,2.4,diamond);
    },
    mistletoe(){
      metalLine('M0,-24 Q-4,-5 -18,17 M0,-24 Q4,-5 18,17',2.8);
      for(const s of [-1,1]) at(s*15,2,.75,s*.75,()=>inset(pearPath,jewelStones.malachite,23,false,1.2));
      for(const x of [-7,7])stud(x,9,5.9,stone);
      stud(0,17,6.1,stone);
    },
    fan(){
      inset(fanPath,stone,29,true,2.4);
      const rays=[[-17,16],[-10,22],[0,26],[10,22],[17,16]];
      rays.forEach(([x,y],i)=>{
        line('M0,-14 Q'+(x*.47)+','+(y*.35)+' '+x+','+y,.65,metal[4]+'a8');
        if(i%2===0) stud(x,y,1.24);
      });
      const edge='M-23,12 Q0,38 23,12';
      metalLine(edge,2.1);
      row(11,t=>{const x=(t-.5)*43;return [x,25-14*(x/22)**2];},(x,y)=>stud(x,y,1.26));
      stud(0,-16,2.1);
    },
    clover(){
      inset(cloverPath,stone,24,false,3);
      row(44,t=>{const a=t*tau,r=21.55+2.9*Math.cos(a*4);return [r*Math.cos(a),r*Math.sin(a)];},(x,y)=>point(x,y,1.48));
      if(jewel.stone==='diamond')stud(0,0,4.7);
    },
    aigrette(){
      const frame='M-33,7 Q-14,4 0,-29 Q14,4 33,7 Q14,9 0,27 Q-14,9 -33,7Z';
      metalLine(frame,3.8);
      at(0,0,.7,0,()=>inset(pearPath,stone,26));
      for(const side of [-1,1]) for(let i=0;i<6;i++){
        const t=i/5;stud(side*(6+24*t),-20+27*t,1.22+(1-t)*.52);
      }
      stud(0,26,2.5);
    },
    butterfly(){
      for(const direction of [-1,1]){
        c.save();c.scale(direction,1);
        inset(wingPath,stone,33,true,2.2);
        inset(hindwingPath,stone,30,true,2);
        line('M-3,1 Q-16,-16 -29,-29 M-4,9 Q-15,4 -23,8',.8,metal[4]+'c3');
        row(6,t=>[-7-t*24,-16-18*Math.sin(t*1.57)],(x,y)=>stud(x,y,1.3));
        metalLine('M0,-7 Q-5,-24 -13,-28',.8);
        c.restore();
      }
      metalLine('M0,-12 Q-2,1 0,19',3);
      stud(0,-10,2.5);point(0,-14,2);
    },
    serpent(){
      const body='M-23,20 C-48,-4 4,-39 25,-23 C49,-4 21,35 -7,24 C-21,16 -11,2 9,-3';
      metalLine(body,9);
      row(19,rim(20,20),(x,y)=>point(x,y,1.1));
      at(14,-4,.64,1.03,()=>{
        inset('M0,-25 Q12,-18 17,-7 L14,11 0,24 -14,11 -17,-7 Q-12,-18 0,-25Z',stone,24);
        stud(-8,-7,2.6);stud(8,-7,2.6);
      });
    },
    lotus(){
      for(const i of [-3,-2,-1,0,1,2,3]){
        const a=i*.38;
        at(Math.sin(a)*16,Math.abs(i)*2,1-Math.abs(i)*.07,a,()=>{
          inset(marquisePath,i%2?stone:diamond,23,true,1.7);
          for(let j=0;j<4;j++)stud(0,-15+j*8,1.31);
        });
      }
      at(0,15,.53,Math.PI,()=>inset(marquisePath,stone,22));
      stud(0,13,3.8);
    },
    panther(){
      for(const side of [-1,1]){
        at(side*17,-16,1,side*.31,()=>{mountShape(oval(0,0,9,10));fill(oval(0,0,5,6),'#39243a');});
      }
      const head='M-21,-16 Q0,-28 21,-16 L26,-1 18,16 6,24 -6,24 -18,16 -26,-1Z';
      mountShape(head);
      const spots=[[-14,-11],[-20,0],[-13,7],[-8,-16],[0,-19],[8,-16],[14,-11],[20,0],[13,7],[0,3]];
      spots.forEach(([x,y],i)=>{fill(oval(x,y,2.5,1.6,i*.9),jewelStones.onyx[1]);if(i%2)stud(x-1,y-2,1.15);});
      for(const s of [-1,1]) at(s*10,-3,.43,s*.45,()=>inset(marquisePath,stone,22,true,1.8));
      fill('M-7,9 Q0,7 7,9 L0,15Z','#301b2c');metalLine('M-14,15 Q-8,20 0,17 Q8,20 14,15',1.25);
    },
    rose(){
      for(let i=0;i<6;i++){
        const a=i*tau/6+.18;
        at(Math.sin(a)*13,-Math.cos(a)*13,.78,a,()=>{
          inset('M0,11 C-28,-5 -18,-29 0,-20 C21,-30 27,-4 0,11Z',stone,23,false,1.25);
          line('M0,7 Q-8,-2 -12,-15',.72,stone[4]+'90');
        });
      }
      point(0,0,7.5);row(7,rim(6,6),(x,y)=>stud(x,y,1.45));stud(0,0,3.8);
    },
    heart(){
      metalLine(heartPath,5.4);
      row(8,t=>[26-t*8,-10+t*20],(x,y)=>stud(x,y,1.3));
      stud(6,23,4,stone);
    },
    nail(){
      metalLine(oval(0,0,24,20,-.26,.35,tau-.16),5.4);
      at(22,-6,1,-.24,()=>mountShape('M-4,-2 Q7,-6 17,-1 L17,2 -4,3Z'));
      mountShape(oval(21,8,7.5,4.4,-.23));
      row(4,t=>[16+t*9,8-t*2],(x,y)=>stud(x,y,1.35));
    },
    pearl(){
      row(17,rim(21,21,0,0,0,tau-.37),(x,y,a,i)=>point(x,y,i%3===0?5.4:4.15,i%3===0?stone:metal));
    },
    zip(){
      metalLine('M-21,-22 Q-13,-15 0,4 Q13,-15 21,-22',2.5);
      for(const s of [-1,1]){
        row(8,t=>[s*(20-18*t),-22+26*t],(x,y)=>{stud(x,y,2,stone);line('M'+x+','+y+' l'+(-s*4)+',2',1.35,metal[3]);});
      }
      at(0,7,.38,0,()=>inset(pearPath,stone,21));
      for(let i=-3;i<=3;i++) metalLine('M'+(i*.8)+',12 Q'+(i*2)+',17 '+(i*2.7)+','+(27-Math.abs(i)*1.4),1.5);
    },
    trinity(){
      const p=[jewelMetals.gold,jewelMetals.platinum,jewelMetals.rose];
      for(let i=0;i<3;i++) metalLine(oval(0,0,14.7,27,i*tau/3),5.3,p[i]);
      metalLine(oval(0,0,14.7,27,0,-1.85,-.56),5.3,p[0]);stud(8,-25,1.7);
    },
    screw(){
      mountShape(oval(0,0,24,24));line(oval(0,0,19,19),1.1,metal[1]);
      at(0,0,1,-.44,()=>{line('M-17,0H17',4.7,metal[1]);line('M-16,-1H16',.85,metal[4]);});
      if(jewel.stone!=='gold')stud(0,0,5,stone);
    },
    gauge(){
      metalLine(oval(-10,-5,13,20,-.8),6.4);metalLine(oval(10,6,13,20,.89),6.4);
      for(let i=0;i<5;i++)stud(17-i*2.4,13+i*2.15,1.46);
    },
    honeycomb(){
      const hex='M0,-12 10.4,-6 10.4,6 0,12 -10.4,6 -10.4,-6Z';
      [[-11,-9],[11,-9],[0,9],[-22,9],[22,9],[0,-27],[0,27]].forEach(([x,y],i)=>
        at(x,y,i>2?.7:1,0,()=>inset(hex,i===2?stone:diamond,12,true,1.8)));
    },
    frivole(){
      for(let i=0;i<3;i++)at(0,0,1,i*tau/3,()=>{
        mountShape('M0,2 C-9,-6 -28,-19 -17,-29 Q-6,-37 0,-25 Q8,-37 18,-28 C29,-18 9,-6 0,2Z');
        line('M0,-4 Q-7,-14 -12,-24',.9,metal[4]);
      });
      stud(-5,1,3.2,stone);stud(4,1,3.2,stone);stud(0,-7,3.1,stone);
    },
    spiral(){
      for(let i=0;i<5;i++){
        const colored=[jewelMetals.rose,jewelMetals.gold,jewelMetals.platinum][i%3];
        metalLine(oval(0,i*5-10,23,12,-.16),3.7,jewel.metal==='tricolor'?colored:metal);
      }
      for(let i=0;i<7;i++)point(-14+i*4.5,20-Math.abs(3-i)*.8,1.2);
    },
    lock(){
      metalLine(oval(0,-9,15,16,.21,Math.PI*.78,Math.PI*2.2),5.1);
      mountShape('M-21,0 Q0,-8 21,0 L20,15 Q12,28 0,28 Q-16,26 -21,15Z');
      line('M-16,5 Q0,-2 16,5',1,metal[4]);stud(0,12,5,stone);
      fill('M-2,16 L2,16 3,21 -3,21Z',metal[1]);
    },
    knot(){
      metalLine('M-32,14 C-10,5 12,-37 25,-17 C38,2 4,21 -16,16 C-38,10 -26,-22 -10,-13 C6,-6 8,15 32,18',5.2);
      metalLine('M-11,13 Q1,1 7,-6',5.2);
      row(6,t=>[14+12*t,-23+11*t],(x,y)=>stud(x,y,1.7,stone));
    },
    feather(){
      inset('M-24,24 Q-19,-7 3,-20 Q19,-30 32,-30 Q24,-4 -1,14 Q-15,25 -24,24Z',stone,32,true,2);
      metalLine('M-31,31 Q-15,9 27,-27',1.55);
      for(let i=0;i<9;i++){
        const x=-19+i*4.6,y=17-i*4;
        line('M'+x+','+y+' q-5,-7 0,-12 M'+x+','+y+' q8,3 12,-1',.8,metal[4]);
        if(i%2===0)stud(x,y,1.6);
      }
    },
    bird(){
      at(0,14,1.05,.14,()=>inset('M-23,-11 -10,-20 15,-18 25,-5 19,15 -11,19 -23,10Z',stone,28,true,1.75));
      const body='M-29,-13 Q-20,-13 -14,-16 Q-6,-37 7,-37 Q15,-37 20,-29 L28,-28 18,-25 Q16,-7 3,-8 L-5,-1 -8,-5 -15,-4Z';
      mountShape(body);
      inset('M-16,-14 Q-6,-28 10,-23 Q6,-14 -14,-10Z',diamond,22,true,1.15);
      stud(13,-31,2.05,jewelStones.onyx);metalLine('M0,-8 L-1,-3 M5,-8 L6,-3',1.4);
      for(let i=0;i<4;i++)stud(-14+i*5,-17-i%2*4,1.3);
    },
    cross(){
      for(const a of [-.7,.7])at(0,0,1,a,()=>{
        metalLine('M0,-22 Q-5,0 0,22',4.5);
        for(let i=0;i<8;i++)point(-3*Math.sin(i/7*Math.PI),-19+i*5.5,1.28);
      });
      [[-16,0],[16,0],[0,-22],[0,22]].forEach(([x,y])=>stud(x,y,3.7,stone));
    },
    key(){
      metalLine('M0,-6 L0,29 10,29 10,23 5,23 5,18 11,18',3.3);
      mountShape('M-17,-14 -17,-27 -9,-21 0,-32 9,-21 17,-27 17,-14 Q0,-3 -17,-14Z');
      stud(0,-20,6,stone);stud(-12,-19,2);stud(12,-19,2);metalLine('M-11,-11H11',2);
    },
    starfish(){
      const a=new Path2D();
      for(let i=0;i<5;i++){
        const angle=i*tau/5-1.42,next=angle+tau/5;
        const x=29*Math.cos(angle),y=29*Math.sin(angle);
        if(i===0)a.moveTo(x,y);
        const mid=(angle+next)*.5;
        a.quadraticCurveTo(8*Math.cos(mid),8*Math.sin(mid),29*Math.cos(next),29*Math.sin(next));
      }
      a.closePath();inset(a,stone,29,true,2.1);stud(0,0,3.6);
      for(let i=0;i<5;i++)for(let r=9;r<25;r+=5)stud(r*Math.cos(i*tau/5-1.42),r*Math.sin(i*tau/5-1.42),1.27);
    },
    cabochon(){
      const ovalFace=oval(0,0,23,19,-.27);
      inset(ovalFace,stone,24,false,5);
      const glow=c.createRadialGradient(-10,-9,1,-8,-7,32);
      glow.addColorStop(0,stone[4]);glow.addColorStop(.23,stone[3]+'d9');glow.addColorStop(.59,stone[2]+'56');glow.addColorStop(1,stone[1]+'16');
      fill(ovalFace,glow);line(oval(-8,-5,13,9,-.35,3.7,5.1),1.3,stone[4]+'b0');
    },
    pique(){
      for(let i=0;i<5;i++){
        const x=(i-2)*9;
        at(x,(i%2)*2,1,0,()=>{
          const spike='M0,-17 6,-2 0,14 -6,-2Z';
          mountShape(spike);fill('M0,-17 0,-2 6,-2Z',metal[4]);
          fill('M0,-2 0,14 -6,-2Z',metal[1]);stud(0,19,1.65,stone);
        });
      }
    },
    ribbon(){
      metalLine('M-24,-18 Q0,-18 20,14 M23,-18 Q3,-17 -23,14',6.2);
      metalLine('M23,-18 Q8,-17 -5,-3',6.2);
      row(5,t=>[22-17*t,-18+8*t],(x,y)=>stud(x,y,1.45));
      stud(0,-4,4.2,stone);
    },
    vowblossom(){
      for(let i=0;i<5;i++){
        const a=i*tau/5;
        at(Math.sin(a)*13,-Math.cos(a)*13,.59,a,()=>{
          inset('M0,-21 Q17,-21 15,-7 Q13,3 0,14 Q-13,3 -15,-7 Q-17,-21 0,-21Z',i%2===0?stone:jewelStones.opal,20,true,1.9);
          line('M-7,-11 L0,-16 L7,-11',.6,metal[4]);
        });
        const offset=a+tau/10;
        point(Math.sin(offset)*20,-Math.cos(offset)*20,1.8);
      }
      stud(0,0,9.3,stone);
      glint(3,-4,4.6);
    }
  };

  function facing(x,y,s,angle=0){at(x,y,s,angle,motifs[jewel.motif]);}
  if(motifOnly){
    facing(0,0,1.8);
    c.restore();
    return;
  }
  const chainBow=t=>{const x=(t-.5)*216;return [x,26-85*(Math.abs(x)/108)**1.62,Math.atan2(-230*(t-.5),144)];};
  function links(count,points,width=3,bold=false){
    row(count,points,(x,y,a,i)=>{
      const link=oval(x,y,width*(bold?1.52:1.04),width*(i%2?.42:.69),a);
      line(link,bold?3.2:1.22,metal[1]);
      line(link,bold?1.9:.72,i%3?metal[3]:metal[4]);
    });
  }
  function studs(count,points,r,p=diamond){row(count,points,(x,y)=>stud(x,y,r,p));}

  if(jewel.id===weddingJewel.id){
    at(0,5,1.11,-.16,()=>{
      const pearl=jewelMetals.platinum;
      metalLine(oval(0,14,57,31,0),9.2);
      metalLine(oval(0,7,59,32,0),8.6);
      metalLine(oval(0,11,57,31,0,.03,Math.PI*.98),3.7,pearl);
      metalLine('M-58,7 C-58,-13 -35,-24 -20,-27 M58,7 C58,-13 35,-24 20,-27',4.4);
      for(const side of [-1,1]){
        metalLine(`M${side*56},9 Q${side*45},-5 ${side*23},-12 M${side*48},10 Q${side*42},4 ${side*27},-2`,2.5);
        row(7,t=>[side*(25+31*t),-22+21*t*t],(x,y,a,i)=>stud(x,y,2.4-i*.19));
        row(4,t=>[side*(28+22*t),3+5*t],(x,y)=>point(x,y,1.24,pearl));
        at(side*43,-1,.22,side*.6,()=>inset(marquisePath,jewelStones.pearl,24,true,2.2));
      }
      metalLine('M-20,-26 Q0,-39 20,-26 M-22,-14 Q0,-27 22,-14',4);
      facing(0,-29,1.11);
      glint(-43,-14,5.6);glint(37,34,4.4);glint(53,5,6.6);
    });
  }else if(jewel.kind==='earrings'){
    for(const s of [-1,1]){
      const x=s*48,y=s===1?10:-7;
      at(x,y,.99,s*.095,()=>{
        if(jewel.mount==='stud'){
          mountShape(oval(0,3,14,13,-.25));facing(0,0,1.13,s*.08);
        }else if(jewel.mount==='hoop'){
          metalLine(oval(0,0,24,34,-s*.44,.2,tau-.22),5.7);
          studs(10,rim(24,34,0,0,.53,2.5),1.6);
          facing(0,11,.57,s*.22);
        }else{
          const lavish=jewel.mount==='chandelier';
          const fan=jewel.motif==='fan';
          metalLine(oval(0,-48,5,7,s*.2),2.6);
          if(fan){
            at(0,-42,.49,0,()=>{inset(fanPath,diamond,28,true,2.35);stud(0,13,3.6);});
            metalLine('M0,-28 V-19',2.25);stud(0,-27,2);
            facing(0,7,1.17);
          }else{
            stud(0,-40,lavish?7:4.6,lavish?diamond:stone);
            metalLine(lavish?'M0,-34 Q-12,-21 0,-12 Q12,-21 0,-34Z':'M0,-34L0,-18',2.4);
            facing(0,lavish?8:4,lavish?.84:.88);
            if(lavish)for(const d of [-1,0,1]){
              const x=d*12,y=49-Math.abs(d)*8;
              metalLine('M'+x+',24 V'+y,1.35);at(x,y,.24,0,()=>inset(pearPath,stone,23));
            }
          }
        }
      });
    }
  }else if(jewel.kind==='necklace'){
    const type=jewel.mount;
    if(type==='torque'){
      metalLine('M-111,-59 C-101,11 -57,46 -5,42 C24,41 48,33 55,22 M111,-59 C105,-13 82,13 60,14',9);
      facing(66,19,.78,-1.13);facing(-30,43,.49,.5);
    }else{
      const strong=type==='chain';
      links(strong?26:53,chainBow,strong?5.8:2.6,strong);
      if(type==='bib'){
        links(45,t=>{const [x,y,a]=chainBow(t);return [x*.9,y+8,a];},2.4);
        for(let i=-3;i<=3;i++){
          const [x,y]=chainBow(.5+i*.102);
          facing(x,y+5,.85-Math.abs(i)*.128,i*.21);
          if(i)stud(x,y+21,2.4,stone);
        }
      }else if(type==='y'){
        metalLine('M0,19 Q5,43 -5,58',2.1);
        facing(0,29,jewel.motif==='zip'?.99:.67);
        if(jewel.motif!=='zip')at(-6,61,.38,-.1,()=>inset(pearPath,stone,23));
      }else if(strong){
        facing(0,26,.76,-.22);
      }else{
        metalLine(oval(0,31,3.7,6,0),2.4);
        facing(0,58,jewel.motif==='key'?.65:.77);
      }
    }
  }else if(jewel.kind==='ring'){
    const shallow=jewel.mount==='stack', signet=jewel.mount==='signet';
    const tilt=-.16;
    const ring=oval(1,9,shallow?51:45,29,tilt);
    metalLine(ring,signet?12:9);
    if(shallow){
      metalLine(oval(1,23,51,29,tilt),7);
      if(jewel.motif==='screw'||jewel.motif==='spiral')metalLine(oval(1,31,47,24,tilt),5);
    }
    if(jewel.mount==='bypass'){
      facing(-19,-11,.81,-.38);facing(18,-29,.61,.52);
    }else{
      if(jewel.mount==='wrap') metalLine('M-43,21 Q-65,-13 -21,-36 Q22,-54 45,-23',7);
      if(jewel.mount==='crown') studs(17,rim(44,28,1,9,3.3,6.04),2.1);
      if(jewel.mount==='shoulders'||jewel.mount==='wrap')for(const s of [-1,1]){
        if(jewel.motif==='panther'){
          for(let i=0;i<5;i++){
            const x=s*(25+i*4.5), y=-29+i*3;
            fill(oval(x,y,2.1,1.35,s*.57),jewelStones.onyx[1]);
            if(i%2===0)stud(x,y-3,1.12);
          }
        }else facing(s*32,-13,.47,s*.81);
        studs(5,t=>[s*(46-10*t),5-14*t],1.2);
      }
      if(shallow&&jewel.motif==='trinity')facing(0,-9,1.63,.65);
      else facing(0,signet?-17:-21,shallow?1.02:1.13,-.12);
      if(shallow&&jewel.motif==='cross')for(const x of [-36,36]) facing(x,-16,.56,0);
    }
  }else if(jewel.kind==='bracelet'){
    if(jewel.mount==='stations'||jewel.mount==='links'||jewel.mount==='tassel'){
      const bow=t=>{const x=(t-.5)*199;return [x,14-46*(x/100)**2,-.55*(t-.5)];};
      links(jewel.mount==='links'?24:45,bow,jewel.mount==='links'?5.3:2.9,jewel.mount==='links');
      row(jewel.mount==='tassel'?3:5,t=>bow(t*.82+.09),(x,y,a)=>{
        facing(x,y, jewel.mount==='tassel'?.59:.71,a);
        if(jewel.mount==='tassel') at(x,y+26,.25,0,()=>inset(pearPath,stone));
      });
    }else{
      const turn=-.12;
      const shape=oval(0,0,78,35,turn,jewel.mount==='coil'?.18:0,jewel.mount==='coil'?tau-.3:tau);
      metalLine(shape,jewel.mount==='bangle'?10:7.6);
      metalLine(oval(0,12,77,32,turn,.04,Math.PI*.96),4.4);
      if(jewel.mount==='coil'&&jewel.motif==='serpent'){
        const segments='M-76,2 C-70,-50 49,-54 76,-14 C99,21 32,47 -22,40 C-56,35 -56,17 -33,10';
        metalLine(segments,8.8);
        const scales=t=>{
          const a=.1+t*5.6;
          return [76*Math.cos(a)-4*Math.sin(a),35*Math.sin(a)+2-6*Math.cos(a),Math.atan2(35*Math.cos(a),-76*Math.sin(a))];
        };
        row(28,scales,(x,y,a,i)=>at(x,y,1,a,()=>{
          const plate='M-3.7,-5.4 2.8,-5.2 4.8,0 2.8,5.2 -3.7,5.4 -1.6,0Z';
          mountShape(plate);
          if(i%6===0)inset('M-1.6,-3 1.9,-2.8 3.2,0 1.9,2.8 -1.6,3 -.4,0Z',stone,7,true,1);
          else if(i%2===0)stud(1.2,0,1.1);
        }));
        at(-27,8,.75,.98,()=>{
          inset('M0,-23 14,-13 18,1 9,17 0,23 -9,17 -18,1 -14,-13Z',stone,22,true,3);
          stud(-8,-9,2.1,diamond);stud(8,-9,2.1,diamond);
        });
      }else if(jewel.mount==='coil'){
        metalLine('M-71,-9 C-19,-77 93,-30 55,13 Q43,32 7,28 C-24,24 -39,37 -8,52',8);
        for(let i=0;i<14;i++){
          const a=i/13*2.8+.16;at(Math.cos(a)*72,Math.sin(a)*32,1,a,()=>mountShape('M-3,-5 0,-2 3,-5 3,5 0,8 -3,5Z'));
        }
        facing(-2,44,.84,-1.21);facing(53,16,.98,.85);
      }else{
        const repeat=['screw','pearl','honeycomb','pique','cross','trinity'].includes(jewel.motif);
        if(repeat) row(5,rim(72,34,0,1,.43,2.71),(x,y,a)=>facing(x,y,.48,a-1.57));
        else facing(5,28,1.1,-.08);
        studs(10,rim(75,31,0,0,3.6,5.82),1.4);
      }
    }
  }else if(jewel.kind==='brooch'){
    metalLine('M-53,28 Q17,-15 54,-20 L51,-14',2.1);
    if(jewel.motif==='feather'||jewel.motif==='key') facing(0,0,1.7,-.49);
    else facing(0,4,jewel.motif==='butterfly'?1.68:1.53,-.12);
  }else if(jewel.kind==='tiara'){
    const wreath=jewel.mount==='wreath';
    const arc=t=>{const x=(t-.5)*206;return [x,27-20*(x/103)**2,-1.04*(t-.5)];};
    metalLine('M-103,10 Q0,57 103,10 M-100,4 Q0,45 100,4',3.4);
    studs(38,arc,1.61);
    for(let i=-4;i<=4;i++){
      const n=Math.abs(i),x=i*22,h=(4-n)*(wreath?9:13)+10;
      const tip=25-h;
      metalLine('M'+(x-12)+',22 Q'+x+',12 '+x+','+tip+' Q'+x+',12 '+(x+12)+',22',1.45);
      facing(x,tip,(wreath?.64:.81)-n*.097,i*.21);
      at(x,17,.29,i*.1,()=>inset(pearPath,diamond,25));
    }
  }else if(jewel.kind==='comb'){
    metalLine('M-72,1 Q0,27 72,1',5.1);
    for(let i=-5;i<=5;i++){
      const x=i*12;
      metalLine('M'+x+','+(14-1.8*Math.abs(i))+' q'+(-i*.8)+',19 '+(-i*2.2)+','+(41-Math.abs(i)*2.8),2.4);
    }
    for(let i=-2;i<=2;i++){
      facing(i*25,-10-Math.abs(i)*5,.86-Math.abs(i)*.12,i*.33);
      stud(i*25,11-Math.abs(i)*2,2);
    }
  }
  const shines={
    earrings:[[-55,-35],[64,24],[-30,20]],necklace:[[-73,-17],[13,49],[70,-8]],ring:[[-38,3],[16,-26],[35,14]],
    bracelet:[[-63,-14],[40,29],[71,4]],brooch:[[-26,-9],[35,-24],[13,29]],tiara:[[-25,-24],[12,-42],[56,13]],comb:[[-40,-12],[4,-23],[32,5]]
  };
  shines[jewel.kind].forEach(([x,y],i)=>glint(x,y,[4.7,5.9,2.8][i]));
  c.restore();
}

export function paintJewels(container){
  container.querySelectorAll('canvas[data-jewel-art]').forEach(canvas=>{
    const id=canvas.dataset.jewelArt;
    const jewel=id===weddingJewel.id?weddingJewel:jewelsById[id];
    if(!jewel) return;
    const key=jewel.id+'/'+canvas.width;
    let art=caches.get(key);
    if(!art){
      art=document.createElement('canvas');
      art.width=canvas.width;art.height=canvas.height;
      paintJewel(art,jewel);
      caches.set(key,art);
      if(caches.size>70)caches.delete(caches.keys().next().value);
    }
    canvas.getContext('2d').drawImage(art,0,0);
  });
}
