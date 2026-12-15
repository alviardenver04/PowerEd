// Instrument: Bourdon tube pressure gauge (tag PI).
// This file registers ONE item. To make another, copy templates/item.template.js, not this file.
(function(){
const {H,Z,V,C,X,B,T,cs,col,cyan,sky,steel,volt,ink,fill,ghost,add,reshape,segs,dots,hash}=PowerEd.kit;
const fluidM=new THREE.MeshBasicMaterial({color:sky,transparent:true,opacity:.22,depthWrite:false});
// C-type Bourdon gauge, bottom connection. The tube is a flattened (oval) tube bent into a C, open end fixed in the socket, free end sealed.
// Pressure pushes the oval toward a circle, the C straightens a little (movement exaggerated here), a link pulls the sector gear, the sector turns the pinion and needle.
function bourdon(){const g=new THREE.Group(),D=Math.PI/180,F=V(-1.7,-2.94,0),n=V(.5,.866,0),S0=260,L=3.4*S0*D,Sp=V(0,-3.96,0),ub=n.clone().negate(),P0=V(.25,-2.74,0),Rs=2.2,Ar=2.2,Ll=3.68;
 const arc=sw=>{const s=sw*D,R=L/s,c=F.clone().addScaledVector(n,R),a0=Math.atan2(-n.y,-n.x),pts=[];for(let k=0;k<=48;k++){const a=a0-s*k/48;pts.push(V(c.x+R*Math.cos(a),c.y+R*Math.sin(a),0))}return{pts,c}};
 const items=sw=>{const A=arc(sw);return{A,it:[{p:Sp,u:ub},{p:Sp.clone().add(F).multiplyScalar(.5),u:ub},...A.pts.map(p=>({p,u:p.clone().sub(A.c).normalize()}))]}};
 const oval=(it,a,b)=>{const M=10,pos=[],idx=[];it.forEach(({p,u})=>{for(let j=0;j<M;j++){const f=j/M*Math.PI*2;pos.push(p.x+u.x*b*Math.cos(f),p.y+u.y*b*Math.cos(f),a*Math.sin(f))}});
  for(let i=0;i<it.length-1;i++)for(let j=0;j<M;j++){const q=i*M+j,w=i*M+(j+1)%M;idx.push(q,w,q+M,w,w+M,q+M)}
  const e=(it.length-1)*M,t=it[it.length-1].p;pos.push(t.x,t.y,0);for(let j=0;j<M;j++)idx.push(e+j,e+(j+1)%M,it.length*M);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);return geo};
 const Ap=th=>V(P0.x+Ar*Math.cos(th),P0.y+Ar*Math.sin(th),0),solve=tip=>{let lo=-70*D,hi=30*D;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(tip.distanceTo(Ap(m))>Ll)lo=m;else hi=m}return lo};
 const th0=solve(arc(S0).pts[48]),th1=solve(arc(S0-30).pts[48]);
 add(g,C(6,6,.4,48).rotateX(H),[0,0,-1.2]);add(g,T(6.1,.45),[0,0,1.9]); // back plate and bezel
 add(g,C(5.6,5.6,.1,48).rotateX(H),[0,0,1.4],[0,0,0],steel,ghost); // dial
 const tk=[];for(let k=0;k<=27;k++){const a=(225-270*k/27)*D,i=k%3?4.9:4.5;tk.push(V(Math.cos(a)*i,Math.sin(a)*i,1.5),V(Math.cos(a)*5.3,Math.sin(a)*5.3,1.5))}g.add(segs(tk)); // scale
 add(g,B(2.2,1.5,2),[0,-4.6,0]);add(g,C(.9,.9,2.6,16),[0,-6.7,0]);add(g,C(1.7,1.7,.9,6),[0,-7.2,0],[0,0,0],sky); // socket block, threaded stem, hex
 const tube=add(g,B(1,1,1),[0,0,0],[0,0,0],cyan,ghost),core=add(g,B(1,1,1),[0,0,0],[0,0,0],sky,fluidM);
 const tipPin=add(g,C(.35,.35,1.2,10).rotateX(H),[0,0,.6],[0,0,0],ink),aPin=add(g,C(.25,.25,.5,10).rotateX(H),[0,0,.8],[0,0,0],ink);
 const sg=new THREE.Group();sg.position.set(P0.x,P0.y,.8);g.add(sg);const sh=new THREE.Shape();sh.moveTo(0,0);sh.absarc(0,0,Rs,30*D,100*D,false);sh.lineTo(0,0);
 add(sg,new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}).translate(0,0,-.15),[0,0,0],[0,0,0],sky);
 const tt=[];for(let a=30;a<=100;a+=4)tt.push(V(Math.cos(a*D)*(Rs-.12),Math.sin(a*D)*(Rs-.12),0),V(Math.cos(a*D)*(Rs+.12),Math.sin(a*D)*(Rs+.12),0));sg.add(segs(tt,sky)); // sector teeth
 add(sg,B(Ar,.35,.3),[Math.cos(th0)*Ar/2,Math.sin(th0)*Ar/2,0],[0,0,th0],steel);add(sg,C(.35,.35,.6,12).rotateX(H),[0,0,0],[0,0,0],ink); // lever arm and pivot
 const link=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,.8),V(0,1,.8)]),new THREE.LineBasicMaterial({color:ink}));g.add(link);
 const pin=new THREE.Group();pin.position.z=.8;g.add(pin);add(pin,C(.45,.45,.3,12).rotateX(H));for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(pin,B(.14,.2,.3),[Math.cos(a)*.56,Math.sin(a)*.56,0],[0,0,a])} // pinion
 const hs=[];for(let k=0;k<=120;k++){const a=k/120*6*Math.PI,r=.75+.3*a/(6*Math.PI);hs.push(V(Math.cos(a)*r,Math.sin(a)*r,.35))}g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(hs),new THREE.LineBasicMaterial({color:steel}))); // hairspring
 add(g,C(.12,.12,2.4,8).rotateX(H),[0,0,1.3],[0,0,0],steel); // pointer shaft
 const nd=new THREE.Group();nd.position.z=2.1;g.add(nd);add(nd,B(.25,4.6,.12),[0,2.1,0],[0,0,0],ink);add(nd,B(.2,1.1,.1),[0,-.8,0],[0,0,0],ink);add(nd,C(.4,.4,.3,12).rotateX(H),[0,0,0],[0,0,0],ink);
 const fl=dots(g,26,sky);let path,mid=V(0,0,0),nang=0,tipP=V(0,0,0),tbp=V(0,0,0);
 return{g,labels:[['Bourdon tube (oval section)',()=>tbp.clone().add(V(0,.7,.4))],['Sealed free end',()=>tipP.clone().add(V(.6,.5,.6))],['Socket',()=>V(1.9,-4.6,0)],['Link',()=>mid.clone().add(V(.9,0,0))],['Sector gear',()=>V(P0.x+1.2,P0.y+.4,1.2)],['Pinion',()=>V(.6,-.8,1)],['Needle',()=>V(Math.cos(nang)*4.4,Math.sin(nang)*4.4,2.3)],['Dial scale',()=>V(-4.7,-3.7,1.5)]],
 set(p){const q=items(S0-30*p),tb=q.A.pts[48];reshape(tube,oval(q.it,1,.36+.22*p),30);reshape(core,oval(q.it,.82,.22+.2*p),60);
  tipPin.position.set(tb.x,tb.y,.6);const th=solve(tb),Aq=Ap(th);sg.rotation.z=th-th0;aPin.position.set(Aq.x,Aq.y,.8);link.geometry.setFromPoints([V(tb.x,tb.y,.8),V(Aq.x,Aq.y,.8)]);mid=V((tb.x+Aq.x)/2,(tb.y+Aq.y)/2,.8);
  nang=(225-270*(th-th0)/(th1-th0))*D;nd.rotation.z=nang-H;pin.rotation.z=nang-H;tipP=tb;tbp=q.A.pts[24];
  path=new THREE.CatmullRomCurve3([V(0,-8,0),V(0,-5,0),...q.it.map(i=>i.p)])},
  tick(t,p){const j=.16*p;for(let i=0;i<fl.n;i++){const q=path.getPoint((t*.04+i/fl.n)%1);fl.a.set([q.x+Math.sin(t*9+i*5)*j,q.y+Math.cos(t*7+i*3)*j,Math.sin(t*5+i)*j*2],i*3)}fl.geo.attributes.position.needsUpdate=true;fl.m.opacity=.4+.6*p}}}

PowerEd.addItem('instruments',{id:'bourdon',name:'Bourdon Tube (C-Type) Pressure Gauge',tag:'PI',title:'Bourdon tube gauge',
 controls:[{type:'sweep',label:'Pressure applied',start:.35,max:10,unit:'bar'}],
 principle:'The fluid flows through the pipe, and a short connection carries its pressure into the socket and the flattened, C-shaped tube, which is sealed at its free end. Pressure pushes the oval section toward a circle, so the C straightens slightly (exaggerated here). A link pulls the sector gear, which turns the pinion and needle.',
 build:()=>PowerEd.instrumentKit.attach(bourdon())});
})();
