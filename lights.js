(()=>{
 const body=document.body, room=document.querySelector('main');
 const night=document.querySelector('#night'),lamp=document.querySelector('#switch');
 const pull=document.querySelector('#pull'),drain=document.querySelector('#drain');
 const paths=lamp.querySelectorAll('#thread path');
 const guide=night.querySelector('.shaft'),head=night.querySelector('.arrowhead');
 const prompt=night.querySelector('.invitation');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const label=prompt.textContent;
 prompt.setAttribute('aria-label',label);
 prompt.replaceChildren(...Array.from(label,(ch,i)=>{
  const span=document.createElement('span');
  span.style.setProperty('--order',i);
  span.setAttribute('aria-hidden','true');
  span.textContent=ch===' '?'\u00a0':ch;
  return span;
 }));
 const count=22,step=1/120;
 let anchor,length,threshold,points,grab=null,raf=0,prev=0,acc=0;
 let extension=0,speed=0,angle=0,swing=0,pulse=0,settled=0;
 let armed=true;
 function direction(){
  const rect=prompt.getBoundingClientRect();
  const from=rect.right+14, y=rect.top+rect.height/2;
  const to=anchor-12,end=length+(innerWidth<=600?75:92);
  const dx=to-from,dy=y-end;
  if(dx<52||dy<26){guide.removeAttribute('d');head.removeAttribute('d');return}
  const s=Math.min(14,dx*.16);
  const bend=Math.min(dx*.35,dy*.14);
  guide.setAttribute('d',`M${from} ${y} C${to+14} ${y+12} ${to-bend} ${end+dy*.35} ${to} ${end}`);
  const angle=Math.atan2(dy*.35,bend);
  const wing=a=>[to-s*Math.cos(a),end+s*Math.sin(a)].join(' ');
  head.setAttribute('d',`M${wing(angle-.54)} L${to} ${end} L${wing(angle+.54)}`);
 }
 function init(){
  cancelAnimationFrame(raf);
  raf=0;
  extension=speed=swing=pulse=0;
  grab=null;
  lamp.classList.remove('dragging');
  anchor=innerWidth-Math.max(41,innerWidth*.069);
  length=Math.max(42,Math.min(innerHeight*.235,innerHeight*.4-82,320));
  threshold=Math.min(48,Math.max(24,length*.175));
  angle=0;
  points=Array.from({length:count+1},(_,i)=>{
   const x=anchor+(length+8)*Math.sin(angle)*i/count;
   const y=-8+(length+8)*Math.cos(angle)*i/count;
   return {x,y,px:x,py:y};
  });
  direction();
  draw();
  wake();
 }
 function draw(){
  let d='M'+anchor+' -8';
  for(let i=1;i<count-1;i++){
   const a=points[i],b=points[i+1];
   d+=' Q'+a.x+' '+a.y+' '+(a.x+b.x)/2+' '+(a.y+b.y)/2;
  }
  const tip=points[count],neck=points[count-1];
  const tilt=Math.atan2(neck.x-tip.x,tip.y-neck.y);
  d+=' Q'+neck.x+' '+neck.y+' '+tip.x+' '+tip.y;
  d+=' l'+(-4*Math.sin(tilt))+' '+(4*Math.cos(tilt));
  for(const path of paths)path.setAttribute('d',d);
  pull.style.transform='translate3d('+(tip.x-32)+'px,'+(tip.y-3)+'px,0) rotate('+tilt+'rad)';
 }
 function solve(){
  const tip=points[count];
  const base=length+8;
  if(grab){
   const dx=grab.x-anchor,dy=grab.y+8;
   const reach=Math.max(-base*.2,Math.hypot(dx,dy)-base);
   speed+=((reach-extension)*1900-81*speed)*step;
   swing+=((Math.atan2(dx,dy)-angle)*1900-81*swing)*step;
  }else{
   const radius=base+extension;
   const gravity=base*19;
   const pullForce=pulse>0?threshold*55*Math.sin(Math.PI*pulse/.32):0;
   pulse=Math.max(0,pulse-step);
   speed+=(pullForce-42*extension-10.4*speed+radius*swing*swing)*step;
   swing+=(-gravity*Math.sin(angle)/radius-(2.1+2*speed/radius)*swing)*step;
  }
  extension+=speed*step;
  angle+=swing*step;
  const radius=base+extension;
  tip.x=anchor+Math.sin(angle)*radius;
  tip.y=-8+Math.cos(angle)*radius;
  const rest=radius/count;
  for(let i=1;i<count;i++){
   const p=points[i],x=p.x,y=p.y;
   p.x+=(x-p.px)*.96;
   p.y+=(y-p.py)*.96+1100*step*step;
   p.px=x;p.py=y;
  }
  for(let pass=0;pass<15;pass++){
   for(let i=1;i<=count;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y;
    const distance=Math.hypot(dx,dy)||.001;
    const scale=(distance-rest)/distance;
    const wa=i===1?0:1,wb=i===count?0:1;
    a.x+=dx*scale*wa/(wa+wb);a.y+=dy*scale*wa/(wa+wb);
    b.x-=dx*scale*wb/(wa+wb);b.y-=dy*scale*wb/(wa+wb);
   }
  }
 }
 function tick(now){
  acc+=Math.max(0,Math.min(.05,(now-prev)/1000));
  prev=now;
  while(acc>=step){solve();acc-=step}
  draw();
  const moving=grab||pulse||Math.abs(extension)>.08||Math.abs(speed)>.3||
   length*Math.abs(angle)>.1||length*Math.abs(swing)>.4;
  if(moving)settled=0;
  else settled++;
  if(settled<18)raf=requestAnimationFrame(tick);
  else raf=0;
 }
 function wake(){
  settled=0;
  if(raf||reduced.matches)return;
  prev=performance.now();acc=0;raf=requestAnimationFrame(tick);
 }
 function toggle(){
  const dark=body.classList.toggle('dark');
  room.inert=dark;
  drain.inert=dark;
  night.inert=!dark;
  pull.setAttribute('aria-pressed',String(!dark));
  pull.setAttribute('aria-label',dark?'Turn on the lights':'Turn off the lights');
  document.querySelector('.sr').textContent=dark?'Lights off':'Lights on';
  if(!dark&&pull.matches(':focus-visible'))room.querySelector('button.hit:not([aria-hidden])')?.focus({preventScroll:true});
 }
 function tug(){
  if(!reduced.matches){
   pulse=.32;
   swing-=.18;
   wake();
  }
  toggle();
 }
 function down(e){
  if(grab||!e.isPrimary||e.button!==0)return;
  const tip=points[count];
  pulse=0;
  grab={id:e.pointerId,x:tip.x,y:tip.y,x0:tip.x,y0:tip.y,cx:e.clientX,cy:e.clientY,moved:false};
  armed=true;
  lamp.classList.add('dragging');
  lamp.setPointerCapture(e.pointerId);
  wake();
 }
 function move(e){
  if(!grab||grab.id!==e.pointerId)return;
  const dx=e.clientX-grab.cx,dy=e.clientY-grab.cy;
  grab.moved ||= Math.hypot(dx,dy)>6;
  grab.x=Math.max(24,Math.min(innerWidth-24,grab.x0+dx));
  grab.y=Math.max(length*.55,Math.min(length+threshold*2,grab.y0+dy));
  const dist=Math.hypot(grab.x-anchor,grab.y+8);
  const ratio=Math.min(1,(length+8+threshold*2)/dist);
  grab.x=anchor+(grab.x-anchor)*ratio;grab.y=(grab.y+8)*ratio-8;
  if(reduced.matches){
   points.forEach((p,i)=>{p.x=anchor+(grab.x-anchor)*i/count;p.y=-8+(grab.y+8)*i/count});
   draw();
  }
  if(armed&&grab.y>=length+threshold){
   armed=false;toggle();
  }
 }
 function up(e){
  if(!grab||grab.id!==e.pointerId)return;
  const tap=!grab.moved&&armed&&e.type==='pointerup';
  speed=Math.max(-85,Math.min(85,speed*.45));
  swing=Math.max(-.85,Math.min(.85,swing*.65));
  grab=null;
  lamp.classList.remove('dragging');
  if(tap)tug();
  if(reduced.matches)init();
  else wake();
 }
 lamp.addEventListener('pointerdown',down);
 lamp.addEventListener('pointermove',move);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])lamp.addEventListener(event,up);
 pull.addEventListener('click',e=>{if(e.detail===0)tug()});
 window.addEventListener('resize',init);
 document.fonts.ready.then(()=>{direction();body.classList.add('ready')});
 reduced.addEventListener('change',init);
 drain.inert=true;
 init();
})();

