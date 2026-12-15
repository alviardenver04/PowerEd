// Equipment: steam surface condenser (single-pass shell and tube). Exhaust steam enters at the top, condenses on the cold
// tubes and drops into the hotwell. Cooling water runs through the tubes. Every fluid is drawn as plain round droplets of the
// same size that move along its path, so the flow can be followed without arrows.
// This file registers ONE item. To make another, copy templates/item.template.js, not this file.
(function () {
  const { H, Z, V, C, X, B, cyan, sky, steel, ink, ghost, add, hash } = PowerEd.kit;

  // Layout: the shell and tubes lie along x. The steam neck is on top, the hotwell below. Cooling water enters at the
  // bottom of the left water box and leaves from the top of the right one. Pipes to the outside run along +z.
  const RS = 4.5, XT = 10;                                 // shell radius, x of the tube sheets (+/-)
  const XW = 11.35;                                        // x of the middle of the water boxes (+/-)
  const YI = -8, YO = 8;                                   // height of the cooling water inlet and outlet pipes
  const YH = -7.2, YC = -9.5;                              // water level in the hotwell, height of the condensate pipe
  const ZE = 6.5;                                          // z where the pipes end
  const NS = 120, PER = 6;                                 // steam droplets, cooling water droplets per tube

  // Tubes: a square grid cut to a round bundle, listed from the top row to the bottom row
  const TUBES = [];
  for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) if (Math.hypot(j, k) * 1.05 < 3.4) TUBES.push([j * 1.05, k * 1.05]);
  TUBES.sort((a, b) => b[0] - a[0]);

  // Colours: white = steam, blue = cold water, orange = warm water
  const COLD = sky.clone(), WARM = new THREE.Color('#ff8a3d');
  const heat = (out, t) => out.copy(COLD).lerp(WARM, t);
  const smooth = x => x * x * (3 - 2 * x);
  const clip = (v, a, b) => Math.max(a, Math.min(b, v));
  const Zc = (a, b, h, s) => C(a, b, h, s).rotateX(H);     // cylinder lying along z

  // Cooling water warms less when more of it flows. The condensate is slightly cooler when the cooling is stronger.
  const rise = p => .9 - .6 * p;
  const condensateTemp = p => .75 - .25 * p;

  // A path made of straight pieces; along() finds where a droplet is after travelling the distance d
  function makePath(pts) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    return { pts, cum, len: cum[cum.length - 1] };
  }
  function along(path, d, out) {
    let i = 1;
    while (i < path.pts.length - 1 && path.cum[i] < d) i++;
    const L = path.cum[i] - path.cum[i - 1];
    out.copy(path.pts[i - 1]).lerp(path.pts[i], L > 0 ? (d - path.cum[i - 1]) / L : 0);
    return i;                                              // number of the piece the droplet is on
  }

  function build() {
    const g = new THREE.Group();
    g.rotation.y = .55;
    g.position.set(0, 0, -2);

    // ---- Shell with support plates, tube sheets, water boxes and the tubes
    add(g, X(RS, RS, 2 * XT, 40), Z, Z, cyan, ghost);                             // shell
    for (const x of [-5, 0, 5]) add(g, X(4.4, 4.4, .15, 40), [x, 0, 0], Z, steel, ghost);   // tube support plates
    for (const s of [-1, 1]) {
      add(g, X(RS, RS, .5, 40), [s * XT, 0, 0], Z, steel);                        // tube sheet
      add(g, X(4.7, 4.7, 2.2, 40), [s * XW, 0, 0], Z, cyan, ghost);               // water box
      add(g, X(4.9, 4.9, .4, 40), [s * 12.65, 0, 0], Z, steel);                   // end cover
    }
    for (const t of TUBES) add(g, X(.3, .3, 20.4, 8), [0, t[0], t[1]], Z, sky, ghost);

    // ---- Steam neck: where the exhaust steam comes down from the turbine
    add(g, B(8, 6, 6), [0, 7, 0], Z, cyan, ghost);                                // neck
    add(g, B(8.4, .5, 6.4), [0, 9, 0], Z, steel);                                 // expansion joint
    add(g, B(9.4, .4, 7.4), [0, 10.2, 0], Z, steel);                              // turbine exhaust flange

    // ---- Hotwell and condensate outlet
    add(g, B(12, 3.6, 6), [0, -6.5, 0], Z, cyan, ghost);                          // hotwell
    add(g, C(.8, .8, 1.4, 20), [0, -8.9, 0], Z, cyan, ghost);                     // outlet from the hotwell
    add(g, Zc(.8, .8, ZE, 20), [0, YC, ZE / 2], Z, cyan, ghost);                  // condensate pipe

    // ---- Cooling water connections: inlet at the bottom left, outlet at the top right
    for (const s of [-1, 1]) {
      const y = s < 0 ? YI : YO;
      add(g, C(1.3, 1.3, 3.5, 24), [s * XW, s * 6.45, 0], Z, cyan, ghost);        // vertical connection to the water box
      add(g, Zc(1.3, 1.3, ZE, 24), [s * XW, y, ZE / 2], Z, cyan, ghost);          // horizontal pipe
    }

    // ---- Flange rings at the three outside connections. Their colour shows the temperature of the water there.
    const rings = [COLD, WARM, WARM].map(c => new THREE.MeshBasicMaterial({ color: c }));
    add(g, Zc(1.8, 1.8, .4, 24), [-XW, YI, ZE], Z, sky, rings[0]);               // cooling water in
    add(g, Zc(1.8, 1.8, .4, 24), [XW, YO, ZE], Z, sky, rings[1]);                // cooling water out
    add(g, Zc(1.3, 1.3, .4, 24), [0, YC, ZE], Z, sky, rings[2]);                 // condensate out
    function temperatures(p) {
      heat(rings[0].color, 0);
      heat(rings[1].color, rise(p));
      heat(rings[2].color, condensateTemp(p));
    }

    // ---- Droplets: plain round balls, all the same medium size, that move along their paths
    const ball = new THREE.SphereGeometry(.13, 12, 10);
    function drop() {
      const m = new THREE.MeshBasicMaterial({ color: ink }), o = add(g, ball, Z, Z, ink, m);
      o.children[0].visible = false;
      return { o, m };
    }
    const at = new THREE.Vector3();
    function place(q) {                                                           // moves one droplet to its place on its path
      const i = along(q.path, q.d, at);
      q.o.position.copy(at);
      return i;
    }

    // Steam and condensate: a droplet comes down the neck as a white steam droplet, meets a cold tube (mostly on the top
    // rows), turns into an orange water droplet, falls into the hotwell, and leaves along the condensate pipe.
    const steam = [];
    for (let i = 0; i < NS; i++) {
      const xs = hash(i, 1) * 6 - 3, zs = hash(i, 2) * 4 - 2, t = TUBES[Math.floor(hash(i, 3) * hash(i, 3) * TUBES.length)];
      const xt = clip(xs + (hash(i, 4) - .5) * 14, -9, 9), path = makePath([
        V(xs, 11.5, zs), V(xs, 5, zs), V(xt, t[0] + .35, t[1]),                  // neck, then to the tube (piece 2 ends: steam becomes water)
        V(xt, -4.4, t[1] * .8), V(clip(xt, -5.5, 5.5), YH, 0), V(0, YH, 0),        // fall, into the hotwell, along the hotwell
        V(0, YC, 0), V(0, YC, ZE)                                                  // down and out
      ]);
      steam.push(Object.assign(drop(), { path, m2: .8 + .4 * hash(i, 5), d: hash(i, 6) * path.len }));
    }
    // Cooling water: in at the bottom left, through a tube, out at the top right. Colour shows the warming.
    const water = [];
    for (let i = 0; i < TUBES.length * PER; i++) {
      const t = TUBES[i % TUBES.length], path = makePath([
        V(-XW, YI, ZE), V(-XW, YI, 0), V(-XW, t[0], t[1]),                         // in along the inlet pipe, up into the water box
        V(XW, t[0], t[1]), V(XW, YO, 0), V(XW, YO, ZE)                             // along the tube (piece 3), out
      ]);
      water.push(Object.assign(drop(), { path, m2: .8 + .4 * hash(i, 7), d: hash(i, 8) * path.len }));
    }

    function flow(dt, p) {
      const f = .25 + .75 * p;
      for (const q of steam) {
        const v = 3.4 * q.m2;
        q.d = (q.d + dt * v) % q.path.len;
        const steamy = place(q) <= 2;                                              // still steam, or already water?
        if (steamy) q.m.color.copy(ink); else heat(q.m.color, condensateTemp(p));
      }
      for (const q of water) {
        const v = 5 * f * q.m2;
        q.d = (q.d + dt * v) % q.path.len;
        const piece = place(q), s = piece < 3 ? 0 : piece === 3 ? smooth((q.d - q.path.cum[2]) / (q.path.cum[3] - q.path.cum[2])) : 1;
        heat(q.m.color, rise(p) * s);
      }
    }

    function set(p) { temperatures(p); }
    function tick(t, dt, p) { flow(dt, p); temperatures(p); }
    set(.6); tick(0, 0, .6);

    return {
      g, fit: 1.4,
      labels: [
        ['1. Exhaust steam in (from turbine)', () => V(0, 10.8, 3.7)],
        ['Steam neck and expansion joint', () => V(4, 8.8, 3)],
        ['Shell', () => V(7, 3.2, 3.2)],
        ['2. Tube bundle (cooling water inside)', () => V(3, 0, 1.05)],
        ['Tube support plate', () => V(-5, 3.1, 3.1)],
        ['Tube sheet', () => V(10, 3.2, 3.2)],
        ['Water box', () => V(-XW, 3.2, 3.4)],
        ['3. Cooling water in (cold)', () => V(-XW, YI, ZE + .2)],
        ['4. Cooling water out (warmed)', () => V(XW, YO, ZE + .2)],
        ['5. Hotwell (condensate collects)', () => V(5.5, -6.4, 3.1)],
        ['6. Condensate out', () => V(0, YC, ZE + .2)]
      ],
      set, tick
    };
  }

  PowerEd.addItem('equipment', {
    id: 'surface-condenser',
    name: 'Condenser',
    title: 'Condenser',
    controls: [{ type: 'sweep', label: 'Cooling water flow', start: .6, read: p => Math.round(p * 100) + ' %' }],
    principle: 'A condenser turns the steam leaving a turbine back into water. Cold cooling water runs through hundreds of thin tubes. The exhaust steam enters the big shell around the tubes, touches the cold metal and turns into droplets that fall into a collecting pool called the hotwell. When steam turns into water it shrinks to about a thousandth of its volume. This leaves a strong vacuum in the shell, which lets the turbine exhaust at a very low pressure and so produce more power from the same steam. The water then leaves the hotwell and is pumped back to the boiler.',
    more: '<h4>Reading the drawing</h4><p><b>White is steam, blue is cold water, orange is warm water.</b> Every droplet is a small round ball that moves along the path of the fluid, and faster water means faster droplets. The coloured rings on the three outside connections show the water temperature there.</p><h4>Follow the steam</h4><ol><li><b>Exhaust in.</b> White steam droplets come down the neck from the turbine and spread out inside the shell.</li><li><b>Meets the tubes.</b> Most of them reach the upper rows of tubes first, where the cooling water is coldest.</li><li><b>Condenses.</b> On the cold metal each steam droplet turns into an orange water droplet.</li><li><b>Hotwell.</b> The water droplets fall, collect in the hotwell and flow to the outlet at the bottom.</li><li><b>Condensate out.</b> The water leaves through the condensate pipe.</li></ol><h4>Follow the cooling water</h4><p>Cold water enters the bottom of the left water box, spreads into all the tubes, and flows through them to the right water box. It takes up heat from the steam on the way, so it changes from blue towards orange and leaves at the top right.</p><h4>What the slider does</h4><p>More cooling water flow makes the droplets in the tubes move faster and carries the heat away. The water leaves less warm, and the steam condenses at a slightly lower temperature, so the condensate ring turns cooler. With less flow the water moves slowly and leaves much warmer. The motion is drawn much slower than in real life.</p>',
    build: build
  });
})();