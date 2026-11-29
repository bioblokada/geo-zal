'use strict';
const $ = id => document.getElementById(id);
// Each stage covers one part of the map. Purchases advance along this route.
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
const route = stages.flat();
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
$('map').setAttribute('viewBox',[bounds.x-12,bounds.y-14,bounds.width+24,bounds.height+28].join(' '));
const view=$('viewport'), map=$('map');
let zoom=1, mode='names', bag=[], target, phase, firstTry, selected;
function setZoom(value, x=view.clientWidth/2, y=view.clientHeight/2){
  const next=Math.min(32,Math.max(1,value));
  const ratio=next/zoom;
  const left=(view.scrollLeft+x)*ratio-x;
  const top=(view.scrollTop+y)*ratio-y;
  zoom=next;
  map.style.width=map.style.height=zoom*100+'%';
  view.scrollLeft=left;
  view.scrollTop=top;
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
  if(fingers.size===1){view.scrollBy(-dx,-dy);return}
  if(fingers.size!==2 || span(before)<1)return;
  const frame=view.getBoundingClientRect();
  const x=(before[0].x+before[1].x)/2-frame.left;
  const y=(before[0].y+before[1].y)/2-frame.top;
  setZoom(zoom*span([...fingers.values()])/span(before),x,y);
  view.scrollBy(-dx/2,-dy/2);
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
function practiceStages(){
  // Older collections can contain faraway regions. They enter practice when reached.
  const end=route.findIndex(id=>!progress.ids.includes(id));
  const active=new Set(end<0?route:route.slice(0,end));
  return stages.map(group=>group.filter(id=>active.has(id))).filter(group=>group.length);
}
let reverseTour=false, visibleStage=null;
function practiceQueue(){
  const groups=practiceStages();
  if(reverseTour)groups.reverse();
  reverseTour=!reverseTour;
  return groups.flatMap(shuffled).reverse();
}
function frameStage(id){
  const group=practiceStages().find(group=>group.includes(id));
  const signature=group.join(',');
  if(signature===visibleStage)return;
  visibleStage=signature;
  const points=group.map(i=>regions[i]);
  const xs=points.map(r=>r.x), ys=points.map(r=>r.y);
  const left=Math.min(...xs), right=Math.max(...xs), top=Math.min(...ys), bottom=Math.max(...ys);
  setZoom(1);
  const scale=map.getScreenCTM().a;
  setZoom(Math.min(12,view.clientWidth/(scale*(right-left+55)),view.clientHeight*.72/(scale*(bottom-top+55))));
  const center=new DOMPoint((left+right)/2,(top+bottom)/2).matrixTransform(map.getScreenCTM());
  const frame=view.getBoundingClientRect();
  view.scrollBy(center.x-frame.left-frame.width/2,center.y-frame.top-frame.height/2);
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
  if(!firstTry && !bag.includes(target.id))bag.splice(Math.max(0,bag.length-2),0,target.id);

}
function pick(id){
 if(phase!=='map')return;
 selected=id;firstTry=id===target.id;
 if(!firstTry)paths[id].classList.add('wrong');
 paths[target.id].classList.add('right');
 if(!firstTry){
   setZoom(Math.max(zoom,2));
   const hit=new DOMPoint(target.x,target.y).matrixTransform(map.getScreenCTM());
   const frame=view.getBoundingClientRect();
   view.scrollBy(hit.x-frame.left-frame.width/2,hit.y-frame.top-frame.height/2);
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
 mode=value;bag=[];reverseTour=false;visibleStage=null;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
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
 const n=Number(b.dataset.buy), pool=route.filter(id=>!progress.ids.includes(id)).map(id=>regions[id]);
 if(n>progress.coins||n>pool.length)return;
 const opened=pool.slice(0,n);
 progress.coins-=n;progress.ids.push(...opened.map(r=>r.id));save();
 reverseTour=true;bag=practiceQueue();shop();
 $('receipt').textContent='Добавлено: '+opened.map(r=>r.n).join(', ')+'.';
});
save();changeMode('names');
