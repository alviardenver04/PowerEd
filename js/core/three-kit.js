// SHARED 3D TOOLKIT used by every library drawing (equipment, instruments, valves, and your own).
// Access it in a drawing file with:  const {H,V,C,B,add,...} = PowerEd.kit;
//
//  Shapes:   C(top,bottom,height,sides) cylinder (stands up)   X(...) cylinder lying along x
//            B(w,h,d) box   T(radius,tube) ring   V(x,y,z) a 3D point   H = a quarter turn   Z = [0,0,0]
//  Drawing:  add(group, shape, [x,y,z], [rotX,rotY,rotZ], colour, material)  -> solid shape with coloured outline
//            segs([points]) loose lines   dots(group,count,colour) moving particles   reshape(mesh,newShape)
//  Colours:  cyan (main), sky (light blue), steel (grey-blue), volt (indigo), ink (white-ish)  - taken from theme.css
//  Looks:    fill = solid dark body, ghost = see-through body (for pipes and housings)
(function () {
  window.PowerEd = window.PowerEd || {};
  var cs = getComputedStyle(document.documentElement);
  var col = function (v) { return new THREE.Color(cs.getPropertyValue(v).trim()); };
  var H = Math.PI / 2, Z = [0, 0, 0];
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  var C = function (a, b, h, s) { return new THREE.CylinderGeometry(a, b, h, s === undefined ? 24 : s); };
  var X = function (a, b, h, s) { return C(a, b, h, s).rotateZ(H); };
  var B = function (x, y, z) { return new THREE.BoxGeometry(x, y, z); };
  var T = function (R, t, s) { return new THREE.TorusGeometry(R, t, 6, s === undefined ? 40 : s); };
  var cyan = col('--accent'), sky = col('--sky'), steel = col('--steel'), volt = col('--volt'), ink = col('--ink');
  var fill = new THREE.MeshBasicMaterial({ color: col('--surface'), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  var ghost = new THREE.MeshBasicMaterial({ color: col('--surface'), transparent: true, opacity: .3, depthWrite: false });

  // add: a solid body with a coloured outline
  function add(g, geo, p, rt, c, m, th) {
    p = p || Z; rt = rt || Z; c = c === undefined ? cyan : c; m = m || fill; th = th || 20;
    var o = new THREE.Mesh(geo, m);
    o.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, th), new THREE.LineBasicMaterial({ color: c })));
    o.position.set(p[0], p[1], p[2]); o.rotation.set(rt[0], rt[1], rt[2]); g.add(o); return o;
  }
  // reshape: swap the shape of a mesh made with add()
  function reshape(o, geo, th) {
    th = th || 20; o.geometry.dispose(); o.geometry = geo;
    var l = o.children[0]; l.geometry.dispose(); l.geometry = new THREE.EdgesGeometry(geo, th);
  }
  function segs(pts, c) { return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: c === undefined ? steel : c })); }
  // dots: n moving particles. Fill d.a (a Float32Array) with x,y,z each frame, then set d.geo.attributes.position.needsUpdate=true
  function dots(g, n, c) {
    var a = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
    var m = new THREE.PointsMaterial({ color: c, size: .7, transparent: true }), pts = new THREE.Points(geo, m);
    pts.frustumCulled = false; g.add(pts); return { a: a, geo: geo, m: m, n: n };
  }
  var hash = function (i, k) { var x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

  PowerEd.kit = {
    cs: cs, col: col, still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    H: H, Z: Z, V: V, C: C, X: X, B: B, T: T,
    cyan: cyan, sky: sky, steel: steel, volt: volt, ink: ink, fill: fill, ghost: ghost,
    add: add, reshape: reshape, segs: segs, dots: dots, hash: hash
  };
})();
