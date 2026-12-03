'use strict';
const $ = id => document.getElementById(id);
// Practice groups keep questions in the same part of the map.
const stages = [
  [12, 20, 19, 58, 38],
  [39, 42, 37, 77, 44, 36],
  [79, 51, 30, 68, 31, 32],
  [70, 29, 52, 6, 64],
  [47, 69, 55, 49, 3, 50, 14],
  [84, 85, 86, 83, 87, 88],
  [28, 27, 25, 1, 10],
  [66, 46, 80, 65, 62],
  [26, 24, 21, 67, 48],
  [33, 53, 45, 41, 35],
  [40, 23, 34, 78, 43],
  [82, 22, 81, 15, 54],
  [18, 16, 59, 63, 5, 4],
  [11, 57, 75, 76, 13, 60],
  [71, 0, 56, 72, 61],
  [7, 17, 8, 2],
  [74, 73, 9],
];
// Shared land boundaries of the regions drawn on the quiz map.
const borders = [
  [13, 56, 71],
  [10, 27, 66],
  [],
  [14, 21, 28, 49, 50, 55, 67, 84],
  [5, 16, 18, 60, 63, 75],
  [4, 11, 63, 75],
  [52, 59, 64],
  [8, 17, 61, 74],
  [7, 17],
  [74],
  [1, 26, 27, 28, 46, 62, 65, 66],
  [5, 57, 75],
  [20, 39],
  [0, 57, 60, 71, 76],
  [3, 48, 50, 58, 67],
  [16, 18, 43, 54, 64, 81, 82],
  [4, 15, 18, 59, 60, 64],
  [7, 8, 61],
  [4, 15, 16, 54, 63],
  [20, 44, 53, 58, 77],
  [12, 19, 37, 38, 39, 42, 58, 77],
  [3, 24, 26, 28, 67],
  [23, 34, 81, 82],
  [22, 34, 40, 67],
  [21, 26],
  [27],
  [10, 21, 24, 28, 62],
  [1, 10, 25, 28],
  [3, 10, 21, 26, 27, 84, 85],
  [70],
  [32, 37, 42, 51],
  [32],
  [30, 31, 51, 70, 79],
  [40, 45, 48, 53, 58],
  [22, 23, 35, 40, 41, 45, 78, 82],
  [34, 36, 41, 43, 52, 53, 64, 78, 79],
  [35, 44, 53, 77, 79],
  [20, 30, 42, 51, 77, 79],
  [20, 39, 50, 58, 69],
  [12, 20, 38, 42, 47, 69],
  [23, 33, 34, 45, 48, 67],
  [34, 35, 45, 53],
  [20, 30, 37, 39, 47],
  [15, 35, 64, 78, 82],
  [19, 36, 53, 77],
  [33, 34, 40, 41, 53],
  [10, 65, 66, 80],
  [39, 42, 55, 69],
  [14, 33, 40, 58, 67],
  [3, 55, 84],
  [3, 14, 38, 55, 58, 69],
  [30, 32, 37, 79],
  [6, 35, 64, 70, 79],
  [19, 33, 35, 36, 41, 44, 45, 58],
  [15, 18, 81],
  [3, 47, 49, 50, 69],
  [0, 61, 71, 72],
  [11, 13, 75, 76],
  [14, 19, 20, 33, 38, 48, 50, 53],
  [6, 16, 60, 64],
  [4, 13, 16, 59, 61, 71, 75, 76],
  [7, 17, 56, 60, 71, 72, 74],
  [10, 26, 65],
  [4, 5, 18],
  [6, 15, 16, 35, 43, 52, 59],
  [10, 46, 62, 80],
  [1, 10, 46],
  [3, 14, 21, 23, 40, 48],
  [],
  [38, 39, 47, 50, 55],
  [29, 32, 52, 79],
  [0, 13, 56, 60, 61],
  [56, 61, 73, 74],
  [72, 74],
  [7, 9, 61, 72, 73],
  [4, 5, 11, 57, 60, 76],
  [13, 57, 60, 75],
  [19, 20, 36, 37, 44, 79],
  [34, 35, 43, 82],
  [32, 35, 36, 37, 51, 52, 70, 77],
  [46, 65],
  [15, 22, 54, 82],
  [15, 22, 34, 43, 78, 81],
  [86, 87],
  [3, 28, 49, 85],
  [28, 84, 86],
  [83, 85],
  [83, 88],
  [87],
];
const start = stages[0];
const key = 'my-atlas.collection.v1';
let progress = {ids:[...start], coins:0};
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && Array.isArray(saved.ids) && saved.ids.length>=5 &&
      saved.ids.every(id=>Number.isInteger(id) && regions[id]) && Number.isSafeInteger(saved.coins) && saved.coins>=0) {
    progress = {ids:[...new Set([...start,...saved.ids])],coins:saved.coins};
  }
} catch {}
const paths = [];
function element(tag, attrs, parent) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  parent.append(el);
  return el;
}
for (const r of [...regions].sort((a,b)=>b.a-a.a)) {
  const path = element('path',{d:r.p,'fill-rule':'evenodd',role:'button','aria-label':r.n,tabindex:0},$('shapes'));
  path.onclick = ()=>pick(r.id);
  path.onkeydown = e=>{if (['Enter',' '].includes(e.key)){e.preventDefault();pick(r.id)}};
  paths[r.id]=path;
}
const bounds = $('shapes').getBBox();
const view=$('viewport'), map=$('map');
const world={x:bounds.x-12,y:bounds.y-14,w:bounds.width+24,h:bounds.height+28};
const camera={x:world.x+world.w/2,y:world.y+world.h/2};
let zoom=1, mode='names', bag=[], target, phase, firstTry, selected;
let labelFrame=0;
function scheduleLabels(){
  if(labelFrame)return;
  labelFrame=requestAnimationFrame(()=>{
    labelFrame=0;
    const layer=$('region-labels');
    layer.replaceChildren();
    if(mode!=='cities')return;
    const scale=map.getScreenCTM().a;
    if(!Number.isFinite(scale) || scale<=0)return;
    const occupied=[];
    const visible=progress.ids.map(id=>regions[id]).filter(r=>
      Math.abs(r.x-camera.x)*scale<view.clientWidth/2+40 &&
      Math.abs(r.y-camera.y)*scale<view.clientHeight/2+40);
    for(const r of visible){
      const id=r.id;
      const label=element('text',{'text-anchor':'middle','dominant-baseline':'central','font-size':15/scale,x:r.x,y:r.y},layer);
      label.textContent=r.n;
      const width=label.getBBox().width;
      let y=r.y;
      // Keep neighbouring regions' tap targets clear, including those labelled later.
      for(let row=0;row<visible.length*3;row++){
        const overlaps=occupied.some(b=>Math.abs(b.x-r.x)<(b.width+width)/2+4/scale && Math.abs(b.y-y)<20/scale);
        const coversPoint=visible.some(other=>other.id!==id && Math.abs(other.x-r.x)<width/2+9/scale && Math.abs(other.y-y)<18/scale);
        if(!overlaps && !coversPoint)break;
        y=r.y+(row+1)*21/scale;
      }
      label.setAttribute('y',y);
      if(y!==r.y){
        const line=element('line',{x1:r.x,y1:r.y,x2:r.x,y2:y-8/scale},layer);
        layer.prepend(line);
      }
      label.onclick=()=>pick(id);
      occupied.push({x:r.x,y,width});
    }
  });
}
function baseScale(){return Math.min(view.clientWidth/world.w,view.clientHeight/world.h)}
function drawCamera(){
  const scale=baseScale()*zoom;
  if(!scale)return;
  const w=view.clientWidth/scale,h=view.clientHeight/scale;
  const marginX=Math.max(0,(world.w-w)/2),marginY=Math.max(0,(world.h-h)/2);
  const midX=world.x+world.w/2,midY=world.y+world.h/2;
  camera.x=Math.max(midX-marginX,Math.min(midX+marginX,camera.x));
  camera.y=Math.max(midY-marginY,Math.min(midY+marginY,camera.y));
  map.setAttribute('viewBox',[camera.x-w/2,camera.y-h/2,w,h].join(' '));
  scheduleLabels();
}
function pan(dx,dy){
  const scale=baseScale()*zoom;
  camera.x+=dx/scale;camera.y+=dy/scale;drawCamera();
}
window.addEventListener('resize',drawCamera);
view.addEventListener('wheel',event=>{event.preventDefault();pan(event.deltaX,event.deltaY)},{passive:false});
view.addEventListener('keydown',event=>{
  const delta={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-60],ArrowDown:[0,60]}[event.key];
  if(delta){event.preventDefault();pan(...delta)}
});
function setZoom(value, x=view.clientWidth/2, y=view.clientHeight/2){
  const next=Math.min(32,Math.max(1,value));
  const shift=(1/zoom-1/next)/baseScale();
  camera.x+=(x-view.clientWidth/2)*shift;
  camera.y+=(y-view.clientHeight/2)*shift;
  zoom=next;
  drawCamera();
  $('plus').disabled=zoom===32;
  $('minus').disabled=zoom===1;
}

const fingers=new Map();
let dragged=false;
function span(points){
  return Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
}
view.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='touch'){dragged=false;return}
  if(!fingers.size)dragged=false;
  fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  event.target.setPointerCapture(event.pointerId);
  if(fingers.size>1)dragged=true;
});
view.addEventListener('pointermove',event=>{
  const last=fingers.get(event.pointerId);
  if(!last)return;
  const dx=event.clientX-last.x, dy=event.clientY-last.y;
  if(fingers.size===1 && !dragged && Math.hypot(dx,dy)<5)return;
  dragged=true;
  const before=[...fingers.values()];
  fingers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(fingers.size===1){pan(-dx,-dy);return}
  if(fingers.size!==2 || span(before)<1)return;
  const frame=view.getBoundingClientRect();
  const x=(before[0].x+before[1].x)/2-frame.left;
  const y=(before[0].y+before[1].y)/2-frame.top;
  setZoom(zoom*span([...fingers.values()])/span(before),x,y);
  pan(-dx/2,-dy/2);
});
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  view.addEventListener(type,event=>fingers.delete(event.pointerId));
}
view.addEventListener('click',event=>{
  if(dragged && event.detail){event.stopPropagation();event.preventDefault()}
},true);
$('plus').onclick=()=>setZoom(zoom*1.7);
$('minus').onclick=()=>setZoom(zoom/1.7);
$('reset').onclick=()=>setZoom(1);
function shuffled(list){
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
// Start from Moscow so a distant unlock in an older save cannot seed a second frontier.
function connectedRegions(ids){
  const owned=new Set(ids), active=new Set([12]), pending=[12];
  for(let i=0;i<pending.length;i++){
    const id=pending[i];
    for(const adjacent of borders[id]){
      if(owned.has(adjacent) && !active.has(adjacent)){
        active.add(adjacent);
        pending.push(adjacent);
      }
    }
  }
  // Islands and exclaves have no land link on this map.
  if(owned.has(68) && active.has(30))active.add(68);
  if(owned.has(2) && active.has(74))active.add(2);
  return active;
}
function practiceStages(){
  const active=connectedRegions(progress.ids);
  return stages.map(group=>group.filter(id=>active.has(id))).filter(group=>group.length);
}
function nextRegions(ids,count){
  const owned=[...ids], result=[];
  while(result.length<count && owned.length<regions.length){
    const active=connectedRegions(owned);
    const frontier=regions.filter(r=>!owned.includes(r.id) && borders[r.id].some(id=>active.has(id)));
    const anchor=regions[owned.slice().reverse().find(id=>active.has(id))];
    const distance=r=>Math.hypot(r.x-anchor.x,r.y-anchor.y);
    // With the mainland complete, choose the nearer remaining detached region.
    const candidates=frontier.length?frontier:regions.filter(r=>!owned.includes(r.id));
    candidates.sort((a,b)=>distance(a)-distance(b) || a.id-b.id);
    result.push(candidates[0]);
    owned.push(candidates[0].id);
  }
  return result;
}
let visibleStage=null;
function practiceQueue(){
  const groups=practiceStages();
  const queue=groups.flatMap(shuffled).reverse();
  if(queue.length>1 && queue.at(-1)===target?.id)queue.unshift(queue.pop());
  return queue;
}
function frameStage(id){
  const group=practiceStages().find(group=>group.includes(id));
  const signature=group.join(',');
  if(signature===visibleStage)return;
  visibleStage=signature;
  const points=group.map(i=>regions[i]);
  const xs=points.map(r=>r.x), ys=points.map(r=>r.y);
  const left=Math.min(...xs), right=Math.max(...xs), top=Math.min(...ys), bottom=Math.max(...ys);
  const scale=baseScale();
  camera.x=(left+right)/2;camera.y=(top+bottom)/2;
  setZoom(Math.min(12,view.clientWidth/(scale*(right-left+55)),view.clientHeight*.72/(scale*(bottom-top+55))));

}
function refresh(){
  $('wallet').textContent=progress.ids.length+' / 89　·　🪙 '+progress.coins;
  const colors=['#dc9e4a','#7aaacc','#aa88bd','#64a99c','#c6ae67','#be9185'];
  progress.ids.forEach((id,index)=>{paths[id].classList.add('open');paths[id].style.setProperty('--region',colors[index%colors.length])});
}
function save(){try{localStorage.setItem(key,JSON.stringify(progress))}catch{}refresh()}
function cityHint(r){
 if(r.c===r.n) return 'город федерального значения';
 if(r.n==='Херсонская область')return 'временный административный центр по российскому перечню';
 return /республик/i.test(r.n)?'столица':'административный центр';
}
function round(){
  if(!bag.length)bag=practiceQueue();
  target=regions[bag.pop()]; frameStage(target.id); phase='map'; firstTry=true; selected=null;
  for(const p of paths)p.classList.remove('right','wrong');
  $('stage').textContent=mode==='cities' ? (target.id===20?'Правительство какой области находится в этом городе?':cityHint(target)==='город федерального значения'?'Покажи федеральный город':'Найди субъект по городу') : mode==='board'?'У доски · Покажи на карте':'Где находится?';
  $('question').textContent=mode==='cities'?target.c:target.n;
  $('status').textContent='';
  $('next').hidden=$('form').hidden=true;
  $('answer').value='';

}
function finish(ok){
  phase='done';$('form').hidden=true;$('next').hidden=false;
  if(ok && firstTry){progress.coins++;save()}
  // Every active region gets one turn, including those missed in the previous lap.

}
function pick(id){
 if(phase!=='map')return;
 selected=id;firstTry=id===target.id;
 if(!firstTry)paths[id].classList.add('wrong');
 paths[target.id].classList.add('right');
 if(!firstTry){
   camera.x=target.x;camera.y=target.y;
   setZoom(Math.max(zoom,2));
   visibleStage=null;
 }
 $('stage').textContent=firstTry?'Верно!':'Правильный ответ · выделен зелёным';
 $('question').textContent=target.n;
 if(mode==='board'){
   phase='type';
   $('stage').textContent=(firstTry?'Верно':'Правильный регион выделен зелёным')+(target.id===20?' · В каком городе находится правительство области?':' · Введи город');
   $('form').hidden=false;$('answer').focus();
 
 }else{
   if(mode==='cities')$('question').textContent=target.c+' — '+target.n;
   finish(firstTry);
 }
}
const normalize=s=>s.trim().toLowerCase().replace(/ё/g,'е').replace(/[\s‐‑–—-]+/g,'');
$('form').onsubmit=e=>{
 e.preventDefault();if(phase!=='type'||!$('answer').value.trim())return;
 const ok=normalize($('answer').value)===normalize(target.c);
 $('stage').textContent=ok?'Верно!':'Правильный ответ';
 $('question').textContent=target.n+' — '+target.c;
 firstTry=firstTry&&ok;finish(ok);
};
$('next').onclick=round;
function changeMode(value){
 mode=value;scheduleLabels();bag=[];visibleStage=null;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 round();
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{changeMode(b.dataset.mode);$('modes').close()});
$('menu').onclick=()=>$('modes').showModal();
$('resume').onclick=()=>$('modes').close();
function shop(){
 const left=regions.length-progress.ids.length;
 $('count').textContent='Открыто '+progress.ids.length+' из 89';
 $('balance').textContent='Монеты: '+progress.coins;
 document.querySelectorAll('[data-buy]').forEach(b=>{const n=Number(b.dataset.buy);b.disabled=n>left || n>progress.coins});
 $('owned').replaceChildren(...progress.ids.map(id=>{const li=document.createElement('li');li.textContent=regions[id].n+(practiceStages().flat().includes(id)?'':' · позже по маршруту');return li}));
}
$('shop').onclick=()=>{$('receipt').textContent='';shop();$('collection').showModal()};
$('close').onclick=()=>$('collection').close();
document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
 const n=Number(b.dataset.buy);
 if(n>progress.coins || n>regions.length-progress.ids.length)return;
 const previouslyActive=connectedRegions(progress.ids);
 const opened=nextRegions(progress.ids,n);
 progress.coins-=n;progress.ids.push(...opened.map(r=>r.id));save();
 const added=practiceStages().flat().filter(id=>!previouslyActive.has(id));
 bag.push(...added.reverse());shop();scheduleLabels();
 $('receipt').textContent='Добавлено: '+opened.map(r=>r.n).join(', ')+'.';
});
save();changeMode('names');
