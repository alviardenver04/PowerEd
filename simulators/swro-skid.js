// SIMULATOR ITEM: SWRO skid (seawater reverse osmosis): ORP analyzer -> high-pressure pump -> RO membranes.
// Everything for this simulator is in this ONE file: the numbers (process model), the safety trips, the drawing, the texts.
// To make another simulator: copy this file, rename it, change the id, then change the sections marked  (1) ... (6)  below.
//
// Controls used (files in controls/):  slider, buttons, status.   Drawing tools: js/core/three-kit.js
// The process model below is a simplified but realistic steady-state model (centrifugal HP pump curve, osmotic pressure,
// membrane flux, brine valve) with first-order lag. Times are compressed for demonstration.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, volt, ink, ghost, add, segs, dots } = PowerEd.kit;

  // =============================================================================================
  // (1) SETTINGS: typical values. Real setpoints come from the plant's cause-and-effect matrix and the membrane supplier.
  // =============================================================================================
  const LIM = {
    suctionAlarm: 1.5, suctionTrip: 1.0,        // bar   PT-101: low feed pressure to the HP pump (cavitation / dry-run protection)
    orpAlarmLow: 150, orpAlarmHigh: 250,        // mV    AIT-101: feed ORP after dechlorination (oxidant protects: RO membranes hate oxidants)
    orpTripLow: 100,  orpTripHigh: 300,         // mV    high = oxidant (chlorine) breakthrough; low = bisulfite overdose
    hiAlarm: 68, hiTrip: 72,                    // bar   PT-102: high RO feed pressure (vessel / membrane protection)
    loAlarm: 52, loTrip: 48,                    // bar   PT-102: low RO feed pressure while running (no flux, pump off its curve)
    delay: { suction: 2, orp: 3, hi: 1, lo: 3 },// s     trip delays (real plants use longer ones; shortened to be watchable)
    rampTime: 10,                               // s     soft-start: pump speed ramp (real plants ramp pressure over 30-120 s)
    coastTime: 3                                // s     time for the pump to stop after a stop/trip
  };
  // Process model constants (calibrated for about 60 bar, 100 m3/h feed, 42 % recovery at 35,000 ppm with the brine valve at 50 %)
  const M = { Qmax: 174, H0: 85, Cmax: 15.2, Pbrine: 1.5, Kp: 1.697, Bk: 0.168, tau: 1.2, eff: 0.78 };

  const GREEN = new THREE.Color('#16a34a'), AMBER = new THREE.Color('#f5a524'), RED = new THREE.Color('#dc2626'), GREY = new THREE.Color('#8b97a8');

  // =============================================================================================
  // (2) PROCESS MODEL: pure maths, no drawing. Given pump speed s (0-1), suction pressure, brine valve opening and salinity.
  // =============================================================================================
  function flowsAt(P, s, ps, op, tds) {            // flows when the RO feed pressure is P (bar)
    const Qf = s > 0.01 ? M.Qmax * s * Math.sqrt(Math.max(0, 1 - (P - ps) / (M.H0 * s * s))) : 0;
    if (Qf < 1e-6) return { Qf: 0, Qp: 0, Qb: 0, R: 0, dp: 0, pTDS: 0 };
    const dp = 1.5 * Math.pow(Qf / 100, 1.7), pif = 0.00076 * tds;     // vessel pressure drop, feed osmotic pressure
    let R = 0.4, Qp = 0;
    for (let i = 0; i < 8; i++) {                                       // recovery depends on flux and flux on recovery: iterate
      const piAvg = pif * Math.log(1 / (1 - R)) / R;                    // average osmotic pressure along the membrane
      Qp = M.Kp * Math.max(0, P - dp / 2 - piAvg);
      R = Math.min(0.9, Math.max(0.01, Qp / Qf));
    }
    const Qb = M.Cmax * op * Math.sqrt(Math.max(0, P - dp - M.Pbrine));
    const cAvg = tds * Math.log(1 / (1 - R)) / R;
    return { Qf: Qf, Qp: Qp, Qb: Qb, R: R, dp: dp, pTDS: cAvg * M.Bk / (Qp + M.Bk) };
  }
  function equilibrium(s, ps, op, tds) {            // the pressure at which pump flow = permeate + brine
    if (s < 0.02) return ps;
    let lo = ps, hi = ps + M.H0 * s * s;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2, f = flowsAt(m, s, ps, op, tds);
      if (f.Qf - f.Qp - f.Qb > 0) lo = m; else hi = m;
    }
    return (lo + hi) / 2;
  }

  // =============================================================================================
  // (3) DRAWING + SIMULATION LOOP
  // =============================================================================================
  function build() {
    const g = new THREE.Group();
    g.rotation.y = -0.3; g.position.x = -4;

    // ---------- operator settings (set by the sliders in the Controls panel) ----------
    const ctl = { orp: 200, suction: 3.0, salinity: 35000, brine: 50 };
    // ---------- simulation state ----------
    const st = { state: 'stopped', s: 0, P: 3.0, orpMeas: 200, cause: '', msg: '', msgT: 0, runT: 0, rot: 0, clock: 0,
      tm: { suction: 0, orp: 0, hi: 0, lo: 0 } };
    let statusUI = null;

    // ---------- small drawing helpers ----------
    function pipe(a, b, r, col, mat) {
      const A = V(a[0], a[1], a[2]), D = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = D.length();
      const m = add(g, C(r, r, len, 16), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Z, col, mat || ghost);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), D.normalize()); return m;
    }
    function polyline(pts, r, col) { for (let i = 0; i < pts.length - 1; i++) pipe(pts[i], pts[i + 1], r, col); }
    function flowLine(pts, col, n) {                // moving dots along a path; speed follows the flow
      const d = dots(g, n, col); d.m.size = 0.6;
      const len = []; let L = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = V(...pts[i]).distanceTo(V(...pts[i + 1])); len.push(l); L += l; }
      let ph = 0;
      return { update(flow, dt) {
        d.m.visible = flow > 0.5; if (!d.m.visible) return;
        ph = (ph + dt * flow / 100 * 14) % L;
        for (let i = 0; i < n; i++) {
          let u = (ph + i * L / n) % L, k = 0; while (k < len.length - 1 && u > len[k]) { u -= len[k]; k++; }
          const a = pts[k], b = pts[k + 1], f = u / len[k];
          d.a[i * 3] = a[0] + (b[0] - a[0]) * f; d.a[i * 3 + 1] = a[1] + (b[1] - a[1]) * f; d.a[i * 3 + 2] = a[2] + (b[2] - a[2]) * f;
        }
        d.geo.attributes.position.needsUpdate = true;
      } };
    }
    const lampMat = (c) => new THREE.MeshBasicMaterial({ color: c });
    const edgeOf = (mesh) => mesh.children[0].material;   // the coloured outline of a body made with add()

    // ---------- skid base ----------
    add(g, B(76, 0.8, 17), [4.5, -5.6, 0], Z, steel);

    // ---------- wall panel (back) carrying the ORP flow cell and the analyzer ----------
    add(g, B(17, 15, 0.5), [-22, 2.6, -6.8], Z, steel, ghost);
    add(g, B(17.4, 0.5, 0.8), [-22, 10.3, -6.8], Z, steel);
    for (const x of [-29.5, -14.5]) add(g, B(0.8, 0.5, 3), [x, -5.0, -6.8], Z, steel);
    // flow cell (glass box with water and the ORP electrode in it)
    add(g, B(3.8, 5.2, 2.2), [-25, 3.6, -5.5], Z, cyan, ghost);
    const cellWater = add(g, B(3.4, 3.2, 1.8), [-25, 2.7, -5.5], Z, sky, ghost);
    add(g, C(0.4, 0.4, 6.4, 16), [-25, 5.6, -5.5], Z, ink);                       // ORP electrode
    add(g, C(0.55, 0.55, 0.8, 16), [-25, 7.3, -5.5], Z, steel);                   // electrode head
    // analyzer / transmitter
    add(g, B(5.4, 5.4, 1.8), [-17.5, 5.6, -5.5], Z, cyan);
    const orpScreenMat = lampMat(GREEN);
    add(g, B(3.7, 2.0, 0.1), [-17.5, 6.3, -4.55], Z, ink, orpScreenMat);          // display: green / amber / red
    for (const x of [-18.9, -17.5, -16.1]) add(g, B(0.9, 0.4, 0.1), [x, 4.0, -4.55], Z, steel);
    for (const x of [-18.8, -16.2]) add(g, C(0.3, 0.3, 0.8, 12), [x, 2.6, -5.5], Z, steel);
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(-25, 8.2, -5.5), V(-25, 9.3, -5.5), V(-21.5, 9.3, -5.5), V(-21.5, 6, -5.5), V(-20.2, 5.9, -5.5)]), new THREE.LineBasicMaterial({ color: ink })));   // cable

    // ---------- feed pipe (low pressure) with the sample tee and PT-101 ----------
    pipe([-31.5, -2, 0], [-14.2, -2, 0], 0.8, steel);
    add(g, X(1.25, 1.25, 0.5, 20), [-31.4, -2, 0], Z, steel);                     // inlet flange
    pipe([-17, -2, 0], [-17, 0.4, 0], 0.18, steel);
    add(g, C(0.7, 0.7, 1.1, 16), [-17, 1.1, 0], Z, sky);                          // PT-101
    // sample tubing: tee on the feed pipe -> flow cell -> back to the pipe
    const sampleIn = [[-27, -2, 0], [-27, 7.6, 0], [-27, 7.6, -5.5], [-25.6, 7.6, -5.5], [-25.6, 5.4, -5.5]];
    const sampleOut = [[-23.6, 0.9, -5.5], [-21, 0.9, -5.5], [-21, 0.9, 0], [-21, -2, 0]];
    polyline(sampleIn, 0.2, sky); polyline(sampleOut, 0.2, sky);
    add(g, B(0.9, 0.9, 0.9), [-27, 1.5, 0], Z, steel);                            // sample valve

    // ---------- high-pressure pump P-101 (end suction, vertical discharge) and motor ----------
    const pumpBody = add(g, X(2.3, 2.3, 3.2, 28), [-12.4, -2, 0], Z, cyan);
    add(g, X(1.3, 1.3, 0.5, 24), [-14.4, -2, 0], Z, steel);                       // suction flange
    pipe([-12.4, -0.2, 0], [-12.4, 3.5, 0], 0.65, cyan);                          // discharge
    add(g, X(1.0, 1.0, 0.4, 20), [-12.4, 3.6, 0], Z, steel);
    add(g, T(1.0, 0.1, 24), [-12.4, 3.6, 0], [H, 0, 0], steel);
    const motorBody = add(g, X(2.6, 2.6, 7, 32), [-6.8, -2, 0], Z, volt);
    for (const x of [-9, -7.6, -6.2, -4.8, -3.4]) add(g, T(2.62, 0.1, 28), [x, -2, 0], [0, H, 0], volt);   // cooling fins
    add(g, X(0.9, 0.9, 0.7, 16), [-10, -2, 0], Z, steel);                         // bearing housing / coupling
    add(g, B(2.6, 1.0, 1.2), [-6.8, 0.9, 0], Z, volt);                            // terminal box
    const rotor = new THREE.Group(); rotor.position.set(-2.7, -2, 0); g.add(rotor);   // fan blades at the motor end (show the speed)
    add(rotor, B(0.15, 4, 0.5), Z, Z, ink); add(rotor, B(0.15, 0.5, 4), Z, Z, ink);
    add(g, B(14, 0.5, 5), [-8.5, -4.9, 0], Z, steel);                              // pump base plate
    for (const sx of [-12.4, -6.8]) add(g, B(1.4, 1.2, 3.4), [sx, -4.3, 0], Z, steel);

    // ---------- HP pipe, PT-102, feed header to the four vessels ----------
    polyline([[-12.4, 3.5, 0], [5, 3.5, 0], [5, 0, 0]], 0.65, cyan);
    polyline([[5, 0, -5.8], [5, 0, 5.8]], 0.6, cyan);
    pipe([-3, 3.5, 0], [-3, 4.6, 0], 0.18, steel);
    add(g, C(0.7, 0.7, 1.1, 16), [-3, 5.2, 0], Z, sky);                           // PT-102
    const ROWS = [-2.2, 2.2], COLS = [-2.8, 2.8], CX = 17, LEN = 18.4;
    for (const zs of [-5.8, 5.8]) {
      pipe([5, 0, zs], [9.5, 0, zs], 0.6, cyan);
      pipe([9.5, -2.2, zs], [9.5, 2.2, zs], 0.6, cyan);                           // feed riser
      for (const y of ROWS) pipe([9.5, y, zs * 0.79], [9.5, y, zs], 0.5, cyan);   // nozzle to each vessel
      pipe([24.5, -4.6, zs], [24.5, 2.2, zs], 0.55, volt);                        // brine riser
      for (const y of ROWS) pipe([24.5, y, zs * 0.79], [24.5, y, zs], 0.5, volt);
    }
    polyline([[24.5, -4.6, -5.8], [24.5, -4.6, 5.8]], 0.55, volt);                 // brine collector
    pipe([24.5, -4.6, 0], [41, -4.6, 0], 0.65, volt);                              // brine out
    for (const zc of COLS) {
      for (const y of ROWS) pipe([26, y, zc], [27.5, y, zc], 0.3, sky);           // permeate port
      pipe([27.5, -2.2, zc], [27.5, 2.2, zc], 0.3, sky);
    }
    polyline([[27.5, 0, -2.8], [27.5, 0, 2.8]], 0.3, sky);                         // permeate collector
    pipe([27.5, 0, 0], [41, 0, 0], 0.42, sky);                                     // permeate out

    // ---------- rack ----------
    for (const x of [13, 21]) {
      for (const zr of [-5, 5]) add(g, B(0.5, 10.4, 0.5), [x, -0.2, zr], Z, steel);
      add(g, B(0.5, 0.4, 10.4), [x, 0, 0], Z, steel); add(g, B(0.5, 0.4, 10.4), [x, 4.9, 0], Z, steel);
    }

    // ---------- the four RO pressure vessels with membrane elements ----------
    // The front upper vessel (row y=2.2, z=+2.8) is drawn as a CUTAWAY so you can see inside.
    const vessels = [];
    const shellOpen = new THREE.MeshBasicMaterial({ color: ghost.color, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide });
    const CUT = { y: 2.2, z: 2.8 };
    const ELX = [10.8, 15, 19.2, 23.4];
    for (const z of COLS) for (const y of ROWS) {
      const cut = (y === CUT.y && z === CUT.z);
      const geo = cut ? new THREE.CylinderGeometry(1.8, 1.8, LEN, 40, 1, true, Math.PI / 2, Math.PI).rotateZ(H) : X(1.8, 1.8, LEN, 36);
      vessels.push(add(g, geo, [CX, y, z], Z, cyan, cut ? shellOpen : ghost));
      add(g, X(2.0, 2.0, 0.6, 36), [CX - LEN / 2 - 0.1, y, z], Z, steel); add(g, X(2.0, 2.0, 0.6, 36), [CX + LEN / 2 + 0.1, y, z], Z, steel);
      for (const ex of ELX) add(g, cut ? new THREE.CylinderGeometry(1.5, 1.5, 3.8, 28, 1, true, Math.PI / 2, Math.PI).rotateZ(H) : X(1.5, 1.5, 3.8, 28), [ex, y, z], Z, sky, cut ? shellOpen : ghost);
      add(g, X(0.28, 0.28, 19.6, 12), [CX + 0.2, y, z], Z, sky);                  // permeate collection tube
    }
    // spiral-wound look: membrane leaves wrapped around the permeate tube (drawn on the end of every element of the cutaway vessel)
    const spiralMat = new THREE.LineBasicMaterial({ color: cyan });
    for (const ex of ELX) for (const sx of [ex - 1.9, ex + 1.9]) {
      const pts = [];
      for (let k = 0; k <= 90; k++) { const a = k * 0.28, r = 0.3 + 1.2 * k / 90; pts.push(V(sx, CUT.y + r * Math.sin(a), CUT.z + r * Math.cos(a))); }
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), spiralMat));
    }

    // ---------- brine control valve ----------
    const bvY = -4.6;
    add(g, B(2.6, 2.2, 2.2), [33, bvY, 0], Z, volt);
    const stem = add(g, C(0.28, 0.28, 2.4, 12), [33, bvY + 2.2, 0], Z, steel);
    const handle = add(g, C(1.0, 1.0, 0.25, 20), [33, bvY + 3.4, 0], Z, volt);

    // ---------- beacon on top of the wall panel ----------
    const beaconMat = lampMat(GREY);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), beaconMat); beacon.position.set(-22, 11.8, -6.8); g.add(beacon);

    // ---------- moving water ----------
    const fFeed = flowLine([[-31, -2, 0], [-14.4, -2, 0]], steel, 18);
    const fSample = flowLine(sampleIn.concat(sampleOut), steel, 24);
    const fHP = flowLine([[-12.4, -0.2, 0], [-12.4, 3.5, 0], [5, 3.5, 0], [5, 0, 0]], cyan, 20);
    const fHdr = [-5.8, 5.8].map(zs => flowLine([[5, 0, 0], [5, 0, zs], [9.5, 0, zs]], cyan, 8));
    const fNoz = [], fBr = [], fPm = [];
    for (const zs of [-5.8, 5.8]) for (const y of ROWS) {
      const zc = zs > 0 ? 2.8 : -2.8;
      fNoz.push(flowLine([[9.5, 0, zs], [9.5, y, zs], [9.5, y, zs * 0.79]], cyan, 4));
      fBr.push(flowLine([[24.5, y, zs * 0.79], [24.5, y, zs], [24.5, -4.6, zs], [24.5, -4.6, 0]], volt, 5));
      fPm.push(flowLine([[26, y, zc], [27.5, y, zc], [27.5, 0, zc], [27.5, 0, 0]], sky, 4));
    }
    const fBout = flowLine([[24.5, -4.6, 0], [41, -4.6, 0]], volt, 10);
    const fPout = flowLine([[27.5, 0, 0], [41, 0, 0]], sky, 10);

    // ---------- INSIDE the cutaway vessel: feed water, salt, permeate through the membrane ----------
    const NI = 44;
    const inFeed = dots(g, NI, cyan), inSalt = dots(g, NI, volt), inPerm = dots(g, 40, sky), inTube = dots(g, 20, sky);
    [inFeed, inSalt, inPerm, inTube].forEach(d => { d.m.size = 0.55; });
    inSalt.m.size = 0.7;
    const rnd = (s) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
    const sp = { feed: [], salt: [], perm: [] };
    for (let i = 0; i < NI; i++) {
      sp.feed.push({ a: rnd(i + 1) * 6.283, r: 0.4 + rnd(i + 50) * 1.05 });
      sp.salt.push({ a: rnd(i + 200) * 6.283, r: 0.4 + rnd(i + 300) * 1.05 });
    }
    for (let i = 0; i < 40; i++) sp.perm.push({ a: rnd(i + 400) * 6.283, x: 9 + rnd(i + 500) * 16 });
    let phIn = 0, phSalt = 0, phPerm = 0, phTube = 0;
    const X0 = 8.6, XL = 16.6;
    function innerFlow(f, dt) {
      const flow = f.Qf, on = flow > 0.5;
      inFeed.m.visible = inSalt.m.visible = on; inPerm.m.visible = inTube.m.visible = f.Qp > 0.5;
      const vf = flow / 100 * 0.30;
      phIn = (phIn + dt * vf) % 1; phSalt = (phSalt + dt * vf * 0.8) % 1;
      phPerm = (phPerm + dt * f.Qp / 40 * 0.55) % 1; phTube = (phTube + dt * f.Qp / 40 * 0.5) % 1;
      const R = Math.min(0.9, f.R || 0);
      for (let i = 0; i < NI; i++) {
        const u = (phIn + i / NI) % 1, q = sp.feed[i];
        inFeed.a[i * 3] = X0 + XL * u; inFeed.a[i * 3 + 1] = CUT.y + q.r * Math.sin(q.a); inFeed.a[i * 3 + 2] = CUT.z + q.r * Math.cos(q.a);
        const w = (phSalt + i / NI) % 1, s = sp.salt[i], xs = 1 - Math.pow(1 - w, 1 + R * 2);   // salt bunches up towards the brine end
        inSalt.a[i * 3] = X0 + XL * xs; inSalt.a[i * 3 + 1] = CUT.y + s.r * Math.sin(s.a); inSalt.a[i * 3 + 2] = CUT.z + s.r * Math.cos(s.a);
      }
      for (let i = 0; i < 40; i++) {
        const q = (phPerm + i / 40) % 1, p = sp.perm[i], r = 1.5 * (1 - q) + 0.3 * q;
        inPerm.a[i * 3] = p.x; inPerm.a[i * 3 + 1] = CUT.y + r * Math.sin(p.a); inPerm.a[i * 3 + 2] = CUT.z + r * Math.cos(p.a);
      }
      for (let i = 0; i < 20; i++) {
        const u = (phTube + i / 20) % 1;
        inTube.a[i * 3] = 8.2 + 19.3 * u; inTube.a[i * 3 + 1] = CUT.y + 0.12 * Math.sin(i * 2.1); inTube.a[i * 3 + 2] = CUT.z + 0.12 * Math.cos(i * 2.1);
      }
      [inFeed, inSalt, inPerm, inTube].forEach(d => { d.geo.attributes.position.needsUpdate = true; });
    }

    // =========================================================================================
    // (4) SAFETY LOGIC: start permissives, trips, reset
    // =========================================================================================
    function say(t) { st.msg = t; st.msgT = st.clock; }
    function orpBad() { return st.orpMeas > LIM.orpTripHigh || st.orpMeas < LIM.orpTripLow; }
    function tripCondition() {                     // which interlocks are active right now (before their delay)
      const run = st.state === 'starting' || st.state === 'running';
      return {
        suction: st.suction < LIM.suctionTrip,
        orp: orpBad(),
        hi: st.P > LIM.hiTrip && run,
        lo: st.state === 'running' && st.runT > 5 && st.P < LIM.loTrip
      };
    }
    st.suction = ctl.suction;
    function start() {
      if (st.state === 'tripped') return say('Start blocked: reset the trip first.');
      if (st.state !== 'stopped') return say('The pump is already ' + st.state + '.');
      const why = [];
      if (st.suction < LIM.suctionAlarm) why.push('suction pressure below ' + LIM.suctionAlarm + ' bar');
      if (st.orpMeas > LIM.orpAlarmHigh) why.push('ORP too high (oxidant in the feed)');
      if (st.orpMeas < LIM.orpAlarmLow) why.push('ORP too low');
      if (why.length) return say('Start blocked: ' + why.join('; ') + '.');
      st.state = 'starting'; st.runT = 0; st.cause = ''; say('Soft-start: pump speed is ramping up.');
    }
    function stop() { if (st.state === 'starting' || st.state === 'running') { st.state = 'stopped'; say('Pump stopped by the operator.'); } }
    function reset() {
      if (st.state !== 'tripped') return say('Nothing to reset.');
      const c = tripCondition(), active = c.suction || c.orp;
      if (active) return say('Reset blocked: the cause is still present.');
      st.state = 'stopped'; st.cause = ''; say('Trip reset. The pump can be started again.');
    }
    function doTrip(why) { st.state = 'tripped'; st.cause = why; say('TRIP: ' + why); st.tm = { suction: 0, orp: 0, hi: 0, lo: 0 }; }

    // =========================================================================================
    // (5) CONTROL INPUT: names must match the "param" of the controls in the item at the bottom of this file
    // =========================================================================================
    function setControl(name, v) {
      if (name === 'orp') ctl.orp = v; else if (name === 'suction') ctl.suction = v;
      else if (name === 'salinity') ctl.salinity = v; else if (name === 'brine') ctl.brine = v;
      else if (name === 'start') start(); else if (name === 'stop') stop(); else if (name === 'reset') reset();
      else if (name === 'status') statusUI = v;
    }

    // =========================================================================================
    // (6) EVERY FRAME: physics, trips, drawing updates, status panel
    // =========================================================================================
    function tick(t, dt) {
      st.clock += dt;
      // instruments read the process with a little lag (the ORP electrode is slow)
      st.orpMeas += (ctl.orp - st.orpMeas) * (1 - Math.exp(-dt / 2));
      st.suction = ctl.suction;

      // interlock timers and trips
      const c = tripCondition();
      for (const k of ['suction', 'orp', 'hi', 'lo']) st.tm[k] = c[k] ? st.tm[k] + dt : 0;
      if (st.state === 'starting' || st.state === 'running') {
        if (st.tm.suction > LIM.delay.suction) doTrip('LOW SUCTION PRESSURE (PT-101)');
        else if (st.tm.orp > LIM.delay.orp) doTrip(st.orpMeas > LIM.orpTripHigh ? 'HIGH ORP (AIT-101): oxidant in the feed' : 'LOW ORP (AIT-101)');
        else if (st.tm.hi > LIM.delay.hi) doTrip('HIGH RO FEED PRESSURE (PT-102)');
        else if (st.tm.lo > LIM.delay.lo) doTrip('LOW RO FEED PRESSURE (PT-102)');
      }

      // pump speed
      if (st.state === 'starting') { st.s = Math.min(1, st.s + dt / LIM.rampTime); if (st.s >= 1) { st.state = 'running'; st.runT = 0; say('Pump at full speed.'); } }
      else if (st.state === 'running') { st.s = 1; st.runT += dt; }
      else st.s = Math.max(0, st.s - dt / LIM.coastTime);

      // pressure follows the equilibrium with a lag; flows are computed at the actual pressure
      const op = ctl.brine / 100, Peq = equilibrium(st.s, ctl.suction, op, ctl.salinity);
      st.P += (Peq - st.P) * (1 - Math.exp(-dt / M.tau));
      const f = flowsAt(Math.max(st.P, ctl.suction), st.s, ctl.suction, op, ctl.salinity);
      const kW = f.Qf * Math.max(0, st.P - ctl.suction) / 36 / M.eff;
      if (st.msg && st.clock - st.msgT > 10 && st.state !== 'tripped') st.msg = '';

      // ---- drawing updates ----
      st.rot += st.s * dt * 20; rotor.rotation.x = st.rot;
      const hot = Math.min(1, Math.max(0, (st.P - 50) / 22));                      // vessel outline turns red as pressure nears the trip
      vessels.forEach(v => edgeOf(v).color.copy(cyan).lerp(RED, hot));
      edgeOf(pumpBody).color.copy(st.state === 'tripped' ? RED : cyan); edgeOf(motorBody).color.copy(st.state === 'tripped' ? RED : volt);
      const orpCol = orpBad() ? RED : (st.orpMeas > LIM.orpAlarmHigh || st.orpMeas < LIM.orpAlarmLow) ? AMBER : GREEN;
      orpScreenMat.color.copy(orpCol);
      const blink = Math.floor(st.clock * 3) % 2 === 0;
      beaconMat.color.copy(st.state === 'running' ? GREEN : st.state === 'starting' ? (blink ? AMBER : GREY) : st.state === 'tripped' ? (blink ? RED : GREY) : GREY);
      const open = ctl.brine / 100; stem.position.y = bvY + 1.9 + open * 1.2; handle.position.y = bvY + 3.1 + open * 1.2;
      fFeed.update(f.Qf, dt); fSample.update(ctl.suction > 0.3 ? 12 : 0, dt); fHP.update(f.Qf, dt);
      fHdr.forEach(l => l.update(f.Qf / 2, dt)); fNoz.forEach(l => l.update(f.Qf / 4, dt));
      fBr.forEach(l => l.update(f.Qb / 4, dt)); fBout.update(f.Qb, dt);
      fPm.forEach(l => l.update(f.Qp / 4, dt)); fPout.update(f.Qp, dt);
      innerFlow(f, dt);

      // ---- status panel ----
      if (statusUI) statusUI.render(rows(f, kW, c));
    }

    function rows(f, kW, c) {
      const run = st.state === 'starting' || st.state === 'running';
      const cd = (k) => c[k] && run ? '  (trip in ' + Math.max(0, LIM.delay[k] - st.tm[k]).toFixed(1) + ' s)' : '';
      const stCol = { stopped: 'off', starting: 'warn', running: 'ok', tripped: 'bad' }[st.state];
      const orpState = orpBad() ? 'bad' : (st.orpMeas > LIM.orpAlarmHigh || st.orpMeas < LIM.orpAlarmLow) ? 'warn' : 'ok';
      const orpTxt = st.orpMeas > LIM.orpAlarmHigh ? ' HIGH' : st.orpMeas < LIM.orpAlarmLow ? ' LOW' : '';
      const sucState = st.suction < LIM.suctionTrip ? 'bad' : st.suction < LIM.suctionAlarm ? 'warn' : 'ok';
      const pState = !run ? 'off' : (st.P > LIM.hiTrip || (st.state === 'running' && st.runT > 5 && st.P < LIM.loTrip)) ? 'bad' : (st.P > LIM.hiAlarm || (st.state === 'running' && st.P < LIM.loAlarm)) ? 'warn' : 'ok';
      const out = [
        { head: true, label: 'Skid status' },
        { label: 'Pump P-101', value: st.state.toUpperCase(), state: stCol }
      ];
      if (st.state === 'tripped') out.push({ label: 'Trip cause', value: st.cause, state: 'bad' });
      if (st.msg && st.state !== 'tripped') out.push({ label: 'Message', value: st.msg, state: /blocked/.test(st.msg) ? 'warn' : 'off' });
      if (st.msg && st.state === 'tripped' && !/^TRIP/.test(st.msg)) out.push({ label: 'Message', value: st.msg, state: 'warn' });
      out.push({ head: true, label: 'Protection (trip limits)' },
        { label: 'AIT-101 ORP ' + LIM.orpTripLow + '-' + LIM.orpTripHigh + ' mV', value: st.orpMeas.toFixed(0) + ' mV' + orpTxt + cd('orp'), state: orpState },
        { label: 'PT-101 Suction > ' + LIM.suctionTrip + ' bar', value: st.suction.toFixed(1) + ' bar' + cd('suction'), state: sucState },
        { label: 'PT-102 RO feed ' + LIM.loTrip + '-' + LIM.hiTrip + ' bar', value: st.P.toFixed(1) + ' bar' + cd('hi') + cd('lo'), state: pState });
      out.push({ head: true, label: 'Process' },
        { label: 'Feed flow', value: f.Qf.toFixed(1) + ' m3/h', state: 'off' },
        { label: 'Permeate flow', value: f.Qp.toFixed(1) + ' m3/h', state: 'off' },
        { label: 'Concentrate flow', value: f.Qb.toFixed(1) + ' m3/h', state: 'off' },
        { label: 'Recovery', value: f.Qf > 1 ? (f.R * 100).toFixed(1) + ' %' : '-', state: 'off' },
        { label: 'Permeate TDS', value: f.Qp > 1 ? Math.round(f.pTDS) + ' ppm' : '-', state: f.Qp > 1 && f.pTDS > 400 ? 'warn' : 'off' },
        { label: 'HP pump power', value: kW.toFixed(0) + ' kW', state: 'off' });
      return out;
    }

    return {
      g, fit: 2.4,
      labels: [
        ['Feed water in (seawater)', () => V(-30, -0.2, 0)],
        ['Sample tubing', () => V(-27, 4.5, 0)],
        ['ORP sensor in flow cell', () => V(-25, 9, -5.5)],
        ['AIT-101 ORP analyzer', () => V(-17.5, 8.9, -5.5)],
        ['PT-101 suction pressure', () => V(-17, 2.6, 0)],
        ['HP pump P-101', () => V(-12.4, 0.6, 3)],
        ['Motor', () => V(-6.8, 1.9, 0)],
        ['PT-102 RO feed pressure', () => V(-3, 6.8, 0)],
        ['Feed water + salt', () => V(11, 4.7, CUT.z)],
        ['Membrane element (spiral wound)', () => V(15, 4.7, CUT.z)],
        ['Pure water through the membrane', () => V(19.2, 4.7, CUT.z)],
        ['Permeate tube', () => V(23.4, 4.7, CUT.z)],
        ['Salt rejected, brine gets saltier', () => V(25, 6.2, CUT.z)],
        ['Permeate (fresh water)', () => V(36, 1.6, 0)],
        ['Concentrated brine', () => V(36, -3, 0)],
        ['Brine control valve', () => V(33, -0.3, 0)]
      ],
      set() {}, tick, setControl
    };
  }

  // =============================================================================================
  // THE ITEM: name, texts and controls (what shows in the list and on the right-hand panel)
  // =============================================================================================
  PowerEd.addItem('simulator', {
    id: 'swro-skid',
    name: 'SWRO skid: ORP analyzer, HP pump and RO membranes',
    title: 'SWRO skid',
    category: 'Protection and trips',
    principle: 'A seawater reverse osmosis (SWRO) skid pushes seawater through membranes at about 55 to 65 bar. Pure water (permeate) passes through, and the salty concentrate (brine) leaves through the brine control valve. The ORP analyzer AIT-101 checks that the feed is free of oxidants such as chlorine, because they destroy the membranes. Low suction pressure starves the high-pressure pump, so the skid trips. The upper front pressure vessel is shown cut open: feed water flows along the membrane elements, pure water passes through the membrane into the central permeate tube, and the salt is rejected and stays in the brine, which gets saltier towards the outlet.',
    more: '<h4>What to try</h4><ol>' +
      '<li><b>Start the pump.</b> It soft-starts and the pressure builds to about 60 bar. Watch recovery, permeate flow and permeate TDS.</li>' +
      '<li><b>Raise the feed ORP above 300 mV</b> (oxidant breakthrough). After a short delay the skid trips to protect the membranes. Lower it again, then press Reset trip.</li>' +
      '<li><b>Lower the feed pressure below 1 bar.</b> The pump trips on low suction pressure (cavitation protection).</li>' +
      '<li><b>Close the brine valve.</b> Pressure and recovery rise, permeate gets better but the pressure can reach the high-pressure trip. Opening it too far gives low pressure and low permeate.</li>' +
      '<li><b>Raise the salinity.</b> More pressure is needed to overcome the higher osmotic pressure, and less permeate is made.</li></ol>' +
      '<h4>Good to know</h4><p>Limits and delays are typical values shown for teaching. A real plant uses the limits from its cause-and-effect matrix and membrane supplier, and its delays are longer. The soft-start is also much slower in real plants.</p>',
    controls: [
      { type: 'buttons', buttons: [{ label: 'Start pump', param: 'start' }, { label: 'Stop pump', param: 'stop' }, { label: 'Reset trip', param: 'reset' }] },
      { type: 'slider', label: 'Feed ORP (AIT-101)', param: 'orp', min: 0, max: 500, step: 5, start: 200, unit: 'mV' },
      { type: 'slider', label: 'Feed pressure (PT-101)', param: 'suction', min: 0, max: 6, step: 0.1, start: 3, unit: 'bar', decimals: 1 },
      { type: 'slider', label: 'Brine valve opening', param: 'brine', min: 20, max: 100, step: 1, start: 50, unit: '%' },
      { type: 'slider', label: 'Seawater salinity', param: 'salinity', min: 25000, max: 45000, step: 500, start: 35000, unit: 'ppm' },
      { type: 'status', title: 'Live readings' }
    ],
    build: build
  });
})();