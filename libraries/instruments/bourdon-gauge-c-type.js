// Instrument: Bourdon tube pressure gauge (tag PI) — with integrated process piping.
// Pressure shifts the fluid from low (cool blue, calm) to high (amber/red, dense & pressurized),
// pushing into the oval C-tube so it straightens and drives the sector gear, pinion, and needle.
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
    volt,
    ink,
    fill,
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

  const MAX_P = 10; // bar

  function build() {
    const g = new THREE.Group();
    const D = Math.PI / 180;
    const yOff = 2.6; // lifts the gauge so the full gauge + pipe assembly is centered vertically

    // Sub-group for the Bourdon gauge head (preserves exact internal linkage coordinates)
    const gg = new THREE.Group();
    gg.position.y = yOff;
    g.add(gg);

    const fluidM = new THREE.MeshBasicMaterial({
      color: cLow.clone(),
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const pipeFluidM = new THREE.MeshBasicMaterial({
      color: cLow.clone(),
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });

    // 1. Process pipe, end flanges, and pressure-tap branch underneath the gauge
    const yPipe = -10.8 + yOff,
      rPipe = 2.1;
    add(g, X(rPipe, rPipe, 14, 32), [0, yPipe, 0], Z, cyan, ghost);
    add(g, X(2.85, 2.85, 0.35, 32), [-7.0, yPipe, 0], Z, steel);
    add(g, X(2.85, 2.85, 0.35, 32), [7.0, yPipe, 0], Z, steel);

    // Internal fluid volume inside the pipe (changes color & opacity with pressure)
    const pipeFluid = new THREE.Mesh(
      X(rPipe - 0.12, rPipe - 0.12, 13.7, 28),
      pipeFluidM,
    );
    pipeFluid.position.set(0, yPipe, 0);
    g.add(pipeFluid);

    // Welded pressure-tap boss & union connecting pipe top to the gauge's threaded stem
    add(g, C(1.15, 1.35, 1.3, 20), [0, -8.45 + yOff, 0], Z, steel, ghost);
    add(g, C(1.55, 1.55, 0.35, 6), [0, -7.85 + yOff, 0], Z, sky);
    const tapFluid = new THREE.Mesh(C(0.55, 0.55, 3.6, 16), pipeFluidM);
    tapFluid.position.set(0, -7.2 + yOff, 0);
    g.add(tapFluid);

    // 2. Bourdon tube geometry & linkage kinematics
    const F = V(-1.7, -2.94, 0),
      n = V(0.5, 0.866, 0),
      S0 = 260,
      L = 3.4 * S0 * D;
    const Sp = V(0, -3.96, 0),
      ub = n.clone().negate(),
      P0 = V(0.25, -2.74, 0),
      Rs = 2.2,
      Ar = 2.2,
      Ll = 3.68;

    const arc = (sw) => {
      const s = sw * D,
        R = L / s,
        c = F.clone().addScaledVector(n, R),
        a0 = Math.atan2(-n.y, -n.x),
        pts = [];
      for (let k = 0; k <= 48; k++) {
        const a = a0 - (s * k) / 48;
        pts.push(V(c.x + R * Math.cos(a), c.y + R * Math.sin(a), 0));
      }
      return { pts, c };
    };
    const items = (sw) => {
      const A = arc(sw);
      return {
        A,
        it: [
          { p: Sp, u: ub },
          { p: Sp.clone().add(F).multiplyScalar(0.5), u: ub },
          ...A.pts.map((p) => ({ p, u: p.clone().sub(A.c).normalize() })),
        ],
      };
    };
    const oval = (it, a, b) => {
      const M = 10,
        pos = [],
        idx = [];
      it.forEach(({ p, u }) => {
        for (let j = 0; j < M; j++) {
          const f = (j / M) * Math.PI * 2;
          pos.push(
            p.x + u.x * b * Math.cos(f),
            p.y + u.y * b * Math.cos(f),
            a * Math.sin(f),
          );
        }
      });
      for (let i = 0; i < it.length - 1; i++) {
        for (let j = 0; j < M; j++) {
          const q = i * M + j,
            w = i * M + ((j + 1) % M);
          idx.push(q, w, q + M, w, w + M, q + M);
        }
      }
      const e = (it.length - 1) * M,
        t = it[it.length - 1].p;
      pos.push(t.x, t.y, 0);
      for (let j = 0; j < M; j++)
        idx.push(e + j, e + ((j + 1) % M), it.length * M);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      return geo;
    };
    const Ap = (th) => V(P0.x + Ar * Math.cos(th), P0.y + Ar * Math.sin(th), 0);
    const solve = (tip) => {
      let lo = -70 * D,
        hi = 30 * D;
      for (let i = 0; i < 30; i++) {
        const m = (lo + hi) / 2;
        if (tip.distanceTo(Ap(m)) > Ll) lo = m;
        else hi = m;
      }
      return lo;
    };
    const th0 = solve(arc(S0).pts[48]),
      th1 = solve(arc(S0 - 30).pts[48]);

    // 3. Gauge case, dial, scale, socket, and internal mechanism
    add(gg, C(6, 6, 0.4, 48).rotateX(H), [0, 0, -1.2]);
    add(gg, T(6.1, 0.45), [0, 0, 1.9]);
    add(gg, C(5.6, 5.6, 0.1, 48).rotateX(H), [0, 0, 1.4], Z, steel, ghost);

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

    add(gg, B(2.2, 1.5, 2), [0, -4.6, 0]);
    add(gg, C(0.9, 0.9, 2.6, 16), [0, -6.7, 0]);
    add(gg, C(1.7, 1.7, 0.9, 6), [0, -7.2, 0], Z, sky);

    const tube = add(gg, B(1, 1, 1), Z, Z, cyan, ghost);
    const core = add(gg, B(1, 1, 1), Z, Z, cLow.clone(), fluidM);
    const coreEdgeMat = core.children[0].material;

    const tipPin = add(
      gg,
      C(0.35, 0.35, 1.2, 10).rotateX(H),
      [0, 0, 0.6],
      Z,
      ink,
    );
    const aPin = add(
      gg,
      C(0.25, 0.25, 0.5, 10).rotateX(H),
      [0, 0, 0.8],
      Z,
      ink,
    );

    const sg = new THREE.Group();
    sg.position.set(P0.x, P0.y, 0.8);
    gg.add(sg);
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.absarc(0, 0, Rs, 30 * D, 100 * D, false);
    sh.lineTo(0, 0);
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
    for (let a = 30; a <= 100; a += 4) {
      tt.push(
        V(Math.cos(a * D) * (Rs - 0.12), Math.sin(a * D) * (Rs - 0.12), 0),
        V(Math.cos(a * D) * (Rs + 0.12), Math.sin(a * D) * (Rs + 0.12), 0),
      );
    }
    sg.add(segs(tt, sky));
    add(
      sg,
      B(Ar, 0.35, 0.3),
      [(Math.cos(th0) * Ar) / 2, (Math.sin(th0) * Ar) / 2, 0],
      [0, 0, th0],
      steel,
    );
    add(sg, C(0.35, 0.35, 0.6, 12).rotateX(H), Z, Z, ink);

    const link = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([V(0, 0, 0.8), V(0, 1, 0.8)]),
      new THREE.LineBasicMaterial({ color: ink }),
    );
    gg.add(link);

    const pin = new THREE.Group();
    pin.position.z = 0.8;
    gg.add(pin);
    add(pin, C(0.45, 0.45, 0.3, 12).rotateX(H));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      add(
        pin,
        B(0.14, 0.2, 0.3),
        [Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0],
        [0, 0, a],
      );
    }

    const hs = [];
    for (let k = 0; k <= 120; k++) {
      const a = (k / 120) * 6 * Math.PI,
        r = 0.75 + (0.3 * a) / (6 * Math.PI);
      hs.push(V(Math.cos(a) * r, Math.sin(a) * r, 0.35));
    }
    gg.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(hs),
        new THREE.LineBasicMaterial({ color: steel }),
      ),
    );
    add(gg, C(0.12, 0.12, 2.4, 8).rotateX(H), [0, 0, 1.3], Z, steel);

    const nd = new THREE.Group();
    nd.position.z = 2.1;
    gg.add(nd);
    add(nd, B(0.25, 4.6, 0.12), [0, 2.1, 0], Z, ink);
    add(nd, B(0.2, 1.1, 0.1), [0, -0.8, 0], Z, ink);
    add(nd, C(0.4, 0.4, 0.3, 12).rotateX(H), Z, Z, ink);

    // 4. Animated fluid particles: pipe flow + pressurized fluid inside the Bourdon tube
    const pipeDots = dots(g, 56, cLow.clone());
    const fl = dots(gg, 28, cLow.clone());

    let path,
      pres = 0.35,
      mid = V(0, 0, 0),
      nang = 0,
      tipP = V(0, 0, 0),
      tbp = V(0, 0, 0);

    function set(p) {
      pres = Math.max(0, Math.min(1, p));
      const q = items(S0 - 30 * pres),
        tb = q.A.pts[48];
      reshape(tube, oval(q.it, 1, 0.36 + 0.22 * pres), 30);
      reshape(core, oval(q.it, 0.82, 0.22 + 0.2 * pres), 60);

      // Shift fluid color & density from low pressure (cool blue) to high pressure (amber -> red)
      presCol(fluidM.color, pres);
      fluidM.opacity = 0.18 + pres * 0.34;
      presCol(coreEdgeMat.color, pres);
      presCol(pipeFluidM.color, pres);
      pipeFluidM.opacity = 0.12 + pres * 0.28;
      presCol(pipeDots.m.color, pres);
      presCol(fl.m.color, pres);

      tipPin.position.set(tb.x, tb.y, 0.6);
      const th = solve(tb),
        Aq = Ap(th);
      sg.rotation.z = th - th0;
      aPin.position.set(Aq.x, Aq.y, 0.8);
      link.geometry.setFromPoints([V(tb.x, tb.y, 0.8), V(Aq.x, Aq.y, 0.8)]);
      mid = V((tb.x + Aq.x) / 2, (tb.y + Aq.y) / 2, 0.8);
      nang = (225 - (270 * (th - th0)) / (th1 - th0)) * D;
      nd.rotation.z = nang - H;
      pin.rotation.z = nang - H;
      tipP = tb;
      tbp = q.A.pts[24];
      path = new THREE.CatmullRomCurve3([
        V(0, -10.5, 0),
        V(0, -7.5, 0),
        V(0, -5, 0),
        ...q.it.map((i) => i.p),
      ]);
    }

    set(3.5 / MAX_P); // initialize geometry and path before first tick

    return {
      g,
      fit: 1.35,
      labels: [
        [
          "Bourdon tube (oval section)",
          () => tbp.clone().add(V(0, 0.7 + yOff, 0.4)),
        ],
        ["Sealed free end", () => tipP.clone().add(V(0.6, 0.5 + yOff, 0.6))],
        ["Socket & pressure tap", () => V(1.9, -4.6 + yOff, 0)],
        ["Link", () => mid.clone().add(V(0.9, yOff, 0))],
        ["Sector gear", () => V(P0.x + 1.2, P0.y + 0.4 + yOff, 1.2)],
        ["Pinion", () => V(0.6, -0.8 + yOff, 1)],
        [
          "Needle",
          () => V(Math.cos(nang) * 4.4, Math.sin(nang) * 4.4 + yOff, 2.3),
        ],
        ["Dial scale", () => V(-4.7, -3.7 + yOff, 1.5)],
        ["Process pipe (fluid pressure)", () => V(-4.8, yPipe + 2.4, 0)],
      ],
      set,
      setControl(name, v) {
        if (name === "pressure") set(v / MAX_P);
      },
      tick(t) {
        // Pipe fluid particles: flow faster and vibrate harder as line pressure increases
        const fSpd = 1.2 + pres * 4.8;
        const vib = 0.03 + pres * 0.18;
        for (let i = 0; i < pipeDots.n; i++) {
          const x = -6.7 + ((t * fSpd + hash(i, 1) * 13.4) % 13.4);
          const ang = hash(i, 2) * Math.PI * 2;
          const rad = (0.2 + hash(i, 3) * 0.72) * (rPipe - 0.28);
          const y =
            yPipe + Math.sin(ang) * rad + Math.sin(t * 14 + i * 3) * vib;
          const z = Math.cos(ang) * rad + Math.cos(t * 12 + i * 5) * vib;
          pipeDots.a.set([x, y, z], i * 3);
        }
        pipeDots.geo.attributes.position.needsUpdate = true;
        pipeDots.m.opacity = 0.35 + pres * 0.65;

        // Pressurized fluid pushing up the tap and into the C-shaped Bourdon tube
        if (!path) return;
        const j = 0.04 + 0.18 * pres;
        const tSpd = 0.03 + 0.09 * pres;
        for (let i = 0; i < fl.n; i++) {
          const q = path.getPoint((t * tSpd + i / fl.n) % 1);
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
        fl.m.opacity = 0.35 + pres * 0.65;
      },
    };
  }

  PowerEd.addItem("instruments", {
    id: "bourdon",
    name: "Bourdon Tube (C-Type) Pressure Gauge",
    category: "Pressure",
    title: "Bourdon tube gauge",
    controls: [
      {
        type: "slider",
        label: "Pressure applied",
        param: "pressure",
        min: 0,
        max: MAX_P,
        step: 0.1,
        start: 3.5,
        unit: "bar",
        decimals: 1,
      },
    ],
    principle:
      "The fluid flows through the pipe, and a short pressure tap carries its pressure into the socket and the flattened, C-shaped tube, which is sealed at its free end. As pressure rises, the fluid pushes the oval cross-section toward a circle, so the C straightens slightly (exaggerated here). A link pulls the sector gear, which turns the pinion and sweeps the needle across the dial.",
    build: build,
  });
})();