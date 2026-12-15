// 3D models shown on the home page carousel. One per library, matched by the library id.
// To give a NEW library its own model, add an entry with the same id as in config/libraries.config.js.
// api = {E (draw an outline), C (cylinder), B (box), V (point), H (half-turn), part (wrapper), cm (line material)}
PowerEd.hubModels={
 equipment:function(api){const {E,C,B,V,H,part,cm}=api;return part(p=>{ // Equipment: centrifugal pump with motor on a baseplate
  p.rotation.y=-.7;E(p,C(3.4,3.4,2.4,28).rotateX(H));E(p,C(1,1,4.2,12),[0,4.8,0]);E(p,C(1.7,1.7,.5,16),[0,7,0]);
  E(p,C(1.3,1.3,3,12).rotateX(H),[0,0,2.7]);E(p,C(1.9,1.9,.5,16).rotateX(H),[0,0,4.4]);
  E(p,C(2.1,2.1,6,20).rotateX(H),[0,0,-4.4]);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;E(p,B(.2,.5,5),[Math.cos(a)*2.3,Math.sin(a)*2.3,-4.4],[0,0,a])}
  E(p,B(9,.6,14),[0,-4.2,-1.2]);E(p,B(2.4,1.2,2.4),[0,-3.3,0]);E(p,B(2.6,1.2,2.6),[0,-3.3,-5.5])},.75,-.5)},
 instruments:function(api){const {E,C,B,V,H,part,cm}=api;return part(p=>{ // Instruments: pressure gauge on an isolation valve
  E(p,C(5,5,1.6,40).rotateX(H),[0,4,0]);E(p,new THREE.TorusGeometry(5,.35,6,32),[0,4,.8]);
  const t=[];for(let k=0;k<=40;k++){const a=(225-270*k/40)*Math.PI/180,i=k%5?3.7:3.2;t.push(V(Math.cos(a)*i,4+Math.sin(a)*i,.9),V(Math.cos(a)*4.3,4+Math.sin(a)*4.3,.9))}
  p.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(t),cm));
  E(p,B(.25,3.4,.1),[-1.2,5.2,1],[0,0,.785]);E(p,C(.7,.7,2.6,12),[0,-.8,0]);E(p,C(1.4,1.4,1.2,6),[0,-2.6,0]);E(p,B(2.6,2.6,2.6),[0,-4.6,0]);E(p,B(4.4,.4,.6),[0,-4.6,1.7])},.8,-1.4)},
 valves:function(api){const {E,C,B,V,H,part,cm}=api;return part(p=>{ // Valves: gate valve with handwheel
  E(p,C(1.4,1.4,11,14).rotateZ(H));E(p,C(2.4,2.4,4,18));for(const s of[-1,1])E(p,C(2.5,2.5,.6,18).rotateZ(H),[s*5,0,0]);
  E(p,C(1.6,1.9,2.4,16),[0,3.2,0]);E(p,B(.4,4.4,.4),[-1.5,6.2,0]);E(p,B(.4,4.4,.4),[1.5,6.2,0]);E(p,B(4,.5,1),[0,8.5,0]);
  E(p,C(.3,.3,6,8),[0,6.5,0]);E(p,new THREE.TorusGeometry(2.4,.25,6,28),[0,10,0],[H,0,0]);E(p,B(4.8,.25,.25),[0,10,0]);E(p,B(.25,.25,4.8),[0,10,0])},.65,-2)},
 simulator:function(api){const {E,C,B,V,H,part,cm}=api;return part(p=>{ // System simulator: a control-room screen with a process diagram and a play button
  p.rotation.y=-.35;E(p,B(13,9,.8),[0,2,0]);E(p,B(11.4,7.4,.2),[0,2,.5]);E(p,C(.7,.9,2.4,10),[0,-3.6,0]);E(p,B(6,.5,3),[0,-5,0]);
  E(p,B(3,3.6,.2),[-3.8,3.4,.7]);E(p,B(3,.15,.15),[-.5,2.4,.7]);E(p,C(.9,.9,.2,18).rotateX(H),[1.5,2.4,.7]);E(p,B(1.8,.15,.15),[3.2,2.4,.7]);E(p,B(1.8,3,.2),[4.6,3.2,.7]);
  E(p,B(6,.2,.2),[-1.6,-.6,.7]);E(p,C(.45,.45,.2,12).rotateX(H),[-2.6,-.6,.7]);E(p,C(1.1,1.1,.2,3).rotateX(H),[3.4,-.6,.7],[0,0,-H])},.75,-.5)},
 quiz:function(api){const {E,C,B,V,H,part,cm}=api;return part(p=>{ // Quiz: a big question mark
  E(p,new THREE.TorusGeometry(2.6,.7,8,28,Math.PI*1.5),[0,3.4,0],[0,0,-H]);E(p,C(.7,.7,2.8,10),[0,-.3,0]);E(p,new THREE.IcosahedronGeometry(1,1),[0,-3.6,0])},1)},
 default:function(api){const {E,B,part}=api;return part(p=>{E(p,B(6,6,6))},1,0)}
};
