// Equipment: steam surface condenser (single-pass shell and tube). Exhaust steam enters at the top, condenses on the cold
// tubes and drops into the hotwell. Cooling water runs through the tubes. Every fluid is drawn as plain round droplets of the
// same size that move along its path, so the flow can be followed without arrows.
(function () {
  const { H, Z, V, C, X, B, cyan, sky, steel, ink, ghost, add, hash } = PowerEd.kit;

  // Layout: the shell and tubes lie along x. The steam neck is on top, the hotwell below. Cooling water enters at the
  // bottom of the left water box and leaves from the top of the right one. Pipes to the outside run along +z.
  const RS = 4.5, XT = 10;                                 // shell radius, x of the tube sheets (+/-)
  const XW = 11.35;                                        // x of the middle of the water boxes (+/-)
  const YI = -8, YO = 8;                                   // height of the cooling water inlet and outlet pipes
  const YH = -7.2, YC = -9.5;                              // water level in the hotwell, height of the condensate pipe
  const ZE = 6.5;                                          // z where the pipes end
  const NS = 160, PER = 6;                                 // steam droplets, cooling water droplets per tube
  const NSEG = 8;                                          // pieces each tube is split into, to show its temperature

  // Tubes: a square grid cut to a round bundle, listed from the top row to the bottom row
  const TUBES = [];
  for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) if (Math.hypot(j, k) * 1.05 < 3.4) TUBES.push([j * 1.05, k * 1.05]);
  TUBES.sort((a, b) => b[0] - a[0]);

  // Colours: same blue, yellow and red scale as the shell and tube heat exchanger. White droplets are steam.
  const COLD = new THREE.Color('#2f8cff'), WARM = new THREE.Color('#ffc21a'), HOT = new THREE.Color('#ff3b2f');
  const heat = (c, t) => t < 0.5 ? c.copy(COLD).lerp(WARM, t * 2) : c.copy(WARM).lerp(HOT, t * 2 - 1);
  const smooth = x => x * x * (3 - 2 * x);
  const clip = (v, a, b) => Math.max(a, Math.min(b, v));
  const Zc = (a, b, h, s) => C(a, b, h, s).rotateX(H);     // cylinder lying along z

  // Open-ended pipes, so the connections really have a hole in them
  const pipeSkin = () => new THREE.MeshBasicMaterial({ color: cyan, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
  const pipeZ = (r, h) => new THREE.CylinderGeometry(r, r, h, 24, 1, true).rotateX(H);   // along z
  const pipeY = (r, h) => new THREE.CylinderGeometry(r, r, h, 24, 1, true);              // along y
  // Ring-shaped flange (open in the middle), lying across z
  function flange(ro, ri) {
    const s = new THREE.Shape();
    s.absarc(0, 0, ro, 0, 2 * Math.PI, false);
    s.holes.push(new THREE.Path().absarc(0, 0, ri, 0, 2 * Math.PI, true));
    return new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -0.2);
  }

  // ---- Pressure and temperature
  // The pressure inside the shell is the pressure of the steam that is condensing. Steam can only condense at its
  // saturation temperature, so the shell pressure fixes how hot the steam and the condensate are. A lower pressure
  // (a better vacuum) means colder steam, and the turbine can expand the steam further and make more power.
  const TIN = 20;                                          // temperature of the cooling water coming in, deg C
  const tscale = T => clip((T - TIN) / 50, 0, 1);          // 20 .. 70 deg C shown as the blue .. red colour scale
  const tsat = kPa => 1730.63 / (8.07131 - Math.log10(kPa * 7.50062)) - 233.426;   // saturation temperature, deg C
  const effect = flow => 1 - Math.exp(-1.6 / flow);        // how much of the gap to the steam the cooling water closes
  const power = kPa => 100 - 0.8 * (kPa - 5);              // turbine output, % of the value at 5 kPa (illustrative)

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
    g.rotation.y = 0.55;
    g.position.set(0, 0, -2);

    // Controls
    let flowRate = 1, pressure = 10, lastT, tempMeter = null, powerMeter = null;
    const Ts = () => tsat(pressure);                                              // steam and condensate temperature
    const waterT = s => TIN + (Ts() - TIN) * effect(flowRate) * s;                // cooling water, s = 0 (in) .. 1 (out)

    // ---- Shell with support plates, tube sheets and water boxes
    add(g, X(RS, RS, 2 * XT, 40), Z, Z, cyan, ghost);                             // shell
    for (const x of [-5, 0, 5]) add(g, X(4.4, 4.4, 0.15, 40), [x, 0, 0], Z, steel, ghost);   // tube support plates
    for (const s of [-1, 1]) {
      add(g, X(RS, RS, 0.5, 40), [s * XT, 0, 0], Z, steel);                       // tube sheet
      add(g, X(4.7, 4.7, 2.2, 40), [s * XW, 0, 0], Z, cyan, ghost);               // water box
      add(g, X(4.9, 4.9, 0.4, 40), [s * 12.65, 0, 0], Z, steel);                  // end cover
    }

    // ---- Tubes, each split into pieces whose colour shows the temperature of the cooling water inside
    const tubeMats = [];
    for (let i = 0; i < NSEG; i++) tubeMats.push(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false }));
    for (const t of TUBES) {
      for (let i = 0; i < NSEG; i++) {
        const o = add(g, X(0.3, 0.3, 20 / NSEG + 0.05, 8), [-10 + (20 / NSEG) * (i + 0.5), t[0], t[1]], Z, sky, tubeMats[i]);
        o.children[0].visible = false;
      }
    }

    // ---- Steam neck: where the exhaust steam comes down from the turbine
    add(g, B(8, 6, 6), [0, 7, 0], Z, cyan, ghost);                                // neck
    add(g, B(8.4, 0.5, 6.4), [0, 9, 0], Z, steel);                                // expansion joint
    add(g, B(9.4, 0.4, 7.4), [0, 10.2, 0], Z, steel);                             // turbine exhaust flange

    // ---- Hotwell, the water collected in it, and the condensate outlet
    add(g, B(12, 3.6, 6), [0, -6.5, 0], Z, cyan, ghost);                          // hotwell
    const poolMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false });
    const pool = add(g, B(11.6, YH + 8.3, 5.6), [0, (YH - 8.3) / 2, 0], Z, cyan, poolMat);   // water in the hotwell
    add(g, pipeY(0.8, 1.4), [0, -8.9, 0], Z, cyan, pipeSkin());                   // outlet from the hotwell
    add(g, pipeZ(0.8, ZE), [0, YC, ZE / 2], Z, cyan, pipeSkin());                 // condensate pipe

    // ---- Cooling water connections: inlet at the bottom left, outlet at the top right
    for (const s of [-1, 1]) {
      const y = s < 0 ? YI : YO;
      add(g, pipeY(1.3, 3.5), [s * XW, s * 6.45, 0], Z, cyan, pipeSkin());        // vertical connection to the water box
      add(g, pipeZ(1.3, ZE), [s * XW, y, ZE / 2], Z, cyan, pipeSkin());           // horizontal pipe
    }

    // ---- Open flange rings at the three outside connections. Their colour shows the temperature of the water there.
    const rings = [COLD, WARM, WARM].map(c => new THREE.MeshBasicMaterial({ color: c }));
    add(g, flange(1.8, 1.3), [-XW, YI, ZE], Z, sky, rings[0]);                    // cooling water in
    add(g, flange(1.8, 1.3), [XW, YO, ZE], Z, sky, rings[1]);                     // cooling water out
    add(g, flange(1.3, 0.8), [0, YC, ZE], Z, sky, rings[2]);                      // condensate out

    function temperatures() {
      heat(rings[0].color, tscale(waterT(0)));
      heat(rings[1].color, tscale(waterT(1)));
      heat(rings[2].color, tscale(Ts()));
      heat(poolMat.color, tscale(Ts()));
      for (let i = 0; i < NSEG; i++) heat(tubeMats[i].color, tscale(waterT(smooth((i + 0.5) / NSEG))));
    }

    // ---- Droplets: plain round balls, all the same medium size, that move along their paths
    const ball = new THREE.SphereGeometry(0.13, 12, 10);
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
    // rows), turns into a water droplet, falls into the hotwell, and leaves along the condensate pipe.
    const steam = [];
    for (let i = 0; i < NS; i++) {
      const xs = hash(i, 1) * 6 - 3, zs = hash(i, 2) * 4 - 2, t = TUBES[Math.floor(hash(i, 3) * hash(i, 3) * TUBES.length)];
      const xt = clip(xs + (hash(i, 4) - 0.5) * 14, -9, 9), path = makePath([
        V(xs, 11.5, zs), V(xs, 5, zs), V(xt, t[0] + 0.35, t[1]),                 // neck, then to the tube (piece 2 ends: steam becomes water)
        V(xt, -4.4, t[1] * 0.8), V(clip(xt, -5.5, 5.5), YH, 0), V(0, YH, 0),       // fall, into the hotwell, along the hotwell
        V(0, YC, 0), V(0, YC, ZE)                                                  // down and out
      ]);
      steam.push(Object.assign(drop(), { idx: i, path, m2: 0.8 + 0.4 * hash(i, 5), d: hash(i, 6) * path.len }));
    }
    // Cooling water: in at the bottom left, through a tube, out at the top right. Colour shows the warming.
    const water = [];
    for (let i = 0; i < TUBES.length * PER; i++) {
      const t = TUBES[i % TUBES.length], path = makePath([
        V(-XW, YI, ZE), V(-XW, YI, 0), V(-XW, t[0], t[1]),                         // in along the inlet pipe, up into the water box
        V(XW, t[0], t[1]), V(XW, YO, 0), V(XW, YO, ZE)                             // along the tube (piece 3), out
      ]);
      water.push(Object.assign(drop(), { path, m2: 0.8 + 0.4 * hash(i, 7), d: hash(i, 8) * path.len }));
    }

    function flow(dt) {
      const f = 0.25 + 0.75 * clip((flowRate - 0.5) / 1.5, 0, 1);
      // Steam is thicker at a higher pressure, so more steam droplets are shown. Only the steam is thinned out:
      // once a droplet has turned into water it is always shown.
      const density = 0.4 + 0.6 * (pressure - 5) / 25;
      for (const q of steam) {
        const v = 3.4 * q.m2;
        q.d = (q.d + dt * v) % q.path.len;
        const steamy = place(q) <= 2;                                              // still steam, or already water?
        if (steamy) { q.m.color.copy(ink); q.o.visible = q.idx < density * NS; }
        else { heat(q.m.color, tscale(Ts())); q.o.visible = true; }
      }
      for (const q of water) {
        const v = 5 * f * q.m2;
        q.d = (q.d + dt * v) % q.path.len;
        const piece = place(q), s = piece < 3 ? 0 : piece === 3 ? smooth((q.d - q.path.cum[2]) / (q.path.cum[3] - q.path.cum[2])) : 1;
        heat(q.m.color, tscale(waterT(s)));
      }
    }

    function setControl(param, value) {
      if (param === 'flowRate') { const n = Number(value); if (Number.isFinite(n)) flowRate = clip(n, 0.5, 2); }
      else if (param === 'pressure') { const n = Number(value); if (Number.isFinite(n)) pressure = clip(n, 5, 30); }
      else if (param === 'tempMeter') tempMeter = value;
      else if (param === 'powerMeter') powerMeter = value;
    }

    function step(dt) {
      flow(dt);
      temperatures();
      if (tempMeter) {
        const T = Math.round(Ts());
        tempMeter.render(T, T + ' \u00b0C', T > 60 ? 'warn' : 'ok');
      }
      if (powerMeter) {
        const w = Math.round(power(pressure));
        powerMeter.render(w, w + ' %', w < 90 ? 'warn' : 'ok');
      }
    }

    // The viewer calls tick(t) with absolute time in seconds.
    function tick(t) {
      const dt = lastT === undefined ? 0 : Math.min(0.1, Math.max(0, t - lastT));
      lastT = t;
      step(dt);
    }

    step(0);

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
        ['3. Cooling water in (cold)', () => V(-XW, YI, ZE + 0.2)],
        ['4. Cooling water out (warmed)', () => V(XW, YO, ZE + 0.2)],
        ['5. Hotwell (condensate collects)', () => V(5.5, -6.4, 3.1)],
        ['6. Condensate out', () => V(0, YC, ZE + 0.2)]
      ],
      set() {}, setControl, tick
    };
  }

  PowerEd.addItem('equipment', {
    id: 'surface-condenser',
    name: 'Condenser',
    title: 'Condenser',
    controls: [
      { type: 'slider', param: 'flowRate', label: 'Cooling water flow', min: 0.5, max: 2, step: 0.1, start: 1, unit: 'x', decimals: 1 },
      { type: 'slider', param: 'pressure', label: 'Condenser pressure (absolute)', min: 5, max: 30, step: 1, start: 10, unit: 'kPa', decimals: 0 },
      { type: 'meter', param: 'tempMeter', label: 'Steam temperature', min: 0, max: 100 },
      { type: 'meter', param: 'powerMeter', label: 'Turbine output', min: 0, max: 100 }
    ],
    principle: 'A condenser turns the exhaust steam from a turbine back into water. Cold cooling water flows inside many thin tubes while the steam enters the shell and condenses on the outside of the tubes. As the steam turns into water it shrinks to about a thousandth of its volume, which creates a strong vacuum in the shell. The lower the pressure in the shell, the further the turbine can expand the steam and the more power it produces.',
    more: '<p>The exhaust steam comes down the neck from the turbine and spreads around the tube bundle. When it touches the cold tubes it gives up its heat, turns into water droplets and falls into the hotwell, where it leaves through the condensate pipe to be pumped back to the boiler. Most of the steam condenses on the upper rows of tubes first. The cooling water enters at the bottom of the left water box, flows through the tubes to the right water box and leaves warmer at the top right.</p><p>The pressure in the shell is the pressure of the steam that is condensing, and steam only condenses at one temperature for each pressure. At a low pressure the steam is cooler and thinner, so fewer steam droplets are shown, the condensate is cooler, and the turbine output rises. At a high pressure, for example when air leaks into the shell or the cooling is poor, the steam is hotter and denser, the condensate is hotter, and the turbine output falls. The turbine output shown is relative to the value at the lowest pressure and is only approximate. A higher cooling water flow moves the water through the tubes faster, so it leaves less warm and the pressure is easier to keep low. At a lower flow the water leaves much warmer. The motion is drawn much slower than in real operation.</p>',
    build: build
  });
})();