// Equipment: self-induced spray wet dust collector (wet scrubber) for coal conveyor dust.
// An induced draft fan pulls coal-dust-laden air from conveyor transfer hoods down the inlet duct and through a narrow
// throat just above the water. Gas velocity throws water up into a dense spray that wets and captures the coal dust.
// The cleaned air passes under a drain board, through the induced draft fan, and exits out the exhaust stack.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, ink, ghost, add, hash } = PowerEd.kit;

  const R = 7;                                              // radius of the vessel
  const YW_MAX = 0;                                         // normal full water level (100%)
  const YW_MIN = -2.2;                                      // low water level (0%)
  const FLOOR = -12.6;                                      // shared floor elevation
  const DUST = new THREE.Color('#c27a2c'),                  // coal dust & slurry
    SPRAY = new THREE.Color('#6cc0ff'),                     // spray and water droplets
    WATER = new THREE.Color('#2f8cff');
  const clip = (v, a, b) => Math.max(a, Math.min(b, v));

  // Materials
  const pipeSkin = (o = 0.18) => new THREE.MeshBasicMaterial({ color: cyan, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const skin = o => new THREE.MeshBasicMaterial({ color: steel, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const pipeX = (r, h) => new THREE.CylinderGeometry(r, r, h, 24, 1, true).rotateZ(H);   // along x
  const pipeY = (r, h) => new THREE.CylinderGeometry(r, r, h, 24, 1, true);              // along y
  function ring(ro, ri, depth = 0.34) {
    const s = new THREE.Shape();
    s.absarc(0, 0, ro, 0, 2 * Math.PI, false);
    s.holes.push(new THREE.Path().absarc(0, 0, ri, 0, 2 * Math.PI, true));
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 28 }).translate(0, 0, -depth / 2);
  }
  const flangeX = (ro, ri, d) => ring(ro, ri, d).rotateY(H);
  const flangeY = (ro, ri, d) => ring(ro, ri, d).rotateX(H);

  // A path made of straight pieces; along() finds where a particle is after travelling the distance d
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
    return i;
  }
  const path3 = pts => makePath(pts.map(p => V(p[0], p[1], p[2])));

  // Path of the dusty gas: inlet pipe (from conveyor hood), down the duct, through the open throat above the water,
  // up through the scrubbing section, under the drain board, into the induced draft fan, and up out the stack.
  function gasPath(l1, l2, l3) {
    const o = l2 * 0.65, xd = 4.95 + l3 * 1.05, ramp = x => 0.25 + (x - 3.4) * (1.75 / 3.1);
    const P = [
      [13.4, 7.6 + o, l1 * 0.75],
      [xd, 7.6 + o, l1 * 0.85],
      [xd, ramp(xd) + 0.5, l1 * 1.85],
      [3.2, 0.75, l1 * 1.9],
      [0.6, 0.75, l1 * 2.1],
      [-0.8, 2.0, l1 * 2.3],
      [0.4, 3.3, l1 * 2.3],
      [-1.3, 4.6, l1 * 2.3],
      [-2.9, 5.2, l1 * 2.2],
      [-3.9, 5.85, l1 * 2.0],
      [-4.6, 6.35, l1 * 2.0],
      [-6.35, 6.45, l1 * 1.6],
      [-6.35, 8.6 + o * 0.45, l1 * 0.8],
      [-11.6, 8.6 + o * 0.45, l1 * 0.65],
      [-12.1, 9.6, -1.1 + l1 * 0.4],
      [-12.1, 12.8, -1.1 + l1 * 0.4]
    ];
    return makePath(P.map(p => V(p[0], p[1], p[2])));
  }
  const MULT = [0, 1, 1, 1.3, 2.3, 1.9, 1.5, 1.4, 1.2, 1.0, 1.0, 1.0, 1.0, 1.15, 1.5, 1.8];
  const MULT_MIST = [0, 1, 1, 0.85, 0.85, 1.8];

  function build() {
    const g = new THREE.Group();
    g.rotation.y = 0.42;
    g.position.set(1.2, -1, 0);

    // ---- Vessel (cut open at the front), conical hopper, flanged lid, cutaway trim, and 4 support legs
    add(g, new THREE.CylinderGeometry(R, R, 14, 48, 1, true, H, Math.PI), [0, 3, 0], Z, ink, skin(0.15));
    add(g, new THREE.CylinderGeometry(R, 0.65, 5, 48, 1, true, H, Math.PI), [0, -6.5, 0], Z, ink, skin(0.15));
    add(g, flangeY(R + 0.35, R - 0.05, 0.24), [0, 10.0, 0], Z, steel, skin(0.32));      // top shell flange
    add(g, C(R + 0.35, R + 0.35, 0.22, 48), [0, 10.23, 0], Z, steel, skin(0.24));       // bolted top cover
    add(g, T(R + 0.06, 0.09, 64), [0, -4, 0], [H, 0, 0], steel);                        // waist stiffening ring

    // Cutaway edge strips split cleanly around every nozzle so all pipe entries stay open
    const edgeSeg = (x, y0, y1) => add(g, B(0.12, y1 - y0, 0.14), [x, (y0 + y1) / 2, 0], Z, steel);
    edgeSeg(R, -4.0, -2.1);                                                             // right below water supply
    edgeSeg(R, -0.9, 6.4);                                                              // right between water supply & gas inlet
    edgeSeg(R, 8.8, 10.0);                                                              // right above gas inlet
    edgeSeg(-R, -4.0, 7.5);                                                             // left below gas exhaust
    edgeSeg(-R, 9.7, 10.0);                                                             // left above gas exhaust
    for (const s of [-1, 1]) {
      add(g, B(0.12, 8.07, 0.14), [s * 3.825, -6.5, 0], [0, 0, -s * 0.903], steel);     // hopper cutaway edge
    }

    const legH = -4 - FLOOR;
    for (const x of [-5.0, 5.0]) for (const z of [-4.9, 4.9]) {
      add(g, B(0.45, legH, 0.45), [x, -4 - legH / 2, z], Z, steel);
      add(g, B(0.95, 0.16, 0.95), [x, FLOOR + 0.08, z], Z, steel);
    }

    // ---- Water in the vessel (upper cylinder + flat surface disc track live level) and settled sludge
    const waterMat = new THREE.MeshBasicMaterial({ color: WATER, transparent: true, opacity: 0.2, depthWrite: false });
    const surfaceMat = new THREE.MeshBasicMaterial({ color: WATER, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
    const sludgeMat = new THREE.MeshBasicMaterial({ color: DUST, transparent: true, opacity: 0.55, depthWrite: false });

    const waterUpper = add(g, C(R - 0.08, R - 0.08, 4, 48), [0, -2, 0], Z, sky, waterMat);
    add(g, C(R - 0.08, 0.62, 5, 48), [0, -6.5, 0], Z, sky, waterMat);
    const waterSurface = add(g, new THREE.CircleGeometry(R - 0.1, 48), [0, YW_MAX, 0], [-H, 0, 0], sky, surfaceMat);
    waterSurface.children[0].visible = false;
    const waterRing = add(g, T(R - 0.1, 0.045, 64), [0, YW_MAX, 0], [H, 0, 0], sky);
    const sludgeMesh = add(g, C(3.05, 0.62, 2.0, 32), [0, -8.0, 0], Z, ink, sludgeMat);

    // ---- Bottom drain pipe and flanged drain valve with spoked handwheel
    add(g, pipeY(0.6, 1.4), [0, -9.7, 0], Z, cyan, pipeSkin());
    add(g, flangeY(0.95, 0.6, 0.2), [0, -10.4, 0], Z, sky);
    add(g, C(0.72, 0.72, 1.0, 18), [0, -10.9, 0], Z, steel, skin(0.38));
    add(g, X(0.08, 0.08, 0.85, 8), [0.85, -10.9, 0], Z, steel);
    const valveWheel = new THREE.Group();
    valveWheel.position.set(1.28, -10.9, 0);
    g.add(valveWheel);
    add(valveWheel, T(0.42, 0.055, 18), [0, 0, 0], [0, H, 0], steel);
    add(valveWheel, B(0.05, 0.8, 0.05), [0, 0, 0], Z, steel);
    add(valveWheel, B(0.05, 0.05, 0.8), [0, 0, 0], Z, steel);
    add(g, flangeY(0.95, 0.6, 0.2), [0, -11.4, 0], Z, sky);
    add(g, pipeY(0.6, 1.0), [0, -11.9, 0], Z, cyan, pipeSkin());
    add(g, flangeY(1.0, 0.6), [0, -12.4, 0], Z, sky);

    // ---- Gas inlet pipe, shell collar, internal inlet duct, and open throat ramp
    add(g, pipeX(1.2, 6.4), [10.2, 7.6, 0], Z, cyan, pipeSkin());
    add(g, flangeX(1.8, 1.2), [13.4, 7.6, 0], Z, sky);
    add(g, flangeX(1.55, 1.2, 0.2), [7.0, 7.6, 0], Z, steel);
    add(g, pipeX(1.2, 0.5), [6.75, 7.6, 0], Z, cyan, pipeSkin());
    add(g, B(0.16, 7.5, 4.6), [3.4, 5.25, 0], Z, steel, skin(0.28));                    // duct inner wall (stops at y = 1.5 for open throat)
    add(g, B(3.2, 0.16, 4.6), [5.0, 9.0, 0], Z, steel, skin(0.28));                     // duct top cap
    add(g, B(0.16, 4.4, 4.6), [6.5, 4.2, 0], Z, steel, skin(0.28));                     // duct outer wall below inlet
    add(g, B(3.1, 7.5, 0.08), [4.95, 5.25, -2.3], Z, cyan, ghost);                      // duct back wall
    add(g, B(3.56, 0.16, 4.6), [4.95, 1.125, 0], [0, 0, 0.514], steel);                 // sloping throat ramp (y = 2.0 down to 0.25)

    // ---- Scrubbing section: top baffle plate and submerged left wall
    add(g, B(6.2, 0.16, 5.4), [0.3, 6.1, 0], Z, steel, skin(0.28));
    add(g, B(0.16, 5.6, 5.4), [-2.8, 1.6, 0], Z, steel, skin(0.28));

    // ---- Drain board (mist eliminator): slopes down to the left with a drip lip
    add(g, B(3.86, 0.14, 4.8), [-4.0, 7.18, 0], [0, 0, 0.1694], steel);
    add(g, B(0.14, 0.35, 4.8), [-5.9, 6.68, 0], Z, steel);

    // ---- Clean gas exhaust duct & centrifugal induced draft (ID) fan
    add(g, flangeX(1.45, 1.1, 0.2), [-7.0, 8.6, 0], Z, steel);
    add(g, pipeX(1.1, 4.0), [-9.0, 8.6, 0], Z, cyan, pipeSkin());
    add(g, flangeX(1.6, 1.1, 0.22), [-11.0, 8.6, 0], Z, sky);
    add(g, pipeX(1.1, 0.3), [-11.15, 8.6, 0], Z, cyan, pipeSkin());

    // Fan scroll housing (semi-transparent so the spinning impeller is visible)
    add(g, pipeX(2.0, 1.6), [-12.1, 8.6, 0], Z, steel, skin(0.22));                     // outer scroll wall
    add(g, flangeX(2.0, 1.1, 0.16), [-11.3, 8.6, 0], Z, steel, skin(0.32));             // inlet-side ring
    add(g, X(2.0, 2.0, 0.16, 28), [-12.9, 8.6, 0], Z, steel, skin(0.32));               // drive-side backplate

    // Tangential vertical discharge stack on the fan scroll
    add(g, B(1.5, 2.8, 1.4), [-12.1, 10.6, -1.1], Z, cyan, pipeSkin(0.22));
    add(g, B(1.85, 0.18, 1.75), [-12.1, 12.0, -1.1], Z, sky);                           // discharge flange

    // Spinning centrifugal impeller
    const fanRotor = new THREE.Group();
    fanRotor.position.set(-12.1, 8.6, 0);
    g.add(fanRotor);
    add(fanRotor, X(0.38, 0.38, 1.35, 16), [0, 0, 0], Z, steel, skin(0.6));             // central hub
    add(fanRotor, X(1.65, 1.65, 0.08, 24), [-0.55, 0, 0], Z, steel, skin(0.35));        // back shroud disc
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      add(fanRotor, B(1.05, 1.2, 0.08), [0.05, Math.cos(a) * 1.0, Math.sin(a) * 1.0], [a, 0, 0], sky, skin(0.55));
    }

    // Drive shaft, coupling, electric motor, and steel support stand
    add(g, X(0.14, 0.14, 1.1, 12), [-13.45, 8.6, 0], Z, steel);                         // shaft
    add(g, X(0.28, 0.28, 0.3, 14), [-13.45, 8.6, 0], Z, sky);                           // shaft coupling
    add(g, X(0.85, 0.85, 1.7, 20), [-14.75, 8.6, 0], Z, steel, skin(0.42));             // motor body
    add(g, X(0.8, 0.8, 0.25, 20), [-15.72, 8.6, 0], Z, steel, skin(0.42));              // motor fan cover
    add(g, B(0.55, 0.35, 0.55), [-14.6, 9.55, 0], Z, steel);                            // terminal box
    add(g, B(4.8, 0.18, 3.2), [-13.5, 6.3, 0], Z, steel);                               // fan/motor base skid
    add(g, B(1.5, 0.4, 2.2), [-12.1, 6.55, 0], Z, steel);                               // fan housing saddle
    add(g, B(0.25, 1.36, 1.2), [-14.2, 7.07, 0], Z, steel);                             // motor pedestal 1
    add(g, B(0.25, 1.36, 1.2), [-15.3, 7.07, 0], Z, steel);                             // motor pedestal 2

    const fanLegH = 6.3 - FLOOR;
    for (const x of [-11.5, -15.5]) for (const z of [-1.25, 1.25]) {
      add(g, B(0.32, fanLegH, 0.32), [x, FLOOR + fanLegH / 2, z], Z, steel);
      add(g, B(0.75, 0.16, 0.75), [x, FLOOR + 0.08, z], Z, steel);
    }
    add(g, B(4.0, 0.22, 0.22), [-13.5, -3.0, 1.25], Z, steel);                          // mid-height cross brace
    add(g, B(4.0, 0.22, 0.22), [-13.5, -3.0, -1.25], Z, steel);

    // ---- Water supply (right)
    add(g, flangeX(0.9, 0.6, 0.18), [7.0, -1.5, 0], Z, steel);
    add(g, pipeX(0.6, 5.9), [9.95, -1.5, 0], Z, cyan, pipeSkin());
    add(g, flangeX(1.0, 0.6), [12.9, -1.5, 0], Z, sky);

    // ---- Particles: plain round balls that move along their paths
    function drop(size, color) {
      const m = new THREE.MeshBasicMaterial({ color }), o = add(g, new THREE.SphereGeometry(size, 10, 8), Z, Z, ink, m);
      o.children[0].visible = false;
      return { o, m };
    }
    const at = new THREE.Vector3();
    function place(q, path, d) {
      const i = along(path, d, at);
      q.o.position.copy(at);
      return i;
    }

    // Gas (white) and coal dust (brown)
    const NG = 75, ND = 65;
    const gas = [], dust = [];
    for (let i = 0; i < NG; i++) {
      const path = gasPath(hash(i, 1) * 2 - 1, hash(i, 2) * 2 - 1, hash(i, 3) * 2 - 1);
      gas.push(Object.assign(drop(0.14, ink.clone ? ink.clone() : ink), { path, pc: 1, d: hash(i, 4) * path.len }));
    }
    for (let i = 0; i < ND; i++) {
      const path = gasPath(hash(i, 11) * 2 - 1, hash(i, 12) * 2 - 1, hash(i, 13) * 2 - 1);
      const l = hash(i, 14) * 2 - 1;
      const capD = path.cum[4] + hash(i, 16) * (path.cum[6] - path.cum[4]);
      const cp = new THREE.Vector3();
      along(path, capD, cp);
      const sink = path3([
        [cp.x, cp.y, cp.z], [cp.x * 0.5, 0.1, cp.z * 0.8], [0.4 * l, -3.5, cp.z * 0.5], [0.25 * l, -8.1, cp.z * 0.2]
      ]);
      dust.push(Object.assign(drop(0.17, DUST), { i, path, sink, capD, pc: 1, phase: 0, cycle: 0, s: 0, d: hash(i, 15) * path.len }));
    }

    // Spray droplets thrown up from the water surface
    const NSP = 100, spray = [];
    for (let i = 0; i < NSP; i++) {
      const vy = 5.5 + 3.5 * hash(i, 44);
      spray.push(Object.assign(drop(0.14, SPRAY), {
        i, x0: 2.7 - 4.2 * Math.pow(hash(i, 41), 1.4), z0: (hash(i, 42) - 0.5) * 4.8,
        vx: -(0.8 + 1.6 * hash(i, 43)), vy, T: (2 * vy) / 9, tau: hash(i, 45) * (2 * vy) / 9
      }));
    }

    // Mist carried to the drain board
    const NM = 28, mist = [];
    for (let i = 0; i < NM; i++) {
      const z = (hash(i, 51) * 2 - 1) * 2.0;
      const path = path3([
        [-2.7, 4.9, z], [-3.8, 5.9, z], [-4.2, 6.95, z], [-5.85, 6.68, z], [-5.9, 6.35, z], [-5.9, 0.25, z]
      ]);
      mist.push(Object.assign(drop(0.13, SPRAY), { i, path, pc: 1, d: hash(i, 52) * path.len }));
    }

    // Source water (right) and slurry drain (bottom)
    const supplyWater = [], drainSlurry = [];
    for (let i = 0; i < 14; i++) {
      const z = (hash(i, 61) - 0.5) * 0.65;
      const path = path3([[12.9, -1.5, z], [7.2, -1.5, z], [5.5, -1.8, z], [4.2, -2.8, z]]);
      supplyWater.push(Object.assign(drop(0.15, WATER), { path, v: 3.4, d: hash(i, 62) * path.len }));
    }
    for (let i = 0; i < 12; i++) {
      const a = hash(i, 71) * 2 * Math.PI, r = hash(i, 72) * 0.35;
      const path = path3([[r * Math.cos(a), -8.8, r * Math.sin(a)], [r * Math.cos(a), -13.2, r * Math.sin(a)]]);
      drainSlurry.push(Object.assign(drop(0.17, DUST), { path, v: 4.0, d: hash(i, 73) * path.len }));
    }

    // ---- Control state & process variables
    const val = { fanOn: true, flowRate: 1.0, waterOn: true, drain: false };
    let statusUI = null;
    let waterLevel = 100;                                   // 0 .. 100 %
    let sludgeLevel = 55;                                   // 0 .. 100 %
    let refilling = false;                                  // auto-refill latch (starts <= 65%, stops >= 100%)
    let fanSpeed = 7.3;                                     // live rotor angular speed (rad/s)
    let lastT;

    const norm = () => clip((val.flowRate - 0.5) / 1.5, 0, 1);

    function setControl(param, v) {
      if (param === 'status') statusUI = v;
      else if (param === 'flowRate') {
        const n = Number(v);
        if (Number.isFinite(n)) val.flowRate = clip(n, 0.5, 2);
      } else if (param in val) {
        val[param] = Boolean(v);
      }
    }

    function step(dt) {
      // 1. Slurry draining & water level dynamics
      const draining = val.drain && (sludgeLevel > 0.5 || waterLevel > 5);
      if (draining) {
        sludgeLevel = Math.max(0, sludgeLevel - dt * 16);
        waterLevel = Math.max(0, waterLevel - dt * 12);
        valveWheel.rotation.x += dt * 4.5;
      }

      // 2. Auto-refill logic: triggers at low level (<= 65%), stops automatically at full (100%)
      if (!val.waterOn) {
        refilling = false;
      } else {
        if (waterLevel <= 65) refilling = true;
        if (waterLevel >= 100) refilling = false;
      }
      if (refilling) {
        waterLevel = Math.min(100, waterLevel + dt * 15);
        if (waterLevel >= 100) refilling = false;
      }

      // Update 3D tank water level and settled coal sludge
      const wlFrac = waterLevel / 100;
      const yw = YW_MIN + (YW_MAX - YW_MIN) * wlFrac;
      const upperH = Math.max(0.05, yw - (-4));
      waterUpper.scale.y = upperH / 4;
      waterUpper.position.y = -4 + upperH / 2;
      waterSurface.position.y = yw;
      waterRing.position.y = yw;

      const sFrac = sludgeLevel / 100;
      sludgeMesh.visible = sFrac > 0.02;
      sludgeMesh.scale.set(0.35 + 0.65 * sFrac, Math.max(0.05, sFrac), 0.35 + 0.65 * sFrac);
      sludgeMesh.position.y = -9.0 + sFrac;

      // 3. Induced draft fan rotor, gas, dust, spray & mist
      const p = norm(), f = 0.25 + 0.75 * p;
      const targetFanSpeed = val.fanOn ? (4.5 + 8.5 * p) : 0;
      fanSpeed += (targetFanSpeed - fanSpeed) * Math.min(1, dt * 4);
      fanRotor.rotation.x += dt * fanSpeed;

      const waterReady = waterLevel > 50;
      const eta = waterReady ? (0.75 + 0.22 * p) : 0.1;

      for (const q of gas) {
        q.o.visible = val.fanOn;
        if (val.fanOn) {
          q.d = (q.d + dt * 7 * f * MULT[q.pc]) % q.path.len;
          q.pc = place(q, q.path, q.d);
        }
      }

      for (const q of dust) {
        if (q.phase === 0) {
          q.o.visible = val.fanOn;
          if (val.fanOn) {
            const before = q.d;
            q.d += dt * 7 * f * MULT[q.pc];
            if (q.d >= q.path.len) { q.d -= q.path.len; q.cycle++; }
            if (before < q.capD && q.d >= q.capD && hash(q.i, 30 + (q.cycle % 97)) < eta) {
              q.phase = 1; q.s = 0;
            } else {
              q.pc = place(q, q.path, q.d);
            }
          }
        }
        if (q.phase === 1) {
          q.o.visible = true;
          q.s += dt * 3;
          if (q.s >= q.sink.len) {
            sludgeLevel = Math.min(100, sludgeLevel + 0.12);
            q.phase = 0; q.d = 0; q.pc = 1; q.cycle++;
            place(q, q.path, 0);
          } else {
            place(q, q.sink, q.s);
          }
        }
      }

      const shown = (val.fanOn && waterReady) ? Math.round(NSP * (0.35 + 0.65 * p) * clip((waterLevel - 45) / 55, 0, 1)) : 0;
      for (const q of spray) {
        q.o.visible = q.i < shown;
        if (q.o.visible) {
          q.tau += dt * (0.6 + 0.8 * p);
          if (q.tau >= q.T) q.tau -= q.T;
          const jet = 0.65 + 0.35 * p, tau = q.tau;
          q.o.position.set(
            Math.max(-2.55, q.x0 + q.vx * (0.6 + 0.6 * p) * tau),
            yw + q.vy * jet * tau - 4.5 * tau * tau,
            q.z0
          );
        }
      }

      const mshown = (val.fanOn && waterReady) ? Math.round(NM * (0.2 + 0.8 * p)) : 0;
      for (const q of mist) {
        q.o.visible = q.i < mshown;
        if (q.o.visible) {
          q.d = (q.d + dt * 4 * f * MULT_MIST[q.pc]) % q.path.len;
          q.pc = place(q, q.path, q.d);
        }
      }

      // 4. Source water and slurry drain particles
      for (const q of supplyWater) {
        q.o.visible = refilling;
        if (refilling) {
          q.d = (q.d + dt * q.v) % q.path.len;
          place(q, q.path, q.d);
        }
      }

      for (const q of drainSlurry) {
        q.o.visible = draining;
        if (draining) {
          q.d = (q.d + dt * q.v) % q.path.len;
          place(q, q.path, q.d);
        }
      }

      // 5. Update live status panel
      if (statusUI) {
        const wlState = waterLevel <= 50 ? 'bad' : waterLevel <= 65 ? 'warn' : 'ok';
        const supText = !val.waterOn ? 'Off' : refilling ? 'Refilling' : 'Stopped (full)';
        const supState = !val.waterOn ? 'off' : refilling ? 'warn' : 'ok';
        const slState = sludgeLevel >= 85 ? 'warn' : 'ok';
        const fanText = !val.fanOn ? 'Off' : !waterReady ? 'Low water' : `${val.flowRate.toFixed(1)}x`;
        const fanState = !val.fanOn ? 'off' : !waterReady ? 'bad' : 'ok';
        statusUI.render([
          { label: 'Water level', value: `${Math.round(waterLevel)}%`, state: wlState },
          { label: 'Water supply', value: supText, state: supState },
          { label: 'Coal slurry', value: `${Math.round(sludgeLevel)}%`, state: slState },
          { label: 'Draft fan', value: fanText, state: fanState }
        ]);
      }
    }

    function tick(t) {
      const dt = lastT === undefined ? 0 : Math.min(0.1, Math.max(0, t - lastT));
      lastT = t;
      step(dt);
    }

    step(0);

    return {
      g, fit: 1.55,
      labels: [
        ['Dusty air inlet (from conveyor)', () => V(13.4, 9.5, 0)],
        ['Inlet duct', () => V(4.95, 8.8, 2.4)],
        ['1. Throat section', () => V(3.2, 0.4, 2.5)],
        ['2. Scrubbing section (spray)', () => V(0, 5.2, 2.8)],
        ['3. Drain board', () => V(-4.0, 7.8, 2.5)],
        ['Induced draft fan', () => V(-13.8, 10.6, 1.2)],
        ['Clean gas exhaust', () => V(-12.1, 13.0, -1.1)],
        ['Water supply', () => V(12.9, -0.4, 0)],
        ['Water level', () => V(-6.2, 0.25, 2.8)],
        ['Coal sludge settles here', () => V(1.4, -8.0, 1.8)],
        ['Slurry drain', () => V(0, -13.1, 0.9)]
      ],
      set() {}, setControl, tick
    };
  }

  PowerEd.addItem('equipment', {
    id: 'self-induced-spray-wet-dust-collector',
    name: 'Self-Induced Spray Wet Dust Collector',
    title: 'Self-Induced Spray Wet Dust Collector',
    controls: [
      { type: 'switch', label: 'Induced draft fan', param: 'fanOn', start: true, hint: 'Pulls coal-dust air from conveyor hoods through the collector' },
      { type: 'switch', label: 'Water supply', param: 'waterOn', start: true, hint: 'Refills on low level and stops when full' },
      { type: 'slider', label: 'Gas flow rate', param: 'flowRate', min: 0.5, max: 2, step: 0.1, start: 1, unit: 'x', decimals: 1 },
      { type: 'momentary', label: 'Drain slurry (hold)', param: 'drain' },
      { type: 'status', title: 'Live readings', param: 'status' }
    ],
    principle: 'Widely used in coal-handling plants along belt conveyors, a self-induced spray wet dust collector captures airborne coal dust from transfer chutes, crushers, and bunker loading points without spray pumps or nozzles. An induced draft fan pulls dusty air through a narrow throat just above a water bath, shearing the water into a dense spray that wets and traps combustible coal dust safely as slurry.',
    more: '<p><strong>Use on coal conveyors:</strong> Belt conveyors generate heavy clouds of fine, combustible coal dust at transfer points, head and tail pulleys, tripper cars, and silo feed chutes. Enclosed suction hoods at these transfer points connect to the collector inlet. The downstream induced draft (ID) fan keeps the hoods and collector under negative pressure so coal dust is drawn into the duct instead of escaping into the conveyor gallery.</p><p><strong>Self-induced scrubbing &amp; safety:</strong> Inside the vessel, dusty air accelerates through the narrow throat above the water surface, dragging water upward into a dense spray curtain. Because there are no spray nozzles or high-pressure pumps, fine coal particles cannot clog the system. Immediately wetting the coal dust also eliminates the smoldering fire and dust-explosion hazards associated with dry filter bags.</p><p><strong>Slurry &amp; clean exhaust:</strong> Wetted coal particles drop into the tank and settle as coal slurry in the conical hopper, where they are periodically discharged through the slurry drain while automatic make-up water restores the operating level. Cleaned air passes under the drain board to strip out water mist before entering the induced draft fan—protecting the impeller from abrasion—and venting safely out the stack.</p>',
    build: build
  });
})();