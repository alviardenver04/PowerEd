// Simulator: fly ash telescopic chute (winch, cables, striker nut, limit switches, slack-rope switch).
// This file registers ONE item. Controls it uses: momentary (RISE / FALL hold buttons), estop (latching emergency stop), toggle (fail a limit switch), status (live readings).
// Parts, in order: rules (the sim), drawing (the 3D model), item (text and controls).
(function () {
  const { H, Z, V, X, B, T, cyan, sky, steel, volt, ink, ghost, add, segs, dots } = PowerEd.kit;
  const PI2 = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const S = 2.8, CENTER = V(-.5, -1.1, -1.6);
  const toG = v => v.sub(CENTER).multiplyScalar(S);

  // ============================================================================ RULES
  const K = {
    DEPTH: 3.2,       // how far the bottom of the chute can drop (drawing units)
    FLOOR: 1.03,      // the truck stops the chute here (below the DOWN limit, so the DOWN limit acts first)
    TOP: .03,         // cable paid out below this: striker nut presses the UP limit
    BOTTOM: .97,      // cable paid out above this: striker nut presses the DOWN limit
    OVER: -.09,       // past the top: over-travel switch (backup, only reached if the UP limit fails)
    BAR_TOP: 1.26,    // weight bar height when the cables are tight
    SLACK_BY: .54,    // bar below this height has pressed the slack-rope switch
    SPEED: .18        // winch speed, share of full travel per second
  };

  function makeSim() {
    const s = {
      d: 0, v: 0,                // d = cable paid out, v = winch speed (negative = winding in)
      z: 0, vz: 0,               // chute position, and its speed
      by: K.BAR_TOP, bv: 0,      // weight bar height and speed
      sa: 0, sv: 0,              // chute swing
      slack: 0, cmd: 0,
      up: true, down: false, over: false, sl: false,
      estop: false, wantRise: false, wantFall: false, failUp: false, failDown: false
    };
    function step(dt, inp) {
      dt = clamp(dt, 0, .05);
      s.estop = !!inp.estop;
      s.wantRise = !s.estop && !!inp.rise;
      s.wantFall = !s.estop && !!inp.fall;

      // 1. Nothing runs unless a button is held. Both held = interlock, motor stays off.
      let cmd = 0;
      if (s.wantRise && !s.wantFall) cmd = -1; else if (s.wantFall && !s.wantRise) cmd = 1;

      // 2. Each limit switch stops its own direction only. A failed switch does not stop the motor,
      //    so the backup has to: over-travel switch going up, slack-rope switch going down.
      s.failUp = !!inp.failUp; s.failDown = !!inp.failDown;
      if (cmd < 0 && ((s.d <= K.TOP && !s.failUp) || s.d <= K.OVER)) cmd = 0;
      if (cmd > 0 && ((s.d >= K.BOTTOM && !s.failDown) || s.by < K.SLACK_BY)) cmd = 0;
      s.cmd = cmd;

      // 3. Motor spins up slowly; the gearbox brake stops it fast. Lifting is a little slower than lowering.
      const load = 1 + Math.min(4, Math.max(0, s.z) * 5);
      const goal = cmd * K.SPEED * (cmd < 0 ? 1 - load * .04 : 1);
      s.v += (goal - s.v) * Math.min(1, dt * (cmd ? 3.5 : 12));
      s.d = clamp(s.d + s.v * dt, -.15, 1.2);

      // 4. The chute is a free weight: gravity pulls it down, the cables and the truck hold it up.
      const pv = s.vz;
      s.vz += 2.5 * dt; s.z += s.vz * dt;
      if (s.z > s.d) { s.z = s.d; s.vz = Math.min(s.vz, s.v); }
      if (s.z > K.FLOOR) { s.z = K.FLOOR; s.vz = 0; }
      s.slack = Math.max(0, s.d - s.z);

      // 5. The weight bar rests on the cables: it drops when they go slack and a tight cable lifts it again.
      const hold = K.BAR_TOP - Math.min(1, s.slack * 12) * .79;
      s.bv -= 7 * dt; s.by += s.bv * dt;
      if (s.by < hold) { s.by = hold; s.bv = s.bv < -.5 ? -s.bv * .3 : 0; }

      // 6. Swing, like a pendulum after starts and stops. Resting on the truck damps it quickly.
      s.sv += (-9 * s.sa - (s.z >= K.FLOOR - .01 ? 6 : .7) * s.sv) * dt + (s.vz - pv) * .9;
      s.sa = clamp(s.sa + s.sv * dt, -.4, .4);

      // 7. Switch states, for the lamps.
      s.up = s.d <= K.TOP; s.down = s.d >= K.BOTTOM; s.over = s.d <= K.OVER; s.sl = s.by < K.SLACK_BY;
    }
    return { s, step };
  }

  // ============================================================================ DRAWING
  function build() {
    const sim = makeSim(), input = { rise: false, fall: false, estop: false, failUp: false, failDown: false };
    let statusUI = null;

    const g = new THREE.Group(), m = new THREE.Group();
    m.scale.setScalar(S); m.position.copy(CENTER).multiplyScalar(-S); g.add(m);
    g.rotation.y = -.5;                                     // a fixed starting angle only. Nothing here animates the view.

    function liveLines(n, color) {
      const a = new Float32Array(n * 6), geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
      const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color }));
      l.frustumCulled = false; return { l, a, geo };
    }

    // ---- Platform floor (see-through), hopper above the chute
    add(m, B(8.5, .1, 5.4), [-.55, -.05, -1.7], Z, steel, ghost);
    add(m, new THREE.CylinderGeometry(1.15, .4, 1.6, 4), [0, .9, -3.1], [0, H / 2, 0], steel, ghost);
    add(m, B(1.85, .14, 1.85), [0, 1.75, -3.1], Z, steel);
    add(m, new THREE.CylinderGeometry(.75, .75, 1.1, 28), [0, 2.37, -3.1], Z, steel, ghost);
    add(m, B(1.5, .8, 1.5), [0, -.9, -3.1], Z, steel, ghost);

    // ---- Winch shaft: threaded section in the middle, three cable drums, bearings, brake, gearbox and motor
    const shaft = new THREE.Group(); shaft.position.set(0, .8, 0); m.add(shaft);
    add(shaft, X(.09, .09, 6.5, 10), [-.9, 0, 0], Z, steel);
    const thread = [];
    for (let i = 0; i < 400; i++) {
      const p = x => { const a = -x / .28 * PI2; return V(x, .14 * Math.cos(a), .14 * Math.sin(a)); };
      thread.push(p(-1.15 + 2.3 * i / 400), p(-1.15 + 2.3 * (i + 1) / 400));
    }
    shaft.add(segs(thread, sky));

    const COIL = 200, coilLines = liveLines(COIL, sky);
    for (const x of [-3.5, -1.7, 1.7]) {
      for (const s of [-.1, .1]) add(shaft, X(.55, .55, .04, 28), [x + s, 0, 0], Z, cyan, ghost);
      add(shaft, X(.21, .21, .2, 24), [x, 0, 0], Z, steel);        // drum barrel
      add(shaft, B(.04, .9, .06), [x - .15, 0, 0], Z, steel);
      const l = new THREE.LineSegments(coilLines.geo, coilLines.l.material);
      l.position.x = x; l.frustumCulled = false; shaft.add(l);
    }
    let wound = 9;
    function coil(d) {
      const N = 1 + 5 * (1 - clamp(d, -.1, 1.05));
      let py = 0, pz = 0;
      for (let i = 0; i <= COIL; i++) {
        const t = i / COIL, q = (1 - t) * N * PI2, r = .21 + .04 * N * t, y = r * Math.cos(q), z = r * Math.sin(q);
        if (i > 0) coilLines.a.set([0, py, pz, 0, y, z], (i - 1) * 6);
        py = y; pz = z;
      }
      coilLines.geo.attributes.position.needsUpdate = true;
    }

    add(m, B(.7, .9, .7), [2.55, .75, 0], Z, steel);                       // gearbox
    add(m, B(.9, .1, .9), [2.55, .2, 0], Z, steel);                        // gearbox base
    add(m, X(.2, .2, .2, 20), [2.05, .75, 0], Z, cyan);                                                        // coupling to the drum shaft
    add(m, X(.3, .3, .06, 24), [2.98, .75, 0], Z, ink);                    // brake disc
    add(m, B(.14, .2, .2), [2.98, 1.0, 0], Z, steel);                      // brake caliper
    add(m, X(.28, .28, .8, 20), [3.3, .75, 0], Z, volt);                   // motor
    add(m, B(.8, .1, .6), [3.3, .48, 0], Z, steel);                        // motor base
    add(m, B(8, .08, .08), [-.3, .46, .32], Z, steel);                     // base rails under the winch
    add(m, B(8, .08, .08), [-.3, .46, -.32], Z, steel);
    for (const x of [-3.3, -.9, 1.9]) for (const z of [-.32, .32]) add(m, B(.08, .46, .08), [x, .23, z], Z, steel);   // legs to the platform
    add(m, B(.25, .8, .45), [-4.1, .4, 0], Z, steel);                      // bearing block
    add(m, X(.2, .2, .3, 16), [-4.1, .8, 0], Z, steel);
    for (const x of [-2.6, 1.2]) { add(m, B(.22, .3, .5), [x, .62, 0], Z, steel); add(m, X(.16, .16, .24, 16), [x, .8, 0], Z, steel); }   // pillow-block bearings

    // ---- Striker nut: rides on the thread, cannot turn (the guide bar holds it), so it slides as the shaft turns
    add(m, B(2.1, .06, .08), [-.1, .8, -.34], Z, steel);
    const nut = add(m, B(.34, .46, .46), [.7, .8, 0], Z, cyan);
    add(nut, B(.1, .36, .1), [0, -.36, .22], Z, ink);                      // finger that presses the switches
    add(nut, B(.12, .08, .18), [0, 0, -.3], Z, steel);                     // slider on the guide bar

    // ---- Limit switches on a base plate
    add(m, B(3.2, .05, .9), [.1, .21, .4], Z, steel);
    function sw(x, y, z, dir) {
      const o = new THREE.Group(); o.position.set(x, y, z); m.add(o);
      add(o, B(.34, .26, .26), Z, Z, volt);
      const p = dir === 'y' ? add(o, B(.09, .18, .09), [0, .21, 0], Z, ink) : add(o, B(.18, .09, .09), [dir * .25, 0, 0], Z, ink);
      return { o, p, dir };
    }
    const sDown = sw(-1.05, .37, .25, 1), sUp = sw(1.05, .37, .25, -1);
    // Over-travel backup: behind the nut, in line with the guide bar. The nut's rear slider pushes it if the UP limit fails.
    const sOver = sw(1.23, .8, -.34, -1);
    add(m, B(.14, .67, .14), [1.23, .335, -.34], Z, steel);
    const plunge = (s, push) => { s.p.position.x = s.dir * (.25 - clamp(push, 0, .07)); };

    // ---- Slack-rope switch and the weight bar that rests on the two outer cables
    const sSlack = sw(0, .16, -1.1, 'y');
    add(m, B(.3, .2, .3), [0, .06, -1.1], Z, steel);
    const bar = new THREE.Group(); bar.position.set(0, K.BAR_TOP, -1.1); m.add(bar);
    add(bar, X(.07, .07, 3.6, 10), Z, Z, sky);
    for (const x of [-1.7, 1.7]) add(bar, X(.12, .12, .16, 20), [x, 0, 0], Z, sky);
    for (const x of [-1.88, 1.88]) add(bar, B(.16, .16, .16), [x, 0, 0], Z, steel);
    for (const x of [-1.95, 1.95]) add(m, B(.06, 1.8, .06), [x, 1, -1.1], Z, steel);   // guide posts

    // ---- Cable pulleys
    const wheels = [];
    for (const x of [-1.7, 1.7, -3.5]) {
      const w = add(m, X(.28, .28, .12, 24), [x, .5, -2], Z, cyan);
      add(w, B(.02, .5, .04), [x < 0 ? .07 : -.07, 0, 0], Z, steel);
      add(w, B(.02, .04, .5), [x < 0 ? .07 : -.07, 0, 0], Z, steel);
      wheels.push(w);
      add(m, B(.08, .55, .14), [x + .12, .25, -2], Z, steel);
      add(m, B(.08, .55, .14), [x - .12, .25, -2], Z, steel);
    }
    add(m, X(.16, .16, .1, 16), [0, .1, -4.2], Z, cyan);                   // guide sheave for the rear cable

    // ---- Telescopic chute: five cones nested like a collapsing cup, hanging from a lifting ring
    const cones = [];
    for (let i = 0; i < 5; i++) {
      const r = 1.05 - i * .11;
      const c = add(m, new THREE.CylinderGeometry(r, r - .2, .65, 28, 1, true), [0, -1, -3.1], Z, cyan, ghost);
      add(c, T(r, .03, 36), [0, .325, 0], [H, 0, 0], steel);
      add(c, T(r - .2, .03, 36), [0, -.325, 0], [H, 0, 0], steel);
      cones.push(c);
    }
    const ring = new THREE.Group(); m.add(ring);
    add(ring, B(3.55, .08, .12), Z, Z, cyan);
    add(ring, B(.12, .08, 1), [0, 0, -.5], Z, cyan);                       // lug for the rear cable
    for (const [rx, rz] of [[-1.7, 0], [1.7, 0], [0, -1]]) add(ring, new THREE.CylinderGeometry(.055, .035, .14, 12), [rx, .09, rz], Z, sky);   // rope sockets

    // ---- Truck under the chute. Its height decides where the chute lands.
    const edge = -.75 - K.FLOOR * K.DEPTH - .645, ty = edge + .05 - .695;
    const truck = new THREE.Group(); truck.position.set(0, ty, -3.1); m.add(truck);
    add(truck, B(3.4, .12, 1.3), [0, -.12, 0], Z, steel);                                  // chassis frame
    add(truck, X(.52, .52, 3.2, 32), [0, .14, 0], Z, steel);                                  // pressure tank on its side
    add(truck, new THREE.CylinderGeometry(.3, .3, .06, 24), [0, .66, 0], Z, sky);             // loading hatch the chute seals on
    add(truck, new THREE.CylinderGeometry(.36, .36, .03, 24), [0, .68, 0], Z, steel);         // hatch sealing flange
    for (const x of [-1.1, 1.1, 1.45]) for (const z of [-.7, .7]) add(truck, X(.3, .3, .18, 20), [x, -.4, z], [H, 0, 0], steel);   // wheels

    // ---- Ground and platform columns
    const gy = ty - .77;
    add(m, B(8.5, .12, 5.4), [-.55, gy, -1.7], Z, steel, ghost);
    for (const [x, z] of [[-4.6, .8], [3.5, .8], [-4.6, -4.2], [3.5, -4.2]]) add(m, B(.18, -gy, .18), [x, gy / 2, z], Z, steel);

    // ---- Status lamps next to each switch (grey = free, red = pressed)
    const lampGeo = new THREE.SphereGeometry(.07, 10, 8), lamps = {};
    function lamp(key, x, y, z) { const mm = new THREE.Mesh(lampGeo, new THREE.MeshBasicMaterial({ color: 0x555d66 })); mm.position.set(x, y, z); m.add(mm); lamps[key] = mm; }
    lamp('up', 1.05, .6, .25); lamp('down', -1.05, .6, .25); lamp('over', 1.23, 1.05, -.34); lamp('sl', .25, .16, -1.1);

    // ---- Ash dots (fall while the chute is down)
    const ash = dots(m, 40, 0xb0a48a); ash.m.size = .09 * S;
    let clock = 0;

    // ---- Cables (three) and the dots that travel along them to show which way the cable moves
    const NSEG = 20, ropes = [0, 1, 2].map(() => liveLines(NSEG * 2, ink)), marks = [0, 1, 2].map(() => dots(m, 24, cyan));
    ropes.forEach(r => m.add(r.l));
    marks.forEach(d => { d.m.size = .1 * S; });

    function path(i, x, s, rd, bottom) {
      const k = Math.min(.3, s.slack);
      const a = V(x, .8 + rd, 0);
      const mid = V(x, i < 2 ? s.by - .14 : (1.6 + rd) / 2 - k, -1.1);
      const b = V(x, .8, -2), e = V(x, .5, -2.3);
      const f = i < 2 ? V(x + s.sa, bottom - .5, -3.1) : V(s.sa, bottom - .5, -4.1);
      const P = [a];
      const span = (p, q, n, sag, wave) => {
        for (let j = 1; j <= n; j++) { const t = j / n, o = p.clone().lerp(q, t), h = Math.sin(Math.PI * t); o.y -= h * sag; o.x += h * wave; P.push(o); }
      };
      span(a, mid, 4, k * .6, 0); span(mid, b, 4, k, 0);
      for (let j = 1; j <= 4; j++) { const q = j * Math.PI / 8; P.push(V(x, .5 + .3 * Math.cos(q), -2 - .3 * Math.sin(q))); }
      if (i > 1) { const h = V(0, .1, -4.2); span(e, h, 3, k * .4, 0); span(h, f, 5, 0, -k * .9); }
      else span(e, f, 5, 0, (i ? 1 : -1) * k * .9);
      return P;
    }
    function writePath(r, P) {
      const n = P.length - 1;
      for (let k = 0; k < NSEG; k++) {
        const p = P[Math.min(k, n)], q = P[Math.min(k + 1, n)];
        r.a.set([p.x - .014, p.y, p.z, q.x - .014, q.y, q.z], k * 6);              // two close lines make the rope look thick
        r.a.set([p.x + .014, p.y, p.z, q.x + .014, q.y, q.z], (NSEG + k) * 6);
      }
      r.geo.attributes.position.needsUpdate = true;
    }
    function writeMarks(d, P, paid) {
      let at = ((paid * 3.2) % .45 + .45) % .45, k = 0, done = 0, c = 0;
      while (c < d.n) {
        while (k < P.length - 1 && done + P[k].distanceTo(P[k + 1]) < at) { done += P[k].distanceTo(P[k + 1]); k++; }
        if (k >= P.length - 1) break;
        const u = P[k + 1].clone().sub(P[k]), len = u.length() || 1;
        const q = P[k].clone().addScaledVector(u, (at - done) / len);
        d.a.set([q.x, q.y, q.z], 3 * c++);
        at += .45;
      }
      d.geo.setDrawRange(0, c); d.geo.attributes.position.needsUpdate = true;
    }

    // ---- Move everything from the state
    function draw(s) {
      const d = s.d, bottom = -.75 - s.z * K.DEPTH, fx = .7 - 1.4 * d;
      const N = 1 + 5 * (1 - clamp(d, -.1, 1.05)), rd = .21 + .04 * N;
      shaft.rotation.x = -d * 10 * Math.PI;
      if (Math.abs(d - wound) > .001) { wound = d; coil(d); }
      nut.position.x = fx;
      wheels.forEach(w => { w.rotation.x = -d * 3.2 / .28; });
      plunge(sUp, fx + .05 - (1.05 - .34));
      plunge(sDown, (-1.05 + .34) - (fx - .05));
      plunge(sOver, fx + .06 - (1.23 - .34));
      bar.position.y = s.by;
      sSlack.p.position.y = s.sl ? .15 : .21;
      const on = 0xff4040, off = 0x555d66, lit = (k, v) => lamps[k].material.color.setHex(v ? on : off);
      lit('up', s.up); lit('down', s.down); lit('over', s.over); lit('sl', s.sl);
      let n = 0;
      if (s.down || s.sl) for (let i = 0; i < 40; i++) {
        const u = (i / 40 + clock * .6) % 1, a = i * 2.4;
        ash.a.set([Math.cos(a) * .35, 1.6 - u * (1.6 - (ty + .6)), -3.1 + Math.sin(a) * .35], 3 * n++);
      }
      ash.geo.setDrawRange(0, n); ash.geo.attributes.position.needsUpdate = true;
      cones.forEach((c, i) => {
        c.position.set(s.sa * i / 4, Math.min(-.75 - i * .1, bottom + (4 - i) * .55) - .32, -3.1);
        c.rotation.z = s.sa * .12 * i / 4;
      });
      ring.position.set(s.sa, bottom - .5, -3.1);
      [-1.7, 1.7, -3.5].forEach((x, i) => { const P = path(i, x, s, rd, bottom); writePath(ropes[i], P); writeMarks(marks[i], P, d); });
    }
    wound = 9; draw(sim.s);

    return {
      g, fit: 1.2,
      labels: [
        ['Motor + gearbox', () => toG(V(3, 1.5, 0))],
        ['Cable drum (3)', () => toG(V(1.7, 1.55, 0))],
        ['Striker nut', () => toG(V(nut.position.x, 1.4, 0))],
        ['UP limit', () => toG(V(1.05, .05, .75))],
        ['DOWN limit', () => toG(V(-1.05, .05, .75))],
        ['Over-travel (backup)', () => toG(V(1.23, 1.4, -.34))],
        ['Slack-rope switch', () => toG(V(0, -.15, -.85))],
        ['Weight bar', () => toG(V(0, 1.55, -1.1))],
        ['Fly ash hopper', () => toG(V(1.4, 1.5, -3.1))],
        ['Brake disc', () => toG(V(2.98, 1.3, 0))],
        ['Telescopic chute', () => toG(V(1.5, -2.1, -3.1))],
        ['Truck', () => toG(V(2, ty + .1, -3.1))]
      ],
      set() { },
      setControl(name, v) { if (name === 'status') statusUI = v; else input[name] = !!v; },
      tick(t, dt) { clock += dt; sim.step(dt, input); draw(sim.s); if (statusUI) statusUI.render(rows(sim.s)); },
      destroy() {
        statusUI = null;
        g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== PowerEd.kit.fill && o.material !== ghost) o.material.dispose(); });
      }
    };
  }

  // ============================================================================ ITEM
  function message(s) {
    if (s.estop) return ['stop', 'EMERGENCY STOP is on. Motor power is cut and RISE and FALL are locked. Press the red button again to release it.'];
    if (s.wantRise && s.wantFall) return ['', 'Both buttons are held, so the motor will not run. Release one.'];
    if (s.cmd < 0) return ['', 'Rising. The drums wind in the cables and the striker nut moves toward the UP limit.'];
    if (s.cmd > 0) return ['', 'Falling. The drums pay out cable and the chute lowers under its own weight.'];
    if (s.over) return ['stop', 'Over-travel switch pressed. The UP limit failed, so this backup stopped the motor. Only FALL works now.'];
    if (s.sl) return ['stop', 'Slack-rope switch pressed. The chute is resting on the truck and the cables are slack. FALL is blocked. RISE still works.'];
    if (s.wantRise && s.up) return ['', 'UP limit pressed. RISE is blocked because the chute is fully up.'];
    if (s.wantFall && s.down) return ['', 'DOWN limit pressed. FALL is blocked.'];
    if (s.failUp || s.failDown) return ['', 'A limit switch is switched off. Run into that end to see the backup switch stop the motor.'];
    if (s.down) return ['', 'DOWN limit pressed. The chute is at the bottom, just above the truck bed, and the ash flows.'];
    if (s.up) return ['', 'Fully up. The striker nut is on the UP limit. Hold FALL to lower the chute.'];
    return ['', 'Stopped. The chute only moves while RISE or FALL is held.'];
  }

  // Live readings: one flat list, no group headings (state: 'ok' green, 'warn' amber, 'bad' red, 'off' grey)
  function rows(s) {
    const msg = message(s), r = [
      { label: 'Chute lowered', value: Math.round(clamp(s.z / K.FLOOR, 0, 1) * 100) + ' %', state: 'off' },
      { label: 'Motor', value: s.estop ? 'CUT' : s.cmd < 0 ? 'RISING' : s.cmd > 0 ? 'FALLING' : 'STOPPED', state: s.estop ? 'bad' : s.cmd !== 0 ? 'ok' : 'off' },
      { label: 'UP limit', value: s.up ? 'PRESSED' : 'free', state: s.up ? 'warn' : 'off' },
      { label: 'DOWN limit', value: s.down ? 'PRESSED' : 'free', state: s.down ? 'warn' : 'off' },
      { label: 'Over-travel (backup)', value: s.over ? 'PRESSED' : 'free', state: s.over ? 'bad' : 'off' },
      { label: 'Slack rope (backup)', value: s.sl ? 'PRESSED' : 'free', state: s.sl ? 'bad' : 'off' },
      { label: 'Emergency stop', value: s.estop ? 'ACTIVE' : 'released', state: s.estop ? 'bad' : 'ok' }
    ];
    if (s.failUp || s.failDown) r.push({ label: 'Switched off', value: [s.failUp && 'UP limit', s.failDown && 'DOWN limit'].filter(Boolean).join(' + '), state: 'warn' });
    r.push({ label: 'Message', value: msg[1], state: msg[0] === 'stop' ? 'bad' : 'off' });
    return r;
  }

  PowerEd.addItem('simulator', {
    id: 'fly-ash-telescopic-chute',
    name: 'Fly Ash Telescopic Chute',
    title: 'Fly Ash Telescopic Chute',
    controls: [
      { type: 'momentary', label: '▲ RISE (hold)', param: 'rise' },
      { type: 'momentary', label: '▼ FALL (hold)', param: 'fall' },
      { type: 'estop', label: 'EMERGENCY STOP', param: 'estop' },
      { type: 'toggle', label: 'Fail UP limit switch', param: 'failUp' },
      { type: 'toggle', label: 'Fail DOWN limit switch', param: 'failDown' },
      { type: 'status', title: 'Live readings' }
    ],
    principle: 'A telescopic chute loads fly ash from a hopper into a truck without letting dust escape. The chute is a stack of cones that nest inside each other, like a collapsing cup. A winch with three steel cables lifts it and lowers it. Hold RISE or FALL to run the winch. It stops the moment you let go.',
    more: '<h4>How it works</h4><ol>' +
      '<li><b>Rise.</b> The motor and gearbox turn the shaft. Three drums wind in the cables and lift the bottom ring, which picks up each cone in turn.</li>' +
      '<li><b>Fall.</b> The motor runs backwards and pays cable out. The chute comes down by its own weight, because a cable can only pull.</li>' +
      '<li><b>Striker nut and limit switches.</b> The nut rides on the threaded shaft but cannot spin, so it slides along as the shaft turns and copies the chute height. At the top it presses the UP limit. At the bottom it presses the DOWN limit. Each limit stops only its own direction.</li>' +
      '<li><b>Backup switches.</b> Use the Fail switches to break a limit. Going up, the nut then pushes the over-travel switch, which cuts the motor. Going down, the chute lands on the truck, the cables go slack, the weight bar drops onto the slack-rope switch and FALL is blocked. RISE still works.</li>' +
      '<li><b>Emergency stop.</b> It cuts the motor and locks RISE and FALL until it is released.</li></ol>' +
      '<p>The small dots on the cables show which way the cable is moving. The model is simplified, so check the real machine and its drawings before working on one.</p>',
    autoRotate: false,                                      // no automatic turning of the view (if the viewer supports this flag)
    build: build
  });
})();
