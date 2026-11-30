import {padButton} from './gamepad.js';

const controlSelector='button:not(:disabled), select:not(:disabled), input[type="search"], summary, a[href]';
const visible=element=>element.getClientRects().length&&getComputedStyle(element).visibility==='visible'&&!element.closest('[inert]');

export function createControllerUI(app) {
  const layer=document.createElement('section');
  layer.className='controller-layer';
  layer.hidden=true;
  app.append(layer);
  let scope=null,lastControl=null,lastDirection='',repeatAt=0;
  let dismiss,kind;

  function controls(container) {
    return [...container.querySelectorAll(controlSelector)].filter(visible);
  }

  function focus(container,list) {
    const current=document.activeElement;
    const entering=scope!==container;
    scope=container;
    if(list.includes(current)&&(!entering||!current.matches('.close,[data-underground="close"]'))) return current;
    const preferred=entering&&container.querySelector('#start,.dialog-choices button,.dialog-actions .primary,.dialog-actions button:last-child');
    const close='.close,[data-underground="close"]';
    const replacement=lastControl?.dataset.action&&!entering&&list.find(el=>el.dataset.action===lastControl.dataset.action);
    const next=(list.includes(preferred)?preferred:null)||replacement||list.find(el=>!el.matches(close))||list[0];
    next?.focus();
    return next;
  }

  function scroll(container,current,amount) {
    const scrollable=element=>element.scrollHeight>element.clientHeight&&/auto|scroll/.test(getComputedStyle(element).overflowY);
    for(let element=current;element&&container.contains(element);element=element.parentElement) {
      if(scrollable(element)){element.scrollTop+=amount;return;}
    }
    const body=[...container.querySelectorAll('.panel-body,.underground-sheet,.jewel-box,.controller-list,section,article')].find(scrollable);
    if(body) body.scrollTop+=amount;
  }

  function move(container,list,current,dx,dy) {
    if(!current) return;
    const rect=current.getBoundingClientRect();
    let best=Infinity, next;
    for(const element of list) {
      if(element===current) continue;
      const bounds=element.getBoundingClientRect();
      const x=bounds.left+bounds.width/2-rect.left-rect.width/2;
      const y=bounds.top+bounds.height/2-rect.top-rect.height/2;
      const ahead=x*dx+y*dy, across=Math.abs(x*dy+y*dx);
      const score=ahead+2.5*across;
      if(ahead>4&&score<best) {next=element;best=score;}
    }
    if(!next&&dx) next=list[list.indexOf(current)+dx];
    if(next) next.focus();
    else if(dy) scroll(container,current,dy*92);
  }

  function close() {
    if(layer.hidden) return;
    layer.hidden=true;
    layer.replaceChildren();
    kind=null;
    const restore=dismiss;
    dismiss=null;
    restore?.();
  }

  function open(type,title,restore) {
    dismiss=restore;
    kind=type;
    layer.innerHTML='<div class="controller-sheet" role="dialog" aria-modal="true" aria-labelledby="controller-title">'+
      '<h2 id="controller-title"></h2><div class="controller-list"></div><footer><kbd>×</kbd> Select <kbd>○</kbd> Back</footer></div>';
    layer.querySelector('h2').textContent=title;
    layer.hidden=false;
    scope=null;
    return layer.querySelector('.controller-list');
  }

  function button(parent,label,activate) {
    const item=document.createElement('button');
    item.type='button';
    item.textContent=label;
    item.addEventListener('click',activate);
    parent.append(item);
    return item;
  }

  function selectOption(select) {
    const list=open('options',select.labels?.[0]?.textContent.trim()||select.getAttribute('aria-label')||'Choose an option',()=>select.focus());
    for(const option of select.options) {
      if(option.disabled||option.hidden||option.parentElement.disabled&&option.parentElement!==select) continue;
      const item=button(list,option.textContent,()=>{
        close();
        select.selectedIndex=option.index;
        select.dispatchEvent(new Event('input',{bubbles:true}));
        select.dispatchEvent(new Event('change',{bubbles:true}));
      });
      if(option.selected) item.focus();
    }
  }

  function typeSearch(field) {
    const list=open('search',field.labels?.[0]?.textContent.trim()||field.placeholder||'Search',()=>field.focus());
    list.classList.add('controller-keyboard');
    const value=document.createElement('output');
    value.textContent=field.value;
    list.before(value);
    function update(next) {
      field.value=next;
      value.textContent=next;
      field.dispatchEvent(new Event('input',{bubbles:true}));
    }
    for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') button(list,letter,()=>update(field.value+letter.toLowerCase()));
    button(list,'Space',()=>update(field.value+' '));
    button(list,'Delete',()=>update(field.value.slice(0,-1)));
    button(list,'Done',close);
  }

  function navigate(container,input,stick=true) {
    const {held,pressed,move:axes,look,now,dt}=input;
    let dx=Number(Boolean(held[padButton.right]))-Number(Boolean(held[padButton.left]));
    let dy=Number(Boolean(held[padButton.down]))-Number(Boolean(held[padButton.up]));
    if(dx) dy=0;
    else if(!dy&&stick&&Math.max(Math.abs(axes[0]),Math.abs(axes[1]))>.45){
      if(Math.abs(axes[0])>=Math.abs(axes[1])) dx=Math.sign(axes[0]);
      else dy=Math.sign(axes[1]);
    }
    const direction=dx||dy?`${dx},${dy}`:'';
    const advance=direction&&(direction!==lastDirection||now>=repeatAt);
    if(!advance&&!pressed(padButton.cross)&&!look[1]&&scope===container&&lastControl&&lastControl===document.activeElement&&visible(lastControl)){
      lastDirection=direction;
      return;
    }
    const list=controls(container);
    let current=focus(container,list);
    if(advance) {
      move(container,list,current,dx,dy);
      current=list.includes(document.activeElement)?document.activeElement:current;
      repeatAt=now+(direction===lastDirection?110:350);
    }
    lastDirection=direction;
    lastControl=current;
    if(look[1]) scroll(container,current,look[1]*620*dt);
    if(!pressed(padButton.cross)||!current) return;
    if(current.matches('select')) selectOption(current);
    else if(current.matches('input[type="search"]')) typeSearch(current);
    else current.click();
  }

  return {
    get layer(){return layer.hidden?null:layer;},
    get toolsOpen(){return kind==='tools';},
    close,navigate,
    reset() {scope=lastControl=null;lastDirection='';},
    openTools(items,onClose) {
      const list=open('tools','Game tools',onClose);
      list.classList.add('controller-tools');
      for(const [label,run] of items) button(list,label,()=>{close();run();});
      list.firstElementChild?.focus();
    }
  };
}
