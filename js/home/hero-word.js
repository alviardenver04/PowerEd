// Hero word: "PowerEd" built like a piping job: each letter is a pipe run with flanges, elbows and valves,
// the "o" is a pressure gauge and the "E" ends in insulator bushings. Pieces slide into place one by one.
// They fly in and assemble, push away from the cursor, and rebuild on click.
(function(){
const el=document.getElementById('word');if(!window.THREE||!el)return;
const cs=getComputedStyle(document.documentElement),col=v=>new THREE.Color(cs.getPropertyValue(v).trim());
let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){return}
r.setPixelRatio(Math.min(devicePixelRatio,2));el.prepend(r.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,1000),root=new THREE.Group();scene.add(root);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),rnd=()=>Math.random()-.5,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const C=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s),B=(x,y,z)=>new THREE.BoxGeometry(x,y,z),H=Math.PI/2;
// Colour keys for parts: a = cyan pipework, b = amber flanges and fittings, s = steel, r = red handwheels and needle, w = white porcelain
const P={a:col('--accent'),b:col('--sky'),s:col('--steel'),r:col('--volt'),w:col('--ink')},Z=[0,0,0]; // all blues: a = cyan, b = pale sky, s = steel, r = electric indigo, w = white
// merge: several shapes -> one outline geometry with per-shape colour (each entry: [shape, position, rotation, colour key])
// merge: several shapes -> one outline geometry, plus a matching solid body (userData.solid) so each part hides what is behind it
const merge=list=>{const pos=[],cl=[],sol=[];list.forEach(([g,p=Z,rt=Z,c='a'])=>{const e=new THREE.EdgesGeometry(g,20),s=g.index?g.toNonIndexed():g.clone();
 for(const x of[e,s]){x.rotateX(rt[0]);x.rotateY(rt[1]);x.rotateZ(rt[2]);x.translate(...p)}
 const arr=e.attributes.position.array,k=P[c];pos.push(...arr);sol.push(...s.attributes.position.array);for(let i=0;i<arr.length/3;i++)cl.push(k.r,k.g,k.b)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sol,3));g.userData.solid=sg;
 // keep the solid body in step when the outline is scaled, moved or copied
 const BG=THREE.BufferGeometry.prototype;
 g.scale=function(x,y,z){BG.scale.call(this,x,y,z);this.userData.solid.scale(x,y,z);return this};
 g.translate=function(x,y,z){BG.translate.call(this,x,y,z);this.userData.solid.translate(x,y,z);return this};
 g.clone=function(){const c=BG.clone.call(this);c.userData={solid:this.userData.solid.clone()};c.scale=this.scale;c.translate=this.translate;c.clone=this.clone;return c};
 return g};
const fill=new THREE.MeshBasicMaterial({color:col('--surface'),polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),mat=new THREE.LineBasicMaterial({vertexColors:true}),hot=new THREE.LineBasicMaterial({color:col('--ink')}),
 glow=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.28,depthWrite:false}); // faint outer copy that makes every stroke read heavier
// Letter shapes (units: capital height 10). Each inner list is one pipe run through those points; 'gauge' draws a dial.
// Simplified, blocky letter shapes: fewer, longer strokes so each piece of equipment can be bigger
const LETTERS=[[6.5,[[[0,0],[0,10],[5.5,10],[5.5,5],[0,5]]]], [7,'gauge'], [7,[[[0,7],[1.5,0],[3,5],[4.5,0],[6,7]]]],
 [7,[[[0,3.5],[6,3.5],[6,7],[0,7],[0,0],[6,0]]]], [5,[[[0,0],[0,7],[4,7]]]],
 [6.5,[[[5.5,10],[0,10],[0,0],[5.5,0]],[[0,5],[4.5,5]]]], [7,[[[6,10],[6,0],[0,0],[0,7],[6,7]]]]];
// Part shapes. bolts(): a ring of bolts around a flange along the y axis; ringZ(): the same facing the viewer
const bolts=(n,R,y)=>[...Array(n)].map((_,i)=>{const a=i/n*Math.PI*2;return[C(.07,.07,.24,6),[Math.cos(a)*R,y,Math.sin(a)*R],Z,'s']}),
 ringZ=(n,R,z)=>[...Array(n)].map((_,i)=>{const a=i/n*Math.PI*2;return[C(.07,.07,.3,6),[Math.cos(a)*R,Math.sin(a)*R,z],[H,0,0],'s']});
const pipeG=L=>merge([[C(.5,.5,L-.9,8)],[C(.82,.82,.18,16),[0,L/2-.5,0],Z,'b'],[C(.82,.82,.18,16),[0,-L/2+.5,0],Z,'b'],...bolts(8,.66,L/2-.5),...bolts(8,.66,-L/2+.5),[C(.58,.58,.3,8),Z,Z,'s'],[C(.58,.58,.3,8),[0,L/4,0],Z,'s'],[C(.58,.58,.3,8),[0,-L/4,0],Z,'s']]), // flanged spool with a pipe support band
 capG=merge([[C(.66,.66,.25,14),Z,[H,0,0],'b'],[C(.3,.3,.45,8),[0,0,.3],[H,0,0],'s'],...ringZ(6,.48,.1)]), // blind flange
 elbowG=merge([[new THREE.SphereGeometry(.55,8,6),Z,Z,'s'],[C(.52,.52,.12,12),Z,[H,0,0],'b'],[C(.52,.52,.12,12),Z,[0,0,H],'b']]), // fitting
 valveG=merge([[new THREE.IcosahedronGeometry(.62,0),Z,Z,'s'],[C(.35,.45,.6,10),[0,0,.6],[H,0,0],'b'],[B(.08,.08,.9),[.25,0,1.3]],[B(.08,.08,.9),[-.25,0,1.3]],
  [C(.04,.04,1.6,6),[0,0,1.4],[H,0,0],'s'],[new THREE.TorusGeometry(.55,.05,4,16),[0,0,2.1],Z,'r'],[B(1.1,.05,.05),[0,0,2.1],Z,'r'],[B(.05,1.1,.05),[0,0,2.1],Z,'r']]), // gate valve
 bushG=merge([[C(.14,.14,2,6),Z,Z,'w'],...[0,1,2,3,4].map(k=>[C(.5-k*.05,.5-k*.05,.1,10),[0,-.6+k*.32,0],Z,'w']),[C(.1,.1,.4,6),[0,1.2,0],Z,'b'],[C(.6,.6,.15,10),[0,-.9,0],Z,'b']]), // porcelain bushing
 tankG=L=>merge([[B(1.8,L-.6,1.8),Z,Z,'s'],...[...Array(5)].flatMap((_,k)=>{const y=-L/2+1.5+k*(L-3)/4;return[[B(.1,1.2,1.4),[1.15,y,0]],[B(.1,1.2,1.4),[-1.15,y,0]]]}),
  [C(.5,.5,1.8,12),[0,L/2,-.6],[0,0,H]],[B(.6,.3,.06),[0,-L/2+1.2,.93],Z,'r']]); // transformer tank with radiator fins, conservator and rating plate
const SPAN=60;let parts=[],t0=0,seg=0,jn=0;
// More tools and equipment, all drawn along the y axis so they can stand in for a letter stroke of length L
const blades=(n,R,y)=>[...Array(n)].map((_,j)=>{const q=j/n*Math.PI*2;return[B(.08,.12,R),[Math.cos(q)*R*.6,y,Math.sin(q)*R*.6],[.4,H-q,0]]});
const wrenchG=L=>merge([[B(.5,L-1.4,.25),[0,-.4,0],Z,'s'],[B(1.3,.5,.4),[.3,L/2-.9,0]],[B(1.3,.35,.4),[.3,L/2-.2,0]],[C(.28,.28,.5,10),[-.15,L/2-1.6,0],[H,0,0],'b'],[B(.6,.3,.3),[0,-L/2+.4,0],Z,'s'],...[...Array(5)].map((_,k)=>[B(.12,.12,.4),[-.25+k*.25,L/2-1.2,0],Z,'b'])]), // pipe wrench: handle, hook jaw with teeth, heel jaw, adjusting nut
 turbineG=L=>{const n=Math.max(2,Math.floor(L/1.2));return merge([[C(.18,.18,L,8),Z,Z,'s'],...[...Array(n)].flatMap((_,k)=>{const y=-L/2+.6+k*(L-1.2)/(n-1),R=.5+k*.1;return[[C(R*.5,R*.5,.12,10),[0,y,0],Z,'b'],...blades(14,R,y)]})])}, // turbine rotor: shaft and bladed stages
 hxG=L=>merge([[C(.6,.6,L-1.2,12)],[C(.8,.8,.2,14),[0,L/2-.6,0],Z,'b'],[C(.8,.8,.2,14),[0,-L/2+.6,0],Z,'b'],[C(.35,.6,.5,12),[0,L/2-.25,0]],[C(.6,.35,.5,12),[0,-L/2+.25,0]],
  [C(.2,.2,.7,8),[0,L/4,.7],[H,0,0],'b'],[C(.2,.2,.7,8),[0,-L/4,.7],[H,0,0],'b'],[B(1.2,.15,.9),[0,L/3,-.6],Z,'s'],[B(1.2,.15,.9),[0,-L/3,-.6],Z,'s'],...bolts(10,.7,L/2-.6),...bolts(10,.7,-L/2+.6)]), // heat exchanger: shell, bolted channel heads, nozzles, saddles
 motorG=L=>merge([[C(.65,.65,L-1.6,16),Z,Z,'s'],...[...Array(14)].map((_,j)=>{const q=j/14*Math.PI*2;return[B(.08,L-2,.3),[Math.cos(q)*.72,0,Math.sin(q)*.72],[0,H-q,0]]}),
  [C(.55,.65,.4,16),[0,L/2-.6,0],Z,'b'],[C(.65,.55,.4,16),[0,-L/2+.6,0],Z,'b'],[C(.12,.12,.6,8),[0,L/2-.1,0],Z,'s'],[B(.6,.5,.5),[0,0,.85],Z,'b'],[B(.3,L-2.4,1.6),[0,0,-.8],Z,'s'],[C(.7,.7,.5,16,1,true),[0,-L/2+.15,0],Z,'b']]), // electric motor: frame, cooling fins, end bells, shaft, terminal box, mounting foot, fan cover
 nutG=merge([[C(.6,.6,.45,6),Z,[H,0,0],'s'],[C(.75,.75,.08,16),[0,0,-.3],[H,0,0],'b'],[C(.28,.28,.6,10),Z,[H,0,0]]]), // hex nut on a washer
 gearG=merge([[C(.55,.55,.3,12),Z,[H,0,0],'s'],...[...Array(10)].map((_,j)=>{const q=j/10*Math.PI*2;return[B(.2,.25,.3),[Math.cos(q)*.68,Math.sin(q)*.68,0],[0,0,q-H]]}),[C(.18,.18,.5,8),Z,[H,0,0],'b']]), // spur gear
 miniGaugeG=merge([[new THREE.TorusGeometry(.6,.08,4,20),Z,Z,'w'],[C(.6,.6,.08,20),[0,0,-.1],[H,0,0],'s'],[B(.06,.5,.04),[.12,.15,.05],[0,0,-.7],'r'],[C(.12,.12,.5,6),[0,-.8,0],Z,'s']]); // small pressure gauge
// Strokes take turns between equipment types so neighbours differ; short strokes stay as pipe spools
[capG,nutG,miniGaugeG,elbowG,valveG,gearG,bushG].forEach(g=>g.scale(1.7,1.7,1.7)); // big fittings at the letter corners
// Each stroke = a thin steel backbone carrying a row of small components (hierarchy: small parts build each stroke, strokes build the letters)
// Heavy stroke: two cyan rails tied together by steel cross-braces, so every letter reads thick and bold
// Each stroke is a hydraulic cylinder: barrel, end caps, chrome rod, clevis eyes at both ends and two hydraulic ports
const spineG=L=>merge([[C(.75,.75,L*.58,12),[0,-L*.21+.1,0],Z,'s'],[C(.85,.85,.25,12),[0,-L/2+.35,0],Z,'b'],[C(.85,.85,.25,12),[0,L*.08,0],Z,'b'],
 [C(.35,.35,L*.42,10),[0,L*.29,0]],[new THREE.TorusGeometry(.45,.14,6,14),[0,L/2-.1,0],Z,'b'],[new THREE.TorusGeometry(.45,.14,6,14),[0,-L/2-.05,0],Z,'b'],
 [C(.15,.15,.5,6),[0,-L*.35,.8],[H,0,0],'b'],[C(.15,.15,.5,6),[0,0,.8],[H,0,0],'b']]);
const small=[nutG.clone().scale(.8,.8,.8),gearG.clone().scale(.85,.85,.85),miniGaugeG.clone().scale(.8,.8,.8),valveG.clone().scale(.7,.7,.7),
 turbineG(1.3).scale(1.3,1.3,1.3),capG.clone().scale(.8,.8,.8),bushG.clone().scale(.7,.7,.7)].map(g=>g.translate(0,0,.7)); // small parts sit on top of the plates
// Step through the pool 5 at a time, so the same part never appears twice in a row and the pattern takes a while to repeat
let pk=0;const pickSmall=()=>small[(pk++*5+3)%small.length];
function build(){
 const list=[];let x0=-27.8;
 LETTERS.forEach(([w,runs],li)=>{
  if(runs==='gauge'){ // the "o": bezel, dial, ticks, stem and a separate needle
   const ticks=[...Array(17)].map((_,k)=>{const a=(225-270*k/16)*Math.PI/180,l=k%4?.35:.7;return[B(.1,l,.05),[Math.cos(a)*(2.7-l/2),Math.sin(a)*(2.7-l/2),.1],[0,0,a-H]]});
   list.push({g:merge([[new THREE.TorusGeometry(3.2,.3,6,40),Z,Z,'w'],[C(3.2,3.2,.2,40),[0,0,-.3],[H,0,0],'s'],[C(3.5,3.5,.3,40),[0,0,-.6],[H,0,0],'b'],...ticks,[C(.3,.3,1,8),[0,-3.9,-.3],Z,'b'],[C(.5,.5,.4,6),[0,-4.5,-.3],Z,'s']]),x:x0+3.5,y:-1.5,a:0});
   list.push({g:merge([[B(.15,2.3,.05),[0,1.05,.25],Z,'r'],[C(.3,.3,.2,10),[0,0,.25],[H,0,0],'r']]),x:x0+3.5,y:-1.5,a:-.6})}
  else runs.forEach(run=>run.forEach((p,i)=>{const X=x0+p[0]+p[1]*.2,Y=p[1]-5; // +y*.2 slants every letter forward for a faster, more powerful look
   if(i>0){const ax=x0+run[i-1][0]+run[i-1][1]*.2,ay=run[i-1][1]-5,dx=X-ax,dy=Y-ay,len=Math.hypot(dx,dy); // the E's upright is a transformer tank
    {const a=Math.atan2(dy,dx)-H,dir=[dx/len,dy/len];
     {list.push({g:spineG(len),x:(X+ax)/2,y:(Y+ay)/2,a,dir});
      const n=Math.max(1,Math.round((len-1.4)/2.6)); // fewer small parts per stroke
      for(let k=1;k<=n;k++){const f=k/(n+1);list.push({g:pickSmall(),x:ax+dx*f,y:ay+dy*f,a,dir})}}}}
   const end=i===0||i===run.length-1;
   list.push({g:end?[capG,valveG,miniGaugeG,gearG,nutG][jn++%5]:elbowG,x:X,y:Y,a:0})})); // end fittings at run ends, a solid elbow at every corner so joins (like the E's) look clean
  x0+=w+1.6});
 // Each part flies in spinning, then "transforms" into place: clicks through quarter turns, telescopes out and slams down
 const turn=()=>H*(1+(Math.random()*2|0))*(Math.random()<.5?-1:1);
 const matEd=new THREE.LineBasicMaterial({color:col('--volt')}); // the E and d are drawn in a different colour from "Power"
 list.forEach((o,i)=>{const ed=o.x>11.9,m=new THREE.LineSegments(o.g,ed?matEd:mat);if(o.g.userData.solid)m.add(new THREE.Mesh(o.g.userData.solid,fill)); // dark solid body under the outline
  m.userData={mat:ed?matEd:mat,t:V(o.x,o.y,0),d:o.dir?V(-o.dir[0]*14+rnd()*6,-o.dir[1]*14+rnd()*6,8):V(rnd()*6,12,8),q:V(turn(),turn(),0),base:V(0,0,o.a),off:V(0,0,0),delay:i/list.length*2.4,s:i/list.length};
  root.add(m);parts.push(m)});
 t0=performance.now();size();loop()}
const ray=new THREE.Raycaster(),nd=new THREE.Vector2(9,9),plane=new THREE.Plane(V(0,0,1),0),mw=V(0,0,0),tmp=V(0,0,0);
el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();nd.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1)});
el.addEventListener('pointerleave',()=>nd.set(9,9));
el.addEventListener('click',()=>{t0=performance.now()}); // rebuild
function size(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;
 const halfH=Math.max(11,SPAN*.58/cam.aspect);cam.position.set(0,0,halfH/Math.tan(15*Math.PI/180));cam.lookAt(0,0,0);cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(el);
function loop(){requestAnimationFrame(loop);const T=(performance.now()-t0)/1000,away=nd.x>5,pulse=still||T<3.9?-1:((T-3.9)*.3)%1.4; // pulse: a flash of "power" running through the pipes
 ray.setFromCamera(nd,cam);if(away||!ray.ray.intersectPlane(plane,mw))mw.set(999,999,0);
 // the whole word tilts a little toward the cursor
 root.rotation.y+=((away?0:nd.x*.18)-root.rotation.y)*.05;root.scale.setScalar(1+(still?0:.06*Math.exp(-Math.pow((T-3.8)*5,2)))); // power-up pop when the word completes
 root.rotation.x+=((away?0:-nd.y*.12)-(still?0:.6*Math.max(0,1-T/3.5))-root.rotation.x)*.05; // the word also tips up into view while it builds
 parts.forEach(m=>{const u=m.userData,p=still?1:Math.min(1,Math.max(0,(T-u.delay)/1.1)),a=Math.min(1,p/.55),b=Math.max(0,(p-.55)/.45),fly=Math.pow(1-a,3);
  // flight: from far away towards a spot just in front of its final place
  tmp.set(u.t.x+u.d.x*fly,u.t.y+u.d.y*fly,u.d.z*fly+2*(1-b*b));const dx=tmp.x-mw.x,dy=tmp.y-mw.y,dist=Math.hypot(dx,dy)||1,R=5;
  // parts near the cursor are pushed outward and lifted, then spring back
  if(dist<R&&p>=1){const f=(R-dist)/R*2.5;u.off.x+=(dx/dist*f-u.off.x)*.15;u.off.y+=(dy/dist*f-u.off.y)*.15;u.off.z+=(f*1.5-u.off.z)*.15}else u.off.multiplyScalar(.9);
  m.position.copy(tmp).add(u.off);
  // transform: the leftover rotation clicks away in three quick quarter-turn steps while the part telescopes to full length
  const s3=(1-b)*3,st=(Math.floor(s3)+Math.pow(s3%1,5))/3+fly*4;m.rotation.set(u.base.x+u.q.x*st,u.base.y+u.q.y*st,u.base.z+u.q.z*st);
  const tel=p<.55?.35:b<1?.35+.65*b+Math.sin(b*Math.PI)*.18:1;m.scale.set(p<.55?.6:1,tel,p<.55?.6:1);
  const flash=p>=1&&T-u.delay-1.1<.15; // white flash when a part locks in
  m.material=dist<2.2||flash||Math.abs(u.s-pulse)<.03?hot:u.mat});
 r.render(scene,cam)}
if(document.fonts)document.fonts.ready.then(build);else build();
})();
