// Equipment: gasketed plate heat exchanger. Hot and cold water flow in alternate gaps between the plates (counter-flow).
// This file registers ONE item. To make another, copy templates/item.template.js, not this file.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, ink, ghost, add, segs, dots, hash } = PowerEd.kit;

  // Layout: the plates stand across x and are stacked along x. All four connections are on the fixed frame plate (left side).
  const NP = 13, NC = NP - 1;                              // number of plates, number of gaps between them
  const X0 = -6;                                           // x of the first plate (plates are 1 apart)
  const PH = 7.2, PW = 3.8;                                // plate half height (y) and half width (z)
  const PY = 5.5, PZ = 2.4;                                // port position on the plate: up/down and sideways
  const XN = -13;                                          // where the water enters, outside the connection flange
  const CL = 12;                                           // length of the path across one plate
  const PER = 14;                                          // water droplets per gap
  const PI2 = Math.PI * 2;

  // Connections on the fixed plate: sy = up (+1) or down (-1), sz = side. Hot is on the -z side, cold on the +z side.
  const PORTS = [
    { sy: 1, sz: -1, hot: true },     // 0  hot water in (top)
    { sy: -1, sz: -1, hot: true },    // 1  hot water out (bottom)
    { sy: -1, sz: 1, hot: false },    // 2  cold water in (bottom)
    { sy: 1, sz: 1, hot: false }      // 3  cold water out (top)
  ];

  // Temperature colours, the same everywhere in the drawing: 0 = cold (blue), 1 = hot (orange)
  const COLD = sky.clone(), HOT = new THREE.Color('#ff7a45');
  const temp = (out, t) => out.copy(COLD).lerp(HOT, t);
  const smooth = x => x * x * (3 - 2 * x);
  // Share of the temperature difference that is handed over: more when the water goes slowly
  const handover = p => .8 - .45 * p;

  function build() {
    const g = new THREE.Group();
    g.rotation.y = .75;
    g.position.set(-2, -.5, 0);

    // ---- Frame: fixed plate, pressure plate, bars, column and base
    add(g, B(1.2, 18, 9), [-7.6, 0, 0], Z, steel);                    // fixed frame plate
    add(g, B(1.2, 18, 9), [7.6, 0, 0], Z, steel);                     // pressure plate (movable)
    add(g, B(31, .8, 9.6), [3.9, -10.2, 0], Z, steel);                // baseplate
    add(g, B(1.6, .8, 6), [-7.6, -9.4, 0], Z, steel);                 // foot of the fixed plate
    add(g, B(1.4, 20.4, 2.6), [15.4, .4, 0], Z, steel);               // support column
    add(g, X(.45, .45, 23, 16), [3.9, 9.6, 0], Z, steel);             // carrying bar
    add(g, X(.35, .35, 23, 12), [3.9, -8.2, 0], Z, steel);            // guide bar
    for (const x of [-7.6, 7.6]) for (const y of [9.6, -8.2]) add(g, B(1.2, 1.4, 1.4), [x, y, 0], Z, steel);   // plates ride on the bars

    // ---- Tightening bolts: six long bolts squeeze the pack, each with a hexagonal nut at both ends
    for (const y of [8, 0, -8]) for (const z of [-4.1, 4.1]) {
      add(g, X(.28, .28, 17.6, 10), [0, y, z], Z, steel);
      add(g, X(.5, .5, .5, 6), [-8.5, y, z], Z, ink);
      add(g, X(.5, .5, .5, 6), [8.5, y, z], Z, ink);
    }

    // ---- Plate pack: thin plates, each with four port rings, a gasket line, a chevron pattern and hangers
    for (let i = 0; i < NP; i++) {
      const x = X0 + i, flip = i % 2 ? -1 : 1;                        // the pattern is flipped on every second plate
      add(g, B(.1, 2 * PH, 2 * PW), [x, 0, 0], Z, cyan, ghost);
      for (const sy of [1, -1]) for (const sz of [1, -1]) add(g, T(1, .07, 24), [x, sy * PY, sz * PZ], [0, H, 0], sky);
      add(g, B(.3, 1.95, .7), [x, 8.175, 0], Z, steel);               // hanger on the carrying bar
      add(g, B(.3, .65, .7), [x, -7.525, 0], Z, steel);               // tab on the guide bar

      const P = [];
      for (let y = -4.4; y <= 4.45; y += .55) P.push(V(0, y, -3.1), V(0, y + flip * .5, 0), V(0, y + flip * .5, 0), V(0, y, 3.1));   // chevrons
      P.push(V(0, -6.9, -3.5), V(0, -6.9, 3.5), V(0, -6.9, 3.5), V(0, 6.9, 3.5), V(0, 6.9, 3.5), V(0, 6.9, -3.5), V(0, 6.9, -3.5), V(0, -6.9, -3.5));   // gasket
      const pattern = segs(P, steel);
      pattern.position.x = x + .07;
      g.add(pattern);
    }

    // ---- Connections: four nozzles with flanges and bolts, each with a small temperature sensor
    const sensors = [];
    for (const k of PORTS) {
      const y = k.sy * PY, z = k.sz * PZ, mat = new THREE.MeshBasicMaterial({ color: k.hot ? HOT : COLD });
      add(g, X(1, 1, 4.4, 24), [-10.4, y, z], Z, cyan, ghost);        // nozzle
      add(g, X(1.7, 1.7, .5, 24), [-12.4, y, z], Z, sky);             // flange
      for (let j = 0; j < 4; j++) {
        const a = j * H + H / 2;
        add(g, X(.14, .14, .8, 6), [-12.4, y + Math.cos(a) * 1.35, z + Math.sin(a) * 1.35], Z, steel);   // flange bolts
      }
      add(g, C(.08, .08, .6, 8), [-9.6, y + k.sy * 1.3, z], Z, steel);                // sensor stem
      add(g, B(.6, .6, .6), [-9.6, y + k.sy * 1.9, z], Z, ink, mat);                  // sensor head, coloured by temperature
      sensors.push(mat);
    }

    // ---- Water: droplets that follow the gaps. Even gaps carry hot water, odd gaps carry cold water.
    // Path of one droplet: along the port to its gap, across the plate (hot downwards, cold upwards), back out along the other port.
    const N = NC * PER, drops = [], water = dots(g, N, ink), colours = new Float32Array(N * 3), tint = new THREE.Color();
    water.geo.setAttribute('color', new THREE.BufferAttribute(colours, 3));
    water.m.vertexColors = true;
    water.m.color.setRGB(1, 1, 1);
    water.m.size = .8;
    for (let i = 0; i < N; i++) {
      const gap = Math.floor(i / PER), xc = X0 + gap + .5, lead = xc - XN, length = 2 * lead + CL;
      drops.push({
        hot: gap % 2 === 0, xc, lead, length,
        lane: hash(i, 1) * 2 - 1,                                     // sideways track across the plate
        xo: (hash(i, 2) - .5) * .5,                                   // position across the gap
        speed: .8 + .4 * hash(i, 3),
        d: hash(i, 4) * length                                        // distance travelled along the path
      });
    }

    function gauges(p) {
      const e = handover(p);
      temp(sensors[0].color, 1);                                      // hot in: always hot
      temp(sensors[1].color, 1 - e);                                  // hot out: cooled
      temp(sensors[2].color, 0);                                      // cold in: always cold
      temp(sensors[3].color, e);                                      // cold out: warmed
    }

    function flow(dt, p) {
      const f = .25 + .75 * p, e = handover(p);
      for (let i = 0; i < N; i++) {
        const q = drops[i], yIn = q.hot ? PY : -PY, yOut = -yIn, zPort = q.hot ? -PZ : PZ;
        q.d = (q.d + dt * 6 * f * q.speed) % q.length;
        let x, y, z, s = 0;                                           // s: how far the heat exchange has gone (0 to 1)
        if (q.d < q.lead) {                                           // in along the inlet port
          x = XN + q.d; y = yIn; z = zPort;
        } else if (q.d < q.lead + CL) {                               // across the plate
          const u = (q.d - q.lead) / CL;
          x = q.xc + q.xo;
          y = yIn + (yOut - yIn) * u;
          z = zPort + (q.lane * 3 - zPort) * Math.pow(Math.sin(Math.PI * u), .6) + .2 * Math.sin(u * 30 + i);
          s = smooth(u);
        } else {                                                      // out along the outlet port
          x = q.xc - (q.d - q.lead - CL); y = yOut; z = zPort; s = 1;
        }
        water.a[3 * i] = x; water.a[3 * i + 1] = y; water.a[3 * i + 2] = z;
        temp(tint, q.hot ? 1 - e * s : e * s);
        colours[3 * i] = tint.r; colours[3 * i + 1] = tint.g; colours[3 * i + 2] = tint.b;
      }
      water.geo.attributes.position.needsUpdate = true;
      water.geo.attributes.color.needsUpdate = true;
    }

    function set(p) { gauges(p); }
    function tick(t, dt, p) { flow(dt, p); gauges(p); }
    set(.6); tick(0, 0, .6);

    return {
      g, fit: 1.3,
      labels: [
        ['1. Hot water in', () => V(-13, 7.2, -2.4)],
        ['2. Hot water out (cooled)', () => V(-13, -7.2, -2.4)],
        ['3. Cold water in', () => V(-13, -7.2, 2.4)],
        ['4. Cold water out (warmed)', () => V(-13, 7.2, 2.4)],
        ['Fixed frame plate', () => V(-7.6, 9.2, 4.5)],
        ['Plate pack (corrugated plates)', () => V(0, 7.4, 3.8)],
        ['Pressure plate (movable)', () => V(7.6, 9.2, 4.5)],
        ['Tightening bolts', () => V(0, 8, 4.4)],
        ['Carrying bar', () => V(11, 9.6, 0)],
        ['Guide bar', () => V(11, -8.2, 0)],
        ['Support column', () => V(15.4, 10.8, 0)],
        ['Baseplate', () => V(8, -10.6, 4.8)]
      ],
      set, tick
    };
  }

  PowerEd.addItem('equipment', {
    id: 'plate-heat-exchanger',
    name: 'Plate Type Heat exchanger',
    title: 'Plate Type Heat exchanger',
    controls: [{ type: 'sweep', label: 'Flow rate', start: .6, read: p => Math.round(p * 100) + ' %' }],
    principle: 'A plate heat exchanger moves heat from hot water to cold water without letting them mix. A stack of thin, ridged metal plates is squeezed together in a frame. Gaskets make every second gap carry hot water and the others carry cold water, so each plate has hot water on one side and cold water on the other. Heat passes straight through the thin metal, so the hot water cools down and the cold water warms up. The ridges stir the water and give it a large area to touch, which makes the exchange fast in a small space.',
    more: '<h4>Reading the colours</h4><p><b>Orange is hot, blue is cold.</b> The droplets change colour as they give or take heat. The four small boxes on the connections show the temperature of the water going in and out.</p><h4>Follow the hot water</h4><ol><li><b>Hot in.</b> Hot water enters at the top connection of the fixed frame plate and runs along the stack through the holes in the plates.</li><li><b>Into the gaps.</b> Gaskets let it flow into every second gap and keep it out of the others.</li><li><b>Across the plate.</b> It spreads over the ridged plate and flows downward. Heat leaves through the metal, so the droplets change from orange towards blue.</li><li><b>Hot out.</b> The cooled water collects at the bottom holes and leaves through the lower connection.</li></ol><p>The cold water does the opposite. It enters at the bottom on the other side and flows upward in the gaps between, taking up heat and turning from blue towards orange. Because the two streams move in opposite directions (counter-flow), the cold water leaves almost as warm as the incoming hot water.</p><h4>What the slider does</h4><p>A higher flow rate sends the water through faster. Each droplet then spends less time against the plates, so it gives or takes less heat, and the outlet colours stay closer to the inlet colours. At low flow the water has time to change temperature much more. Adding plates moves more heat, and opening the frame with the bolts allows plates to be added or cleaned. The motion is drawn much slower than in real life.</p>',
    build: build
  });
})();