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
    g.rotation.y = -0.55;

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

    // ---------- skid frame ----------
    add(g, B(62, 0.5, 19), [1, -5.2, 0], Z, steel);
    add(g, B(62, 0.7, 1), [1, -5.7, -8.2], Z, steel); add(g, B(62, 0.7, 1), [1, -5.7, 8.2], Z, steel);

    // ---------- feed line (low pressure), PT-101, ORP analyzer AIT-101 ----------
    pipe([-27.5, -2, 0], [-16, -2, 0], 0.8, steel);
    add(g, X(1.3, 1.3, 0.4, 20), [-27.6, -2, 0], Z, steel);
    pipe([-18, -2, 0], [-18, 0.3, 0], 0.18, steel);
    add(g, C(0.7, 0.7, 1.1, 16), [-18, 0.9, 0], Z, sky);                         // PT-101 transmitter
    pipe([-22, -2, 0], [-22, 0.2, 0], 0.18, steel);                               // ORP sample line
    add(g, C(0.55, 0.55, 1.4, 16), [-22, 0.9, 0], Z, cyan);                       // flow cell with the ORP electrode
    add(g, B(3.4, 3.6, 2.2), [-22, 3.4, 0], Z, cyan);                              // analyzer / transmitter
    const orpScreenMat = lampMat(GREEN);
    add(g, B(2.3, 1.3, 0.1), [-22, 3.7, 1.15], Z, ink, orpScreenMat);             // analyzer display (green / amber / red)

    // ---------- high-pressure pump P-101 and motor ----------
    const pumpBody = add(g, X(1.5, 1.5, 8, 28), [-12, -2, 0], Z, cyan);
    add(g, X(1.9, 1.9, 0.5, 28), [-16.2, -2, 0], Z, steel);                         // suction end
    for (const x of [-15, -13, -11, -9]) add(g, T(1.55, 0.12, 24), [x, -2, 0], [0, H, 0], steel);
    const motorBody = add(g, X(2.3, 2.3, 7, 32), [-4.5, -2, 0], Z, cyan);
    for (const x of [-7, -5.5, -4, -2.5]) add(g, T(2.35, 0.1, 28), [x, -2, 0], [0, H, 0], steel);
    add(g, X(0.8, 0.8, 0.8, 16), [-8, -2, 0], Z, ink);                              // coupling
    const rotor = new THREE.Group(); rotor.position.set(-0.9, -2, 0); g.add(rotor);   // spinning fan on the motor end (shows the speed)
    add(rotor, B(0.15, 3.4, 0.4), [0, 0, 0], Z, ink); add(rotor, B(0.15, 0.4, 3.4), [0, 0, 0], Z, ink);
    pipe([-9, -0.6, 0], [-9, 3.5, 0], 0.65, cyan);                                   // pump discharge, up
    for (const sx of [-14, -4.5]) add(g, B(1, 1.1, 3), [sx, -4.35, 0], Z, steel);   // pump supports

    // ---------- HP line to the RO feed manifold, PT-102 ----------
    polyline([[-9, 3.5, 0], [3, 3.5, 0], [3, -2, 0]], 0.65, cyan);
    polyline([[3, -2, -3.6], [3, -2, 3.6]], 0.55, cyan);                              // feed manifold
    pipe([-3, 3.5, 0], [-3, 4.5, 0], 0.18, steel);
    add(g, C(0.7, 0.7, 1.1, 16), [-3, 5.1, 0], Z, sky);                              // PT-102 transmitter

    // ---------- RO pressure vessels (two) with membrane elements ----------
    const vessels = [];
    for (const z of [-3.6, 3.6]) {
      vessels.push(add(g, X(1.95, 1.95, 16.4, 32), [12, -2, z], Z, cyan, ghost));
      add(g, X(2.15, 2.15, 0.5, 32), [3.9, -2, z], Z, steel); add(g, X(2.15, 2.15, 0.5, 32), [20.1, -2, z], Z, steel);
      for (let k = 0; k < 6; k++) add(g, X(1.45, 1.45, 2.3, 20), [5.8 + k * 2.65, -2, z], Z, sky, ghost);
      for (const x of [7, 17]) add(g, B(0.8, 1.1, 2.8), [x, -4.4, z], Z, steel);     // saddles
      pipe([3, -2, z], [4, -2, z], 0.55, cyan);                                       // feed stub
      pipe([20.2, -2, z], [21.5, -2, z], 0.55, volt);                                 // brine stub
      pipe([18.5, -0.1, z], [18.5, 3.5, z], 0.3, sky);                                // permeate port up to the header
    }
    // ---------- brine (concentrate) line and control valve; permeate (product) line ----------
    polyline([[21.5, -2, -3.6], [21.5, -2, 3.6]], 0.55, volt);
    polyline([[21.5, -2, 0], [29, -2, 0]], 0.65, volt);
    polyline([[18.5, 3.5, -3.6], [18.5, 3.5, 3.6]], 0.3, sky);
    polyline([[18.5, 3.5, 0], [29, 3.5, 0]], 0.4, sky);
    add(g, B(2.6, 2.2, 2.2), [25, -2, 0], Z, volt);                                    // brine valve body
    const stem = add(g, C(0.28, 0.28, 2.4, 12), [25, -0.1, 0], Z, steel);
    const handle = add(g, C(1.0, 1.0, 0.25, 20), [25, 1.1, 0], Z, volt);

    // ---------- control panel with status beacon ----------
    add(g, B(4.2, 6.4, 2.6), [-24, -1.7, -6], Z, steel);
    const beaconMat = lampMat(GREY);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 14), beaconMat); beacon.position.set(-24, 2.2, -6); g.add(beacon);
    add(g, B(2.6, 1.6, 0.1), [-24, -0.2, -4.65], Z, ink, orpScreenMat);                 // panel screen follows the ORP colour

    // ---------- moving water ----------
    const fFeed = flowLine([[-27, -2, 0], [-16, -2, 0]], steel, 16);
    const fHP = flowLine([[-9, -0.6, 0], [-9, 3.5, 0], [3, 3.5, 0], [3, -2, 0]], cyan, 18);
    const fV = [-3.6, 3.6].map(z => flowLine([[3, -2, 0], [3, -2, z], [20.2, -2, z]], cyan, 22));
    const fB = [-3.6, 3.6].map(z => flowLine([[20.2, -2, z], [21.5, -2, z], [21.5, -2, 0]], volt, 4));
    const fBout = flowLine([[21.5, -2, 0], [29, -2, 0]], volt, 8);
    const fP = [-3.6, 3.6].map(z => flowLine([[18.5, -0.1, z], [18.5, 3.5, z], [18.5, 3.5, 0]], sky, 6));
    const fPout = flowLine([[18.5, 3.5, 0], [29, 3.5, 0]], sky, 10);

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
      const hot = Math.min(1, Math.max(0, (st.P - 50) / 22));                      // outline of the vessels turns red as pressure nears the trip
      vessels.forEach(v => edgeOf(v).color.copy(cyan).lerp(RED, hot));
      const tripC = st.state === 'tripped' ? RED : cyan;
      edgeOf(pumpBody).color.copy(tripC); edgeOf(motorBody).color.copy(tripC);
      const orpCol = orpBad() ? RED : (st.orpMeas > LIM.orpAlarmHigh || st.orpMeas < LIM.orpAlarmLow) ? AMBER : GREEN;
      orpScreenMat.color.copy(orpCol);
      const blink = Math.floor(st.clock * 3) % 2 === 0;
      beaconMat.color.copy(st.state === 'running' ? GREEN : st.state === 'starting' ? (blink ? AMBER : GREY) : st.state === 'tripped' ? (blink ? RED : GREY) : GREY);
      const open = ctl.brine / 100; stem.position.y = -0.1 + open * 1.2; handle.position.y = 1.1 + open * 1.2;
      fFeed.update(f.Qf, dt); fHP.update(f.Qf, dt);
      fV.forEach(l => l.update(f.Qf / 2, dt)); fB.forEach(l => l.update(f.Qb / 2, dt)); fBout.update(f.Qb, dt);
      fP.forEach(l => l.update(f.Qp / 2, dt)); fPout.update(f.Qp, dt);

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
      g, fit: 1.9,
      labels: [
        ['Feed inlet (seawater)', () => V(-26, -0.4, 0)],
        ['AIT-101 ORP analyzer', () => V(-22, 5.6, 0)],
        ['PT-101 suction pressure', () => V(-18, 1.9, 0)],
        ['HP pump P-101', () => V(-12.5, 0.1, 0)],
        ['Motor', () => V(-4.5, 0.6, 0)],
        ['PT-102 RO feed pressure', () => V(-3, 6.3, 0)],
        ['RO pressure vessels (membranes)', () => V(12, 0.2, 3.6)],
        ['Permeate (product water)', () => V(26, 4.6, 0)],
        ['Concentrate (brine)', () => V(23.5, -0.4, 0)],
        ['Brine control valve', () => V(25, 2.8, 0)],
        ['Control panel and beacon', () => V(-24, 3.6, -6)]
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
    principle: 'A seawater reverse osmosis (SWRO) skid pushes seawater through membranes at about 55 to 65 bar. Pure water (permeate) passes through, and the salty concentrate (brine) leaves through the brine control valve. The ORP analyzer AIT-101 checks that the feed is free of oxidants such as chlorine, because they destroy the membranes. Low suction pressure starves the high-pressure pump, so the skid trips.',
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
