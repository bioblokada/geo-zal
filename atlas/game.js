'use strict';
const $ = id => document.getElementById(id);
const start = [34,15,60,0,9];
const key = 'my-atlas.collection.v1';
let progress = {ids:[...start], coins:0};
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && Array.isArray(saved.ids) && start.every(id=>saved.ids.includes(id)) &&
      saved.ids.every(id=>Number.isInteger(id) && regions[id]) && Number.isSafeInteger(saved.coins) && saved.coins>=0) {
    progress = {ids:[...new Set(saved.ids)],coins:saved.coins};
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
function setZoom(value){
  const x=(view.scrollLeft+view.clientWidth/2)/(view.clientWidth*zoom);
  const y=(view.scrollTop+view.clientHeight/2)/(view.clientHeight*zoom);
  zoom=Math.min(32,Math.max(1,value));
  map.style.width=map.style.height=zoom*100+'%';
  view.scrollLeft=x*view.clientWidth*zoom-view.clientWidth/2;
  view.scrollTop=y*view.clientHeight*zoom-view.clientHeight/2;
  labels();
}
$('plus').onclick=()=>setZoom(zoom*1.7);
$('minus').onclick=()=>setZoom(zoom/1.7);
$('reset').onclick=()=>setZoom(1);
function shuffled(list){
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function labels(){
  $('labels').replaceChildren();
  const scale=map.getScreenCTM()?.a || 1;
  const size=12/scale;
  const ids=mode==='cities'?[...progress.ids]:[];
  if(phase!=='map' && target) {const i=ids.indexOf(target.id);if(i>=0)ids.splice(i,1);ids.push(target.id)}
  const occupied=[];
  for(const id of ids){
    const r=regions[id], width=r.n.length*size*.55;
    let y=r.y;
    while(occupied.some(b=>Math.abs(r.x-b.x)<(width+b.w)/2 && Math.abs(y-b.y)<size*1.25))y+=size*1.3;
    occupied.push({x:r.x,y,w:width});
    if(y!==r.y)element('line',{x1:r.x,y1:r.y,x2:r.x,y2:y-size*.4},$('labels'));
    const label=element('text',{x:r.x,y,'text-anchor':'middle','font-size':size},$('labels'));
    label.textContent=r.n;
    label.style.cursor='pointer'; label.style.pointerEvents='auto';label.onclick=()=>pick(id);
  }
}
function refresh(){
  $('wallet').textContent=progress.ids.length+' / 89　·　🪙 '+progress.coins;
  paths.forEach((p,id)=>p.classList.toggle('open',progress.ids.includes(id)));
}
function save(){try{localStorage.setItem(key,JSON.stringify(progress))}catch{}refresh()}
function cityHint(r){
 if(r.c===r.n) return 'город федерального значения';
 if(r.id===20)return 'город, традиционно указываемый для Московской области в атласах';
 if(r.n==='Херсонская область')return 'временный административный центр по российскому перечню';
 return /республик/i.test(r.n)?'столица':'административный центр';
}
function round(){
  if(!bag.length)bag=shuffled(progress.ids);
  target=regions[bag.pop()]; phase='map'; firstTry=true; selected=null;
  for(const p of paths)p.classList.remove('right','wrong');
  $('stage').textContent=mode==='board'?'У ДОСКИ · ШАГ 1 ИЗ 2':'ТРЕНИРОВКА';
  if(mode==='cities'){
    const hint=cityHint(target);
    $('question').textContent=target.id===20?'Для какой области в атласах указывают город Москву?':hint==='город федерального значения'?'Покажи город федерального значения '+target.n:target.c+' — '+hint+' какого субъекта?';
  } else $('question').textContent='Где находится '+target.n+'?';
  $('status').textContent='Нажми на территорию на карте.';
  $('next').hidden=$('form').hidden=true;
  $('answer').value='';
  labels();
}
function finish(ok){
  phase='done';$('form').hidden=true;$('next').hidden=false;
  if(ok && firstTry){progress.coins++;save()}
  if(!firstTry && !bag.includes(target.id))bag.unshift(target.id);
  labels();
}
function pick(id){
 if(phase!=='map')return;
 selected=id;firstTry=id===target.id;
 if(!firstTry)paths[id].classList.add('wrong');
 paths[target.id].classList.add('right');
 if(!firstTry){
   const hit=new DOMPoint(target.x,target.y).matrixTransform(map.getScreenCTM());
   const frame=view.getBoundingClientRect();
   view.scrollBy(hit.x-frame.left-frame.width/2,hit.y-frame.top-frame.height/2);
 }
 $('status').textContent=firstTry?'Верно!':'Это '+regions[id].n+'. Зелёным показан правильный ответ — '+target.n+'.';
 if(mode==='board'){
   phase='type';$('stage').textContent='У ДОСКИ · ШАГ 2 ИЗ 2';
   $('question').textContent=target.n+' · '+cityHint(target);
   $('form').hidden=false;$('answer').focus();
   labels();
 }else{
   if(mode==='cities')$('status').textContent+=' '+target.n+' — '+target.c+'.';
   finish(firstTry);
 }
}
const normalize=s=>s.trim().toLowerCase().replace(/ё/g,'е').replace(/[\s‐‑–—-]+/g,'');
$('form').onsubmit=e=>{
 e.preventDefault();if(phase!=='type'||!$('answer').value.trim())return;
 const ok=normalize($('answer').value)===normalize(target.c);
 $('status').textContent=(ok?'Верно! ':'Правильный ответ: ')+target.n+' — '+target.c+'.';
 firstTry=firstTry&&ok;finish(ok);
};
$('next').onclick=round;
function changeMode(value){
 mode=value;bag=[];document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 round();
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>changeMode(b.dataset.mode));
function shop(){
 const left=regions.length-progress.ids.length;
 $('count').textContent='Открыто '+progress.ids.length+' из 89';
 $('balance').textContent='Монеты: '+progress.coins;
 document.querySelectorAll('[data-buy]').forEach(b=>{const n=Number(b.dataset.buy);b.disabled=n>left || n>progress.coins});
 $('owned').replaceChildren(...progress.ids.map(id=>{const li=document.createElement('li');li.textContent=regions[id].n;return li}));
}
$('shop').onclick=()=>{$('receipt').textContent='';shop();$('collection').showModal()};
$('close').onclick=()=>$('collection').close();
document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{
 const n=Number(b.dataset.buy), pool=regions.filter(r=>!progress.ids.includes(r.id));
 if(n>progress.coins||n>pool.length)return;
 const opened=shuffled(pool).slice(0,n);
 progress.coins-=n;progress.ids.push(...opened.map(r=>r.id));save();
 bag=shuffled(progress.ids);shop();labels();
 $('receipt').textContent='Добавлено: '+opened.map(r=>r.n).join(', ')+'.';
});
refresh();changeMode('names');window.addEventListener('resize',labels);
