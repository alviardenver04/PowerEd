// Valve: ball valve (a drilled sphere with an open through-bore turns a quarter-turn between two seats).
(function () {
  const { H, Z, V, C, X, B, T, col, cyan, sky, steel, volt, ink, add, segs, dots, hash } = PowerEd.kit;

  function build() {
    const g = new THREE.Group();
    const dg = new THREE.Group();
    g.add(dg);
    g.rotation.set(.28, .58, 0);
    g.position.set(0, -1.5, 0);

    const Rb = 2.6;
    const Rball = 3.2;
    const Rbore = 2.05;
    const boreHalf = Math.sqrt(Rball * Rball - Rbore * Rbore);
    const thetaMax = Math.acos(Rbore / Rball);
    let al = H;
    let target = H;
    let fq = 0;
    dg.rotation.y = al;

    const thin = new THREE.MeshBasicMaterial({ color: col('--surface'), transparent: true, opacity: .12, depthWrite: false });
    const ballMat = new THREE.MeshBasicMaterial({ color: volt, transparent: true, opacity: .82, side: THREE.DoubleSide });
    const boreMat = new THREE.MeshBasicMaterial({ color: col('--surface'), transparent: true, opacity: .45, side: THREE.DoubleSide });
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

    // Split spherical valve body, center body flange bolts, neck and packing gland
    const bodyPts = [
      [Rb + .35, -3.4], [3.55, -2.5], [4.05, -1.2], [4.15, 0],
      [4.05, 1.2], [3.55, 2.5], [Rb + .35, 3.4]
    ].map(([r, y]) => new THREE.Vector2(r, y));
    add(g, new THREE.LatheGeometry(bodyPts, 32).rotateZ(H), Z, Z, cyan, thin);

    // Center split-body flange & bolts
    add(g, X(4.75, 4.75, .75, 36), [1.35, 0, 0], Z, sky, thin);
    for (let i = 0; i < 8; i++) {
      const a = ((i + .5) / 8) * Math.PI * 2;
      add(g, X(.18, .18, 1.2, 8), [1.35, Math.cos(a) * 4.35, Math.sin(a) * 4.35], Z, steel);
    }

    // Two PTFE seat rings cradling the ball
    add(g, T(2.35, .24, 36).rotateY(H), [-2.35, 0, 0], Z, sky);
    add(g, T(2.35, .24, 36).rotateY(H), [2.35, 0, 0], Z, sky);

    // Top neck, mounting pad and packing gland
    add(g, C(1.25, 1.55, 2.1, 20), [0, 4.65, 0], Z, cyan, thin);
    add(g, B(3.2, .45, 3.2), [0, 5.85, 0], Z, steel);
    add(g, C(.95, 1.05, .95, 16), [0, 6.45, 0], Z, steel);

    // Drilled ball with a true open through-hole (LatheGeometry with outer sphere arc + inner bore wall)
    const ballPts = [];
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const th = -thetaMax + (i / steps) * (thetaMax * 2);
      ballPts.push(new THREE.Vector2(Rball * Math.cos(th), Rball * Math.sin(th)));
    }
    ballPts.push(new THREE.Vector2(Rbore, boreHalf));
    ballPts.push(new THREE.Vector2(Rbore, -boreHalf));
    const drilledBall = new THREE.LatheGeometry(ballPts, 36).rotateX(H);
    add(dg, drilledBall, Z, Z, volt, ballMat, 22);

    // Inner bore liner, rim rings and longitudinal lines to highlight the open hole
    const boreWall = new THREE.CylinderGeometry(Rbore - .03, Rbore - .03, boreHalf * 2, 28, 1, true).rotateX(H);
    add(dg, boreWall, Z, Z, ink, boreMat, 30);
    for (const s of [-1, 1]) {
      add(dg, T(Rbore, .11, 36), [0, 0, s * boreHalf], Z, ink);
    }
    const bm = [];
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const x = Math.cos(a) * (Rbore - .04);
      const y = Math.sin(a) * (Rbore - .04);
      bm.push(V(x, y, -boreHalf), V(x, y, boreHalf));
    }
    dg.add(segs(bm, ink));

    // Stem (starts at top of ball so it never blocks the bore) and quarter-turn lever handle
    add(dg, C(.42, .42, 4.2, 14), [0, 5.25, 0], Z, steel);
    const lv = new THREE.Group();
    lv.position.y = 7.35;
    dg.add(lv);
    add(lv, C(.85, .85, .65, 16), Z, Z, sky);
    add(lv, C(.45, .45, .38, 6), [0, .48, 0], Z, steel);
    add(lv, B(.95, .36, 7.6), [0, .05, 3.6], Z, sky);
    add(lv, B(1.15, .52, 3.4), [0, .08, 6.2], Z, volt);

    // Water flow particles: pass through the open bore as it aligns with the pipe
    const N = 72;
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
      const w = Math.exp(-(x * x) / 6);
      const scaleY = 1 - (1 - Rbore / Rb) * w;
      const scaleZ = 1 - (1 - Math.max(.18, Math.sin(al)) * (Rbore / Rb)) * w;
      return [x, o.y * scaleY, o.z * scaleZ];
    };

    return {
      g,
      fit: 1.25,
      labels: [
        ['Ball', () => V(0, -1.8, 2.5)],
        ['Bore', () => V(Math.sin(al) * boreHalf, 0, Math.cos(al) * boreHalf)],
        ['Seat rings', () => V(-2.35, -2.35, 1.2)],
        ['Valve body', () => V(-1.4, -3.7, 2.2)],
        ['Body flange', () => V(1.35, -4.4, 1.6)],
        ['Packing gland', () => V(0, 6.45, 1.1)],
        ['Stem', () => V(0, 5.1, .5)],
        ['Lever handle', () => V(Math.sin(al) * 6.2, 7.6, Math.cos(al) * 6.2)],
        ['Pipe', () => V(-7.2, 0, Rb)]
      ],
      set() {},
      setControl(name, value) {
        if (name === 'open') target = value ? H : 0;
      },
      tick(t, dt) {
        if (al !== target) {
          const step = dt * H * 1.6;
          al = al < target ? Math.min(target, al + step) : Math.max(target, al - step);
          dg.rotation.y = al;
        }
        fq = Math.pow(Math.sin(al), .8);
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
    id: 'ball',
    name: 'Ball valve',
    title: 'Ball valve',
    principle: 'A ball valve uses a hollow, perforated sphere held tightly between two soft seat rings inside the body. Turning the lever a quarter turn rotates the ball so its hole lines up with the pipe for straight-through flow, or turns it sideways so the solid wall of the ball seals the pipe shut. Like a butterfly valve, the lever shows the valve position at a glance: in line with the pipe means open, across the pipe means closed.',
    controls: [
      { type: 'switch', label: 'Valve open', param: 'open', start: true}
    ],
    build: build
  });
})();