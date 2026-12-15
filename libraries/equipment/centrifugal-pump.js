// Equipment: centrifugal pump with motor on a baseplate (the speed of the water droplets shows how the pump builds pressure).
// This file registers ONE item. To make another, copy templates/item.template.js, not this file.
(function(){
const {H,Z,V,C,X,B,T,cs,col,cyan,sky,steel,volt,ink,fill,ghost,add,reshape,segs,dots,hash}=PowerEd.kit;
// Centrifugal pump: end suction, top discharge, on a baseplate with its motor.
// The shaft runs along x. Angles around the shaft (th) grow in the direction the impeller turns.
function pump(){const g=new THREE.Group(),sp=new THREE.Group();g.add(sp);g.rotation.y=.9;g.position.set(-3,-2,0);
 const XC=-9,RI=3.9,R1=1.7,RE=2,RH=.9,RMIN=4.1,RMAX=6.3,ZC=5.2,TS=-H,TB=Math.tan(.46),PI2=Math.PI*2,sm=x=>x*x*(3-2*x);
 const glass=new THREE.MeshBasicMaterial({color:col('--surface'),transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),vaneM=new THREE.MeshBasicMaterial({color:col('--volt'),transparent:true,opacity:.65,depthWrite:false,side:THREE.DoubleSide});
 const pt=(r,t)=>[r*Math.cos(t),-r*Math.sin(t)],v3=(x,r,t)=>{const q=pt(r,t);return V(x,q[0],q[1])},RW=u=>RMIN+(RMAX-RMIN)*u;
 // a strip of surface between two lists of points, with its outline
 function ribbon(par,A,Bp,c=cyan,m=glass){const pos=[],idx=[];A.forEach((a,i)=>pos.push(a.x,a.y,a.z,Bp[i].x,Bp[i].y,Bp[i].z));for(let i=0;i<A.length-1;i++)idx.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);const o=new THREE.Mesh(geo,m);o.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,20),new THREE.LineBasicMaterial({color:c})));par.add(o);return o}
 // baseplate, casing foot, bearing support and motor feet
 add(g,B(33,1,13),[1,-6.1,0],Z,steel);add(g,B(4.4,.5,4.4),[-9,-5.85,0],Z,steel);add(g,B(2.8,3.2,2.6),[-2.2,-4,0],Z,steel);add(g,B(2,2.2,5),[7.6,-4.5,0],Z,steel);add(g,B(2,2.2,5),[13.6,-4.5,0],Z,steel);
 // volute casing: a spiral wall that widens all the way round, a front plate with the suction opening and a back plate
 const NU=72,cw=(x,f)=>[...Array(NU+1)].map((_,i)=>{const u=i/NU;return v3(x,f(u),TS+PI2*u)});
 ribbon(g,cw(-10.6,RW),cw(-7.4,RW));ribbon(g,cw(-10.6,()=>1.8),cw(-10.6,RW));ribbon(g,cw(-7.4,()=>1),cw(-7.4,RW));
 // discharge nozzle leaves the volute tangentially, straight up
 const dn=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,9,24,1,true).translate(XC,4.5,ZC),glass);dn.add(new THREE.LineSegments(new THREE.EdgesGeometry(dn.geometry,20),new THREE.LineBasicMaterial({color:cyan})));g.add(dn);
 add(g,X(1.8,1.8,1.6,20),[-6.6,0,0]);add(g,X(2.4,2.4,6,28),[-2.2,0,0],Z,cyan,ghost);add(g,C(.5,.5,.3,12).rotateX(H),[-2.2,0,2.5],Z,sky);
 // suction nozzle and the two bolted flanges
 add(g,X(1.8,1.8,4,24),[-12.6,0,0],Z,cyan,ghost);const fl3=(f,r0,r1,l0,l1)=>{const a=[],b=[],c=[],d=[];for(let i=0;i<=40;i++){const t=i/40*PI2;a.push(f(l0,r0,t));b.push(f(l0,r1,t));c.push(f(l1,r0,t));d.push(f(l1,r1,t))}ribbon(g,a,b,sky);ribbon(g,c,d,sky);ribbon(g,b,d,sky)};
 fl3((l,r,t)=>V(l,r*Math.cos(t),r*Math.sin(t)),1.8,2.8,-15.1,-14.5);fl3((l,r,t)=>V(XC+r*Math.cos(t),l,ZC+r*Math.sin(t)),1.1,2,9,9.6);
 for(let i=0;i<6;i++){const a=i/6*PI2;add(g,X(.22,.22,.9,8),[-14.8,Math.cos(a)*2.3,Math.sin(a)*2.3],Z,steel);add(g,C(.2,.2,.9,8),[XC+Math.cos(a)*1.6,9.3,ZC+Math.sin(a)*1.6],Z,steel)}
 // impeller: a shroud with the eye in the middle, a back shroud, a hub with a nose, and six vanes curved backward against the turning direction
 const ring=(x,r0,r1)=>{const a=[],b=[];for(let i=0;i<=48;i++){const t=i/48*PI2;a.push(v3(x,r0,t));b.push(v3(x,r1,t))}return ribbon(sp,a,b)};
 ring(-9.8,RE,RI);ring(-8.2,RH,RI);add(sp,X(.9,.9,2.4,24),[-8.6,0,0],Z,sky);add(sp,C(.1,.9,.8,20).rotateZ(H),[-10.2,0,0],Z,sky);
 for(let k=0;k<6;k++){const A=[],Bp=[];for(let i=0;i<=24;i++){const r=R1+(RI-R1)*i/24,t=k*Math.PI/3-Math.log(r/R1)/TB;A.push(v3(-9.8,r,t));Bp.push(v3(-8.2,r,t))}ribbon(sp,A,Bp,sky,vaneM)}
 // shaft with a key, and the coupling
 add(sp,X(.55,.55,15.2,12),[-2.4,0,0],Z,steel);add(sp,B(.7,.2,.25),[1.3,.6,0],Z,ink);
 add(sp,X(1.7,1.7,1.4,24),[2.4,0,0],Z,sky,ghost);add(sp,X(1.25,1.25,.7,16),[3.5,0,0],Z,volt);add(sp,X(1.7,1.7,1.4,24),[4.6,0,0],Z,sky,ghost);
 for(const x of[2.4,4.6])for(const s of[-1,1])add(sp,B(.35,.45,.35),[x,s*1.9,0],Z,ink);
 // electric motor: frame, cooling fins, end bell, fan cover and terminal box
 add(g,X(3.4,3.4,10,36),[10.6,0,0],Z,cyan,ghost);for(let i=0;i<8;i++){const a=i/8*PI2;add(g,B(8.6,.6,.14),[10.6,Math.cos(a)*3.7,Math.sin(a)*3.7],[a,0,0],steel)}
 add(g,X(3.5,3.5,.9,36),[6.05,0,0],Z,sky);add(g,X(3.6,3,1.6,28),[16.4,0,0],Z,sky);add(g,B(2.6,1.6,2.4),[10.6,4.2,0],Z,steel);

 const UP=V(0,1,0),water=new THREE.MeshBasicMaterial({color:sky});

 // ---- The water: round droplets that stretch when they move fast. Stages: 0 suction, 1 eye, 2 between the vanes, 3 volute, 4 discharge
 const N=120,ps=[],drop=new THREE.SphereGeometry(.24,10,8);let Th=0,clock=0;
 const wrap=a=>((a+Math.PI)%PI2+PI2)%PI2-Math.PI,thC=(o,r)=>-Math.log(r/R1)/TB+(o.j+.2+.6*o.q)*Math.PI/3+Th;
 function spawn(o,wait){o.ang=Math.random()*PI2;o.a=Math.random();o.q=Math.random();o.j=Math.floor(Math.random()*6);o.st=0;o.u=0;o.w=wait;o.fresh=true;return o}
 for(let i=0;i<N;i++){const o=add(g,drop,Z,Z,ink,water);o.children[0].visible=false;
  ps.push(spawn({o,pos:V(0,0,0),prev:V(0,0,0),dir:V(1,0,0)},i*.17))}
 // Water speed along the path, in drawing units per second at full motor speed:
 // slow in the suction pipe, fastest where it leaves the vanes, slow again after the volute
 const V_IN=1.8,V_TIP=11,V_OUT=2.6,SPIN=2.8;
 // moves one droplet to its place
 function place(o){const rA=.4+.9*o.a;let x,r,t;
  if(o.st===4){o.pos.set(XC+(o.q-.5),o.y,o.rEnd+(ZC+(o.a-.5)-o.rEnd)*sm(Math.min(1,o.y/2.5)));return}
  if(o.st===0){x=-18.5+8.1*o.u;r=rA;t=o.ang}
  else if(o.st===1){const Rb=R1-rA;if(o.u<.5){x=-10.4+(XC-Rb+10.4)*o.u*2;r=rA}else{const f=(o.u-.5)*Math.PI;x=XC-Rb*(1-Math.sin(f));r=rA+Rb*(1-Math.cos(f))}t=thC(o,R1)+o.dth*(1-sm(o.u))}
  else if(o.st===2){r=Math.sqrt(R1*R1+(RI*RI-R1*R1)*o.u);x=XC;t=thC(o,r)}
  else{r=RI+(RW(Math.min(1,o.psi/PI2))-RI-.3)*(.2+.7*o.q)*sm(Math.min(1,(o.psi-o.psi0)/.7));x=XC;t=TS+o.psi}
  const q=pt(r,t);o.r=r;o.pos.set(x,q[0],q[1])}
 function step(dt,p){const f=.25+.75*p;Th+=dt*SPIN*f;
  for(const o of ps){
   if(o.w>0){o.w-=dt;o.o.visible=false;continue}
   if(o.st===0){o.u+=dt*V_IN/8.1*f;if(o.u>=1){o.st=1;o.u=0;o.dth=wrap(o.ang-thC(o,R1))}}
   else if(o.st===1){o.u+=dt*.9*f;if(o.u>=1){o.st=2;o.u=0}}
   else if(o.st===2){o.u+=dt*(.25+.5*o.u)*f;if(o.u>=1){o.st=3;o.psi=o.psi0=(((thC(o,RI)-TS)%PI2)+PI2)%PI2}}
   else if(o.st===3){const k=sm(Math.min(1,(o.psi-o.psi0)/Math.max(.5,PI2-o.psi0)));o.psi+=dt*(V_TIP+(V_OUT-V_TIP)*k)*f/o.r;if(o.psi>=PI2){o.st=4;o.y=0;o.rEnd=o.r}}
   else{o.y+=dt*V_OUT*f;if(o.y>11.5)spawn(o,0)}
   o.prev.copy(o.pos);place(o);
   const moved=o.fresh?0:o.pos.distanceTo(o.prev);
   if(moved>1e-4)o.dir.copy(o.pos).sub(o.prev).normalize();else if(o.fresh)o.dir.set(1,0,0);
   o.fresh=false;o.o.visible=true;o.o.position.copy(o.pos);o.o.quaternion.setFromUnitVectors(UP,o.dir);
   // the faster a droplet moves, the longer it is drawn
   o.o.scale.set(1,Math.max(1,Math.min(4,moved/dt/2.6)),1)}}

 for(let k=0;k<500;k++)step(.05,.6);
 return{g,fit:1.1,labels:[['1. Water in: slow, low pressure',()=>V(-15,2.8,0)],['2. Eye: lowest pressure',()=>V(-10.6,1.4,0)],['3. Vanes: speed and pressure rise',()=>V(-9,-2.8,2.2)],['4. Volute: slows, pressure rises more',()=>V(-7.4,-5.7,0)],['Cutwater (tongue)',()=>V(-7.4,.6,4.1)],['5. Water out: high pressure',()=>V(-9,9.6,ZC)],['Bearing housing',()=>V(-2.2,2.6,0)],['Shaft',()=>V(1.3,.8,.8)],['Coupling',()=>V(3.5,2,0)],['Motor',()=>V(9,3.6,1.8)],['Baseplate',()=>V(-5,-6.1,6.5)]],
 set(p){},
 tick(t,dt,p){step(dt,p);sp.rotation.x=-Th}
}}


PowerEd.addItem('equipment',{id:'pump',name:'Centrifugal Pump',title:'Centrifugal Pump',
 controls:[{type:'sweep',label:'Motor speed',start:.6,read:p=>Math.round(p*2900)+' rpm'}],
 principle:'The motor spins the impeller, and its curved vanes throw the water outward, making it much faster. The water then enters the volute, a spiral casing that gets wider all the way round. There it slows down, and much of the speed it lost turns into pressure. So the pump first gives the water speed, then trades that speed for pressure. Spinning the water also raises its pressure from the centre of the impeller to the rim.',
 more:'<h4>Watch the speed</h4><ol><li><b>Suction: slow.</b> Water is pushed into the centre by the pressure of its supply.</li><li><b>Eye: turning.</b> The water turns 90 degrees into the impeller. Pressure is lowest here.</li><li><b>Vanes: speeding up.</b> The droplets move faster and faster as the vanes sweep them outward. The motor is adding energy, and pressure already rises.</li><li><b>Volute: slowing down.</b> The space widens and the droplets lose speed. The lost speed becomes more pressure.</li><li><b>Discharge: steady.</b> The water leaves at a moderate speed and high pressure.</li></ol><p>A longer droplet means faster water. Doubling the motor speed gives about four times the pressure rise. The motion is drawn much slower than in real life.</p>',
 build:pump});
})();
