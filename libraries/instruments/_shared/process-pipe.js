// Shared helper for ALL instrument drawings: adds the process pipe below a gauge and the connection line.
// Every instrument item calls PowerEd.instrumentKit.attach(model) so the gauge sits on a pipe carrying fluid.
(function(){
const {H,Z,V,C,X,B,T,cs,col,cyan,sky,steel,volt,ink,fill,ghost,add,reshape,segs,dots,hash}=PowerEd.kit;
// ---- Process: the gauge is connected by a short line to a pipe carrying the fluid ----
function proc(g,y0){const yp=y0-8,pt=yp+2.2;
 const pipe=add(g,C(2.2,2.2,26,28).rotateZ(H),[0,yp,0],[0,0,0],cyan,ghost,10);
 add(g,C(.5,.5,y0-pt,10),[0,(y0+pt)/2,0],[0,0,0],steel);add(g,C(1,1,.8,12),[0,pt,0],[0,0,0],steel);const fl=dots(g,46,sky);
 return{labels:[['Pipe carrying the fluid',()=>V(5,yp-3,0)],['Fluid flow',()=>V(-8,yp,1.6)],['Connection to the pipe',()=>V(1.4,(y0+pt)/2,0)]],
  set(p){},
  tick(t,p){const a=fl.a;for(let i=0;i<34;i++)a.set([-12+(t*3+i*24/34)%24,yp+Math.sin(i*2.7)*1.1,Math.cos(i*1.9)*1.1],i*3);for(let i=0;i<12;i++){const f=(t*.5+i/12)%1;a.set([Math.sin(i*5)*.15,pt+f*(y0-pt),0],(34+i)*3)}fl.geo.attributes.position.needsUpdate=true}}}
function attach(m){const pr=proc(m.g,-8),s0=m.set,t0=m.tick,dy=m.g.position;dy.y=5.85;m.fit=1.2;
 m.labels=m.labels.concat(pr.labels);m.set=p=>{s0(p);pr.set(p)};m.tick=(t,dt,p)=>{t0(t,p);pr.tick(t,p)};return m}
PowerEd.instrumentKit={attach};
})();
