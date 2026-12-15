// Instrument: Resistance Temperature Detector (RTD, tag TE) — realistic power plant assembly.
// Fluid shifts from cool blue -> warm amber -> hot red with rising thermal agitation,
// heating a Pt100 coil inside a bolted tapered thermowell and raising its electrical resistance.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, volt, ink, fill, ghost, add, segs, dots, hash } = PowerEd.kit;
  const D = Math.PI / 180;
  const cCool = new THREE.Color(0x38bdf8), cWarm = new THREE.Color(0xf59e0b), cHot = new THREE.Color(0xef4444);
  const heatCol = (out, p) => p < .5 ? out.copy(cCool).lerp(cWarm, p * 2) : out.copy(cWarm).lerp(cHot, (p - .5) * 2);

  function build() {
    const g = new THREE.Group();
    const yPipe = -4.8, rPipe = 2.2;

    // 1. Horizontal process pipe (see-through), raised-face end flanges, and heated internal fluid volume
    add(g, X(rPipe, rPipe, 11.4, 32), [0, yPipe, 0], Z, cyan, ghost);
    add(g, X(2.95, 2.95, .34, 32), [-5.7, yPipe, 0], Z, steel);
    add(g, X(2.95, 2.95, .34, 32), [5.7, yPipe, 0], Z, steel);

    const fluidMat = new THREE.MeshBasicMaterial({ color: cCool.clone(), transparent: true, opacity: .18, depthWrite: false });
    const fluidCore = new THREE.Mesh(X(rPipe - .12, rPipe - .12, 11.1, 28), fluidMat);
    fluidCore.position.set(0, yPipe, 0);
    g.add(fluidCore);

    // 2. Welded pipe nozzle, bolted mating flanges, and 8 hex flange bolts
    add(g, C(1.0, 1.0, 1.3, 24), [0, -2.05, 0], Z, steel, ghost);
    add(g, C(1.9, 1.9, .3, 24), [0, -1.25, 0], Z, steel);
    add(g, C(1.9, 1.9, .3, 24), [0, -.9, 0], Z, cyan);
    for (let i = 0; i < 8; i++) {
      const a = i * 45 * D, bx = Math.cos(a) * 1.52, bz = Math.sin(a) * 1.52;
      add(g, C(.12, .12, .95, 6), [bx, -1.08, bz], Z, steel);
      add(g, C(.2, .2, .16, 6), [bx, -.66, bz], Z, ink);
      add(g, C(.2, .2, .16, 6), [bx, -1.5, bz], Z, ink);
    }

    // 3. Machined tapered barstock thermowell (see-through) protruding into the pipe
    add(g, C(.72, .44, 4.3, 24), [0, -3.2, 0], Z, steel, ghost);
    add(g, C(.44, .32, .28, 24), [0, -5.49, 0], Z, steel);

    // 4. Spring-loaded RTD stainless sheath and Pt100 platinum sensing coil at the tip
    add(g, C(.24, .24, 8.6, 16), [0, -.95, 0], Z, sky, ghost);
    const coilPts = [], coilCount = 110;
    for (let k = 0; k <= coilCount; k++) {
      const u = k / coilCount, a = u * 16 * Math.PI;
      coilPts.push(V(Math.cos(a) * .16, -5.2 + u * 1.4, Math.sin(a) * .16));
    }
    const coilMat = new THREE.LineBasicMaterial({ color: cCool.clone() });
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(coilPts), coilMat));

    // Vibrating platinum lattice atoms (illustrating rising resistance with heat)
    const atoms = dots(g, 18, cCool.clone());

    // 3-wire internal leads from Pt100 coil up to the transmitter puck
    const wireOffsets = [[-.08, 0], [0, .08], [.08, 0]];
    const leadPts = [];
    wireOffsets.forEach(([wx, wz]) => {
      leadPts.push(V(wx, -3.8, wz), V(wx * 5, 3.6, wz * 5));
    });
    g.add(segs(leadPts, ink));

    // 5. Lagging extension: hex boss + nipple-union-nipple (keeps heat away from electronics)
    add(g, C(.75, .75, .45, 6), [0, -.52, 0], Z, steel);
    add(g, C(.38, .38, 1.05, 16), [0, .22, 0], Z, steel);
    add(g, C(.68, .68, .55, 6), [0, 1.0, 0], Z, sky);
    add(g, C(.38, .38, 1.05, 16), [0, 1.78, 0], Z, steel);

    // 6. Cast explosion-proof connection head (horizontal cylinder with lugged screw-on cover)
    const yHead = 3.75;
    add(g, C(1.55, 1.55, 2.3, 28).rotateX(H), [0, yHead, 0], Z, cyan, ghost);
    add(g, C(1.62, 1.62, .45, 28).rotateX(H), [0, yHead, 1.25], Z, cyan, ghost);
    for (let i = 0; i < 6; i++) {
      const a = i * 60 * D;
      add(g, B(.28, .22, .48), [Math.cos(a) * 1.66, yHead + Math.sin(a) * 1.66, 1.25], [0, 0, a], steel);
    }
    // Front LCD display glass bezel and dynamic temperature bar inside
    add(g, T(1.12, .12, 28), [0, yHead, 1.5], Z, ink);
    add(g, C(1.04, 1.04, .06, 28).rotateX(H), [0, yHead, 1.46], Z, sky, ghost);
    add(g, B(1.36, .34, .05), [0, yHead - .25, 1.49], Z, steel, ghost);
    const lcdBar = add(g, B(.12, .22, .06), [-.6, yHead - .25, 1.5], Z, cCool.clone());
    const lcdEdgeMat = lcdBar.children[0].material;

    // Side conduit entry, armored cable gland, and hex locknut
    add(g, X(.42, .42, .75, 16), [1.75, yHead, 0], Z, steel);
    add(g, X(.52, .52, .28, 6), [2.15, yHead, 0], Z, sky);
    add(g, X(.3, .3, .65, 12), [2.55, yHead, 0], Z, steel);

    // 7. Round puck-style head-mounted transmitter & 3-wire terminal screws inside the head
    add(g, C(1.1, 1.1, .55, 24).rotateX(H), [0, yHead, -.15], Z, steel);
    add(g, C(.12, .12, .8, 8).rotateX(H), [-.75, yHead, -.15], Z, ink);
    add(g, C(.12, .12, .8, 8).rotateX(H), [.75, yHead, -.15], Z, ink);
    add(g, C(.1, .1, .2, 8).rotateX(H), [-.4, yHead + .55, .2], Z, ink);
    add(g, C(.1, .1, .2, 8).rotateX(H), [0, yHead + .55, .2], Z, ink);
    add(g, C(.1, .1, .2, 8).rotateX(H), [.4, yHead + .55, .2], Z, ink);

    // 8. Heated fluid molecules, inward heat pulses, and sensing-current electrons
    const fluidDots = dots(g, 48, cCool.clone());
    const heat = dots(g, 16, cCool.clone());
    const elec = dots(g, 16, volt);
    let temp = .35;

    return {
      g, fit: 1.18,
      labels: [
        ['Explosion-proof head & LCD', () => V(-1.8, 4.7, 1.0)],
        ['Transmitter puck (3-wire)', () => V(-1.5, 3.3, -.2)],
        ['Conduit / cable gland', () => V(2.9, 3.75, 0)],
        ['Nipple-union-nipple', () => V(1.1, 1.0, 0)],
        ['Bolted mounting flange', () => V(2.1, -1.0, 0)],
        ['Tapered thermowell', () => V(1.1, -3.2, 0)],
        ['Pt100 sensing coil', () => V(-1.1, -4.8, 0)],
        ['Heated process fluid', () => V(-4.2, -2.5, 0)]
      ],
      set(p) {
        temp = p;
        // Shift fluid, heat pulses, Pt100 coil, atoms, and LCD bar from cool blue -> amber -> hot red
        heatCol(fluidMat.color, p);
        fluidMat.opacity = .14 + p * .24;
        heatCol(fluidDots.m.color, p);
        heatCol(heat.m.color, p);
        heatCol(coilMat.color, p);
        heatCol(atoms.m.color, p);
        heatCol(lcdEdgeMat.color, p);

        const w = Math.max(.08, p * 1.24);
        lcdBar.scale.x = w / .12;
        lcdBar.position.x = -.62 + w / 2;
      },
      tick(t) {
        // Heated fluid molecules: faster thermal vibration + rising convection as temperature increases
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
          if (Math.abs(x) < .95 && y > -5.6 && Math.abs(z) < .85) {
            z += (z >= 0 ? 1 : -1) * (.9 - Math.abs(z));
          }
          fluidDots.a.set([x, y, z], i * 3);
        }
        fluidDots.geo.attributes.position.needsUpdate = true;

        // Heat pulses conducting inward from the hot fluid through the thermowell into the Pt100 tip
        const hSpd = .35 + temp * 1.25;
        for (let i = 0; i < heat.n; i++) {
          const u = (t * hSpd + i / heat.n) % 1;
          const a = hash(i, 4) * Math.PI * 2;
          const r = .85 - u * .6;
          const y = -5.2 + hash(i, 5) * 1.5;
          heat.a.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
        }
        heat.geo.attributes.position.needsUpdate = true;
        heat.m.opacity = .15 + temp * .85;

        // Platinum atoms vibrate harder as temperature rises (increasing electrical resistance)
        const amp = .015 + temp * .11, freq = 6 + temp * 18;
        for (let i = 0; i < atoms.n; i++) {
          const u = i / (atoms.n - 1), a = u * 16 * Math.PI;
          const bx = Math.cos(a) * .16, by = -5.2 + u * 1.4, bz = Math.sin(a) * .16;
          atoms.a.set([
            bx + Math.sin(t * freq + i * 3.1) * amp,
            by + Math.cos(t * freq * 1.1 + i * 2.3) * amp,
            bz + Math.sin(t * freq * .9 + i * 4.7) * amp
          ], i * 3);
        }
        atoms.geo.attributes.position.needsUpdate = true;

        // Sensing electrons move slower through the Pt100 and 3-wire leads as resistance rises
        const eSpd = .85 - temp * .55;
        for (let i = 0; i < elec.n; i++) {
          const u = (t * eSpd + i / elec.n) % 1;
          if (u < .4) {
            const c = u / .4, a = c * 16 * Math.PI;
            elec.a.set([Math.cos(a) * .16, -5.2 + c * 1.4, Math.sin(a) * .16], i * 3);
          } else {
            const w = (u - .4) / .6, [wx, wz] = wireOffsets[i % 3], spread = 1 + w * 4;
            elec.a.set([wx * spread, -3.8 + w * 7.4, wz * spread], i * 3);
          }
        }
        elec.geo.attributes.position.needsUpdate = true;
      }
    };
  }

  PowerEd.addItem('instruments', {
    id: 'rtd-sensor',
    name: 'Resistance Temperature Detector (RTD)',
    tag: 'TE',
    title: 'Resistance temperature detector (RTD)',
    principle: 'An industrial RTD measures pipe temperature using a tiny coil of pure platinum wire (a Pt100, which has 100 ohms of resistance at 0 °C) sealed at the tip of a spring-loaded metal probe inside a heavy bolted thermowell. As the fluid heats up, thermal energy conducts into the tip and makes the platinum atoms vibrate harder, resisting the flow of electricity in a very predictable way. A round transmitter puck inside the explosion-proof head sends a tiny current through three wires to measure that resistance—canceling out wire losses—and converts it into a local readout and a 4–20 mA signal for the control room.',
    more: '<h4>How it measures</h4><ol><li><strong>Heat transfer:</strong> As the process fluid heats up, thermal energy conducts through the tapered thermowell into the spring-loaded Pt100 tip.</li><li><strong>Resistance rises:</strong> Higher temperature increases atomic vibration in the platinum wire, raising its electrical resistance smoothly (~0.385 Ω per °C).</li><li><strong>3-wire measurement:</strong> The head-mounted transmitter puck measures the coil resistance while using the third wire to cancel out lead-wire resistance.</li><li><strong>Signal output:</strong> The transmitter displays the temperature on the local LCD and sends a 4–20 mA signal out through the conduit gland.</li></ol>',
    controls: [
      {
        type: 'sweep',
        label: 'Process temperature',
        start: .35,
        read: p => {
          const c = Math.round(p * 300);
          const ohm = (100 + c * .385).toFixed(1);
          return c + ' °C (' + ohm + ' Ω)';
        }
      }
    ],
    build: build
  });
})();