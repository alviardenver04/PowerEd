// Valve: butterfly valve (disc turns from across the pipe to along it).
// This file registers ONE item. To make another, copy templates/item.template.js, not this file.
(function(){
const {H,Z,V,C,X,B,T,cs,col,cyan,sky,steel,volt,ink,fill,ghost,add,reshape,segs,dots,hash}=PowerEd.kit;
// Butterfly valve: wafer body between two pipe flanges, a disc on a stem, a lever and a position plate.
// Seen lengthwise in its pipe: the disc is a bright, marked plate that turns from across the pipe to along it, and the water behind it
// fills the downstream pipe only as far as the valve lets it through.
function butterfly(){const g=new THREE.Group(),dg=new THREE.Group(),D=Math.PI/180,Rd=3.3,Rb=3.5;let al=0,fq=0;g.add(dg);g.rotation.set(.3,.6,0);g.position.set(0,-1.2,0);
 const thin=new THREE.MeshBasicMaterial({color:col('--surface'),transparent:true,opacity:.12,depthWrite:false}),discM=new THREE.MeshBasicMaterial({color:volt,transparent:true,opacity:.8,side:THREE.DoubleSide}),
  water=o=>new THREE.MeshBasicMaterial({color:sky,transparent:true,opacity:o,depthWrite:false});
 // pipes: faint wall with wall lines and rings, a flange at the valve end, and water inside
 const flg=new THREE.LatheGeometry([[3.5,-.35],[5.3,-.35],[5.3,.35],[3.5,.35],[3.5,-.35]].map(([r,y])=>new THREE.Vector2(r,y)),36).rotateZ(H),wl=[];for(const s of[-1,1]){add(g,X(3.5,3.5,9.2,32),[s*6.4,0,0],Z,cyan,thin);add(g,flg,[s*1.45,0,0],Z,sky);
  for(let k=0;k<16;k++){const a=k/16*Math.PI*2,y=Math.cos(a)*Rb,z=Math.sin(a)*Rb;wl.push(V(s*1.8,y,z),V(s*11,y,z))}
  for(const x of[4.5,7.5,10.5])for(let k=0;k<32;k++){const a=k/32*Math.PI*2,b=(k+1)/32*Math.PI*2;wl.push(V(s*x,Math.cos(a)*Rb,Math.sin(a)*Rb),V(s*x,Math.cos(b)*Rb,Math.sin(b)*Rb))}}
 g.add(segs(wl,cyan));
 const wU=new THREE.Mesh(X(3.4,3.4,9.2,32),water(.2)),wD=new THREE.Mesh(X(3.4,3.4,9.2,32),water(.04));wU.position.x=-6.4;wD.position.x=6.4;g.add(wU,wD);
 for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2,y=Math.cos(a)*5,z=Math.sin(a)*5;add(g,X(.28,.28,4,8),[0,y,z],Z,steel);for(const s of[-1,1])add(g,X(.5,.5,.3,6),[s*1.95,y,z],Z,steel)}
 // wafer body with its seat ring, the neck, the mounting flange and the bottom boss
 add(g,X(4.6,4.6,2.2,40),Z,Z,cyan,thin);add(g,T(3.5,.2,40).rotateY(H),Z,Z,sky);add(g,C(1.3,1.5,2.6,20),[0,5,0]);add(g,B(3.6,.5,3.6),[0,6.55,0],Z,steel);add(g,C(1.2,1.2,.9,16),[0,-4.7,0]);
 // position plate: a quarter circle with a mark every 10 degrees, closed on the near side and open along the pipe
 const sh=new THREE.Shape();sh.absarc(0,0,5.6,-H,0,false);sh.absarc(0,0,1.4,0,-H,true);add(g,new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}).rotateX(-H),[0,6.8,0],Z,steel);
 const tk=[];for(let k=0;k<=9;k++){const a=k*10*D,r2=k%3?5.2:5.6;tk.push(V(Math.sin(a)*4.7,7.12,Math.cos(a)*4.7),V(Math.sin(a)*r2,7.12,Math.cos(a)*r2))}g.add(segs(tk));
 // moving parts: the bright disc with a ring and a bar on each face, the stem, and the lever, all turning together
 const dsk=add(dg,X(Rd,Rd,.4,48),Z,Z,volt,discM),rim=add(dg,T(Rd,.1,48).rotateY(H),Z,Z,volt),shut=volt.clone();add(dg,C(.45,.45,12.8,12),[0,1.1,0],Z,steel);
 const mk=[];for(const x of[-.22,.22]){for(let k=0;k<24;k++){const a=k/24*Math.PI*2,b=(k+1)/24*Math.PI*2;mk.push(V(x,Math.cos(a)*1.8,Math.sin(a)*1.8),V(x,Math.cos(b)*1.8,Math.sin(b)*1.8))}mk.push(V(x,0,-Rd+.3),V(x,0,Rd-.3))}dg.add(segs(mk,ink));
 const lv=new THREE.Group();lv.position.y=7.6;dg.add(lv);add(lv,C(1,1,.8,16),Z,Z,sky);add(lv,B(1.2,.5,8),[0,.1,2.6],Z,sky);add(lv,C(.45,.45,2.4,10).rotateX(H),[0,.3,6],Z,steel);add(lv,C(.55,.55,.5,6),[0,.65,0],Z,steel);
 // the fluid: a particle that would hit the disc slides out to the gap beside it, then spreads again after the valve
 const N=70,fl=dots(g,N,ink),pr=[...Array(N)].map((_,i)=>{const r=Math.sqrt(hash(i,1))*3,a=hash(i,2)*Math.PI*2;return{y:r*Math.cos(a),z:r*Math.sin(a)}});let ph=0;fl.m.size=.95;{const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'#fff');gr.addColorStop(.6,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);fl.m.map=new THREE.CanvasTexture(cv);fl.m.alphaTest=.05}
 const pos=(s,o)=>{const x=-11+22*s,zb=Math.sqrt(Math.max(0,Rd*Rd-o.y*o.y))*Math.cos(al),wb=Math.sqrt(Math.max(0,Rb*Rb-o.y*o.y));let z=o.z;
  if(Math.abs(z)<zb+.15){const w=Math.exp(-x*x/5)*Math.min(1,fq*4),a=Math.abs(z);z=(z<0?-1:1)*(a+((zb+wb)/2-a)*w)}return[x,o.y,z]};
 return{g,fit:1.1,labels:[['Disc',()=>V(0,-1.6,0)],['Stem',()=>V(0,3.9,1.2)],['Lever handle',()=>V(Math.sin(al)*5.6,8.1,Math.cos(al)*5.6)],['Position plate',()=>V(3.3,7.2,3.3)],['Valve body',()=>V(-1.1,-4.6,2)],['Flange bolts',()=>V(0,-1.9,4.6)],['Pipe',()=>V(-7,0,3.5)]],
 set(){},
 setControl(name,v){if(name==='opening'){al=v/90*H;dg.rotation.y=al}},
 tick(t,dt,p){fq=Math.sqrt(1-Math.cos(al));ph+=dt*fq*.22;for(let i=0;i<N;i++)fl.a.set(pos((ph+i/N)%1,pr[i]),i*3);fl.geo.attributes.position.needsUpdate=true;fl.m.opacity=.35+.65*fq;wD.material.opacity=.04+.18*fq}}}


PowerEd.addItem('valves',{id:'butterfly',name:'Butterfly valve',title:'Butterfly valve',
 controls:[{type:'slider',label:'Valve opening',param:'opening',min:0,max:90,step:1,start:45,unit:'\u00b0',decimals:0}],
 principle:'A flat disc sits in the pipe on a stem. A quarter turn of the stem swings the disc from across the flow (closed) to along the flow (open). The lever always lies in line with the disc, so the position can be read from outside. The valve is short, light and cheap for its size, which is why it is common on large water and cooling lines.',
 build:butterfly});
})();
