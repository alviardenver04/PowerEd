// Instrument: Bellows pressure gauge (tag PI) — centered with integrated process piping.
// Pressure shifts the fluid from low (cool blue, calm) to high (amber/red, dense & pressurized),
// pushing into the metal bellows so it expands against the spring and drives the lever, sector, pinion, and needle.
(function () {
  const {
    H,
    Z,
    V,
    C,
    X,
    B,
    T,
    cyan,
    sky,
    steel,
    ink,
    ghost,
    add,
    reshape,
    segs,
    dots,
    hash,
  } = PowerEd.kit;
  const cLow = new THREE.Color(0x38bdf8),
    cMid = new THREE.Color(0xf59e0b),
    cHigh = new THREE.Color(0xef4444);
  const presCol = (out, p) =>
    p < 0.5
      ? out.copy(cLow).lerp(cMid, p * 2)
      : out.copy(cMid).lerp(cHigh, (p - 0.5) * 2);

  const MAX_P = 500; // mbar

  function build() {
    const g = new THREE.Group(),
      D = Math.PI / 180;
    const yOff = 3.0; // lifts the full gauge + pipe assembly so it is centered at y = 0
    const gg = new THREE.Group();
    gg.position.y = yOff;
    g.add(gg);

    const Y0 = -4.2,
      H0 = 3,
      BX = -2.8,
      Q = V(-4.45, 0, 0),
      Rs = 3.95,
      phi1 = Math.atan2(1.05, 1.65);
    const yPipe = -10.8,
      rPipe = 2.1;

    // Back plate, bezel, dial
    add(gg, C(6, 6, 0.4, 48).rotateX(H), [0, 0, -1.2]);
    add(gg, T(6.1, 0.45), [0, 0, 1.9]);
    add(gg, C(5.6, 5.6, 0.1, 48).rotateX(H), [0, 0, 1.4], Z, steel, ghost);

    // Dial scale
    const tk = [];
    for (let k = 0; k <= 27; k++) {
      const a = (225 - (270 * k) / 27) * D,
        i = k % 3 ? 4.9 : 4.5;
      tk.push(
        V(Math.cos(a) * i, Math.sin(a) * i, 1.5),
        V(Math.cos(a) * 5.3, Math.sin(a) * 5.3, 1.5),
      );
    }
    gg.add(segs(tk));

    // Socket, stem, hex
    add(gg, B(2.2, 1.5, 2), [0, -4.6, 0]);
    add(gg, C(0.9, 0.9, 2.6, 16), [0, -6.7, 0]);
    add(gg, C(1.7, 1.7, 0.9, 6), [0, -7.2, 0], Z, sky);

    // Horizontal process pipe (see-through) with end flanges
    add(gg, X(rPipe, rPipe, 14, 32), [0, yPipe, 0], Z, cyan, ghost);
    add(gg, X(2.85, 2.85, 0.35, 32), [-7.0, yPipe, 0], Z, steel);
    add(gg, X(2.85, 2.85, 0.35, 32), [7.0, yPipe, 0], Z, steel);

    // Pressurized fluid volumes (pipe, vertical tap, horizontal passage, and bellows interior)
    const fluidMat = new THREE.MeshBasicMaterial({
      color: cLow.clone(),
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });
    const belFluidMat = new THREE.MeshBasicMaterial({
      color: cLow.clone(),
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });

    const fluidCore = new THREE.Mesh(
      X(rPipe - 0.12, rPipe - 0.12, 13.7, 28),
      fluidMat,
    );
    fluidCore.position.set(0, yPipe, 0);
    gg.add(fluidCore);

    const tapFluid = new THREE.Mesh(C(0.5, 0.5, 6.3, 16), fluidMat);
    tapFluid.position.set(0, -7.65, 0);
    gg.add(tapFluid);

    const passFluid = new THREE.Mesh(
      C(0.24, 0.24, 2.8, 10).rotateZ(H),
      fluidMat,
    );
    passFluid.position.set(-1.4, -4.5, 0);
    gg.add(passFluid);

    // Welded pressure-tap nozzle from the pipe up to the hex, with flange and bolts
    add(gg, C(1.15, 1.35, 1.3, 20), [0, -8.45, 0], Z, steel, ghost);
    add(gg, C(1.6, 1.6, 0.26, 24), [0, -7.85, 0], Z, steel);
    for (let i = 0; i < 6; i++) {
      const a = i * 60 * D;
      add(
        gg,
        C(0.1, 0.1, 0.55, 6),
        [Math.cos(a) * 1.25, -7.85, Math.sin(a) * 1.25],
        Z,
        ink,
      );
    }

    // Passage from the socket to the bellows base
    add(
      gg,
      C(0.35, 0.35, 2.8, 10).rotateZ(H),
      [-1.4, -4.5, 0],
      Z,
      steel,
      ghost,
    );
    add(gg, C(1.8, 1.8, 0.4, 24), [BX, Y0 - 0.2, 0]);

    // Bellows, internal fluid core, end plate, push rod, spring
    const prof = (h) =>
      [...Array(17)].map(
        (_, i) => new THREE.Vector2(i % 2 ? 0.8 : 1.4, Y0 + (h * i) / 16),
      );
    const bel = add(
      gg,
      new THREE.LatheGeometry(prof(H0), 24),
      [BX, 0, 0],
      Z,
      cyan,
      ghost,
    );
    const belCore = new THREE.Mesh(C(0.85, 0.85, 1, 20), belFluidMat);
    belCore.position.set(BX, Y0 + H0 / 2, 0);
    gg.add(belCore);

    const plate = add(gg, C(1.5, 1.5, 0.4, 24), [BX, 0, 0], Z, sky);
    const rod = add(gg, C(0.2, 0.2, 1, 8), [BX, 0, 0], Z, steel);
    const spring = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: steel }),
    );
    gg.add(spring);

    // Lever with toothed sector
    const sg = new THREE.Group();
    sg.position.set(Q.x, Q.y, 0.8);
    gg.add(sg);
    const sh = new THREE.Shape();
    sh.absarc(0, 0, Rs, -36 * D, 8 * D, false);
    sh.absarc(0, 0, Rs - 0.45, 8 * D, -36 * D, true);
    add(
      sg,
      new THREE.ExtrudeGeometry(sh, {
        depth: 0.3,
        bevelEnabled: false,
      }).translate(0, 0, -0.15),
      Z,
      Z,
      sky,
    );
    const tt = [];
    for (let a = -36; a <= 8; a += 3) {
      tt.push(
        V(Math.cos(a * D) * (Rs - 0.1), Math.sin(a * D) * (Rs - 0.1), 0),
        V(Math.cos(a * D) * (Rs + 0.1), Math.sin(a * D) * (Rs + 0.1), 0),
      );
    }
    sg.add(segs(tt, sky));
    add(sg, B(Rs - 0.45, 0.3, 0.3), [(Rs - 0.45) / 2, 0, 0], Z, steel); // lever
    add(sg, C(0.35, 0.35, 0.6, 12).rotateX(H), Z, Z, ink); // pivot

    // Pinion
    const pin = new THREE.Group();
    pin.position.z = 0.8;
    gg.add(pin);
    add(pin, C(0.4, 0.4, 0.3, 12).rotateX(H));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      add(
        pin,
        B(0.14, 0.2, 0.3),
        [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0],
        [0, 0, a],
      );
    }

    // Needle shaft and needle
    add(gg, C(0.12, 0.12, 2.4, 8).rotateX(H), [0, 0, 1.3], Z, steel);
    const nd = new THREE.Group();
    nd.position.z = 2.1;
    gg.add(nd);
    add(nd, B(0.25, 4.6, 0.12), [0, 2.1, 0], Z, ink);
    add(nd, B(0.2, 1.1, 0.1), [0, -0.8, 0], Z, ink);
    add(nd, C(0.4, 0.4, 0.3, 12).rotateX(H), Z, Z, ink);

    // Particles: flow along the pipe, and pressurized branch into the bellows
    const pipeFlow = dots(gg, 56, cLow.clone());
    const fl = dots(gg, 24, cLow.clone());

    let top = Y0 + H0,
      path = null,
      nang = 0,
      pr = 0.35;

    function set(p) {
      pr = Math.max(0, Math.min(1, p));
      const h = H0 * (1 + 0.35 * pr);
      top = Y0 + h;
      reshape(bel, new THREE.LatheGeometry(prof(h), 24));
      belCore.scale.y = h - 0.15;
      belCore.position.y = Y0 + h / 2;
      plate.position.y = top + 0.2;
      rod.position.y = top + 0.7;

      const pts = [];
      for (let k = 0; k <= 120; k++) {
        const a = (k / 120) * 12 * Math.PI;
        pts.push(
          V(
            BX + Math.cos(a) * 0.45,
            Y0 + 0.3 + ((h - 0.3) * k) / 120,
            Math.sin(a) * 0.45,
          ),
        );
      }
      spring.geometry.setFromPoints(pts);

      const phi = Math.atan2(top + 1.2, 1.65);
      sg.rotation.z = phi;
      nang = (225 - (270 * phi) / phi1) * D;
      nd.rotation.z = nang - H;
      pin.rotation.z = nang - H;

      // Shift fluid color & opacity from low pressure (cool blue) to high pressure (amber -> red)
      presCol(fluidMat.color, pr);
      fluidMat.opacity = 0.12 + 0.26 * pr;
      presCol(belFluidMat.color, pr);
      belFluidMat.opacity = 0.16 + 0.34 * pr;
      presCol(pipeFlow.m.color, pr);
      presCol(fl.m.color, pr);

      path = new THREE.CatmullRomCurve3(
        [
          V(0, yPipe, 0),
          V(0, -5, 0),
          V(0, -4.5, 0),
          V(BX, -4.5, 0),
          V(BX, Y0, 0),
          V(BX, top, 0),
        ],
        false,
        "catmullrom",
        0.1,
      );
    }

    function tick(t) {
      // Pipe fluid particles: flow faster and vibrate harder as line pressure increases
      const fSpd = 1.2 + pr * 4.8,
        jp = 0.03 + pr * 0.18;
      for (let i = 0; i < pipeFlow.n; i++) {
        const x = -6.7 + ((t * fSpd + hash(i, 1) * 13.4) % 13.4);
        const ang = hash(i, 2) * Math.PI * 2,
          rr = (0.2 + hash(i, 3) * 0.72) * (rPipe - 0.28);
        const y = yPipe + Math.cos(ang) * rr + Math.cos(t * 12 + i * 3) * jp;
        const z = Math.sin(ang) * rr + Math.sin(t * 10 + i * 2) * jp;
        pipeFlow.a.set([x, y, z], i * 3);
      }
      pipeFlow.geo.attributes.position.needsUpdate = true;
      pipeFlow.m.opacity = 0.35 + 0.65 * pr;

      // Pressurized branch flow pushing up into the expanding bellows
      if (!path) return;
      const j = 0.04 + 0.18 * pr,
        bSpd = 0.03 + 0.09 * pr;
      for (let i = 0; i < fl.n; i++) {
        const q = path.getPoint((t * bSpd + i / fl.n) % 1);
        fl.a.set(
          [
            q.x + Math.sin(t * 9 + i * 5) * j,
            q.y + Math.cos(t * 7 + i * 3) * j,
            Math.sin(t * 5 + i) * j * 2,
          ],
          i * 3,
        );
      }
      fl.geo.attributes.position.needsUpdate = true;
      fl.m.opacity = 0.35 + 0.65 * pr;
    }

    set(175 / MAX_P); // initial state so path exists before the first tick

    return {
      g,
      fit: 1.35,
      labels: [
        ["Bellows", () => V(-5.1, -2.6 + yOff, 0)],
        ["Push rod", () => V(-2.2, -0.7 + yOff, 0.5)],
        ["Lever and sector", () => V(-4.6, 1 + yOff, 1.2)],
        ["Pinion", () => V(0.6, -0.9 + yOff, 1)],
        [
          "Needle",
          () => V(Math.cos(nang) * 4.4, Math.sin(nang) * 4.4 + yOff, 2.3),
        ],
        ["Socket", () => V(1.9, -4.6 + yOff, 0)],
        ["Dial scale", () => V(3.7, -3.9 + yOff, 1.5)],
        ["Process pipe (fluid pressure)", () => V(-4.8, yPipe + 2.4 + yOff, 0)],
      ],
      set,
      setControl(name, v) {
        if (name === "pressure") set(v / MAX_P);
      },
      tick,
    };
  }

  PowerEd.addItem("instruments", {
    id: "bellows",
    name: "Bellows Pressure Gauge",
    category: "Pressure",
    title: "Bellows gauge",
    controls: [
      {
        type: "slider",
        label: "Line pressure",
        param: "pressure",
        min: 0,
        max: MAX_P,
        step: 10,
        start: 175,
        unit: "mbar",
        decimals: 0,
      },
    ],
    principle:
      "A short connection carries the pipe pressure into the bellows, a metal accordion that lengthens against a spring. The push rod lifts a lever, and its toothed sector turns the pinion and needle. The bellows is soft and large, so it suits low pressures.",
    build: build,
  });
})();