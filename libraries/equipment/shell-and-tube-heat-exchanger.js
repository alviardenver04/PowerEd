// Equipment: shell and tube heat exchanger (one shell pass, one tube pass, counterflow).
(function () {
  const { H, Z, V, C, X, B, T, steel, ink, ghost, add, segs, dots, hash } =
    PowerEd.kit;
  const COLD = new THREE.Color("#2f8cff"),
    WARM = new THREE.Color("#ffc21a"),
    HOT = new THREE.Color("#ff3b2f");
  const temp = (c, t) =>
    t < 0.5
      ? c.copy(COLD).lerp(WARM, t * 2)
      : c.copy(WARM).lerp(HOT, t * 2 - 1);
  const clip = (v) => Math.max(0, Math.min(1, v));

  const MAX_BAFFLES = 8,
    START_BAFFLES = 4;
  const side = (i) => (i % 2 ? -1 : 1);

  function baffleXs(n) {
    if (n === 0) return [];
    if (n === 1) return [0];
    return Array.from({ length: n }, (_, i) => 6 - (i * 12) / (n - 1));
  }

  function route(xs) {
    const q = [
      [9, 10],
      [9, 5],
    ];
    if (!xs.length) {
      q.push([7, 2.6], [3, 1.3], [-3, -1.3], [-7, -2.6]);
    } else {
      q.push([(9 + xs[0]) / 2, 0]);
      xs.forEach((x, i) => {
        q.push([x, -3.5 * side(i)]);
        if (i < xs.length - 1) q.push([(x + xs[i + 1]) / 2, 0]);
      });
      q.push([-7.8, 0]);
    }
    q.push([-9, -5], [-9, -10]);
    return new THREE.CatmullRomCurve3(q.map(([x, y]) => V(x, y, 0)));
  }

  function build() {
    const g = new THREE.Group();
    g.rotation.y = 0.4;

    const skin = (o) =>
      new THREE.MeshBasicMaterial({
        color: steel,
        transparent: true,
        opacity: o,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

    // Cylindrical shell, cut open.
    add(
      g,
      new THREE.CylinderGeometry(5, 5, 24, 36, 1, true, H, Math.PI).rotateZ(H),
      Z,
      Z,
      ink,
      skin(0.22),
    );

    for (const s of [-1, 1]) {
      add(g, T(5.45, 0.2, 64), [12 * s, 0, 0], [0, H, 0], ink);
      add(g, X(5.3, 5.3, 0.4, 40), [12 * s, 0, 0], Z, steel, skin(0.15));
      add(g, X(5, 5, 3, 24), [13.7 * s, 0, 0], Z, steel, skin(0.12));
      add(g, T(5, 0.1, 64), [15.2 * s, 0, 0], [0, H, 0], ink);
      add(g, X(1.6, 1.6, 2.8, 20), [16.6 * s, 0, 0], Z, steel, skin(0.15));
      add(g, T(2, 0.18, 32), [18 * s, 0, 0], [0, H, 0], ink);
      add(g, C(1.5, 1.5, 4.5, 20), [9 * s, 7.1 * s, 0], Z, steel, skin(0.15));
      add(g, T(1.9, 0.18, 32), [9 * s, 9.3 * s, 0], [H, 0, 0], ink);
      add(g, B(1.2, 2.6, 6.5), [5.5 * s, -6.2, 0], Z, steel, skin(0.35));
      add(g, B(2.2, 0.4, 7.5), [5.5 * s, -7.7, 0], Z, steel);
    }

    // Baffle plates with openings for the tubes.
    const TY = [-3, -1, 1, 3],
      TZ = [-1.5, 1.5],
      tubes = [];
    for (const y of TY) for (const z of TZ) tubes.push([y, z]);

    function plate(s) {
      const R = 4.9,
        a0 = Math.asin(-1.8 / R),
        shape = new THREE.Shape();
      shape.absarc(0, 0, R, a0, Math.PI - a0, false);
      for (const [y, z] of tubes) {
        if (s * y > -1.2)
          shape.holes.push(
            new THREE.Path().absarc(z, s * y, 0.6, 0, 2 * Math.PI, true),
          );
      }
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.25,
        bevelEnabled: false,
        curveSegments: 16,
      }).rotateY(H);
      return s > 0 ? geo : geo.rotateX(Math.PI);
    }

    const baffleMeshes = [];
    for (let i = 0; i < MAX_BAFFLES; i++) {
      const mesh = add(g, plate(side(i)), [0, 0, 0], Z, ink, skin(0.5));
      mesh.visible = false;
      baffleMeshes.push(mesh);
    }

    // Round tubes, coloured according to the temperature inside.
    const pieces = [],
      SEG = 14;
    for (const [y, z] of tubes) {
      for (let i = 0; i < SEG; i++) {
        const x = -12 + (24 / SEG) * (i + 0.5);
        const m = new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        });
        const o = add(
          g,
          new THREE.CylinderGeometry(0.55, 0.55, 24 / SEG, 14, 1, true).rotateZ(
            H,
          ),
          [x, y, z],
          Z,
          ink,
          m,
        );
        o.children[0].visible = false;
        pieces.push({ m, x });
      }
    }

    // Cold fluid flows inside the tubes; hot fluid flows around them.
    function drop(size) {
      const m = new THREE.MeshBasicMaterial();
      const o = add(g, new THREE.SphereGeometry(size, 10, 8), Z, Z, ink, m);
      o.children[0].visible = false;
      return { o, m };
    }

    const cold = [],
      hot = [];
    tubes.forEach(([y, z], k) => {
      for (let j = 0; j < 10; j++)
        cold.push(Object.assign(drop(0.23), { y, z, u: (j + 0.13 * k) / 10 }));
    });
    for (let j = 0; j < 110; j++) {
      hot.push(
        Object.assign(drop(0.3), {
          u: (j + 0.5 * hash(j, 1)) / 110,
          dx: 0.7 * (hash(j, 3) - 0.5),
          dy: 0.7 * (hash(j, 4) - 0.5),
          z: [-3.1, 0, 3.1][j % 3],
        }),
      );
    }

    // Heat-transfer dots.
    const HN = 160,
      heat = dots(g, HN, WARM);
    heat.m.size = 0.5;

    const paths = Array.from({ length: MAX_BAFFLES + 1 }, (_, n) =>
      route(baffleXs(n)),
    );
    let baffleCount = START_BAFFLES,
      flowRate = 1,
      lastT,
      clock = 0;
    const at = V(0, 0, 0);

    function updateBaffles() {
      const xs = baffleXs(baffleCount);
      baffleMeshes.forEach((mesh, i) => {
        mesh.visible = i < baffleCount;
        if (i < baffleCount) mesh.position.x = xs[i];
      });
    }

    function setFlow(v) {
      const n = Number(v);
      if (Number.isFinite(n)) flowRate = Math.max(0.5, Math.min(2, n));
    }

    function setControl(param, value) {
      if (param === "flowRate") setFlow(value);
      if (param === "baffleCount") {
        baffleCount = Math.max(
          0,
          Math.min(MAX_BAFFLES, Math.round(value / 2) * 2),
        );
        updateBaffles();
      }
    }

    function step(dt) {
      const p = flowRate;
      clock += dt;

      const baffleFactor = baffleCount / MAX_BAFFLES;
      const speedFactor = 0.8 + 0.55 * baffleFactor;
      const heatFactor = 0.25 + 0.41 * baffleFactor;
      const speed = 1.6 + 4.4 * p;
      const gain = heatFactor * (1.2 - 0.4 * p);

      for (const q of pieces) {
        temp(q.m.color, gain * clip((q.x + 12) / 24));
      }

      for (const d of cold) {
        d.u = (d.u + (dt * speed) / 36) % 1;
        const x = -18 + 36 * d.u;
        const spread = 1 - clip((Math.abs(x) - 12) / 3);
        d.o.position.set(x, d.y * spread, d.z * spread);
        temp(d.m.color, gain * clip((x + 12) / 24));
      }

      const path = paths[baffleCount],
        length = path.getLength();
      for (const d of hot) {
        d.u = (d.u + (dt * speed * speedFactor) / length) % 1;
        path.getPointAt(d.u, at);
        d.o.position.set(
          at.x + d.dx,
          at.y + d.dy,
          d.z * (1 - 0.75 * clip((Math.abs(at.y) - 3.5) / 2)),
        );
        temp(d.m.color, 1 - gain * d.u);
      }

      // Clamp so we never write past the end of the position buffer.
      const n = Math.min(
        HN,
        Math.round((HN * heatFactor * (0.6 + 0.4 * p)) / 0.66),
      );
      for (let i = 0; i < n; i++) {
        const f = (clock * (0.5 + p) + hash(i, 7)) % 1;
        const [y, z] = tubes[i % 8],
          a = i * 2.4,
          r = 1.15 - 0.9 * f;
        heat.a.set(
          [-11 + 22 * hash(i, 8), y + r * Math.cos(a), z + r * Math.sin(a)],
          i * 3,
        );
      }
      heat.geo.setDrawRange(0, n);
      heat.geo.attributes.position.needsUpdate = true;
    }

    // The viewer calls tick(t) with absolute time in seconds only, so the
    // frame delta is computed here. (Slider values arrive via setControl.)
    function tick(t) {
      const dt =
        lastT === undefined ? 0 : Math.min(0.1, Math.max(0, t - lastT));
      lastT = t;
      step(dt);
    }

    updateBaffles();
    step(0);

    return {
      g,
      fit: 1.2,
      labels: [
        ["Hot fluid IN", () => V(9, 9.8, 0)],
        ["Cooled hot fluid OUT", () => V(-9, -9.8, 0)],
        ["Cold fluid IN", () => V(-18, 1.6, 0)],
        ["Warmed cold fluid OUT", () => V(18, 1.6, 0)],
        ["Cylindrical shell (cut open)", () => V(-3, 5, 0)],
        ["Tube (cold fluid inside)", () => V(4, 1, 2)],
        ["Baffle (turns the hot fluid)", () => V(6, 4.7, 1)],
        ["Tube sheet", () => V(12, -3.8, 3.6)],
        ["Channel head", () => V(-14, -3.8, 3.3)],
        ["Saddle support", () => V(5.5, -7, 3.3)],
      ],
      // Slider and stepper values are delivered by setControl(param, value).
      set() {},
      setControl,
      tick,
    };
  }

  PowerEd.addItem("equipment", {
    id: "shell-and-tube-heat-exchanger",
    name: "Shell and Tube Heat exchanger",
    title: "Shell and Tube Heat exchanger",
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
      {
        type: "stepper",
        param: "baffleCount",
        label: "Baffle count",
        min: 0,
        max: 8,
        step: 2,
        start: 4,
      },
    ],
    principle:
      "A shell-and-tube heat exchanger transfers heat between two fluids without allowing them to mix. One fluid flows inside the tubes while the other flows around the tubes inside the shell. Heat passes through the tube walls from the hotter fluid to the colder fluid. In this model, the two fluids flow in opposite directions.",
    more: "<p>The cold fluid enters the tube side and flows through the tubes toward the opposite end. At the same time, the hot fluid enters the shell side and flows around the outside of the tubes. As the fluids pass each other, heat transfers through the tube walls. The hot fluid loses heat while the cold fluid gains heat, and they leave through separate outlets.</p><p>Baffles are installed inside the shell to guide the hot fluid across the tube bundle. They prevent the hot fluid from taking a direct path and make it change direction as it moves through the exchanger. Increasing the number of baffles creates a more winding flow path and increases contact between the shell-side fluid and the tubes. However, additional baffles also increase flow resistance and pressure drop.</p>",
    build: build,
  });
})();