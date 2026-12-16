// Valve: globe valve (a vertical plug/disc throttles flow through a horizontal seat along an S-shaped path).
(function () {
  const { H, Z, V, C, X, B, T, col, cyan, sky, steel, volt, ink, add, segs, dots, hash } = PowerEd.kit;

  function build() {
    const g = new THREE.Group();
    const plugGroup = new THREE.Group();
    const turnGroup = new THREE.Group();
    g.add(plugGroup, turnGroup);
    g.rotation.set(.24, .52, 0);
    g.position.set(0, -3.4, 0);

    const Rb = 2.6;
    const travel = 2.5;
    const seatY = -.2;
    let open = .5;
    let lift = open * travel;
    let fq = 0;

    const thin = new THREE.MeshBasicMaterial({ color: col('--surface'), transparent: true, opacity: .12, depthWrite: false });
    const plugMat = new THREE.MeshBasicMaterial({ color: volt, transparent: true, opacity: .85, side: THREE.DoubleSide });
    const seatMat = new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: .75, side: THREE.DoubleSide });
    const water = o => new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: o, depthWrite: false });

    // Connected pipes, raised-face end flanges, wall lines, rings and water columns
    const flg = new THREE.LatheGeometry(
      [[Rb, -.38], [4.3, -.38], [4.3, .38], [Rb, .38], [Rb, -.38]].map(([r, y]) => new THREE.Vector2(r, y)),
      36
    ).rotateZ(H);

    const wl = [];
    for (const s of [-1, 1]) {
      add(g, X(Rb, Rb, 6.8, 32), [s * 7.2, 0, 0], Z, cyan, thin);
      add(g, flg, [s * 3.5, 0, 0], Z, sky);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const y = Math.cos(a) * Rb;
        const z = Math.sin(a) * Rb;
        wl.push(V(s * 3.9, y, z), V(s * 10.6, y, z));
      }
      for (const x of [5.8, 8.2, 10.4]) {
        for (let k = 0; k < 32; k++) {
          const a = (k / 32) * Math.PI * 2;
          const b = ((k + 1) / 32) * Math.PI * 2;
          wl.push(V(s * x, Math.cos(a) * Rb, Math.sin(a) * Rb), V(s * x, Math.cos(b) * Rb, Math.sin(b) * Rb));
        }
      }
      for (let i = 0; i < 8; i++) {
        const a = ((i + .5) / 8) * Math.PI * 2;
        add(g, X(.22, .22, 1.25, 8), [s * 3.5, Math.cos(a) * 3.65, Math.sin(a) * 3.65], Z, steel);
      }
    }
    g.add(segs(wl, cyan));

    const wU = new THREE.Mesh(X(Rb - .1, Rb - .1, 6.8, 32), water(.2));
    const wD = new THREE.Mesh(X(Rb - .1, Rb - .1, 6.8, 32), water(.04));
    wU.position.x = -7.2;
    wD.position.x = 7.2;
    g.add(wU, wD);

    // Globular valve body (bulbous center chamber + neck + side ports)
    const globePts = [
      [0, -3.9], [1.6, -3.75], [3.1, -3.0], [3.9, -1.6], [4.1, 0],
      [3.8, 1.8], [3.0, 3.1], [2.75, 4.3], [2.75, 5.0]
    ].map(([r, y]) => new THREE.Vector2(r, y));
    add(g, new THREE.LatheGeometry(globePts, 32), Z, Z, cyan, thin);
    add(g, X(Rb + .35, Rb + .35, 6.4, 28), Z, Z, cyan, thin);

    // Internal S-shaped partition walls and horizontal seat ring
    const baf = [];
    for (const z of [-2.0, 0, 2.0]) {
      // Upper-left baffle guiding inlet flow down under the seat
      baf.push(V(-3.2, 2.2, z), V(-1.7, seatY, z));
      // Lower-right baffle guiding flow from above the seat out to the outlet
      baf.push(V(1.7, seatY, z), V(3.2, -2.2, z));
    }
    baf.push(V(-1.7, seatY, -2.0), V(-1.7, seatY, 2.0));
    baf.push(V(1.7, seatY, -2.0), V(1.7, seatY, 2.0));
    g.add(segs(baf, steel));

    // Horizontal seat ring at the center of the S-path
    add(g, T(1.65, .24, 36).rotateX(H), [0, seatY, 0], Z, sky, seatMat);

    // Bolted bonnet flange and bonnet housing
    add(g, C(3.85, 3.85, .5, 32), [0, 5.2, 0], Z, sky);
    add(g, C(3.85, 3.85, .5, 32), [0, 5.75, 0], Z, sky);
    for (let i = 0; i < 8; i++) {
      const a = ((i + .5) / 8) * Math.PI * 2;
      add(g, C(.2, .2, 1.45, 8), [Math.cos(a) * 3.3, 5.5, Math.sin(a) * 3.3], Z, steel);
    }
    add(g, C(1.75, 2.35, 1.3, 24), [0, 6.6, 0], Z, cyan, thin);

    // Packing gland / stuffing box inside the yoke
    add(g, C(1.15, 1.25, 1.25, 20), [0, 7.65, 0], Z, steel);
    add(g, B(1.1, .35, 2.4), [0, 8.45, 0], Z, sky);

    // Twin-pillar arched yoke
    for (const sz of [-1, 1]) {
      add(g, C(.36, .42, 4.0, 12), [0, 8.1, sz * 1.9], Z, cyan);
      add(g, C(.36, .36, 1.55, 12), [0, 10.3, sz * 1.28], [sz * .72, 0, 0], cyan);
    }
    add(g, C(1.25, 1.35, 1.15, 20), [0, 10.85, 0], Z, sky);

    // Moving disc (plug): tapered seat face + stepped body + stem collar
    add(plugGroup, C(1.68, 1.42, .55, 32), [0, seatY + .32, 0], Z, volt, plugMat);
    add(plugGroup, C(1.85, 1.85, .65, 32), [0, seatY + .92, 0], Z, volt, plugMat);
    add(plugGroup, C(.95, 1.25, 1.05, 24), [0, seatY + 1.75, 0], Z, volt, plugMat);

    // Threaded stem and spoked handwheel
    add(turnGroup, C(.36, .36, 10.6, 14), [0, 7.5, 0], Z, steel);
    const th = [];
    for (let i = 0; i < 64; i++) {
      const a0 = (i / 64) * Math.PI * 16;
      const a1 = ((i + 1) / 64) * Math.PI * 16;
      const y0 = 3.2 + (i / 64) * 7.8;
      const y1 = 3.2 + ((i + 1) / 64) * 7.8;
      th.push(V(Math.cos(a0) * .42, y0, Math.sin(a0) * .42), V(Math.cos(a1) * .42, y1, Math.sin(a1) * .42));
    }
    turnGroup.add(segs(th, ink));

    const hwY = 12.8;
    add(turnGroup, T(3.5, .28, 36).rotateX(H), [0, hwY, 0], Z, sky);
    add(turnGroup, C(.72, .72, .75, 16), [0, hwY, 0], Z, steel);
    add(turnGroup, C(.48, .48, .42, 6), [0, hwY + .55, 0], Z, steel);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      add(turnGroup, X(.18, .18, 3.3, 8), [Math.cos(a) * 1.75, hwY, Math.sin(a) * 1.75], [0, -a, 0], sky);
    }

    // Water flow particles following the S-shaped path through the horizontal seat
    const N = 76;
    const fl = dots(g, N, ink);
    const pr = [...Array(N)].map((_, i) => {
      const r = Math.sqrt(hash(i, 1)) * (Rb - .4);
      const a = hash(i, 2) * Math.PI * 2;
      return { y: r * Math.cos(a), z: r * Math.sin(a) };
    });
    let ph = 0;
    fl.m.size = .95;
    {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 32;
      const ctx = cv.getContext('2d');
      const gr = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, '#fff');
      gr.addColorStop(.6, '#fff');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, 32, 32);
      fl.m.map = new THREE.CanvasTexture(cv);
      fl.m.alphaTest = .05;
    }

    const pos = (s, o) => {
      const x = -10.6 + 21.2 * s;
      // S-curve: dips down under the seat on the inlet side, rises up through the seat, exits on the outlet side
      const inBody = Math.abs(x) < 3.6;
      const cy = inBody ? 2.25 * Math.sin((x / 3.6) * Math.PI) * Math.exp(-(x * x) / 14) : 0;
      const pinch = 1 - .48 * Math.exp(-(x * x) / 2.4);
      const y = cy + o.y * pinch;
      const z = o.z * pinch;
      return [x, y, z];
    };

    // p = valve opening, 0 (closed) to 1 (fully open)
    function applyOpen(p) {
      open = p;
      lift = p * travel;
      plugGroup.position.y = lift;
      turnGroup.rotation.y = p * Math.PI * 6;
    }
    applyOpen(open);

    return {
      g,
      fit: 1.4,
      labels: [
        ['Handwheel', () => V(3.5, hwY, 0)],
        ['Stem', () => V(0, 9.6, .45)],
        ['Yoke', () => V(0, 9.0, 2.0)],
        ['Bonnet', () => V(0, 5.75, 3.85)],
        ['Disc (plug)', () => V(0, seatY + .95 + lift, 1.85)],
        ['Seat ring', () => V(0, seatY, 1.85)],
        ['Body', () => V(0, -3.5, 2.2)],
        ['Inlet flange', () => V(-3.5, -3.2, 2.8)],
        ['Outlet flange', () => V(3.5, -3.2, 2.8)]
      ],
      // Kept so the item still works if PowerEd calls set(p) with a 0..1 value
      set(p) {
        applyOpen(p);
      },
      // Called by the 'slider' control: param 'open', value 0..100
      setControl(param, v) {
        if (param === 'open') applyOpen(v / 100);
      },
      tick(t, dt) {
        fq = Math.pow(open, .75);
        ph += dt * fq * .22;
        for (let i = 0; i < N; i++) {
          fl.a.set(pos((ph + i / N) % 1, pr[i]), i * 3);
        }
        fl.geo.attributes.position.needsUpdate = true;
        fl.m.opacity = .35 + .65 * fq;
        wD.material.opacity = .04 + .18 * fq;
      }
    };
  }

  PowerEd.addItem('valves', {
    id: 'globe',
    name: 'Globe valve',
    title: 'Globe valve',
    principle: 'A globe valve guides water along an S-shaped path inside a rounded body, forcing it upward through a horizontal seat ring. Turning the handwheel moves a threaded stem and a tapered plug straight up or down against that seat. Because the gap between the plug and seat changes smoothly with each turn, globe valves are well suited for fine flow control as well as tight shut-off.',
    controls: [
      { type: 'slider', label: 'Valve opening', param: 'open', min: 0, max: 100, step: 1, start: 50, unit: '% open' }
    ],
    build: build
  });
})();