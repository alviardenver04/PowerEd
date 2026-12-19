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
    segs,
    dots,
    hash,
  } = PowerEd.kit;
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
  const PI2 = Math.PI * 2;
  const PORTS = [
    { sy: 1, sz: -1, hot: true },
    { sy: -1, sz: -1, hot: true },
    { sy: -1, sz: 1, hot: false },
    { sy: 1, sz: 1, hot: false },
  ];
  const COLD = sky.clone(),
    HOT = new THREE.Color("#ff7a45");
  const temp = (out, t) => out.copy(COLD).lerp(HOT, t);
  const smooth = (x) => x * x * (3 - 2 * x);
  const handover = (p) => 0.8 - 0.45 * p;

  function build() {
    const g = new THREE.Group();
    g.rotation.y = 0.75;
    g.position.set(-2, -0.5, 0);

    // Frame
    add(g, B(1.2, 18, 9), [-7.6, 0, 0], Z, steel);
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

      add(g, X(1, 1, 4.4, 24), [-10.4, y, z], Z, cyan, ghost);
      add(g, X(1.7, 1.7, 0.5, 24), [-12.4, y, z], Z, sky);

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

    // Water particles
    const N = NC * PER;
    const drops = [];
    const water = dots(g, N, ink);
    const colours = new Float32Array(N * 3);
    const tint = new THREE.Color();

    water.geo.setAttribute("color", new THREE.BufferAttribute(colours, 3));
    water.m.vertexColors = true;
    water.m.color.setRGB(1, 1, 1);
    water.m.size = 0.8;

    let flowMeter = null;

    for (let i = 0; i < N; i++) {
      const gap = Math.floor(i / PER);
      const xc = X0 + gap + 0.5;
      const lead = xc - XN;
      const length = 2 * lead + CL;

      drops.push({
        hot: gap % 2 === 0,
        xc,
        lead,
        length,
        lane: hash(i, 1) * 2 - 1,
        xo: (hash(i, 2) - 0.5) * 0.5,
        speed: 0.8 + 0.4 * hash(i, 3),
        d: hash(i, 4) * length,
      });
    }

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
          const u = (q.d - q.lead) / CL;
          x = q.xc + q.xo;
          y = yIn + (yOut - yIn) * u;
          z =
            zPort +
            (q.lane * 3 - zPort) * Math.pow(Math.sin(Math.PI * u), 0.6) +
            0.2 * Math.sin(u * 30 + i);
          s = smooth(u);
        } else {
          x = q.xc - (q.d - q.lead - CL);
          y = yOut;
          z = zPort;
          s = 1;
        }

        water.a[3 * i] = x;
        water.a[3 * i + 1] = y;
        water.a[3 * i + 2] = z;

        temp(tint, q.hot ? 1 - e * s : e * s);

        colours[3 * i] = tint.r;
        colours[3 * i + 1] = tint.g;
        colours[3 * i + 2] = tint.b;
      }

      water.geo.attributes.position.needsUpdate = true;
      water.geo.attributes.color.needsUpdate = true;
    }

    function set(p) {
      gauges(p);
    }

    function setControl(name, v) {
      if (name === "showFlow") water.m.visible = v;
      else if (name === "flowMeter") flowMeter = v;
    }

    function tick(t, dt, p) {
      flow(dt, p);
      gauges(p);

      if (flowMeter) {
        const rate = Math.round(p * 100);
        flowMeter.render(rate, rate + " %", p < 0.2 ? "warn" : "ok");
      }
    }

    set(0.6);
    tick(0, 0, 0.6);

    return {
      g,
      fit: 1.3,
      labels: [
        ["1. Hot water in", () => V(-13, 7.2, -2.4)],
        ["2. Hot water out (cooled)", () => V(-13, -7.2, -2.4)],
        ["3. Cold water in", () => V(-13, -7.2, 2.4)],
        ["4. Cold water out (warmed)", () => V(-13, 7.2, 2.4)],
        ["Fixed frame plate", () => V(-7.6, 9.2, 4.5)],
        ["Plate pack (corrugated plates)", () => V(0, 7.4, 3.8)],
        ["Pressure plate (movable)", () => V(7.6, 9.2, 4.5)],
        ["Tightening bolts", () => V(0, 8, 4.4)],
        ["Carrying bar", () => V(11, 9.6, 0)],
        ["Guide bar", () => V(11, -8.2, 0)],
        ["Support column", () => V(15.4, 10.8, 0)],
        ["Baseplate", () => V(8, -10.6, 4.8)],
      ],
      set,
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
        type: "sweep",
        label: "Flow rate",
        start: 0.6,
        read: (p) => Math.round(p * 100) + " %",
      },
      {
        type: "switch",
        label: "Show water flow",
        param: "showFlow",
        start: true,
        hint: "Show or hide the moving water particles.",
      },
      {
        type: "meter",
        label: "Flow rate",
        param: "flowMeter",
        min: 0,
        max: 100,
      },
    ],
    principle:
      "A plate heat exchanger transfers heat from hot water to cold water without mixing the two streams. Thin corrugated metal plates are compressed together in a frame. Gaskets direct hot and cold water through alternate gaps. Heat passes through the plates, cooling the hot water and warming the cold water. The corrugations increase the heat-transfer area and promote turbulence.",
    more: "<h4>Reading the colours</h4><p><b>Orange is hot, blue is cold.</b> The droplets change colour as they exchange heat. The four small boxes on the connections show the temperature of the water entering and leaving the exchanger.</p><h4>Follow the hot water</h4><ol><li><b>Hot in.</b> Hot water enters through the upper connection of the fixed frame plate.</li><li><b>Into the gaps.</b> Gaskets direct it into alternate gaps between the plates.</li><li><b>Across the plates.</b> Water flows downward and transfers heat through the metal plates.</li><li><b>Hot out.</b> The cooled water collects at the lower connection and exits the exchanger.</li></ol><p>The cold water enters at the bottom on the opposite side and flows upward through alternate gaps. It absorbs heat and leaves warmer. The two streams move in opposite directions, which is called counter-flow.</p><h4>What the slider does</h4><p>A higher flow rate moves water through the exchanger faster. Each droplet spends less time exchanging heat, so the outlet temperature stays closer to the inlet temperature. At lower flow rates, the water has more time to exchange heat. The animation is intentionally slower than real operation.</p><h4>Controls</h4><p>Use the flow-rate sweep to change the water flow speed. The live meter displays the selected flow rate. Turn off Show Water Flow to hide the moving particles while keeping the temperature-colour indication.</p>",
    build,
  });
})();
