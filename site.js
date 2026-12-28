const $ = selector => document.querySelector(selector);
const objects = [...document.querySelectorAll('.object')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const statusText = $('.sr');
const keys = [
 'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 power',
 '~ 1 2 3 4 5 6 7 8 9 0 - = ⌫',
 'tab Q W E R T Y U I O P [ ] /',
 'caps A S D F G H J K L ; ’ enter',
 'shift Z X C V B N M , . / shift',
 'fn ctrl alt _ alt ← ↑ ↓ →'
];
for(const row of keys){
 const line = document.createElement('div');
 for(const name of row.split(' ')){
  if(name==='power'){
   const power=document.createElement('button');
   power.id='power';
   power.title='Turn laptop on';
   power.setAttribute('aria-label',power.title);
   power.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v9M6.5 5.5a9 9 0 1 0 11 0"/></svg>';
   line.append(power);
   continue;
  }
  const key = document.createElement('i');
  key.setAttribute('aria-hidden','true');
  key.textContent = name === '_' ? '' : name;
  line.append(key);
 }
 $('.keyboard').append(line);
}
for(let z=0;z<110;z+=2){
 const wall = document.createElement('div');
 wall.className = 'wall';
 wall.style.transform = 'translateZ('+z+'px) scale('+(0.87+z*.0012)+')';
 $('#coffee').prepend(wall);
}

const lidHit = $('#projects .hit').cloneNode();
lidHit.tabIndex = -1;
lidHit.setAttribute('aria-hidden','true');
$('.lid').append(lidHit);
let hardware;
try{ hardware=buildDesk($('.inside canvas')) }catch(error){console.warn('Using the CSS desk',error)}
const floor=document.createElement('div');
floor.id='floor';
floor.append($('.wood'));
$('main').prepend(floor);
const desk = {
 projects:[-444,-296,-22],resume:[131,205,0],contact:[504,263,0],
 pen:[380,-213,-135],coffee:[-582,349,155]
};
const portrait = {
 projects:[-126,-379,-18],resume:[0,245,0],contact:[328,302,0],
 pen:[300,-309,-135],coffee:[-365,245,111]
};
let view, positions, current, frame, lastTrigger;
let keyboardMode=false;
window.addEventListener('keydown',event=>{if(!['Control','Meta','Shift','Alt'].includes(event.key))keyboardMode=true},true);
window.addEventListener('pointerdown',()=>keyboardMode=false,true);
const rad = degrees => degrees*Math.PI/180;
const camera = $('#camera');
let cameraReady=false;
function render(p){
 const [x,y,z,tilt,spin,zoom,offset] = p;
 camera.style.transform = 'translateY('+offset+'px) scale3d('+[zoom,zoom,zoom]+') rotateX('+tilt+'deg) rotateZ('+spin+'deg) translate3d('+[-x,-y,-z].map(n=>n+'px')+')';
 floor.style.transform=camera.style.transform;
 hardware?.frame(p);
 current=p;
}
function layout(animate){
 cameraReady=false;
 const w=innerWidth,h=innerHeight;
 const bottom=view==='coffee'?78:0;
 const tall=w/h<1.05;
 positions=tall?portrait:desk;
 for(const obj of objects){
  const [x,y,a]=positions[obj.id];
  obj.style.setProperty('--x',x+'px');
  obj.style.setProperty('--y',y+'px');
  obj.style.setProperty('--angle',a+'deg');
 }
 const laptopScale=tall ? .805 : .918;
 const paperScale=tall ? 1.105 : 1.145;
 floor.style.setProperty('--desk-width',tall?'1012px':'1840px');
 floor.style.setProperty('--desk-back',tall?'782px':'800px');
 const paper=$('#resume');
 $('#world').append(paper);
 paper.classList.remove('reading');
 paper.style.setProperty('--paper-scale',paperScale);
 const cup=tall ? 1 : 1.29;
 const device=tall ? 1.13 : 1.2;
 hardware?.arrange(positions,{projects:laptopScale,coffee:cup,contact:device,
  tableWidth:tall ? .55 : 1,tableDepth:tall?1.01:1,tableY:tall?26:0});
 $('#coffee').style.setProperty('--cup',cup);
 $('#contact').style.setProperty('--device',device);
 document.querySelector('#projects').style.setProperty('--size',laptopScale);
 const area=Math.max(120,h-bottom-32);
 let target;
 const height=368;
 if(!view){
  const zoom=Math.min(w/(tall?980:1550),h/(tall?1380:1225));
  target=[0,tall?-72:-90,0,tall?37:54,0,zoom,0];
 }else{
  let [x,y,a]=positions[view];
  let z=0, tilt=0, zoom;
  if(view==='projects'){

   const shift=(height*.5-43)*laptopScale*Math.cos(rad(53));
   x+=shift*Math.sin(rad(a));y-=shift*Math.cos(rad(a));z=(height*.5-43)*laptopScale*Math.sin(rad(53));
   tilt=53;
   if(hardware)z+=20*laptopScale;
   zoom=Math.min(w*.93/600,area/(height+105),1.95);
   desktop.classList.toggle('compact',zoom<1.16);
   desktop.classList.toggle('narrow',zoom<.82);
   desktop.style.setProperty('--read',Math.max(10.5,14/zoom)+'px');
   desktop.style.setProperty('--label',Math.max(8.5,14/zoom)+'px');
   zoom/=laptopScale;
  }else if(view==='resume'){
   zoom=Math.min(w*.94/368,area/520,2.75)/paperScale;
  }else if(view==='contact'){
   zoom=Math.min(w*.91/149,area/307,2.65);
   $('#contact').style.setProperty('--read',Math.max(18,40/zoom)+'px');
   zoom/=device;
   if(hardware)z=17*device;
  }else if(view==='coffee'){
   zoom=Math.min(w/284,area/245,3.35)/cup;z=78*cup;tilt=21;
   x+=18*cup*Math.cos(rad(a));y+=18*cup*Math.sin(rad(a));
  }else{
   zoom=Math.min(w/169,area/57,6);x-=39*Math.cos(rad(a));y-=39*Math.sin(rad(a));
  }
  target=[x,y,z,tilt,view==='coffee'?22-a:-a,zoom,-bottom/2];
 }
 cancelAnimationFrame(frame);
 const start=current,time=performance.now();
 function tick(now){
  const t=Math.max(0,Math.min(1,(now-time)/950));
  const k=t*t*t*(10+t*(-15+6*t));
  const pose=target.map((value,i)=>start[i]+(value-start[i])*k);
  pose[5]=start[5]*Math.pow(target[5]/start[5],k);
  render(pose);
  if(t<1)frame=requestAnimationFrame(tick);
  else finish();
 }
 function finish(){
  cameraReady=true;
  if(view==='projects'&&!desktop.hidden)alignScreen();
  if(view==='resume'){
   paper.style.setProperty('--read-zoom',target[5]*paperScale/2);
   $('main').append(paper);
   paper.classList.add('reading');
  }
  if(!view&&lastTrigger&&keyboardMode)lastTrigger.focus({preventScroll:true});
  if(view&&animate&&keyboardMode){
   const focusTarget={resume:'#download',contact:'#wake',projects:'#power',coffee:'#drain'};
   if(focusTarget[view])$(focusTarget[view]).focus({preventScroll:true});
  }
 }
 if(!animate||reduce.matches||!current){render(target);finish()}
 else frame=requestAnimationFrame(tick);
}
function navigate(animate=true){
 const name=location.hash.slice(1);
 laptopPower(false);
 phonePower(false);
 lastTap=0;
 view=objects.some(o=>o.id===name)?name:'';
 if(!view){for(const el of document.querySelectorAll('.slides,.phone-content,.page'))el.scrollTop=0;}
 if(view)document.body.dataset.view=view;
 else delete document.body.dataset.view;
 $('#drain').hidden=view!=='coffee';
 for(const obj of objects){
  const active=obj.id===view;
  obj.classList.toggle('active',active);
  obj.inert=!!view&&!active;
  for(const el of obj.querySelectorAll('.page,.phone-content,.screen'))el.inert=!active;
 }
 $('#power').disabled=view!=='projects';
 $('#wake').disabled=view!=='contact';
 layout(animate);
}
for(const obj of objects){
 let touchStart=null, pendingTap;
 function approach(){
  if(view||obj.inert||$('main').inert)return;
  lastTrigger=obj.querySelector('.hit');
  location.hash=obj.id;
 }
 obj.addEventListener('pointerdown',e=>{
  if(!view&&e.isPrimary&&e.pointerType==='touch')touchStart=e;
 });
 obj.addEventListener('pointercancel',()=>touchStart=null);
 obj.addEventListener('pointerup',e=>{
  if(touchStart&&e.pointerId===touchStart.pointerId&&
     Math.hypot(e.clientX-touchStart.clientX,e.clientY-touchStart.clientY)<10){
   pendingTap=setTimeout(approach,160);
  }
  touchStart=null;
 });
 obj.addEventListener('click',()=>{
  clearTimeout(pendingTap);
  approach();
 });
}
window.addEventListener('hashchange',()=>navigate());
window.addEventListener('resize',()=>layout(false));
let index=0;
const slides=[...document.querySelectorAll('article')];
const glyphs=[
 'M12 2v20M3.34 7l17.32 10m0-10L3.34 17M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4m10 12-1-4 4-1M4 13l4 1-1 4M17 6l-1 4 4 1',
 'M3 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M5 16h9a3 3 0 1 1-3 3',
 'M8 3h8q3 0 3 3v9q0 3-3 3H8q-3 0-3-3V6q0-3 3-3ZM5 11h14M12 3v8M8 15h.5m7 0h.5M9 18l-3 3m9-3 3 3',
 'M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3ZM2 10h20M6 15h4'
];
const shortcuts=slides.map((slide,i)=>{
 const button=document.createElement('button');
 const name=slide.querySelector('h2');
 const icon=document.createElement('span');
 icon.className='project-icon';
 icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[i]+'"/></svg>';
 button.append(icon.cloneNode(true),name.textContent);
 name.prepend(icon);
 const stack=slide.querySelector('b');
 const tags=stack.textContent.split(' · ').map(text=>{
  const tag=document.createElement('span');
  tag.textContent=text;
  return tag;
 });
 stack.replaceChildren(...tags);
 button.onclick=()=>change(i-index);
 $('.project-index').append(button);
 return button;
});
function change(delta){
 index=(index+delta+slides.length)%slides.length;
 slides.forEach((slide,i)=>slide.hidden=i!==index);
 shortcuts.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));
 $('#count').textContent=[index+1,slides.length].map(n=>String(n).padStart(2,'0')).join(' / ');
 $('.slides').scrollTop=0;
}
change(0);
$('#next').onclick=()=>change(1);
$('#prev').onclick=()=>change(-1);
window.addEventListener('keydown',e=>{
 if(!options.hidden&&e.key==='Escape'){
  menuButton.focus();
  dismissMenu();
  return;
 }
 if(e.key==='Escape'&&view)location.hash='desk';
 if(view==='projects'&&!desktop.hidden&&!projectWindow.hidden&&['ArrowRight','ArrowLeft'].includes(e.key))change(e.key==='ArrowRight'?1:-1);
});
$('#copy').onclick=async()=>{
 const link=$('.phone-content a[href^="mailto"]');
 try{
  await navigator.clipboard.writeText(link.textContent);
  $('#copy').textContent='Email copied';
 }catch{
  window.getSelection().selectAllChildren(link);
  $('#copy').textContent='Copy manually';
 }
 setTimeout(()=>$('#copy').textContent='Copy email',2200);
};
let lastTap=0;
const desktop=$('.screen'),projectWindow=$('.project-window');
const displayArea=$('.display-area');
function alignScreen(){
 const rect=displayArea.getBoundingClientRect();
 const scale=rect.width/displayArea.offsetWidth;
 if(!scale||!CSS.supports('zoom','1'))return;
 Object.assign(desktop.style,{
  zoom:scale,width:displayArea.offsetWidth+'px',height:displayArea.offsetHeight+'px',
  left:rect.left/scale+'px',top:rect.top/scale+'px'
 });
 if(desktop.parentElement===displayArea)$('main').append(desktop);
}
const clockFormat=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
let clockTimer;
function showTime(){
 const now=new Date();
 $('#clock').textContent=clockFormat.format(now).replaceAll(',','');
 clockTimer=setTimeout(showTime,60000-now.getTime()%60000);
}
function expandWindow(expanded){
 desktop.classList.toggle('expanded',expanded);
 const button=$('#maximize');
 button.setAttribute('aria-pressed',String(expanded));
 button.title=expanded?'Exit full screen':'Full screen';
 button.setAttribute('aria-label',button.title);
}
$('#sidebar-toggle').onclick=()=>{
 const hidden=projectWindow.classList.toggle('collapsed');
 $('#sidebar-toggle').setAttribute('aria-pressed',String(!hidden));
};
$('#maximize').onclick=()=>expandWindow(!desktop.classList.contains('expanded'));
$('#close-window').onclick=leaveDeskView;
$('#minimize').onclick=()=>{
 expandWindow(false);
 projectWindow.hidden=true;
 $('#restore').hidden=false;
 $('#restore').focus({preventScroll:true});
};
$('#restore').onclick=()=>{
 projectWindow.hidden=false;
 $('#restore').hidden=true;
 $('#minimize').focus({preventScroll:true});
};
$('#finder').onclick=()=>{
 if(projectWindow.hidden)$('#restore').click();
 else $('.slides').focus({preventScroll:true});
};
const options=$('.menu-options');
let menuButton;
function dismissMenu(){
 options.hidden=true;
 menuButton?.setAttribute('aria-expanded','false');
 menuButton=null;
}
const menus={
 app:()=>[['Read résumé',()=>location.hash='resume'],['Contact',()=>location.hash='contact'],['Back to desk',leaveDeskView]],
 view:()=>[[projectWindow.classList.contains('collapsed')?'Show sidebar':'Hide sidebar',()=>$('#sidebar-toggle').click()],['Full screen',()=>expandWindow(true)]],
 go:()=>slides.map((slide,i)=>[slide.querySelector('h2').textContent,()=>change(i-index)]),
 window:()=>[[projectWindow.hidden?'Restore':'Minimize',()=>$(projectWindow.hidden?'#restore':'#minimize').click()],['Close',leaveDeskView]]
};
for(const button of desktop.querySelectorAll('[data-menu]')){
 button.setAttribute('aria-expanded','false');
 button.onclick=()=>{
  const open=menuButton===button;
  dismissMenu();
  if(open)return;
  menuButton=button;
  options.replaceChildren();
  for(const [name,run] of menus[button.dataset.menu]()){
   const item=document.createElement('button');
   item.textContent=name;
   item.onclick=()=>{
    dismissMenu();
    if(projectWindow.hidden&&['view','go'].includes(button.dataset.menu))$('#restore').click();
    run();
   };
   options.append(item);
  }
  options.style.left=button.offsetLeft+'px';
  options.hidden=false;
  button.setAttribute('aria-expanded','true');
  if(keyboardMode)options.firstChild.focus();
 };
}
desktop.addEventListener('pointerdown',e=>{if(!e.target.closest('.menubar'))dismissMenu()});
desktop.addEventListener('focusout',e=>{if(!e.relatedTarget?.closest('.menubar'))dismissMenu()});
function laptopPower(on){
 dismissMenu();
 clearTimeout(clockTimer);
 if(on){
  showTime();
  if(cameraReady)alignScreen();
 }else if(desktop.parentElement!==displayArea){
  displayArea.append(desktop);
  Object.assign(desktop.style,{zoom:'',width:'',height:'',left:'',top:''});
 }
 expandWindow(false);
 projectWindow.hidden=false;
 $('#restore').hidden=true;
 desktop.hidden=!on;
 $('#projects').classList.toggle('awake',on);
 $('#power').setAttribute('aria-pressed',String(on));
 $('#power').title=on?'Turn laptop off':'Turn laptop on';
 $('#power').setAttribute('aria-label',$('#power').title);
}
function phonePower(on){
 $('.phone-content').hidden=!on;
 $('#wake').hidden=on;
 $('#contact').classList.toggle('awake',on);
}
$('#power').onclick=()=>{
 if(view==='projects')laptopPower($('.screen').hidden);
};
$('#wake').onclick=event=>{
 if(view!=='contact')return;
 const now=performance.now();
 if(event.detail===0||(lastTap&&now-lastTap<450)){
  phonePower(true);
  if(event.detail===0)$('.phone-content a').focus({preventScroll:true});
  lastTap=0;
 }else lastTap=now;
};
function leaveDeskView(){
 if(view)location.hash='desk';
}
$('main').addEventListener('click',event=>{
 if(!event.target.closest('.object,.screen'))leaveDeskView();
});
let wheelUntil=0, travel=0, lastWheel=0;
window.addEventListener('wheel',event=>{
 const now=performance.now();
 if(!view&&(event.ctrlKey||event.metaKey)&&now<wheelUntil){
  event.preventDefault();
  wheelUntil=now+240;
  return;
 }
 if(!view||event.deltaY<=0)return;
 if(!event.ctrlKey&&!event.metaKey){
  const pane=event.target.closest('.slides,.phone-content');
  if(pane&&pane.scrollHeight>pane.clientHeight)return;
  travel=now-lastWheel>180?event.deltaY:travel+event.deltaY;
  lastWheel=now;
  if(travel>=85){travel=0;leaveDeskView()}
  return;
 }
 event.preventDefault();
 wheelUntil=now+240;
 leaveDeskView();
},{passive:false});
let pinch=0;
const separation=touches=>Math.hypot(touches[0].clientX-touches[1].clientX,touches[0].clientY-touches[1].clientY);
window.addEventListener('touchstart',event=>{
 pinch=view&&event.touches.length===2?separation(event.touches):0;
},{passive:true});
window.addEventListener('touchmove',event=>{
 if(!pinch||event.touches.length!==2)return;
 const ratio=separation(event.touches)/pinch;
 if(ratio<1&&event.cancelable)event.preventDefault();
 if(ratio<.86)leaveDeskView();
},{passive:false});
window.addEventListener('gesturechange',event=>{
 if(view&&event.scale<1){
  event.preventDefault();
  if(event.scale<.9)leaveDeskView();
 }
},{passive:false});
navigate(false);


const canvas = $('.inside canvas');
const ctx = canvas.getContext('2d');
const size = 140;
const cells = size*size;
let heightField = new Float32Array(cells);
let previous = new Float32Array(cells);
const surface = document.createElement('canvas');
surface.width=surface.height=size;
const paint = surface.getContext('2d');
const pixels = paint.createImageData(size,size);
const bubbles = Array.from({length:850},()=>({
 a:Math.random()*Math.PI*2,
 r:1-Math.pow(Math.random(),3)*.105,
 s:.5+Math.random()**4*4
}));
function wave(){
 for(let y=1;y<size-1;y++){
  for(let x=1;x<size-1;x++){
   const i=y*size+x;
   if((x-70)**2+(y-70)**2>=69**2)continue;
   const lap=heightField[i+1]+heightField[i-1]+heightField[i-size]+heightField[i+size]-4*heightField[i];
   previous[i]=heightField[i]+.974*(heightField[i]-previous[i])+.35*lap;
  }
 }
 [heightField,previous]=[previous,heightField];
}
function pour(t){
 ctx.clearRect(0,0,560,560);
 if(t>=1){hardware?.liquid(1);return;}
 const radius=hardware?280:280*(1-.12*t-.88*t**5);
 const phase=t*13;
 const spin=phase*.65;
 for(let y=0;y<size;y++){
  for(let x=0;x<size;x++){
   const i=y*size+x;
   const u=(x-70)/70,v=(y-70)/70;
   const r=Math.sqrt(u*u+v*v);
   const edge=Math.max(0,(r-.86)*7);
   const swirl=Math.sin(Math.atan2(v,u)*4+13*r-phase);
   const slope=(heightField[i-1]-heightField[i+1]+heightField[i-size]-heightField[i+size])||0;
   const light=Math.max(0,1-((u+.42+slope*.04)**2*11+(v+.42)**2*28));
   const shine=light*light*42+Math.min(100,Math.max(-12,slope*21))+swirl*t*13;
   pixels.data[4*i]=40+edge*113+shine+6*r;
   pixels.data[4*i+1]=18+edge*68+shine+3*r;
   pixels.data[4*i+2]=9+edge*30+shine;
   pixels.data[4*i+3]=255;
  }
 }
 paint.putImageData(pixels,0,0);
 ctx.save();
 ctx.translate(280,280);
 ctx.beginPath();
 for(let j=0;j<180;j++){
  const a=j*Math.PI/90;
  const r=radius*(1+t*.018*Math.sin(a*7-phase)+t*.026*Math.cos(a*4+phase));
  ctx.lineTo(r*Math.cos(a),r*Math.sin(a));
 }
 ctx.closePath();ctx.clip();
 const extent=radius*(1+.05*t);
 ctx.drawImage(surface,-extent,-extent,extent*2,extent*2);
 ctx.beginPath();
 for(const b of bubbles){
  const angle=b.a+spin*(1.3-b.r+.1*Math.sin(b.a*4));
  const r=radius*b.r*(1-.045*Math.sin(3*angle+phase));
  const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
  ctx.moveTo(x+b.s,y);
  ctx.arc(x,y,b.s,0,Math.PI*2);
 }
 ctx.fillStyle='#985f33';ctx.fill();ctx.strokeStyle='#ebbc78';ctx.stroke();
 ctx.restore();
 hardware?.liquid(t,heightField,size);
}
let drained=false;
function drain(){
 const refilling=drained;
 const button=$('#drain');
 button.disabled=true;
 button.textContent=refilling?'Refilling…':'Drinking…';
 statusText.textContent='';
 previous.fill(0);
 heightField.fill(0);
 let elapsed=0;
 const start=performance.now();
 function flowStep(now){
  const t=reduce.matches?1:Math.max(0,Math.min(1,(now-start)/3400));
  while(t<1&&elapsed<t*204){
   const angle=elapsed*.16;
   const x=Math.round(70+32*Math.sin(angle));
   const y=Math.round(70+32*Math.cos(angle));
   const direction=refilling?-1:1;
   heightField[y*size+x]+=1.4*direction;
   heightField[70*size+70]-=.8*direction;
   wave();elapsed++;
  }
  if(t===1){previous.fill(0);heightField.fill(0)}
  const progress=t*t*(3-2*t);
  pour(refilling?1-progress:progress);
  if(t<1)requestAnimationFrame(flowStep);
  else{
   drained=!refilling;
   button.textContent=drained?'Refill coffee':'Drink coffee';
   button.disabled=false;
   statusText.textContent=drained?$('#coffee-message').textContent.replace(/\s+/g,' '):'Coffee refilled';
  }
 }
 requestAnimationFrame(flowStep);
}
$('#drain').onclick=drain;
pour(0);







