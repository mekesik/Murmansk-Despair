'use strict';
const $=s=>document.querySelector(s);
const locations=[
  ['arctic','Пять Углов'],['lake','Озеро Среднее'],['lights','«Меридиан»'],['railNight','Вокзал'],['ice','Ледокол «Ленин»'],
  ['waveNight','«Волна»'],['violet','Дворы'],['woods','Зимняя тропа'],['postcard','Площадь с высоты']
];
let view=0, frame=0, current=$('.landscape img');
function asset(index){return 'assets/'+locations[index][0]+'.jpg'}
function slide(move){
  const n=view=(view+move+5)%5;
  const next=new Image();
  next.alt=locations[n][1];
  next.onload=()=>{
    if(n!==view)return;
    const old=current;
    current=next;
    next.style.opacity=0;
    $('.landscape').append(next);
    requestAnimationFrame(()=>requestAnimationFrame(()=>next.style.opacity=1));
    setTimeout(()=>old.remove(),800);
    $('#place').textContent=next.alt;
    $('#number').textContent='0'+(n+1);
    $('.track i').style.width=(n+1)*20+'%';
  };
  next.src=asset(n);
}
const box=$('dialog'),order=[1,3,5,0,2,4,6,7,8];
function large(n){
  frame=(n+locations.length)%locations.length;
  const name=locations[order[frame]][1];
  $('dialog img').src=asset(order[frame]);
  $('dialog img').alt=name;
  $('dialog span').textContent=name+'  ·  '+(frame+1)+' / '+locations.length;
  if(!box.open)box.showModal();
}
for(const [position,index] of order.entries()){
  const btn=document.createElement('button');
  btn.innerHTML='<img loading="lazy" alt="" src="'+asset(index)+'"><span>'+locations[index][1]+'<svg><use href="#arrow"/></svg></span>';
  btn.onclick=()=>large(position);
  $('.grid').appendChild(btn);
}
for(const [name,dir] of [['.prev',-1],['.next',1]]){
  $('.strip '+name).onclick=()=>slide(dir);
  $('dialog '+name).onclick=()=>large(frame+dir);
}
$('.close').onclick=()=>box.close();
box.onclick=e=>{if(e.target===box)box.close()};
document.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const dir=e.key==='ArrowRight'?1:-1;
  if(box.open)large(frame+dir);
  else if($('.hero').getBoundingClientRect().bottom>innerHeight*.45)slide(dir);
});
const wind=$('audio'),toggle=$('#wind');
wind.volume=.42;
toggle.onclick=async()=>{
  try{
    if(wind.paused)await wind.play();else wind.pause();
    toggle.setAttribute('aria-pressed',String(!wind.paused));
    $('#wind span').textContent=wind.paused?'Звук выкл':'Звук вкл';
  }catch{$('#wind span').textContent='Нет звука'}
};
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let flakes=[],last=0,tick,visible=false;
function size(){
  canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;
  flakes=Array.from({length:Math.min(250,canvas.width*.15)},()=>({
    x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:.35+Math.random()**3*1.72,seed:Math.random()*6.28
  }));
}
function paint(now){
  tick=requestAnimationFrame(paint);
  if(now-last<30)return;
  const dt=Math.min(.06,(now-last)/1000);last=now;
  const {width:w,height:h}=canvas;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#f2fbff';
  for(const f of flakes){
    f.x=(f.x+dt*(6+f.r*10+12*Math.sin(f.seed+now/2100)))%w;
    f.y=(f.y+dt*(11+24*f.r))%h;
    ctx.globalAlpha=.16+f.r*.175;
    ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
  }
}
function weather(){
  cancelAnimationFrame(tick);
  if(visible&&!reduce.matches&&!document.hidden)tick=requestAnimationFrame(paint);
  else ctx.clearRect(0,0,canvas.width,canvas.height);
}
size();
new ResizeObserver(size).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;weather()}).observe(canvas);
reduce.addEventListener('change',weather);
document.addEventListener('visibilitychange',weather);
