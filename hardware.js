function buildDesk(liquid){
 const T=window.THREE;
 if(!T)return;
 const surface=document.createElement('canvas');
 surface.id='hardware';
 surface.setAttribute('aria-hidden','true');
 const gl=surface.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});
 if(!gl)return;
 const renderer=new T.WebGLRenderer({canvas:surface,context:gl,alpha:true,antialias:true});
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,100,20000);
 const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();
  parent.add(g);g.position.set(x,-y,z);return g;
 };
 const root=group(scene),spin=group(root),world=group(spin);
 const objects={};
 for(const id of ['projects','pen','coffee','contact'])objects[id]=group(world);
 const {projects:mac,contact:phone,pen,coffee:cup}=objects;
 const mesh=(parent,geo,mat,x=0,y=0,z=0)=>{
  const m=new T.Mesh(geo,mat);
  parent.add(m);m.position.set(x,-y,z);return m;
 };
 function bitmap(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  return tex;
 }
 const env=bitmap(1024,512,c=>{
  const g=c.createLinearGradient(0,0,0,512);
  ['#f8f6f4','#c1c2c5','#242632','#8c8078','#302522'].forEach((color,i)=>g.addColorStop(i/4,color));
  c.fillStyle=g;c.fillRect(0,0,1024,512);
  c.fillStyle='white';
  for(const x of [10,90,180,630,948])c.fillRect(x,42,58,208);
  c.fillRect(300,93,180,40);
 });
 env.mapping=T.EquirectangularReflectionMapping;
 scene.environment=env;
 scene.add(new T.HemisphereLight(0xfffafa,0x9b8178,.76));
 const key=new T.DirectionalLight(0xfff7ea,1.65);
 key.position.set(-450,600,820);scene.add(key);
 const fill=new T.DirectionalLight(0xe2ecff,.5);
 fill.position.set(500,-160,360);scene.add(fill);
 const finish=(color,metalness=.1,roughness=.42,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
 const alloy=finish(0xcdcfd1,.71,.3), edge=finish(0x81858c,.77,.27),black=finish(0x090a0d,.15,.34);
 const gold=finish(0xeab963,.88,.21),ink=finish(0x111215,.47,.2),ceramic=finish(0xf6efe3,.04,.26);
 function shape(w,h,r){
  const s=new T.Shape(),x=w/2,y=h/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);
  s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);
  s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);
  s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI);
  return s;
 }
 function slab(p,w,h,d,r,m,x,y,z,b=.6){
  b=Math.min(b,d*.45,r*.85);
  const geo=new T.ExtrudeGeometry(shape(w-2*b,h-2*b,r-b),{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:r>10?12:5});
  return mesh(p,geo,m,x,y,z-d/2+b);
 }
 function decal(p,w,h,tex,x,y,z,r=1){
  const g=new T.ShapeGeometry(shape(w,h,r),16);
  const a=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<a.count;i++)uv.setXY(i,a.getX(i)/w+.5,a.getY(i)/h+.5);
  return mesh(p,g,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z);
 }
 function shadow(p,w,h,x,y,r,blur,opacity){
  const margin=blur*2;
  const tex=bitmap(Math.ceil((w+margin*2)*2),Math.ceil((h+margin*2)*2),c=>{
   c.filter='blur('+blur+'px)';c.fillStyle='rgba(19,9,4,'+opacity+')';
   c.beginPath();c.roundRect(2*margin,2*margin,2*w,2*h,r*2);c.fill();
  });
  decal(p,w+2*margin,h+2*margin,tex,x,y,.05);
 }
 function tube(p,points,r,m){
  const spline=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,-y,z)));
  return mesh(p,new T.TubeGeometry(spline,56,r,28,false),m);
 }
 function cylinder(p,r1,r2,h,m,x,y,z,axis='z'){
  const o=mesh(p,new T.CylinderGeometry(r1,r2,h,80),m,x,y,z);
  if(axis==='z')o.rotation.x=Math.PI/2;
  if(axis==='x')o.rotation.z=-Math.PI/2;
  return o;
 }
 const deskGroup=group(world);
 const plank=slab(deskGroup,1840,1330,54,38,finish(0x653c25,.04,.39),0,-135,-30,10);
 const grain=new T.TextureLoader().load(window.deskGrain,()=>frame(lastPose));
 grain.colorSpace=T.SRGBColorSpace;
 grain.wrapS=grain.wrapT=T.RepeatWrapping;
 grain.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const xyz=plank.geometry.attributes.position,uv=plank.geometry.attributes.uv;
 for(let i=0;i<xyz.count;i++){
  uv.setXY(i,xyz.getX(i)/1840+.5,(xyz.getY(i)+xyz.getZ(i)*.45)/1430+.5);
 }
 plank.material.map=grain;
 plank.material.color.set(0xf8ede0);
 plank.material.roughness=.68;

 for(const x of [-804,804]){
  for(const y of [-652,402]){
   slab(deskGroup,90,90,720,12,ink,x,y,-410,4);
  }
 }
 slab(deskGroup,1720,1120,36,26,ink,0,-135,-69,5);
 const plaster=bitmap(2048,1024,(c,w,h)=>{
  const colors=c.createLinearGradient(0,0,0,h);
  colors.addColorStop(0,'#e4dcd0');
  colors.addColorStop(.45,'#d8cfc3');
  colors.addColorStop(.72,'#bfb6ab');
  colors.addColorStop(1,'#a39b91');
  c.fillStyle=colors;c.fillRect(0,0,w,h);
  const grain=c.getImageData(0,0,w,h);
  for(let i=0;i<grain.data.length;i+=4){
   const value=(Math.random()-.5)*10;
   for(let j=0;j<3;j++)grain.data[i+j]+=value;
  }
  c.putImageData(grain,0,0);
 });
 const wall=mesh(world,new T.PlaneGeometry(14000,4900),new T.MeshBasicMaterial({map:plaster}),0,-800,1680);
 wall.rotation.x=Math.PI/2;
 const wallShadow=bitmap(1024,256,(c,w,h)=>{
  const gradient=c.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,'#34231800');
  gradient.addColorStop(.42,'#34231808');
  gradient.addColorStop(.65,'#24150820');
  gradient.addColorStop(.77,'#2415086e');
  gradient.addColorStop(.795,'#1b100cca');
  gradient.addColorStop(1,'#1b100c52');
  c.fillStyle=gradient;c.fillRect(0,0,w,h);
  const feather=c.createLinearGradient(0,0,w,0);
  feather.addColorStop(0,'transparent');
  feather.addColorStop(.06,'black');
  feather.addColorStop(.94,'black');
  feather.addColorStop(1,'transparent');
  c.globalCompositeOperation='destination-in';
  c.fillStyle=feather;c.fillRect(0,0,w,h);
 });
 const joint=mesh(world,new T.PlaneGeometry(1980,390),new T.MeshBasicMaterial({map:wallShadow,transparent:true,depthWrite:false}),0,-799,110);
 joint.rotation.x=Math.PI/2;
 const skirting=slab(world,14000,20,90,3,finish(0xbcb1a3,.02,.8),0,-790,-725,2);
 const tile=bitmap(512,512,c=>{
  const img=c.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const i=4*(y*512+x),noise=Math.random()*13-6;
   const v=147+noise+2*Math.sin(x*.03+y*.016)+2*Math.cos(y*.021)-(x<2||y<2?29:0);
   img.data.set([v+6,v+2,v-6,255],i);
  }
  c.putImageData(img,0,0);
 });
 tile.wrapS=tile.wrapT=T.RepeatWrapping;
 tile.repeat.set(32,32);
 const ground=mesh(world,new T.PlaneGeometry(28000,28000),new T.MeshBasicMaterial({map:tile}),0,0,-770);
 ground.rotation.z=.17;
 const ambient=bitmap(1024,1024,c=>{
  c.filter='blur(80px)';c.fillStyle='#130c08a6';c.fillRect(126,140,760,732);
 });
 decal(world,3000,2270,ambient,215,15,-763);
 const glass=bitmap(1024,1024,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h*.77);
  [[0,'#101115'],[.18,'#1f2228'],[.34,'#292d32'],[.344,'#17191d'],[.67,'#090b0e'],[1,'#181b20']].forEach(([p,v])=>g.addColorStop(p,v));
  c.fillStyle=g;c.fillRect(0,0,w,h);
  const l=c.createLinearGradient(0,0,0,h);
  l.addColorStop(0,'#b9c8da18');l.addColorStop(.3,'#abc1dd07');l.addColorStop(1,'#090b0e00');
  c.fillStyle=l;c.fillRect(0,0,w,h);
 });
 shadow(mac,605,345,10,183,24,24,.72);
 shadow(mac,599,340,1,175,21,7,.85);
 slab(mac,599,342,17,20,alloy,0,172,10,5);
 slab(mac,599,343,3,19,alloy,0,172,18,1);
 slab(mac,541,194,2,10,black,0,113,19);
 slab(mac,234,113,1,9,edge,0,279,19.5);
 slab(mac,232,111,.9,8,alloy,0,279,19.9);
 slab(mac,100,6,4,3,edge,0,341,18,1.4);
 slab(mac,525,9,8,4,black,0,6,21,1.8);
 for(const x of [-300,300]){
  for(const y of [37,68,100])slab(mac,1.8,21,6,.88,black,x,y,10);
 }
 const speakers=bitmap(80,1000,c=>{
  c.fillStyle='#33343a';
  for(let j=0;j<114;j++)for(let i=0;i<8;i++){c.beginPath();c.arc(i*9+6,j*8.6+8,2,0,Math.PI*2);c.fill()}
 });
 for(const x of [-285,285])decal(mac,15,188,speakers,x,113,20);
 const keyTex=bitmap(1620,580,c=>{
  c.scale(3,3);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';
  const lines=document.querySelectorAll('.keyboard div');
  lines.forEach((line,row)=>{
   let x=4;
   const units=[...line.children].map((k,i)=>!i||i===line.children.length-1?1.45:row===5&&i===3?6:1);
   const unit=(532-3*(units.length-1))/units.reduce((a,b)=>a+b);
   Array.from(line.children).forEach((k,i)=>{
    const width=units[i]*unit,cx=x+width/2,cy=4+row*31.3+14;
    slab(mac,width,28,3,4,ink,cx-270,cy+17.2,21.45,1.1);
    if(k.id==='power'){
     cylinder(mac,12,12,1,black,cx-270,cy+17.2,23.2);
    }else{
     let label=k.textContent;
     if(row===5)label=['fn','⌃','⌥','','⌘','←','↑','↓','→'][i];
     c.font=(label.length>1?'10':'13')+'px Arial';
     c.fillText(label,cx,cy+.5);
    }
    x+=width+3;
   });
  });
 });
 decal(mac,540,193,keyTex,0,113.5,23.6);
 const lid=group(mac,0,0,20);
 lid.rotation.x=53*Math.PI/180;
 slab(lid,600,368,8,18,alloy,0,-184,-3.8,2);
 slab(lid,597,365,1.6,16,black,0,-184,.4);
 decal(lid,579,341,glass,0,-187,1.5,10);
 slab(lid,76,15,1,4,black,0,-352,2);
 cylinder(lid,3.5,3.5,.6,finish(0x1f2d43,.6,.15),0,-351,2.8);
 shadow(phone,153,307,7,11,26,14,.81);
 shadow(phone,150,307,2,4,24,5,.85);
 slab(phone,149,307,15,25,edge,0,0,8,3.5);
 slab(phone,147,305,3,24,black,0,0,15.5,1.3);
 decal(phone,139,297,glass,0,0,17.2,20);
 slab(phone,44,12,1,6,black,0,-136,17.7,.4);
 cylinder(phone,3.1,3.1,.5,finish(0x142037,.42,.21),14,-136,18.4);
 for(const [x,y,h] of [[-75,-84,17],[-75,-44,28],[-75,-7,28],[75,-28,48]]){
  slab(phone,3,h,5,1.4,alloy,x,y,8,1);
 }
 for(const x of [-74,74])for(const y of [-100,100])slab(phone,1.2,2,11,.5,black,x,y,8);
 slab(phone,27,2,6,1,black,0,153.6,8);
 for(const sign of [-1,1])for(let i=0;i<6;i++)cylinder(phone,1.5,1.5,2,black,sign*(22+i*4),153.5,8,'y');
 shadow(pen,292,23,18,9,12,12,.72);
 shadow(pen,287,16,12,4,8,4,.88);
 const barrel=(from,to,r1,r2,m)=>cylinder(pen,r2,r1,to-from,m,(from+to)/2,0,12,'x');
 barrel(-157,-152,.5,1.8,edge);
 barrel(-152,-125,1.8,9,gold);
 barrel(-125,-112,9,10.7,ink);
 barrel(-112,-109,10.9,11,gold);
 barrel(-109,62,10.9,12,ink);
 barrel(62,67,12.2,12.2,gold);
 barrel(67,70,12,12,ink);
 barrel(70,72,12.2,12.2,gold);
 barrel(72,147,12,11.9,ink);
 barrel(147,151,12,11.7,gold);
 barrel(151,157,11.7,8,ink);
 tube(pen,[[149,0,21],[147,0,26],[126,0,27],[87,0,26],[82,0,24]],2.2,gold);
 let engraving;
 function sign(){
  const tex=bitmap(1536,240,c=>{
   c.font='168px Script, cursive';c.fillStyle='#ffdb89';c.textAlign='center';c.fillText('Lohith Krishnan',768,158);
  });
  if(engraving){
   engraving.material.map.dispose();engraving.material.map=tex;return;
  }
  const g=new T.PlaneGeometry(157,24,32,40),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
   const angle=a.getY(i)/11.6;
   const r=11.68+a.getX(i)*.0064;
   a.setXYZ(i,a.getX(i),r*Math.sin(angle),r*Math.cos(angle));
  }
  engraving=mesh(pen,g,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),-25,0,12);
 }
 sign();
 shadow(cup,187,176,-48,-49,88,36,.68);
 shadow(cup,142,142,-5,-5,71,12,.94);
 const profile=[[0,1],[54,1],[57,2],[58,5],[58,7],[64,9],[68,12],[72,18],[76,27],[79,39],[82,55],[85,85],[87.5,124],[88,133],[87.4,135.2],[85.8,136.8],[83,137],[81.4,136.2],[80.3,134.6],[80,132],[78,86],[74,54],[69,31],[66,24],[61,19],[52,17],[0,17]];
 const mug=mesh(cup,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),144),ceramic);
 mug.rotation.x=Math.PI/2;
 const glaze=bitmap(1024,512,(c,w,h)=>{
  const light=c.createLinearGradient(0,0,w,0);
  [[0,'#c0aa92'],[.13,'#e7dccc'],[.36,'#fffdf7'],[.45,'#eee7dd'],[.67,'#b4a391'],[.83,'#988473'],[1,'#c0aa92']].forEach(([k,col])=>light.addColorStop(k,col));
  c.fillStyle=light;c.fillRect(0,0,w,h);
  const depth=c.createLinearGradient(0,0,0,h);
  [[0,'#56381466'],[.24,'#74583918'],[.48,'#fffdf7ab'],[.55,'#fffdf7de'],[.61,'#fffdf7de'],[.69,'#784d2c33'],[1,'#30211188']].forEach(([k,col])=>depth.addColorStop(k,col));
  c.fillStyle=depth;c.fillRect(0,0,w,h);
 });
 mug.material=finish(0xfffaf5,.02,.19,{map:glaze});
 tube(cup,[[81,0,109],[105,0,116],[126,0,111],[137,0,96],[138,0,79],[130,0,60],[112,0,45],[91,0,36],[74,0,37]],10.4,ceramic);
 const shade=bitmap(512,512,c=>{
  const g=c.createRadialGradient(254,248,30,256,256,256);
  g.addColorStop(0,'#efe9e2');g.addColorStop(.6,'#e7ded4dd');g.addColorStop(1,'#ddd2c400');
  c.fillStyle=g;c.fillRect(0,0,512,512);
  c.font='bold 45px Arial';c.textAlign='center';c.fillStyle='#34271d';
  const lines=document.getElementById('coffee-message').textContent.split('\n');
  lines.forEach((line,i)=>c.fillText(line,256,271+54*(i-(lines.length-1)/2)));
 });
 decal(cup,118,118,shade,0,0,19.6,58.9).rotation.z=22*Math.PI/180;
 const coffeeMap=new T.CanvasTexture(liquid);
 coffeeMap.colorSpace=T.SRGBColorSpace;
 coffeeMap.generateMipmaps=false;
 coffeeMap.minFilter=T.LinearFilter;
 const fluid=new T.RingGeometry(.0001,1,128,28);
 const coffee=mesh(cup,fluid,new T.MeshBasicMaterial({map:coffeeMap,transparent:true}),0,0,103);
 const puddle=mesh(cup,new T.CircleGeometry(1,160),new T.MeshBasicMaterial({color:0x30160c}),0,0,102.9);
 const sizes={};
 let lastPose;
 function frame(pose){
  if(!pose)return;
  lastPose=pose;
  const [x,y,z,tilt,turn,zoom,offset]=pose;
  const w=innerWidth,h=innerHeight;
  const d=Math.max(2200,h*2.5);
  if(sizes.w!==w||sizes.h!==h){
   sizes.w=w;sizes.h=h;
   renderer.setPixelRatio(Math.min(2,Math.max(1.75,devicePixelRatio),Math.sqrt(4800000/(w*h))));
   renderer.setSize(w,h,false);
   camera.position.z=d;camera.aspect=w/h;camera.fov=360/Math.PI*Math.atan(h/(2*d));camera.updateProjectionMatrix();
  }
  root.rotation.x=-tilt*Math.PI/180;root.position.y=-offset;root.scale.setScalar(zoom);
  spin.rotation.z=-turn*Math.PI/180;world.position.set(-x,y,-z);
  renderer.render(scene,camera);
 }
 document.fonts.load('168px Script').then(()=>{sign();frame(lastPose)});
 document.querySelector('main').insertBefore(surface,document.querySelector('#camera'));
 document.body.classList.add('rendered');
 return {
  frame,
  arrange(positions,scales){
   deskGroup.scale.set(scales.tableWidth,scales.tableDepth,1);
   deskGroup.position.y=-scales.tableY;
   wall.position.y=800*scales.tableDepth-scales.tableY;
   joint.position.y=wall.position.y-1;
   joint.scale.x=scales.tableWidth;
   skirting.position.y=wall.position.y-10;
   for(const [name,o] of Object.entries(objects)){
    const [x,y,a]=positions[name];
    o.position.set(x,-y,0);o.rotation.z=-a*Math.PI/180;
    o.scale.setScalar(scales[name]||1);
   }
  },
  
  liquid(t,field,stride){
   coffee.visible=puddle.visible=t<1;
   const h=121-100*t;
   const r=(80-9*t)*(1-t**10);
   coffee.scale.setScalar(r);puddle.scale.setScalar(r*.96);
   coffee.position.z=h;puddle.position.z=h-.3;
   if(field){
    const v=fluid.attributes.position,half=stride/2;
    for(let i=0;i<v.count;i++){
     const x=Math.round(half+v.getX(i)*(half-2));
     const y=Math.round(half-v.getY(i)*(half-2));
     v.setZ(i,Math.min(2.2,Math.max(-.4,field[y*stride+x]*.29)));
    }
    v.needsUpdate=true;
   }
   coffeeMap.needsUpdate=true;
   frame(lastPose);
  }
 };
}






