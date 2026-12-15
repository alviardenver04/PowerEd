// Valve: gate valve (a flat disc/wedge rises out of the flow path through a bolted bonnet and open yoke).
(function () {
  const { H, Z, V, C, X, B, T, col, cyan, sky, steel, volt, ink, add, segs, dots, hash } = PowerEd.kit;

  function build() {
    const g = new THREE.Group();
    const gateGroup = new THREE.Group();
    const turnGroup = new THREE.Group();
    g.add(gateGroup, turnGroup);
    g.rotation.set(.26, .58, 0);
    g.position.set(0, -3.6, 0);

    const Rb = 2.8;
    const travel = 5.6;
    let target = 1;
    let open = 1;
    let lift = open * travel;
    let fq = 1;

    const thin = new THREE.MeshBasicMaterial({ color: col('--surface'), transparent: true, opacity: .12, depthWrite: false });
    const gateMat = new THREE.MeshBasicMaterial({ color: volt, transparent: true, opacity: .82, side: THREE.DoubleSide });
    const water = o => new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: o, depthWrite: false });

    // Connected pipes, raised-face end flanges, wall lines, rings and water columns
    const flg = new THREE.LatheGeometry(
      [[Rb, -.38], [4.5, -.38], [4.5, .38], [Rb, .38], [Rb, -.38]].map(([r, y]) => new THREE.Vector2(r, y)),
      36
    ).rotateZ(H);

    const wl = [];
    for (const s of [-1, 1]) {
      add(g, X(Rb, Rb, 7.2, 32), [s * 6.8, 0, 0], Z, cyan, thin);
      add(g, flg, [s * 2.9, 0, 0], Z, sky);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const y = Math.cos(a) * Rb;
        const z = Math.sin(a) * Rb;
        wl.push(V(s * 3.3, y, z), V(s * 10.4, y, z));
      }
      for (const x of [5.4, 7.9, 10.2]) {
        for (let k = 0; k < 32; k++) {
          const a = (k / 32) * Math.PI * 2;
          const b = ((k + 1) / 32) * Math.PI * 2;
          wl.push(V(s * x, Math.cos(a) * Rb, Math.sin(a) * Rb), V(s * x, Math.cos(b) * Rb, Math.sin(b) * Rb));
        }
      }
      // 8 perimeter flange bolts
      for (let i = 0; i < 8; i++) {
        const a = ((i + .5) / 8) * Math.PI * 2;
        const y = Math.cos(a) * 3.85;
        const z = Math.sin(a) * 3.85;
        add(g, X(.22, .22, 1.25, 8), [s * 2.9, y, z], Z, steel);
      }
    }
    g.add(segs(wl, cyan));

    const wU = new THREE.Mesh(X(Rb - .1, Rb - .1, 7.2, 32), water(.2));
    const wD = new THREE.Mesh(X(Rb - .1, Rb - .1, 7.2, 32), water(.04));
    wU.position.x = -6.8;
    wD.position.x = 6.8;
    g.add(wU, wD);

    // Valve body: horizontal barrel + vertical gate chamber + square 4-bolt top flange
    add(g, X(3.25, 3.25, 5.1, 32), Z, Z, cyan, thin);
    add(g, B(3.2, 6.2, 6.2), [0, 2.5, 0], Z, cyan, thin);
    add(g, B(4.8, .48, 7.2), [0, 5.75, 0], Z, sky);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        add(g, C(.22, .22, 1.35, 8), [sx * 1.85, 6.0, sz * 2.95], Z, steel);
      }
    }

    // Seat rings inside the body on either side of the gate
    add(g, T(Rb, .18, 36).rotateY(H), [-.62, 0, 0], Z, sky);
    add(g, T(Rb, .18, 36).rotateY(H), [.62, 0, 0], Z, sky);

    // Bonnet base bolted onto the body neck
    add(g, C(2.7, 2.9, .65, 28), [0, 6.32, 0], Z, sky);
    add(g, C(2.15, 2.55, 1.15, 28), [0, 7.15, 0], Z, cyan, thin);

    // Stuffing box and gland packing / follower inside the open yoke
    add(g, C(1.25, 1.35, 1.35, 20), [0, 7.85, 0], Z, steel);
    add(g, B(1.2, .38, 2.6), [0, 8.72, 0], Z, sky);
    for (const sz of [-1, 1]) {
      add(g, C(.14, .14, 1.5, 8), [0, 8.35, sz * 1.05], Z, steel);
    }

    // Open twin-pillar yoke arching from bonnet to top yoke sleeve
    for (const sz of [-1, 1]) {
      add(g, C(.36, .42, 4.1, 12), [0, 9.25, sz * 1.85], Z, cyan);
      add(g, C(.36, .36, 1.5, 12), [0, 11.45, sz * 1.25], [sz * .72, 0, 0], cyan);
    }
    add(g, C(1.25, 1.35, 1.1, 20), [0, 11.95, 0], Z, sky);

    // Gate (disc/wedge) with recessed face and top stem lug
    add(gateGroup, X(2.85, 2.85, .8, 36), Z, Z, volt, gateMat);
    add(gateGroup, T(2.85, .12, 36).rotateY(H), Z, Z, volt);
    add(gateGroup, B(.95, 1.0, 1.3), [0, 3.05, 0], Z, volt, gateMat);
    const gm = [];
    for (const x of [-.42, .42]) {
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        const b = ((k + 1) / 24) * Math.PI * 2;
        gm.push(V(x, Math.cos(a) * 1.85, Math.sin(a) * 1.85), V(x, Math.cos(b) * 1.85, Math.sin(b) * 1.85));
      }
      gm.push(V(x, -2.5, 0), V(x, 2.5, 0));
      gm.push(V(x, 0, -2.5), V(x, 0, 2.5));
    }
    gateGroup.add(segs(gm, ink));

    // Stem (threaded) and 4-spoke handwheel
    add(turnGroup, C(.34, .34, 11.2, 14), [0, 8.6, 0], Z, steel);
    const th = [];
    for (let i = 0; i < 64; i++) {
      const a0 = (i / 64) * Math.PI * 16;
      const a1 = ((i + 1) / 64) * Math.PI * 16;
      const y0 = 3.5 + (i / 64) * 8.2;
      const y1 = 3.5 + ((i + 1) / 64) * 8.2;
      th.push(V(Math.cos(a0) * .4, y0, Math.sin(a0) * .4), V(Math.cos(a1) * .4, y1, Math.sin(a1) * .4));
    }
    turnGroup.add(segs(th, ink));

    const hwY = 14.15;
    add(turnGroup, T(3.4, .28, 36).rotateX(H), [0, hwY, 0], Z, sky);
    add(turnGroup, C(.72, .72, .75, 16), [0, hwY, 0], Z, steel);
    add(turnGroup, C(.48, .48, .42, 6), [0, hwY + .55, 0], Z, steel);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      add(turnGroup, X(.18, .18, 3.2, 8), [Math.cos(a) * 1.7, hwY, Math.sin(a) * 1.7], [0, -a, 0], sky);
    }

    // Water flow particles
    const N = 72;
    const fl = dots(g, N, ink);
    const pr = [...Array(N)].map((_, i) => {
      const r = Math.sqrt(hash(i, 1)) * (Rb - .35);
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
      const x = -10.4 + 20.8 * s;
      const gateBottom = -Rb + lift;
      let y = o.y;
      if (y > gateBottom - .15) {
        const w = Math.exp(-(x * x) / 6) * Math.min(1, fq * 4);
        const targetY = -Rb + .25 + ((o.y + Rb) / (2 * Rb)) * Math.max(.2, gateBottom + Rb - .35);
        y = y + (targetY - y) * w;
      }
      const maxZ = Math.sqrt(Math.max(.05, (Rb - .2) * (Rb - .2) - y * y));
      const z = Math.max(-maxZ, Math.min(maxZ, o.z));
      return [x, y, z];
    };

    function applyPose() {
      lift = open * travel;
      gateGroup.position.y = lift;
      turnGroup.rotation.y = open * Math.PI * 6;
    }
    applyPose();

    return {
      g,
      fit: 1.45,
      labels: [
        ['Gate (disc)', () => V(0, lift, 0)],
        ['Seat rings', () => V(.62, -2.7, 1.4)],
        ['Flange', () => V(-2.9, -3.4, 3.1)],
        ['Valve body', () => V(-1.4, 2.2, 3.2)],
        ['Bonnet', () => V(0, 6.5, 2.8)],
        ['Stuffing box', () => V(0, 8.1, 1.4)],
        ['Yoke', () => V(0, 9.8, 2.1)],
        ['Stem', () => V(0, 12.9, .45)],
        ['Handwheel', () => V(3.4, hwY, 0)]
      ],
      set(p) {
        target = p >= .5 ? 1 : 0;
        open = target;
        applyPose();
      },
      setControl(name, value) {
        if (name === 'open') target = value ? 1 : 0;
      },
      tick(t, dt) {
        if (open !== target) {
          const step = Math.min(1, dt * 1.4);
          open = open < target ? Math.min(target, open + step) : Math.max(target, open - step);
          applyPose();
        }
        fq = Math.pow(open, .7);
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
    id: 'gate',
    name: 'Gate valve',
    title: 'Gate valve',
    principle: 'A gate valve works like a sliding door inside the pipe. Turning the handwheel rotates the threaded stem through the yoke and stuffing box, lifting a flat metal disc straight up out of the flow path. When fully open, water passes straight through with almost no resistance; when fully closed, the disc presses tightly between the two seat rings to shut the flow off.',
    controls: [
      { type: 'toggle', label: 'Valve open', param: 'open', start: true }
    ],
    build: build
  });
})();