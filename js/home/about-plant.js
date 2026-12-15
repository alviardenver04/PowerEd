// About: a small 3D drawing of a whole steam power plant, with steam, water and power flowing through it
(function(){
const el=document.getElementById('plant');if(!window.THREE||!el)return;
const cs=getComputedStyle(document.documentElement),col=v=>new THREE.Color(cs.getPropertyValue(v).trim()),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){return}
r.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(r.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,1,400),root=new THREE.Group();scene.add(root);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=(a,b,h,s=16)=>new THREE.CylinderGeometry(a,b,h,s),B=(x,y,z)=>new THREE.BoxGeometry(x,y,z),H=Math.PI/2;
const fill=new THREE.MeshBasicMaterial({color:col('--surface'),polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),mats={};
const line=c=>mats[c]||(mats[c]=new THREE.LineBasicMaterial({color:col(c)}));
// add: a solid body with coloured outline edges
function add(g,p,rt=[0,0,0],c='--accent',th=20){const m=new THREE.Mesh(g,fill);m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,th),line(c)));m.position.set(...p);m.rotation.set(...rt);root.add(m);return m}
const grid=new THREE.GridHelper(60,30,col('--line'),col('--line'));root.add(grid);
// Boiler with steam drum and chimney
add(B(6,12,6),[-14,6,0]);add(C(1.2,1.2,7),[-14,12.9,0],[H,0,0],'--sky');add(C(.9,1.3,16),[-19.5,8,-3],[0,0,0],'--steel');
// Turbine (widens as the steam expands), generator and exciter on one baseplate
add(B(20,1,5),[2,.5,0],[0,0,0],'--steel');add(C(1.6,3,8),[-2,3.5,0],[0,0,H]);add(C(2.6,2.6,5),[6,3.5,0],[0,0,H],'--sky');add(C(1.4,1.4,2),[9.8,3.5,0],[0,0,H],'--steel');
// Transformer with bushings and cooling fins
add(B(4,4,3),[16,2,0]);for(let i=-1;i<=1;i++){add(C(.3,.3,2,8),[16+i*1.2,5,0],[0,0,0],'--ink');add(B(1.2,3,.15),[18.6,2,i],[0,0,0],'--steel')}
// Cooling tower (hyperbolic shell)
const prof=[];for(let y=0;y<=12;y+=1.5){const k=(y-8.5)/8.5;prof.push(new THREE.Vector2(3.2+2.4*k*k,y))}add(new THREE.LatheGeometry(prof,20),[-3,0,-14],[0,0,0],'--steel',1);
// Pipes and power line, each with particles flowing along it
const pipe=(pts,c)=>{const cv=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cv.getPoints(80)),line(c)));return cv};
const flows=[[pipe([[-11,12.9,0],[-7,12.9,0],[-6,10,0],[-6,4,0],[-5,3.5,0]],'--ink'),'--ink',12], // steam to the turbine
 [pipe([[2,3,-2.5],[2,1.2,-8],[-3,1.2,-10.5],[-10,1.2,-8],[-14,1.2,-3.2]],'--accent'),'--accent',12], // water back to the boiler via the cooling tower
 [pipe([[10.8,3.5,0],[12.5,7,0],[16,7.2,0],[16,6,0]],'--volt'),'--volt',8]] // electricity to the transformer
 .map(([cv,c,n])=>{const a=new Float32Array(n*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));root.add(new THREE.Points(g,new THREE.PointsMaterial({color:col(c),size:.7})));return{cv,a,g,n}});
function size(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;const k=Math.max(1,1.25/cam.aspect);cam.position.set(30*k,24*k,40*k);cam.lookAt(0,3,-3);cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(el);size();
(function loop(){requestAnimationFrame(loop);const t=performance.now()/1000;if(!still)root.rotation.y=Math.sin(t*.25)*.35; // gentle sway
 flows.forEach(f=>{for(let i=0;i<f.n;i++){const p=f.cv.getPoint(((still?0:t*.15)+i/f.n)%1);f.a.set([p.x,p.y,p.z],i*3)}f.g.attributes.position.needsUpdate=true});
 r.render(scene,cam)})();
})();
