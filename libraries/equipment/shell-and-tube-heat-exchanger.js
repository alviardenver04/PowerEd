// Equipment: shell and tube heat exchanger (one shell pass, one tube pass, counterflow).
// This file registers ONE item. To make another, copy templates/item.template.js, not this file.
(function () {
  const { H, Z, V, C, X, B, T, steel, ink, ghost, add, segs, dots, hash } = PowerEd.kit;

  // Temperature colours: 0 = cold (blue), 0.5 = warm (yellow), 1 = hot (red)
  const COLD = new THREE.Color('#2f8cff'), WARM = new THREE.Color('#ffc21a'), HOT = new THREE.Color('#ff3b2f');
  const temp = (c, t) => t < .5 ? c.copy(COLD).lerp(WARM, t * 2) : c.copy(WARM).lerp(HOT, t * 2 - 1);
  const clip = v => Math.max(0, Math.min(1, v));

  // The three baffle choices: where the half-walls are, how fast the hot fluid sweeps, how much heat gets across
  const LAYOUT = {
    none: { x: [], speed: .8, heat: .25 },
    few: { x: [6, 2, -2, -6], speed: 1, heat: .48 },
    many: { x: [6, 4, 2, 0, -2, -4, -6], speed: 1.35, heat: .66 }
  };
  const side = i => i % 2 ? -1 : 1;                       // 1 = wall hangs from the top, -1 = stands on the bottom

  // the path of the hot fluid: in at the top right, out at the bottom left
  function route(xs) {
    const q = [[9, 10], [9, 5]];
    if (!xs.length) q.push([7, 2.6], [3, 1.3], [-3, -1.3], [-7, -2.6]);       // no walls: it takes a short cut
    else {
      q.push([(9 + xs[0]) / 2, 0]);
      xs.forEach((x, i) => { q.push([x, -3.5 * side(i)]); if (i < xs.length - 1) q.push([(x + xs[i + 1]) / 2, 0]); });
      q.push([-7.8, 0]);
    }
    q.push([-9, -5], [-9, -10]);
    return new THREE.CatmullRomCurve3(q.map(([x, y]) => V(x, y, 0)));
  }

  function build() {
    const g = new THREE.Group();
    g.rotation.y = .4;                                    // turned a little so the round shape shows

    // ---- Cylindrical shell, cut open: the back half is kept and the front half removed
    const skin = o => new THREE.MeshBasicMaterial({ color: steel, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
    add(g, new THREE.CylinderGeometry(5, 5, 24, 36, 1, true, H, Math.PI).rotateZ(H), Z, Z, ink, skin(.22));
    for (const s of [-1, 1]) {
      add(g, T(5.45, .2, 64), [12 * s, 0, 0], [0, H, 0], ink);                                  // girth flange
      add(g, X(5.3, 5.3, .4, 40), [12 * s, 0, 0], Z, steel, skin(.15));                         // tube sheet
      add(g, X(5, 5, 3, 24), [13.7 * s, 0, 0], Z, steel, skin(.12));                            // channel head
      add(g, T(5, .1, 64), [15.2 * s, 0, 0], [0, H, 0], ink);
      add(g, X(1.6, 1.6, 2.8, 20), [16.6 * s, 0, 0], Z, steel, skin(.15));                      // tube nozzle
      add(g, T(2, .18, 32), [18 * s, 0, 0], [0, H, 0], ink);
      add(g, C(1.5, 1.5, 4.5, 20), [9 * s, 7.1 * s, 0], Z, steel, skin(.15));                   // shell nozzle
      add(g, T(1.9, .18, 32), [9 * s, 9.3 * s, 0], [H, 0, 0], ink);
      add(g, B(1.2, 2.6, 6.5), [5.5 * s, -6.2, 0], Z, steel, skin(.35));                        // saddle
      add(g, B(2.2, .4, 7.5), [5.5 * s, -7.7, 0], Z, steel);
    }

    // ---- Baffles: round plates with one side cut off, drilled so the tubes pass through
    const TY = [-3, -1, 1, 3], TZ = [-1.5, 1.5], tubes = [];
    for (const y of TY) for (const z of TZ) tubes.push([y, z]);
    function plate(s) {
      const R = 4.9, a0 = Math.asin(-1.8 / R), shape = new THREE.Shape();
      shape.absarc(0, 0, R, a0, Math.PI - a0, false);
      for (const [y, z] of tubes) if (s * y > -1.2) shape.holes.push(new THREE.Path().absarc(z, s * y, .6, 0, 2 * Math.PI, true));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: .25, bevelEnabled: false, curveSegments: 16 }).rotateY(H);
      return s > 0 ? geo : geo.rotateX(Math.PI);
    }
    const walls = {};
    for (const key of ['few', 'many']) {
      walls[key] = new THREE.Group(); g.add(walls[key]);
      LAYOUT[key].x.forEach((x, i) => add(walls[key], plate(side(i)), [x, 0, 0], Z, ink, skin(.5)));
    }

    // ---- Round tubes, coloured along their length by the temperature inside
    const pieces = [], SEG = 14;
    for (const [y, z] of tubes) for (let i = 0; i < SEG; i++) {
      const x = -12 + 24 / SEG * (i + .5), m = new THREE.MeshBasicMaterial({ transparent: true, opacity: .42, depthWrite: false });
      const o = add(g, new THREE.CylinderGeometry(.55, .55, 24 / SEG, 14, 1, true).rotateZ(H), [x, y, z], Z, ink, m);
      o.children[0].visible = false;
      pieces.push({ m, x });
    }

    // ---- Fluids: round droplets. Cold fluid runs inside the tubes, hot fluid runs around them.
    function drop(size) {
      const m = new THREE.MeshBasicMaterial(), o = add(g, new THREE.SphereGeometry(size, 10, 8), Z, Z, ink, m);
      o.children[0].visible = false;
      return { o, m };
    }
    const cold = [], hot = [];
    tubes.forEach(([y, z], k) => { for (let j = 0; j < 10; j++) cold.push(Object.assign(drop(.23), { y, z, u: (j + .13 * k) / 10 })); });
    for (let j = 0; j < 110; j++) hot.push(Object.assign(drop(.3), { u: (j + .5 * hash(j, 1)) / 110, dx: .7 * (hash(j, 3) - .5), dy: .7 * (hash(j, 4) - .5), z: [-3.1, 0, 3.1][j % 3] }));

    // ---- Heat: small dots push into each tube from above and below. More dots means more heat crossing.
    const HN = 160, heat = dots(g, HN, WARM);
    heat.m.size = .5;

    const paths = { none: route(LAYOUT.none.x), few: route(LAYOUT.few.x), many: route(LAYOUT.many.x) };
    let baffles = true, many = false, key = 'few', clock = 0;
    const at = V(0, 0, 0);
    function setControl(name, value) {
      if (name === 'baffles') baffles = !!value;
      if (name === 'many') many = !!value;
      key = !baffles ? 'none' : many ? 'many' : 'few';
      walls.few.visible = key === 'few'; walls.many.visible = key === 'many';
    }
    function tick(t, dt, p) {
      clock += dt;
      const L = LAYOUT[key], speed = 1.6 + 4.4 * p;
      const gain = L.heat * (1.2 - .4 * p);              // share of the temperature difference that crosses over

      for (const q of pieces) temp(q.m.color, gain * clip((q.x + 12) / 24));
      for (const d of cold) {
        d.u = (d.u + dt * speed / 36) % 1;
        const x = -18 + 36 * d.u, spread = 1 - clip((Math.abs(x) - 12) / 3);         // fans out in the heads
        d.o.position.set(x, d.y * spread, d.z * spread);
        temp(d.m.color, gain * clip((x + 12) / 24));
      }
      const path = paths[key], length = path.getLength();
      for (const d of hot) {
        d.u = (d.u + dt * speed * L.speed / length) % 1;
        path.getPointAt(d.u, at);
        d.o.position.set(at.x + d.dx, at.y + d.dy, d.z * (1 - .75 * clip((Math.abs(at.y) - 3.5) / 2)));   // narrows into the nozzles
        temp(d.m.color, 1 - gain * d.u);
      }
      const n = Math.round(HN * L.heat * (.6 + .4 * p) / .66);
      for (let i = 0; i < n; i++) {
        const f = (clock * (.5 + p) + hash(i, 7)) % 1, [y, z] = tubes[i % 8], a = i * 2.4, r = 1.15 - .9 * f;
        heat.a.set([-11 + 22 * hash(i, 8), y + r * Math.cos(a), z + r * Math.sin(a)], i * 3);
      }
      heat.geo.setDrawRange(0, Math.min(n, HN)); heat.geo.attributes.position.needsUpdate = true;
    }
    setControl('baffles', true); tick(0, 0, .5);

    return {
      g, fit: 1.2,
      labels: [
        ['Hot fluid IN', () => V(9, 9.8, 0)],
        ['Cooled hot fluid OUT', () => V(-9, -9.8, 0)],
        ['Cold fluid IN', () => V(-18, 1.6, 0)],
        ['Warmed cold fluid OUT', () => V(18, 1.6, 0)],
        ['Cylindrical shell (cut open)', () => V(-3, 5, 0)],
        ['Tube (cold fluid inside)', () => V(4, 1, 2)],
        ['Baffle (turns the hot fluid)', () => V(6, 4.7, 1)],
        ['Tube sheet', () => V(12, -3.8, 3.6)],
        ['Channel head', () => V(-14, -3.8, 3.3)],
        ['Saddle support', () => V(5.5, -7, 3.3)]
      ],
      set(p) { },
      setControl, tick
    };
  }

  PowerEd.addItem('equipment', {
    id: 'shell-and-tube-heat-exchanger',
    name: 'Shell and Tube Heat exchanger',
    title: 'Shell and Tube Heat exchanger',
    controls: [{ type: 'sweep', label: 'Flow rate', start: .5, read: p => Math.round(p * 100) + ' %' },
      { type: 'toggle', label: 'Baffles', param: 'baffles', start: true },
      { type: 'toggle', label: 'More baffles', param: 'many', start: false }],
    principle: 'This exchanger moves heat from a hot fluid to a cold one without mixing them. The cold fluid flows inside a bundle of thin tubes. The hot fluid flows around the outside of the tubes, inside a large casing called the shell. Heat passes through the metal tube walls from the hot side to the cold side. Walls called baffles make the hot fluid zigzag across the tubes, so it touches them again and again. The two fluids travel in opposite directions, which keeps a temperature difference along the whole length.',
    more: '<h4>Reading the drawing</h4><p><b>Red is hot, yellow is warm, blue is cold.</b> Large drops are the hot fluid, small drops are the cold fluid inside the tubes, and the tiny yellow dots are heat crossing the tube walls.</p><h4>Try the baffles</h4><ol><li><b>Baffles off.</b> The hot fluid takes a short cut from inlet to outlet. Large parts of the tubes are missed, so little heat crosses.</li><li><b>Baffles on.</b> The hot fluid must zigzag across the tubes, so more heat crosses.</li><li><b>More baffles.</b> The zigzags get tighter and the flow faster, so still more heat crosses. In a real exchanger this also needs more pumping power.</li></ol><p>Watch the colour of the cold drops as they leave on the right: the further from blue, the more heat they picked up. The drawing is simplified to show only eight large tubes, and the amounts of heat are for illustration only.</p>',
    build: build
  });
})();