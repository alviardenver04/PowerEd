// Instrument: Bellows pressure gauge (tag PI).
// This file registers ONE item. To make another, copy templates/item.template.js, not this file.
(function(){
const {H,Z,V,C,X,B,T,cs,col,cyan,sky,steel,volt,ink,fill,ghost,add,reshape,segs,dots,hash}=PowerEd.kit;
// Bellows gauge: same case and dial as the Bourdon gauge. The bellows (a metal accordion) is fed from the socket, a spring opposes it,
// its push rod lifts a lever, and the lever's toothed sector turns the pinion and needle.
function bellows(){const g=new THREE.Group(),D=Math.PI/180,Y0=-4.2,H0=3,BX=-2.8,Q=V(-4.45,0,0),Rs=3.95,phi1=Math.atan2(1.05,1.65);
 add(g,C(6,6,.4,48).rotateX(H),[0,0,-1.2]);add(g,T(6.1,.45),[0,0,1.9]);add(g,C(5.6,5.6,.1,48).rotateX(H),[0,0,1.4],[0,0,0],steel,ghost); // back plate, bezel, dial
 const tk=[];for(let k=0;k<=27;k++){const a=(225-270*k/27)*D,i=k%3?4.9:4.5;tk.push(V(Math.cos(a)*i,Math.sin(a)*i,1.5),V(Math.cos(a)*5.3,Math.sin(a)*5.3,1.5))}g.add(segs(tk)); // scale
 add(g,B(2.2,1.5,2),[0,-4.6,0]);add(g,C(.9,.9,2.6,16),[0,-6.7,0]);add(g,C(1.7,1.7,.9,6),[0,-7.2,0],[0,0,0],sky); // socket, stem, hex
 add(g,C(.35,.35,2.8,10).rotateZ(H),[-1.4,-4.5,0],[0,0,0],steel);add(g,C(1.8,1.8,.4,24),[BX,Y0-.2,0]); // passage from the socket to the bellows base
 const prof=h=>[...Array(17)].map((_,i)=>new THREE.Vector2(i%2?.8:1.4,Y0+h*i/16));
 const bel=add(g,new THREE.LatheGeometry(prof(H0),24),[BX,0,0],[0,0,0],cyan,ghost),plate=add(g,C(1.5,1.5,.4,24),[BX,0,0],[0,0,0],sky),rod=add(g,C(.2,.2,1,8),[BX,0,0],[0,0,0],steel);
 const spring=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:steel}));g.add(spring);
 const sg=new THREE.Group();sg.position.set(Q.x,Q.y,.8);g.add(sg);const sh=new THREE.Shape();sh.absarc(0,0,Rs,-36*D,8*D,false);sh.absarc(0,0,Rs-.45,8*D,-36*D,true);
 add(sg,new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}).translate(0,0,-.15),[0,0,0],[0,0,0],sky);
 const tt=[];for(let a=-36;a<=8;a+=3)tt.push(V(Math.cos(a*D)*(Rs-.1),Math.sin(a*D)*(Rs-.1),0),V(Math.cos(a*D)*(Rs+.1),Math.sin(a*D)*(Rs+.1),0));sg.add(segs(tt,sky));
 add(sg,B(Rs-.45,.3,.3),[(Rs-.45)/2,0,0],[0,0,0],steel);add(sg,C(.35,.35,.6,12).rotateX(H),[0,0,0],[0,0,0],ink); // lever and pivot
 const pin=new THREE.Group();pin.position.z=.8;g.add(pin);add(pin,C(.4,.4,.3,12).rotateX(H));for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(pin,B(.14,.2,.3),[Math.cos(a)*.5,Math.sin(a)*.5,0],[0,0,a])}
 add(g,C(.12,.12,2.4,8).rotateX(H),[0,0,1.3],[0,0,0],steel);
 const nd=new THREE.Group();nd.position.z=2.1;g.add(nd);add(nd,B(.25,4.6,.12),[0,2.1,0],[0,0,0],ink);add(nd,B(.2,1.1,.1),[0,-.8,0],[0,0,0],ink);add(nd,C(.4,.4,.3,12).rotateX(H),[0,0,0],[0,0,0],ink);
 const fl=dots(g,22,sky);let top=Y0+H0,path,nang=0;
 return{g,labels:[['Bellows',()=>V(-5.1,-2.6,0)],['Push rod',()=>V(-2.2,-.7,.5)],['Lever and sector',()=>V(-4.6,1,1.2)],['Pinion',()=>V(.6,-.9,1)],['Needle',()=>V(Math.cos(nang)*4.4,Math.sin(nang)*4.4,2.3)],['Socket',()=>V(1.9,-4.6,0)],['Dial scale',()=>V(3.7,-3.9,1.5)]],
 set(p){const h=H0*(1+.35*p);top=Y0+h;reshape(bel,new THREE.LatheGeometry(prof(h),24));plate.position.y=top+.2;rod.position.y=top+.7;
  const pts=[];for(let k=0;k<=120;k++){const a=k/120*12*Math.PI;pts.push(V(BX+Math.cos(a)*.45,Y0+.3+(h-.3)*k/120,Math.sin(a)*.45))}spring.geometry.setFromPoints(pts);
  const phi=Math.atan2(top+1.2,1.65);sg.rotation.z=phi;nang=(225-270*phi/phi1)*D;nd.rotation.z=nang-H;pin.rotation.z=nang-H;
  path=new THREE.CatmullRomCurve3([V(0,-8,0),V(0,-5,0),V(0,-4.5,0),V(BX,-4.5,0),V(BX,Y0,0),V(BX,top,0)],false,'catmullrom',.1)},
 tick(t,p){const j=.14*p;for(let i=0;i<fl.n;i++){const q=path.getPoint((t*.04+i/fl.n)%1);fl.a.set([q.x+Math.sin(t*9+i*5)*j,q.y+Math.cos(t*7+i*3)*j,Math.sin(t*5+i)*j*2],i*3)}fl.geo.attributes.position.needsUpdate=true;fl.m.opacity=.4+.6*p}}}

PowerEd.addItem('instruments',{id:'bellows',name:'Bellows Pressure Gauge',tag:'PI',title:'Bellows gauge',
 controls:[{type:'sweep',label:'Pressure applied',start:.35,max:500,unit:'mbar'}],
 principle:'A short connection carries the pipe pressure into the bellows, a metal accordion that lengthens against a spring. The push rod lifts a lever, and its toothed sector turns the pinion and needle. The bellows is soft and large, so it suits low pressures.',
 build:()=>PowerEd.instrumentKit.attach(bellows())});
})();
