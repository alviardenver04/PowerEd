// Instrument: Bimetallic thermometer (tag TI) — working principle & realistic pipe setup.
// Fluid shifts from cool blue -> warm amber -> hot red with rising thermal agitation,
// conducting heat through the bolted thermowell into a bonded two-metal helix that unwinds to drive the dial pointer.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, volt, ink, fill, ghost, add, reshape, segs, dots, hash } = PowerEd.kit;
  const D = Math.PI / 180;
  const cCool = new THREE.Color(0x38bdf8), cWarm = new THREE.Color(0xf59e0b), cHot = new THREE.Color(0xef4444);
  const heatCol = (out, p) => p < .5 ? out.copy(cCool).lerp(cWarm, p * 2) : out.copy(cWarm).lerp(cHot, (p - .5) * 2);

  // Builds a 3D helical ribbon mesh so the two bonded metal layers are clearly visible
  function ribbonGeo(rBase, rExpand, bandH, turns, unwindRad, segN) {
    const pos = [], idx = [];
    for (let k = 0; k <= segN; k++) {
      const u = k / segN;
      const a = u * (turns * Math.PI * 2 - unwindRad);
      const r = rBase + u * rExpand;
      const y = -5.25 + u * 2.95;
      const cx = Math.cos(a) * r, cz = Math.sin(a) * r;
      pos.push(cx, y - bandH / 2, cz, cx, y + bandH / 2, cz);
    }
    for (let k = 0; k < segN; k++) {
      const q = k * 2;
      idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  function build() {
    const g = new THREE.Group();
    const yPipe = -4.8, rPipe = 2.2;

    // 1. Horizontal process pipe (see-through), end flanges, and heated internal fluid volume
    add(g, X(rPipe, rPipe, 11.4, 32), [0, yPipe, 0], Z, cyan, ghost);
    add(g, X(2.95, 2.95, .34, 32), [-5.7, yPipe, 0], Z, steel);
    add(g, X(2.95, 2.95, .34, 32), [5.7, yPipe, 0], Z, steel);

    const fluidMat = new THREE.MeshBasicMaterial({ color: cCool.clone(), transparent: true, opacity: .18, depthWrite: false });
    const fluidCore = new THREE.Mesh(X(rPipe - .12, rPipe - .12, 11.1, 28), fluidMat);
    fluidCore.position.set(0, yPipe, 0);
    g.add(fluidCore);

    // 2. Welded pipe nozzle, bolted mating flanges, and hex union nut
    add(g, C(1.15, 1.15, 1.25, 24), [0, -2.05, 0], Z, steel, ghost);
    add(g, C(1.95, 1.95, .28, 24), [0, -1.25, 0], Z, steel);
    add(g, C(1.95, 1.95, .28, 24), [0, -.92, 0], Z, cyan);
    for (let i = 0; i < 8; i++) {
      const a = i * 45 * D, bx = Math.cos(a) * 1.56, bz = Math.sin(a) * 1.56;
      add(g, C(.11, .11, .9, 6), [bx, -1.08, bz], Z, steel);
      add(g, C(.19, .19, .15, 6), [bx, -.68, bz], Z, ink);
      add(g, C(.19, .19, .15, 6), [bx, -1.48, bz], Z, ink);
    }
    add(g, C(.78, .78, .52, 6), [0, -.48, 0], Z, sky);

    // 3. Tapered thermowell (see-through cutaway) and internal stem housing
    add(g, C(.92, .62, 4.4, 24), [0, -3.25, 0], Z, steel, ghost);
    add(g, C(.62, .45, .28, 24), [0, -5.58, 0], Z, steel);
    add(g, C(.42, .42, 3.2, 20), [0, .85, 0], Z, steel, ghost);
    add(g, C(.48, .48, .16, 16), [0, -5.35, 0], Z, ink); // fixed bottom anchor plug

    // 4. Bonded bimetallic helical strip (outer high-expansion metal + inner low-expansion Invar)
    const outerCoil = add(g, B(.1, .1, .1), Z, Z, cCool.clone(), ghost, 25);
    const innerCoil = add(g, B(.1, .1, .1), Z, Z, steel, ghost, 25);
    const outerEdgeMat = outerCoil.children[0].material;

    // 5. Rotating vertical drive shaft with helix coupler arm, twist indicator, and lower bevel gear
    const vShaft = new THREE.Group();
    g.add(vShaft);
    add(vShaft, C(.09, .09, 5.65, 12), [0, .5, 0], Z, ink);
    add(vShaft, B(.48, .12, .12), [.24, -2.3, 0], Z, ink);
    add(vShaft, C(.22, .22, .2, 12), [0, -2.3, 0], Z, sky);
    add(vShaft, B(.42, .18, .1), [.21, .85, 0], Z, volt);
    add(vShaft, C(.44, .22, .28, 16), [0, 3.3, 0], Z, sky);
    for (let i = 0; i < 10; i++) {
      const a = i * 36 * D;
      add(vShaft, B(.12, .12, .08), [Math.cos(a) * .36, 3.34, Math.sin(a) * .36], [0, -a, 0], ink);
    }

    // 6. Hermetically sealed stainless dial case (see-through so bevel drive is visible)
    const yDial = 3.85;
    add(g, C(2.65, 2.65, 1.25, 36).rotateX(H), [0, yDial, -.15], Z, cyan, ghost);
    add(g, T(2.68, .18, 36), [0, yDial, .52], Z, cyan);
    add(g, C(2.48, 2.48, .06, 36).rotateX(H), [0, yDial, .32], Z, steel, ghost);
    add(g, C(.36, .36, .28, 12).rotateX(H), [0, yDial, -.88], Z, steel);

    // Dial scale ticks (270° sweep: 0 °C to 250 °C)
    const ticks = [];
    for (let k = 0; k <= 25; k++) {
      const a = (225 - 270 * k / 25) * D, rIn = k % 5 ? 2.15 : 1.92;
      ticks.push(
        V(Math.cos(a) * rIn, yDial + Math.sin(a) * rIn, .38),
        V(Math.cos(a) * 2.34, yDial + Math.sin(a) * 2.34, .38)
      );
    }
    g.add(segs(ticks, ink));

    // Horizontal pointer shaft, mating bevel gear with teeth, and pointer needle
    const nd = new THREE.Group();
    nd.position.set(0, yDial, .42);
    g.add(nd);
    add(nd, C(.44, .22, .28, 16).rotateX(H), [0, 0, -.56], Z, sky);
    for (let i = 0; i < 10; i++) {
      const a = i * 36 * D;
      add(nd, B(.12, .08, .12), [Math.cos(a) * .36, Math.sin(a) * .36, -.52], [0, 0, a], ink);
    }
    add(nd, C(.09, .09, .78, 10).rotateX(H), [0, 0, -.2], Z, ink);
    add(nd, B(.14, 2.05, .06), [0, .82, .08], Z, ink);
    add(nd, B(.18, .55, .06), [0, -.32, .08], Z, ink);
    add(nd, C(.22, .22, .14, 12).rotateX(H), [0, 0, .08], Z, volt);

    // 7. Heated fluid molecules (thermal agitation + rising convection) and inward heat pulses
    const fluidDots = dots(g, 48, cCool.clone());
    const heat = dots(g, 18, cCool.clone());
    let temp = .35, nAng = 0;

    return {
      g, fit: 1.18,
      labels: [
        ['Dial scale & pointer', () => V(Math.cos(nAng) * 1.9, yDial + Math.sin(nAng) * 1.9, .6)],
        ['90° bevel-gear drive', () => V(1.15, 3.3, -.1)],
        ['Rotating drive shaft', () => V(1.05, .85, 0)],
        ['Bolted flange & union', () => V(2.15, -.95, 0)],
        ['Tapered thermowell', () => V(1.25, -3.1, 0)],
        ['High-expansion outer strip', () => V(-1.25, -3.7, 0)],
        ['Low-expansion Invar strip', () => V(1.25, -4.4, 0)],
        ['Fixed tip anchor', () => V(1.1, -5.35, 0)],
        ['Heated process fluid', () => V(-4.2, -2.5, 0)]
      ],
      set(p) {
        temp = p;
        const unwind = p * 270 * D;
        const rExp = p * .09;
        reshape(outerCoil, ribbonGeo(.44, rExp, .18, 5, unwind, 100), 25);
        reshape(innerCoil, ribbonGeo(.36, rExp * .4, .18, 5, unwind, 100), 25);

        // Shift fluid, heat pulses, and high-expansion strip from cool blue -> warm amber -> hot red
        heatCol(fluidMat.color, p);
        fluidMat.opacity = .14 + p * .24;
        heatCol(fluidDots.m.color, p);
        heatCol(heat.m.color, p);
        heatCol(outerEdgeMat.color, p);

        vShaft.rotation.y = unwind;
        nAng = (225 - 270 * p) * D;
        nd.rotation.z = nAng - H;
      },
      tick(t) {
        const vibAmp = .04 + temp * .26;
        const vibFreq = 2.5 + temp * 11;
        const riseSpd = .12 + temp * .95;
        for (let i = 0; i < fluidDots.n; i++) {
          const bx = -5.1 + hash(i, 1) * 10.2;
          const bz = (hash(i, 2) * 2 - 1) * (rPipe - .5);
          const maxDy = Math.sqrt(Math.max(.1, (rPipe - .35) * (rPipe - .35) - bz * bz));
          const uRise = (hash(i, 3) + t * riseSpd * (.4 + hash(i, 6) * .6)) % 1;
          let x = bx + Math.sin(t * vibFreq + i * 2.1) * vibAmp;
          let y = (yPipe - maxDy) + uRise * (2 * maxDy) + Math.cos(t * vibFreq * 1.2 + i * 3.7) * vibAmp * .6;
          let z = bz + Math.sin(t * vibFreq * .9 + i * 4.3) * vibAmp;
          if (Math.abs(x) < 1.05 && y > -5.7 && Math.abs(z) < .95) {
            z += (z >= 0 ? 1 : -1) * (1.0 - Math.abs(z));
          }
          fluidDots.a.set([x, y, z], i * 3);
        }
        fluidDots.geo.attributes.position.needsUpdate = true;

        const hSpd = .35 + temp * 1.25;
        for (let i = 0; i < heat.n; i++) {
          const u = (t * hSpd + i / heat.n) % 1;
          const a = hash(i, 4) * Math.PI * 2;
          const r = .95 - u * .55;
          const y = -5.2 + hash(i, 5) * 2.8;
          heat.a.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
        }
        heat.geo.attributes.position.needsUpdate = true;
        heat.m.opacity = .15 + temp * .85;
      }
    };
  }

  PowerEd.addItem('instruments', {
    id: 'bimetallic-thermometer',
    name: 'Bimetallic Thermometer',
    tag: 'TI',
    title: 'Bimetallic thermometer',
    principle: 'A bimetallic thermometer measures temperature using two different metals welded face-to-face into a single coiled strip: an outer metal that expands strongly when heated and an inner metal (typically Invar) that barely expands at all. Sealed inside a protective thermowell in the pipe, the bottom of the coil is anchored while the top is attached to a thin vertical shaft. As the fluid heats up, thermal energy conducts into the strip and the outer metal grows longer than the inner metal, forcing the helix to unwind smoothly and twist the shaft—turning the bevel gears and dial needle with no electricity required.',
    more: '<h4>How it measures</h4><ol><li><strong>Heat conduction:</strong> As the process fluid heats up, thermal energy conducts through the tapered thermowell into the bimetallic helix.</li><li><strong>Differential expansion:</strong> The high-expansion outer strip elongates much more than the low-expansion Invar inner strip.</li><li><strong>Helical unwinding:</strong> Because the two strips are bonded together and anchored at the tip, the coil unwinds proportionally to temperature.</li><li><strong>Mechanical indication:</strong> The unwinding coil twists the vertical shaft, driving the 90° bevel gears to sweep the pointer across the calibrated °C scale.</li></ol>',
    controls: [
      { type: 'sweep', label: 'Process temperature', start: .35, read: p => Math.round(p * 250) + ' °C' }
    ],
    build: build
  });
})();