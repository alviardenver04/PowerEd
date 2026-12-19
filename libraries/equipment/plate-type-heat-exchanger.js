// Equipment: plate type heat exchanger (counterflow).
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, ink, ghost, add, segs, dots, hash } =
    PowerEd.kit;

  // Same temperature palette as the shell and tube heat exchanger.
  const COLD = new THREE.Color("#2f8cff"),
    WARM = new THREE.Color("#ffc21a"),
    HOT = new THREE.Color("#ff3b2f");
  const temp = (c, t) =>
    t < 0.5
      ? c.copy(COLD).lerp(WARM, t * 2)
      : c.copy(WARM).lerp(HOT, t * 2 - 1);
  const clip = (v) => Math.max(0, Math.min(1, v));
  const smooth = (x) => x * x * (3 - 2 * x);

  const NP = 13,
    NC = NP - 1;
  const X0 = -6;
  const PH = 7.2,
    PW = 3.8;
  const PY = 5.5,
    PZ = 2.4;
  const XN = -13;
  const CL = 12;
  const PER = 14;
  const PORTS = [
    { sy: 1, sz: -1, hot: true },
    { sy: -1, sz: -1, hot: true },
    { sy: -1, sz: 1, hot: false },
    { sy: 1, sz: 1, hot: false },
  ];

  // How much of the temperature difference is handed over (p = 0 slow, 1 fast).
  const handover = (p) => 0.8 - 0.45 * p;

  function build() {
    const g = new THREE.Group();
    g.rotation.y = 0.75;
    g.position.set(-2, -0.5, 0);

    // Fixed frame plate with an opening for each connection.
    function framePlate() {
      const s = new THREE.Shape();
      s.moveTo(-4.5, -9);
      s.lineTo(4.5, -9);
      s.lineTo(4.5, 9);
      s.lineTo(-4.5, 9);
      s.closePath();
      for (const k of PORTS)
        s.holes.push(
          new THREE.Path().absarc(k.sz * PZ, k.sy * PY, 1, 0, 2 * Math.PI, true),
        );
      return new THREE.ExtrudeGeometry(s, {
        depth: 1.2,
        bevelEnabled: false,
        curveSegments: 24,
      })
        .translate(0, 0, -0.6)
        .rotateY(H);
    }

    // Ring-shaped flange: the middle is open so the water can enter.
    function flange() {
      const s = new THREE.Shape();
      s.absarc(0, 0, 1.7, 0, 2 * Math.PI, false);
      s.holes.push(new THREE.Path().absarc(0, 0, 1, 0, 2 * Math.PI, true));
      return new THREE.ExtrudeGeometry(s, {
        depth: 0.5,
        bevelEnabled: false,
        curveSegments: 24,
      })
        .translate(0, 0, -0.25)
        .rotateY(H);
    }

    // Frame
    add(g, framePlate(), [-7.6, 0, 0], Z, steel);
    add(g, B(1.2, 18, 9), [7.6, 0, 0], Z, steel);
    add(g, B(31, 0.8, 9.6), [3.9, -10.2, 0], Z, steel);
    add(g, B(1.6, 0.8, 6), [-7.6, -9.4, 0], Z, steel);
    add(g, B(1.4, 20.4, 2.6), [15.4, 0.4, 0], Z, steel);
    add(g, X(0.45, 0.45, 23, 16), [3.9, 9.6, 0], Z, steel);
    add(g, X(0.35, 0.35, 23, 12), [3.9, -8.2, 0], Z, steel);

    for (const x of [-7.6, 7.6])
      for (const y of [9.6, -8.2])
        add(g, B(1.2, 1.4, 1.4), [x, y, 0], Z, steel);

    // Tightening bolts
    for (const y of [8, 0, -8]) {
      for (const z of [-4.1, 4.1]) {
        add(g, X(0.28, 0.28, 17.6, 10), [0, y, z], Z, steel);
        add(g, X(0.5, 0.5, 0.5, 6), [-8.5, y, z], Z, ink);
        add(g, X(0.5, 0.5, 0.5, 6), [8.5, y, z], Z, ink);
      }
    }

    // Plate pack
    for (let i = 0; i < NP; i++) {
      const x = X0 + i,
        flip = i % 2 ? -1 : 1;
      add(g, B(0.1, 2 * PH, 2 * PW), [x, 0, 0], Z, cyan, ghost);

      for (const y of [1, -1])
        for (const z of [1, -1])
          add(g, T(1, 0.07, 24), [x, y * PY, z * PZ], [0, H, 0], sky);

      add(g, B(0.3, 1.95, 0.7), [x, 8.175, 0], Z, steel);
      add(g, B(0.3, 0.65, 0.7), [x, -7.525, 0], Z, steel);

      const P = [];
      for (let y = -4.4; y <= 4.45; y += 0.55) {
        P.push(
          V(0, y, -3.1),
          V(0, y + flip * 0.5, 0),
          V(0, y + flip * 0.5, 0),
          V(0, y, 3.1),
        );
      }

      P.push(
        V(0, -6.9, -3.5),
        V(0, -6.9, 3.5),
        V(0, -6.9, 3.5),
        V(0, 6.9, 3.5),
        V(0, 6.9, 3.5),
        V(0, 6.9, -3.5),
        V(0, 6.9, -3.5),
        V(0, -6.9, -3.5),
      );

      const pattern = segs(P, steel);
      pattern.position.x = x + 0.07;
      g.add(pattern);
    }

    // Connections and temperature sensors
    const sensors = [];

    for (const k of PORTS) {
      const y = k.sy * PY,
        z = k.sz * PZ;
      const mat = new THREE.MeshBasicMaterial({
        color: k.hot ? HOT : COLD,
      });

      // Open-ended pipe running through the fixed frame plate.
      add(
        g,
        new THREE.CylinderGeometry(1, 1, 5.6, 24, 1, true).rotateZ(H),
        [-9.8, y, z],
        Z,
        cyan,
        new THREE.MeshBasicMaterial({
          color: cyan,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      add(g, flange(), [-12.4, y, z], Z, sky);

      for (let j = 0; j < 4; j++) {
        const a = j * H + H / 2;
        add(
          g,
          X(0.14, 0.14, 0.8, 6),
          [-12.4, y + Math.cos(a) * 1.35, z + Math.sin(a) * 1.35],
          Z,
          steel,
        );
      }

      add(g, C(0.08, 0.08, 0.6, 8), [-9.6, y + k.sy * 1.3, z], Z, steel);

      add(g, B(0.6, 0.6, 0.6), [-9.6, y + k.sy * 1.9, z], Z, ink, mat);

      sensors.push(mat);
    }

    // Gaskets: around every connection, the gaps that are NOT fed by that
    // water are sealed by a short tube so the channel runs straight through.
    // The fed gaps are left open, which is how the water gets in and out.
    for (const k of PORTS) {
      for (let gap = 0; gap < NC; gap++) {
        if ((gap % 2 === 0) === k.hot) continue;
        add(
          g,
          new THREE.CylinderGeometry(1, 1, 0.9, 20, 1, true).rotateZ(H),
          [X0 + gap + 0.5, k.sy * PY, k.sz * PZ],
          Z,
          steel,
          new THREE.MeshBasicMaterial({
            color: steel,
            transparent: true,
            opacity: 0.4,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
        );
      }
    }

    // Water droplets, drawn the same way as in the shell and tube exchanger.
    function drop(size) {
      const m = new THREE.MeshBasicMaterial();
      const o = add(g, new THREE.SphereGeometry(size, 10, 8), Z, Z, ink, m);
      o.children[0].visible = false;
      return { o, m };
    }

    const N = NC * PER;
    const drops = [];
    for (let i = 0; i < N; i++) {
      const gap = Math.floor(i / PER);
      const xc = X0 + gap + 0.5;
      const lead = xc - XN;
      const length = 2 * lead + CL;
      const hot = gap % 2 === 0;

      drops.push(
        Object.assign(drop(hot ? 0.3 : 0.23), {
          hot,
          xc,
          lead,
          length,
          lane: hash(i, 1) * 2 - 1,
          xo: (hash(i, 2) - 0.5) * 0.5,
          speed: 0.8 + 0.4 * hash(i, 3),
          d: hash(i, 4) * length,
        }),
      );
    }

    let flowRate = 1,
      lastT,
      clock = 0;

    function gauges(p) {
      const e = handover(p);
      temp(sensors[0].color, 1);
      temp(sensors[1].color, 1 - e);
      temp(sensors[2].color, 0);
      temp(sensors[3].color, e);
    }

    function flow(dt, p) {
      const f = 0.25 + 0.75 * p;
      const e = handover(p);

      for (let i = 0; i < N; i++) {
        const q = drops[i];
        const yIn = q.hot ? PY : -PY;
        const yOut = -yIn;
        const zPort = q.hot ? -PZ : PZ;

        q.d = (q.d + dt * 6 * f * q.speed) % q.length;

        let x,
          y,
          z,
          s = 0;

        if (q.d < q.lead) {
          x = XN + q.d;
          y = yIn;
          z = zPort;
        } else if (q.d < q.lead + CL) {
          // Inside the gap the water fans out from the inlet corner, flows
          // down across the whole plate in a zig-zag set by the corrugations
          // (opposite directions on the hot and cold sides), then gathers
          // again at the outlet corner on the same side.
          const u = (q.d - q.lead) / CL;
          const env = Math.pow(Math.sin(Math.PI * u), 0.6);
          x = q.xc + q.xo * env;
          y = yIn + (yOut - yIn) * u;
          z =
            zPort +
            (q.lane * 3 - zPort) * env +
            0.35 * env * (q.hot ? 1 : -1) * Math.sin(u * 28 + q.lane * 5);
          s = smooth(u);
        } else {
          x = q.xc - (q.d - q.lead - CL);
          y = yOut;
          z = zPort;
          s = 1;
        }

        q.o.position.set(x, y, z);
        temp(q.m.color, q.hot ? 1 - e * s : e * s);
      }
    }

    // The slider runs 0.5x to 2x; the animation maths uses 0 to 1.
    function norm() {
      return clip((flowRate - 0.5) / 1.5);
    }

    function setControl(param, value) {
      if (param === "flowRate") {
        const n = Number(value);
        if (Number.isFinite(n)) flowRate = Math.max(0.5, Math.min(2, n));
      }
    }

    function step(dt) {
      const p = norm();
      clock += dt;
      flow(dt, p);
      gauges(p);
    }

    // The viewer calls tick(t) with absolute time in seconds.
    function tick(t) {
      const dt =
        lastT === undefined ? 0 : Math.min(0.1, Math.max(0, t - lastT));
      lastT = t;
      step(dt);
    }

    step(0);

    return {
      g,
      fit: 1.3,
      labels: [
        ["1. Hot water in", () => V(-13, 7.2, -2.4)],
        ["2. Hot water out (cooled)", () => V(-13, -7.2, -2.4)],
        ["3. Cold water in", () => V(-13, -7.2, 2.4)],
        ["4. Cold water out (warmed)", () => V(-13, 7.2, 2.4)],
        ["Temperature sensor", () => V(-9.6, 8, -2.4)],
        ["Fixed frame plate", () => V(-7.6, 9.2, 4.5)],
        ["Plate pack (corrugated plates)", () => V(0, 7.4, 3.8)],
        ["Pressure plate (movable)", () => V(7.6, 9.2, 4.5)],
        ["Tightening bolts", () => V(0, 8, 4.4)],
        ["Carrying bar", () => V(11, 9.6, 0)],
        ["Guide bar", () => V(11, -8.2, 0)],
        ["Support column", () => V(15.4, 10.8, 0)],
        ["Baseplate", () => V(8, -10.6, 4.8)],
      ],
      set() {},
      setControl,
      tick,
    };
  }

  PowerEd.addItem("equipment", {
    id: "plate-heat-exchanger",
    name: "Plate Type Heat exchanger",
    title: "Plate Type Heat exchanger",
    controls: [
      {
        type: "slider",
        param: "flowRate",
        label: "Flow rate",
        min: 0.5,
        max: 2,
        step: 0.1,
        start: 1,
        unit: "x",
        decimals: 1,
      },
    ],
    principle:
      "A plate heat exchanger transfers heat between two fluids without allowing them to mix. Thin corrugated metal plates are pressed together in a frame, and gaskets send the hot and cold water through alternate gaps between the plates. Heat passes through the plates from the hotter water to the colder water. In this model, the two fluids flow in opposite directions.",
    more: "<p>The hot water enters through the upper connection and runs along the port channel through the plate pack. Gaskets seal the channel in every other gap, so the hot water is pushed into the open gaps, flows down across the plates and leaves through the lower connection on the same side. At the same time, the cold water enters through the lower connection on the opposite side and flows upward through the gaps in between. As the fluids pass each other, heat transfers through the plates. The hot water loses heat while the cold water gains heat, and they leave through separate outlets.</p><p>The corrugations on the plates increase the heat-transfer area and make the water turbulent, which improves heat transfer. Increasing the flow rate moves the water through the exchanger faster, so it spends less time exchanging heat and the outlet temperatures stay closer to the inlet temperatures. At a lower flow rate the water has more time to exchange heat.</p>",
    build: build,
  });
})();