// Valve: diaphragm valve (a flexible membrane presses down onto a weir or straight-through body floor).
(function () {
  const { H, Z, V, C, X, B, T, col, cyan, sky, steel, volt, ink, add, segs, dots, hash } = PowerEd.kit;

  function build() {
    const g = new THREE.Group();
    const compGroup = new THREE.Group();
    const turnGroup = new THREE.Group();
    const weirGroup = new THREE.Group();
    g.add(compGroup, turnGroup, weirGroup);
    g.rotation.set(.26, .56, 0);
    g.position.set(0, -2.5, 0);

    const Rb = 2.5;
    const Rbody = Rb + .35;
    const clampY = 2.85;
    const Rd = 3.1;
    let open = .5;
    let isWeir = true;
    let centerY = 1.4;
    let fq = 0;

    const thin = new THREE.MeshBasicMaterial({ color: col('--surface'), transparent: true, opacity: .12, depthWrite: false });
    const diaphMat = new THREE.MeshBasicMaterial({ color: volt, transparent: true, opacity: .78, side: THREE.DoubleSide });
    const weirMat = new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: .55, side: THREE.DoubleSide });
    const water = o => new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: o, depthWrite: false });

    // Connected pipes, raised-face end flanges, wall lines, rings and water columns
    const flg = new THREE.LatheGeometry(
      [[Rb, -.38], [4.2, -.38], [4.2, .38], [Rb, .38], [Rb, -.38]].map(([r, y]) => new THREE.Vector2(r, y)),
      36
    ).rotateZ(H);

    const wl = [];
    for (const s of [-1, 1]) {
      add(g, X(Rb, Rb, 6.8, 32), [s * 7.1, 0, 0], Z, cyan, thin);
      add(g, flg, [s * 3.4, 0, 0], Z, sky);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const y = Math.cos(a) * Rb;
        const z = Math.sin(a) * Rb;
        wl.push(V(s * 3.78, y, z), V(s * 10.5, y, z));
      }
      for (const x of [5.7, 8.1, 10.3]) {
        for (let k = 0; k < 32; k++) {
          const a = (k / 32) * Math.PI * 2;
          const b = ((k + 1) / 32) * Math.PI * 2;
          wl.push(V(s * x, Math.cos(a) * Rb, Math.sin(a) * Rb), V(s * x, Math.cos(b) * Rb, Math.sin(b) * Rb));
        }
      }
      for (let i = 0; i < 8; i++) {
        const a = ((i + .5) / 8) * Math.PI * 2;
        add(g, X(.22, .22, 1.25, 8), [s * 3.4, Math.cos(a) * 3.55, Math.sin(a) * 3.55], Z, steel);
      }
    }

    // Valve body: horizontal flow barrel + full lower wireframe shell + upper diaphragm chamber
    add(g, X(Rbody, Rbody, 6.2, 32), Z, Z, cyan, thin);
    add(g, C(3.25, 3.05, 2.6, 32), [0, 1.3, 0], Z, cyan, thin);

    // Wireframe ribs along the valve body barrel so the lower passage is clearly defined
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const y = Math.cos(a) * Rbody;
      const z = Math.sin(a) * Rbody;
      if (y <= 1.2) {
        wl.push(V(-3.1, y, z), V(3.1, y, z));
      }
    }
    for (const x of [-2.3, -1.15, 0, 1.15, 2.3]) {
      for (let k = 0; k < 32; k++) {
        const a = (k / 32) * Math.PI * 2;
        const b = ((k + 1) / 32) * Math.PI * 2;
        const y0 = Math.cos(a) * Rbody;
        const y1 = Math.cos(b) * Rbody;
        if (y0 <= 1.25 && y1 <= 1.25) {
          wl.push(V(x, y0, Math.sin(a) * Rbody), V(x, y1, Math.sin(b) * Rbody));
        }
      }
    }
    g.add(segs(wl, cyan));

    const wU = new THREE.Mesh(X(Rb - .1, Rb - .1, 6.8, 32), water(.2));
    const wD = new THREE.Mesh(X(Rb - .1, Rb - .1, 6.8, 32), water(.04));
    wU.position.x = -7.1;
    wD.position.x = 7.1;
    g.add(wU, wD);

    // Raised weir saddle (shown when weir option is active)
    const wShape = new THREE.Shape();
    wShape.moveTo(-2.6, -Rb);
    for (let i = 0; i <= 24; i++) {
      const x = -2.6 + (i / 24) * 5.2;
      const y = -Rb + 2.7 * Math.exp(-(x * x) / 3.2);
      wShape.lineTo(x, y);
    }
    wShape.lineTo(2.6, -Rb);
    wShape.closePath();
    const weirGeo = new THREE.ExtrudeGeometry(wShape, { depth: 4.8, bevelEnabled: false });
    weirGeo.translate(0, 0, -2.4);
    add(weirGroup, weirGeo, Z, Z, sky, weirMat, 25);

    // Clamped body-to-bonnet flange with 8 perimeter bolts
    add(g, C(4.1, 4.1, .45, 32), [0, clampY - .24, 0], Z, sky);
    add(g, C(4.1, 4.1, .45, 32), [0, clampY + .24, 0], Z, sky);
    for (let i = 0; i < 8; i++) {
      const a = ((i + .5) / 8) * Math.PI * 2;
      add(g, C(.2, .2, 1.35, 8), [Math.cos(a) * 3.55, clampY, Math.sin(a) * 3.55], Z, steel);
    }

    // Domed bonnet housing and top bushing
    const bonPts = [
      [3.15, clampY + .45], [3.0, clampY + 1.5], [2.45, clampY + 2.8],
      [1.6, clampY + 3.9], [1.25, clampY + 4.8], [1.25, clampY + 5.6]
    ].map(([r, y]) => new THREE.Vector2(r, y));
    add(g, new THREE.LatheGeometry(bonPts, 28), Z, Z, cyan, thin);
    add(g, C(1.45, 1.45, .5, 20), [0, clampY + 5.7, 0], Z, steel);

    // Flexible diaphragm: translucent warped circular mesh + concentric & radial wireframe lines
    const rings = 10;
    const rads = 28;
    const dPos = [];
    const dIdx = [];
    for (let r = 0; r <= rings; r++) {
      const frac = r / rings;
      for (let a = 0; a <= rads; a++) {
        const ang = (a / rads) * Math.PI * 2;
        dPos.push(Math.cos(ang) * frac * Rd, clampY, Math.sin(ang) * frac * Rd);
      }
    }
    const stride = rads + 1;
    for (let r = 0; r < rings; r++) {
      for (let a = 0; a < rads; a++) {
        const i0 = r * stride + a;
        const i1 = i0 + 1;
        const i2 = i0 + stride;
        const i3 = i2 + 1;
        dIdx.push(i0, i2, i1, i1, i2, i3);
      }
    }
    const diaphGeo = new THREE.BufferGeometry();
    diaphGeo.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
    diaphGeo.setIndex(dIdx);
    const diaphMesh = new THREE.Mesh(diaphGeo, diaphMat);
    g.add(diaphMesh);

    // Diaphragm wireframe lines (updated alongside the mesh)
    const wirePts = [];
    const wireMap = [];
    for (const frac of [.35, .68, 1]) {
      for (let a = 0; a < rads; a++) {
        const a0 = (a / rads) * Math.PI * 2;
        const a1 = ((a + 1) / rads) * Math.PI * 2;
        wireMap.push([Math.cos(a0) * frac * Rd, Math.sin(a0) * frac * Rd]);
        wireMap.push([Math.cos(a1) * frac * Rd, Math.sin(a1) * frac * Rd]);
        wirePts.push(V(0, 0, 0), V(0, 0, 0));
      }
    }
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      for (let r = 0; r < rings; r++) {
        const r0 = (r / rings) * Rd;
        const r1 = ((r + 1) / rings) * Rd;
        wireMap.push([Math.cos(ang) * r0, Math.sin(ang) * r0]);
        wireMap.push([Math.cos(ang) * r1, Math.sin(ang) * r1]);
        wirePts.push(V(0, 0, 0), V(0, 0, 0));
      }
    }
    const diaphWire = segs(wirePts, ink);
    g.add(diaphWire);

    function diaphYAt(r, cy) {
      const t = Math.min(1, r / Rd);
      return clampY + (cy - clampY) * Math.pow(Math.cos(t * H), 1.5);
    }

    function updateDiaphragm() {
      const closedY = isWeir ? .22 : -Rb + .08;
      const openY = 2.55;
      centerY = closedY + open * (openY - closedY);

      const posAttr = diaphGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        posAttr.setY(i, diaphYAt(Math.hypot(x, z), centerY));
      }
      posAttr.needsUpdate = true;
      diaphGeo.computeVertexNormals();

      const wAttr = diaphWire.geometry.attributes.position;
      for (let i = 0; i < wireMap.length; i++) {
        const [x, z] = wireMap[i];
        wAttr.setXYZ(i, x, diaphYAt(Math.hypot(x, z), centerY) + .02, z);
      }
      wAttr.needsUpdate = true;

      compGroup.position.y = centerY + .38;
      weirGroup.visible = isWeir;
    }

    // Compressor shoe and lower stem (long enough to stay engaged with the upper spindle across the full stroke)
    add(compGroup, C(1.45, 1.75, .52, 24), Z, Z, steel);
    add(compGroup, C(.7, .9, .55, 16), [0, .5, 0], Z, sky);
    add(compGroup, C(.3, .3, 7.2, 12), [0, 4.1, 0], Z, steel);

    // Rotating upper threaded spindle and 4-spoke handwheel
    const hwY = 10.65;
    add(turnGroup, C(.38, .38, 5.7, 14), [0, 7.8, 0], Z, steel);
    const th = [];
    for (let i = 0; i < 48; i++) {
      const a0 = (i / 48) * Math.PI * 12;
      const a1 = ((i + 1) / 48) * Math.PI * 12;
      const y0 = 5.2 + (i / 48) * 5.0;
      const y1 = 5.2 + ((i + 1) / 48) * 5.0;
      th.push(V(Math.cos(a0) * .44, y0, Math.sin(a0) * .44), V(Math.cos(a1) * .44, y1, Math.sin(a1) * .44));
    }
    turnGroup.add(segs(th, ink));

    add(turnGroup, T(3.3, .26, 36).rotateX(H), [0, hwY, 0], Z, sky);
    add(turnGroup, C(.7, .7, .72, 16), [0, hwY, 0], Z, steel);
    add(turnGroup, C(.46, .46, .4, 6), [0, hwY + .52, 0], Z, steel);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      add(turnGroup, X(.18, .18, 3.1, 8), [Math.cos(a) * 1.65, hwY, Math.sin(a) * 1.65], [0, -a, 0], sky);
    }

    // Water flow particles: curve over the weir (weir mode) or pass straight under the diaphragm (non-weir mode)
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
      const x = -10.5 + 21.0 * s;
      const floorY = isWeir ? -Rb + 2.7 * Math.exp(-(x * x) / 3.2) : -Rb;
      const ceilY = Math.abs(x) < Rd ? Math.min(Rb, diaphYAt(Math.abs(x), centerY) - .15) : Rb;
      const normY = (o.y + Rb) / (2 * Rb);
      const y = floorY + .18 + normY * Math.max(.15, ceilY - floorY - .36);
      const maxZ = Math.sqrt(Math.max(.06, (Rb - .2) * (Rb - .2) - y * y));
      const z = Math.max(-maxZ, Math.min(maxZ, o.z));
      return [x, y, z];
    };

    updateDiaphragm();

    return {
      g,
      fit: 1.35,
      labels: [
        ['Handwheel', () => V(3.3, hwY, 0)],
        ['Stem', () => V(0, 8.6, .45)],
        ['Bonnet', () => V(0, 5.5, 2.5)],
        ['Compressor', () => V(0, centerY + .5, 1.75)],
        ['Diaphragm', () => V(1.6, diaphYAt(1.6, centerY), 1.4)],
        ['Weir / body floor', () => V(0, isWeir ? .15 : -Rb, 1.5)],
        ['Valve body', () => V(-1.6, -2.7, 2.1)],
        ['Flange', () => V(-3.4, -3.1, 2.8)],
        ['Pipe', () => V(-7.2, 0, Rb)]
      ],
      set() {},
      setControl(name, value) {
        if (name === 'opening') {
          open = value / 100;
          turnGroup.rotation.y = open * Math.PI * 5;
          updateDiaphragm();
        } else if (name === 'body') {
          isWeir = value === 'weir';
          updateDiaphragm();
        }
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
    id: 'diaphragm',
    name: 'Diaphragm valve',
    title: 'Diaphragm valve',
    principle: 'A diaphragm valve controls flow by pushing a flexible rubber or PTFE membrane down into the flow path with a metal compressor. Because the diaphragm seals the bonnet off completely, the fluid never touches the stem or moving parts, making it ideal for corrosive, sanitary, or slurry lines. Toggle between the weir type—where the diaphragm only travels a short distance onto a raised ridge—and the non-weir (straight-through) type, where the diaphragm flexes all the way to the flat pipe floor.',
    controls: [
      { type: 'segmented', label: 'Body type', param: 'body', start: 'weir',
        options: [{ label: 'Weir', value: 'weir' }, { label: 'Straight-through', value: 'straight' }] },
      { type: 'slider', label: 'Valve opening', param: 'opening', min: 0, max: 100, step: 1, start: 50, unit: '%', decimals: 0 },
    ],
    build: build
  });
})();