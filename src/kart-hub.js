import {kartCups,kartTracks,kartParts,kartItems,kartGarageLimit,defaultKart,normalizeKartProgress,
  normalizeKartDesign,kartStats,isKartCupOpen,kartCupWon,recordKartResult} from './kart-data.js';
import {mountKartRace,mountKartShowcase} from './kart-view.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const partLabels={chassis:'Chassis',tires:'Tires',engine:'Engine',spoiler:'Spoiler',paint:'Body paint',accent:'Trim color',decal:'Hood decal'};
const statsLabels={speed:'Top speed',accel:'Acceleration',grip:'Grip',boost:'Boost'};
const raceTime=time=>Number.isFinite(time)?time.toFixed(2)+' s':'—';
const swatch=(part,selected)=>'<option value="'+part.id+'"'+(part.id===selected?' selected':'')+'>'+part.name+'</option>';

export function openKartCoast(app,initial,{getProgress,setProgress,onClose,raceOutput}){
  const dialog=document.createElement('dialog');dialog.className='kart-shell';dialog.setAttribute('aria-label','Kart Coast');
  app.append(dialog);dialog.showModal();
  let progress=normalizeKartProgress(getProgress()),mode='island',model=null,race=null,closing=false;
  let cup=kartCups.find(entry=>entry.id===initial)??kartCups[0],repaint=null,message='',viewedCup=cup;
  if(!isKartCupOpen(progress,cup.id))cup=kartCups[0];
  if(cup!==viewedCup)message='Win all four races on '+kartCups[kartCups.indexOf(viewedCup)-1].name+' to open '+viewedCup.name+'.';
  const selected=()=>progress.cars[progress.selected];
  function write(next){
    progress=normalizeKartProgress(next);
    setProgress(progress);
  }
  function clear(){
    model?.destroy();model=null;
    race?.destroy();race=null;
    clearTimeout(repaint);repaint=null;
  }
  function close(){
    if(closing)return;
    closing=true;clear();
    dialog.close();dialog.remove();onClose();
  }
  dialog.addEventListener('cancel',event=>{
    event.preventDefault();
    if(!race)close();
  });
  const button=(label,action,style='')=>'<button type="button" class="'+style+'" data-kart="'+action+'">'+label+'</button>';
  function podium(){
    return '<div class="kart-podium">'+kartCups.map(entry=>{
      const earned=kartCupWon(progress,entry.id);
      return button('<span class="kart-cup-medal" style="--cup:'+entry.color+'">★</span><strong>'+entry.trophy.name+
        '</strong><span>'+(earned?'Earned':'Win all four courses')+'</span>','trophy/'+entry.id,
      'kart-trophy-choice'+(entry.id===viewedCup.id?' is-current':''));
    }).join('')+'</div><div class="kart-award-grid"><div class="kart-model'+(kartCupWon(progress,viewedCup.id)?'':' is-locked')+'" data-kart-model></div>'+
    '<div class="kart-award-copy"><h3>'+viewedCup.trophy.name+'</h3><p>'+
    (kartCupWon(progress,viewedCup.id)?'Awarded for first place on every course of '+viewedCup.name+'.':
      'Win all four courses on '+viewedCup.name+' to bring this cup home.')+'</p>'+
    tracks(viewedCup,false)+'</div></div>';
  }
  function tracks(entry,allowStart=true){
    return '<div class="kart-course-list">'+entry.tracks.map((id,i)=>{
      const track=kartTracks[id],won=progress.wins[id],best=progress.times[id];
      return '<article class="kart-course" style="--track:'+track.colors.edge+'">'+
        '<span class="kart-course-index">'+(i+1)+'</span><div><h3>'+track.name+'</h3>'+
        (allowStart?'<p>'+track.description+'</p>':'')+
        '<small>'+(won?'★ First place · '+raceTime(won):best?'Best time · '+raceTime(best):track.laps+' laps')+
        '</small></div>'+(allowStart?button(won?'Race again':'Race','race/'+id,'kart-primary'):'')+'</article>';
    }).join('')+'</div>';
  }
  function island(){
    return '<div class="kart-island-grid"><div class="kart-island-main"><p class="kart-eyebrow">Island tournament</p>'+
      '<h2>'+cup.name+'</h2><p>'+cup.description+'</p><div class="kart-model kart-island-model" data-kart-model></div></div>'+
      '<div>'+tracks(cup)+'</div></div><section class="kart-pit-crew"><h3>Your rivals</h3><div>'+
      cup.drivers.map(driver=>'<article style="--driver:'+driver.color+';--trim:'+driver.accent+'"><span class="kart-rival-badge" aria-hidden="true">'+
        escape(driver.name[0])+'</span><div><strong>'+driver.name+'</strong><span>'+driver.animal+'</span><p>'+driver.quip+'</p></div></article>').join('')+
      '</div></section>';
  }
  function garage(){
    const design=selected();
    return '<div class="kart-garage-grid"><div class="kart-garage-preview"><div class="kart-model" data-kart-model></div>'+
    '<div data-kart-stats aria-label="Car stats">'+statBars(design)+'</div></div><div class="kart-garage-form">'+
    '<label>Saved cars<select data-garage="select">'+progress.cars.map((car,index)=>
      '<option value="'+index+'"'+(index===progress.selected?' selected':'')+'>'+escape(car.name)+'</option>').join('')+'</select></label>'+
    '<label>Car name<input data-garage="name" value="'+escape(design.name)+'" maxlength="30" autocomplete="off"></label>'+
    Object.entries(kartParts).map(([id,parts])=>'<label>'+partLabels[id]+'<select data-garage="'+id+'">'+
      parts.map(part=>swatch(part,design[id])).join('')+'</select></label>').join('')+
    '<div class="kart-garage-actions">'+
    (progress.cars.length<kartGarageLimit?button('Add car','add','kart-primary'):'')+
    button('Shuffle design','shuffle','kart-secondary')+
    (progress.cars.length>1?button('Remove car','remove','kart-secondary'):'')+'</div>'+
    '<small>'+progress.cars.length+' / '+kartGarageLimit+' cars · Changes save automatically.</small></div></div>';
  }
  function statBars(design){
    return Object.entries(kartStats(design)).map(([key,value])=>'<label>'+statsLabels[key]+
      '<meter min="0" max="10" value="'+value+'">'+value+' of 10</meter><strong>'+value+'</strong></label>').join('');
  }
  function updateCar(patch){
    const cars=progress.cars.map((car,index)=>index===progress.selected?normalizeKartDesign({...car,...patch}):car);
    write({...progress,cars});
  }
  function draw(){
    clear();
    dialog.classList.remove('is-racing');
    const tabs=[['island','Paddock'],['garage','Garage'],['trophies','Trophy room'],['controls','How to race']];
    const activeMode=mode==='remove'?'garage':mode;
    dialog.innerHTML='<header class="kart-top"><div><p class="kart-eyebrow">Rainbow Roam expansion</p><h1>Kart Coast</h1></div>'+
      button('Return to town','close','kart-quiet')+'</header><nav class="kart-tabs" aria-label="Kart Coast">'+tabs.map(([key,label])=>
        '<button type="button" data-kart="tab/'+key+'" aria-current="'+(activeMode===key?'page':'false')+'">'+label+'</button>').join('')+'</nav>'+
      '<div class="kart-body">'+(message?'<p class="kart-message" role="status">'+escape(message)+'</p>':'')+
      (mode==='island'?'<div class="kart-cup-select" aria-label="Racing islands">'+kartCups.map(entry=>
        button('<span class="kart-cup-chip" style="--cup:'+entry.color+'">'+(isKartCupOpen(progress,entry.id)?'◆':'🔒')+'</span>'+
          '<span><strong>'+entry.name+'</strong><small>'+(isKartCupOpen(progress,entry.id)?
            entry.tracks.filter(id=>progress.wins[id]).length+' / 4 wins':'Locked')+'</small></span>',
        'island/'+entry.id,'kart-cup-button'+(entry.id===cup.id?' is-current':''))).join('')+'</div>'+island():
      mode==='garage'?garage():mode==='trophies'?podium():mode==='remove'?
        '<section class="kart-confirm"><h2>Remove '+escape(selected().name)+'?</h2><p>Your other cars and race results will stay in your garage.</p>'+
        button('Keep car','tab/garage','kart-secondary')+button('Remove car','confirm-remove','kart-primary')+'</section>':
        '<div class="kart-controls-guide"><h2>How to race</h2><p>Finish first on all four courses to win the island cup and unlock the next tournament.</p>'+
        '<dl><dt>Drive and steer</dt><dd>WASD, arrow keys, or the controller stick with RT and LT. The kart follows the bend while you choose the racing line.</dd>'+
        '<dt>Drift</dt><dd>Hold Shift or a shoulder button while turning, then release when the meter fills.</dd>'+
        '<dt>Use an item</dt><dd>Press Space, X, or the touch Item button after collecting a floating pickup.</dd>'+
        '<dt>Recover</dt><dd>Press R or the top gamepad face button when stuck.</dd></dl>'+
        '<h3>Items</h3><ul>'+Object.values(kartItems).map(item=>'<li><strong>'+item.name+'</strong> · '+item.description+'</li>').join('')+'</ul></div>')+'</div>';
    const target=dialog.querySelector('[data-kart-model]');
    if(target){
      try{
        const type=mode==='trophies'?'trophy':mode==='garage'?'garage':'island';
        const spec=mode==='trophies'?viewedCup.trophy:mode==='garage'?selected():cup;
        model=mountKartShowcase(target,type,spec);
      }catch{target.textContent='3D preview unavailable';}
    }
  }
  function start(track){
    if(!track||!isKartCupOpen(progress,track.cup)||race)return;
    clear();dialog.classList.add('is-racing');
    try{
      race=mountKartRace(dialog,track,selected(),{
        raceOutput,
        onExit:()=>{mode='island';draw();},
        onResult:result=>{
          const previouslyWon=kartCupWon(progress,track.cup);
          write(recordKartResult(progress,track.id,result));
          if(!previouslyWon&&kartCupWon(progress,track.cup)){
            const after=kartCups[kartCups.indexOf(cup)+1];
            message=cup.trophy.name+' won!'+(after?' '+after.name+' is now open.':' You won every Kart Coast tournament.');
            const p=dialog.querySelector('.kart-race-dialog p');if(p)p.textContent+=' · '+message;
          }else message=result.place===1?'First place on '+track.name+'!':'Finished '+track.name+' in place '+result.place+'.';
        }
      });
    }catch(error){
      console.error(error);
      message='The 3D race could not start. You are back in the paddock.';draw();
    }
  }
  dialog.addEventListener('click',event=>{
    const element=event.target.closest('[data-kart]');
    if(!element||race)return;
    const [action,id]=element.dataset.kart.split('/');
    message='';
    if(action==='close'){close();return;}
    if(action==='race'){start(Object.hasOwn(kartTracks,id)?kartTracks[id]:null);return;}
    if(action==='tab')mode=id;
    if(action==='island'){
      const target=kartCups.find(item=>item.id===id);
      if(!target)return;
      if(isKartCupOpen(progress,id))cup=target;
      else message='Win all four courses on '+kartCups[kartCups.indexOf(target)-1].name+' to unlock '+target.name+'.';
    }
    if(action==='trophy')viewedCup=kartCups.find(entry=>entry.id===id)??cup;
    if(action==='add'&&progress.cars.length<kartGarageLimit){
      const design={...defaultKart,name:'Kart '+(progress.cars.length+1)};
      write({...progress,cars:[...progress.cars,design],selected:progress.cars.length});
    }
    if(action==='shuffle'){
      const patch=Object.fromEntries(Object.entries(kartParts).map(([key,parts])=>[key,parts[Math.floor(Math.random()*parts.length)].id]));
      updateCar(patch);
    }
    if(action==='remove')mode='remove';
    if(action==='confirm-remove'&&progress.cars.length>1){
      write({...progress,cars:progress.cars.filter((car,index)=>index!==progress.selected)});
      mode='garage';
    }
    draw();
    [...dialog.querySelectorAll('[data-kart]')].find(button=>button.dataset.kart===element.dataset.kart)?.focus({preventScroll:true});
  });
  dialog.addEventListener('change',event=>{
    const field=event.target.dataset.garage;
    if(field==='select'){
      write({...progress,selected:Number(event.target.value)});draw();
      dialog.querySelector('[data-garage=select]')?.focus();return;
    }
    if(!field||field!=='name'&&!Object.hasOwn(kartParts,field))return;
    updateCar({[field]:event.target.value});
    if(field==='name'){
      event.target.value=selected().name;
      dialog.querySelector('[data-garage=select]').selectedOptions[0].textContent=selected().name;
      return;
    }
    dialog.querySelector('[data-kart-stats]').innerHTML=statBars(selected());
    clearTimeout(repaint);repaint=setTimeout(()=>{
      if(mode!=='garage')return;
      const target=dialog.querySelector('[data-kart-model]');
      model?.destroy();
      try{model=mountKartShowcase(target,'garage',selected());}
      catch{target.textContent='3D preview unavailable';}
    },65);
  });
  draw();
  return {close};
}
