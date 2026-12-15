// Section hub: sample models for each library in a lineup. Arrows, swipe or clicking a side model changes the selection.
(function(){
const el=document.getElementById('hubring');if(!window.THREE||!el)return;
const cards=[...document.querySelectorAll('#hub .card')],open=document.getElementById('hubopen');
const cs=getComputedStyle(document.documentElement),col=v=>new THREE.Color(cs.getPropertyValue(v).trim());
let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){return}
r.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(r.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,500);cam.position.set(0,9,54);cam.lookAt(0,-1,0);scene.fog=new THREE.Fog(col('--bg'),55,120);
const la=new THREE.LineBasicMaterial({color:col('--accent'),transparent:true}),lm=new THREE.LineBasicMaterial({color:col('--muted'),transparent:true,opacity:.7});
const H=Math.PI/2,V=(x,y,z)=>new THREE.Vector3(x,y,z),C=(a,b,h,s=24)=>new THREE.CylinderGeometry(a,b,h,s),B=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
let cm;
function E(g,geo,p=[0,0,0],rt=[0,0,0],m=cm){const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo,20),m);e.position.set(...p);e.rotation.set(...rt);g.add(e)}
function model(build){cm=la.clone();const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);build(inner);g.userData.m=cm;scene.add(g);return g}
// Each choice is a ring of objects orbiting an empty centre, like orbs in a game. Each object also spins and bobs in place.
// Each choice shows one component. When it is selected, its parts fly in from scattered spots and assemble.
const asm=[];
function part(build,s=1,y=0){const p=new THREE.Group();build(p);p.scale.setScalar(s);p.position.y=y;return p}
function sys(first){return model(g=>{const s=first();g.add(s);
 asm.push({t0:-1e9,parts:[...s.children].map(c=>({c,p:c.position.clone(),r:c.rotation.clone(),
  d:V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(4+Math.random()*4), // where the part starts (distance from its final spot)
  q:V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(4)}))})})} // how much it is turned at the start
const API={E,C,B,V,H,part,get cm(){return cm}};
// one 3D model per library, taken from js/home/hub-models.js (matched by library id)
const N=cards.length,models=cards.map(c=>sys(()=>(PowerEd.hubModels[c.dataset.lib]||PowerEd.hubModels.default)(API)));
const GAP=36;
// Turntable and floor
const tt=la.clone();for(const r0 of[7,10,11.4])scene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([...Array(64)].map((_,k)=>V(Math.sin(k/64*Math.PI*2)*r0,-12,Math.cos(k/64*Math.PI*2)*r0))),r0===10?tt:lm));
const grid=new THREE.GridHelper(220,60,col('--muted'),col('--muted'));grid.material.transparent=true;grid.material.opacity=.15;grid.position.y=-12.2;scene.add(grid);
let cur=0,x0=null,warp=0,wt=0;
// Entering a library: the component zooms forward while the page transition plays
function enter(){wt=1;PowerEd.transitionTo(open.getAttribute('href'),cards[cur].querySelector('h3').textContent);setTimeout(()=>wt=0,1500)}
open.onclick=e=>{e.preventDefault();enter()};
function show(n){cur=((n%N)+N)%N;asm[cur].t0=performance.now();cards.forEach((c,k)=>c.classList.toggle('on',k===cur));open.href=cards[cur].dataset.href}
document.getElementById('prev2').onclick=()=>show(cur-1);document.getElementById('next2').onclick=()=>show(cur+1);show(0);
el.addEventListener('pointerdown',e=>{x0=e.clientX});
el.addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0,b=el.getBoundingClientRect(),f=(e.clientX-b.left)/b.width;x0=null;
if(Math.abs(d)>30)show(cur+(d<0?1:-1));else if(f<.3)show(cur-1);else if(f>.7)show(cur+1);else enter()});
function size(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;
const z=54*Math.max(1,1.5/cam.aspect);cam.position.set(0,9*z/54,z);cam.lookAt(0,-1,0);scene.fog.near=z+1;scene.fog.far=z+66;cam.updateProjectionMatrix()} // narrow screens: camera steps back so the component still fits
new ResizeObserver(size).observe(el);size();
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
(function loop(){requestAnimationFrame(loop);const k=still?1:.09,t=performance.now()/1000;warp+=(wt-warp)*.08;
models.forEach((g,i)=>{const off=((i-cur)%N+N+(N>>1))%N-(N>>1),on=!off,tx=off*GAP;
if(Math.abs(tx-g.position.x)>GAP*1.5)g.position.x=tx;g.position.x+=(tx-g.position.x)*k;g.position.z+=(-Math.abs(off)*10-g.position.z)*k;
g.scale.setScalar(g.scale.x+((on?1.35+warp*.8:.7)-g.scale.x)*k);g.userData.m.opacity+=((on?1:Math.abs(off)>1?0:.3)-g.userData.m.opacity)*.1;
if(!still)g.children[0].rotation.y+=on?.005:.002});
// Assembly: on the selected component, each part eases from its scattered spot into place, one after another
const now=performance.now();asm.forEach((m,i)=>{const n=m.parts.length;m.parts.forEach((o,j)=>{let p=i===cur&&!still?Math.min(1,Math.max(0,(now-m.t0-j*800/n)/450)):1;p=1-Math.pow(1-p,3);const u=1-p;
o.c.position.set(o.p.x+o.d.x*u,o.p.y+o.d.y*u,o.p.z+o.d.z*u);o.c.rotation.set(o.r.x+o.q.x*u,o.r.y+o.q.y*u,o.r.z+o.q.z*u)})});
if(!still)tt.opacity=.6+.4*Math.sin(t*2.5);
r.render(scene,cam)})();
})();
