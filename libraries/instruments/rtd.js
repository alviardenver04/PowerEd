// Instrument: RTD Transmitter (Pt100 / Pt1000) — realistic power plant assembly with live signal chain.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, volt, ink, ghost, add, segs, dots, hash } = PowerEd.kit;
  const D = Math.PI / 180, MAX_C = 300;
  const cCool = new THREE.Color(0x38bdf8), cWarm = new THREE.Color(0xf59e0b), cHot = new THREE.Color(0xef4444);
  const heatCol = (out, p) => p < .5 ? out.copy(cCool).lerp(cWarm, p * 2) : out.copy(cWarm).lerp(cHot, (p - .5) * 2);

  function build() {
    const g = new THREE.Group(), yPipe = -4.8, rPipe = 2.2, yHead = 3.75;

    // 1. Horizontal process pipe (see-through), raised-face end flanges, and heated internal fluid volume
    add(g, X(rPipe, rPipe, 11.4, 32), [0, yPipe, 0], Z, cyan, ghost);
    add(g, X(2.95, 2.95, .34, 32), [-5.7, yPipe, 0], Z, steel);
    add(g, X(2.95, 2.95, .34, 32), [5.7, yPipe, 0], Z, steel);
    const fluidMat = new THREE.MeshBasicMaterial({ color: cCool.clone(), transparent: true, opacity: .18, depthWrite: false });
    const fluidCore = new THREE.Mesh(X(rPipe - .12, rPipe - .12, 11.1, 28), fluidMat); fluidCore.position.set(0, yPipe, 0); g.add(fluidCore);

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

    // 3. Machined tapered barstock thermowell (cutaway toggleable)
    const wellMat = new THREE.MeshBasicMaterial({ color: steel, transparent: true, opacity: .18, depthWrite: false });
    add(g, C(.72, .44, 4.3, 24), [0, -3.2, 0], Z, steel, wellMat);
    add(g, C(.44, .32, .28, 24), [0, -5.49, 0], Z, steel);

    // 4. Spring-loaded RTD stainless sheath, Pt sensing coil, and switchable 2/3/4-wire leads
    add(g, C(.24, .24, 8.6, 16), [0, -.95, 0], Z, sky, ghost);
    const coilPts = [], coilCount = 110;
    for (let k = 0; k <= coilCount; k++) { const u = k / coilCount, a = u * 16 * Math.PI; coilPts.push(V(Math.cos(a) * .16, -5.2 + u * 1.4, Math.sin(a) * .16)); }
    const coilMat = new THREE.LineBasicMaterial({ color: cCool.clone() });
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(coilPts), coilMat));
    const atoms = dots(g, 18, cCool.clone());

    const WIRE_MAP = {
      '2': [[-.07, 0], [.07, 0]],
      '3': [[-.08, 0], [0, .08], [.08, 0]],
      '4': [[-.09, -.05], [-.03, .08], [.03, .08], [.09, -.05]]
    };
    const wireGroups = {};
    Object.keys(WIRE_MAP).forEach((k) => {
      const grp = new THREE.Group(), pts = [];
      WIRE_MAP[k].forEach(([wx, wz]) => {
        pts.push(V(wx, -3.8, wz), V(wx * 5, 3.6, wz * 5));
        add(grp, C(.09, .09, .2, 8).rotateX(H), [wx * 5, yHead + .55, .2], Z, ink);
      });
      grp.add(segs(pts, ink));
      g.add(grp);
      wireGroups[k] = grp;
    });

    // 5. Lagging extension: hex boss + nipple-union-nipple
    add(g, C(.75, .75, .45, 6), [0, -.52, 0], Z, steel);
    add(g, C(.38, .38, 1.05, 16), [0, .22, 0], Z, steel);
    add(g, C(.68, .68, .55, 6), [0, 1.0, 0], Z, sky);
    add(g, C(.38, .38, 1.05, 16), [0, 1.78, 0], Z, steel);

    // 6. Explosion-proof transmitter head with lugged cover, live digital LCD, and 4-20 mA conduit
    add(g, C(1.55, 1.55, 2.3, 28).rotateX(H), [0, yHead, 0], Z, cyan, ghost);
    add(g, C(1.62, 1.62, .45, 28).rotateX(H), [0, yHead, 1.25], Z, steel);
    for (let i = 0; i < 6; i++) { const a = i * 60 * D; add(g, B(.28, .22, .48), [Math.cos(a) * 1.66, yHead + Math.sin(a) * 1.66, 1.25], [0, 0, a], steel); }
    add(g, T(1.36, .12, 28), [0, yHead, 1.5], Z, sky);

    const lcdCv = document.createElement('canvas'); lcdCv.width = 256; lcdCv.height = 160;
    const lcdCtx = lcdCv.getContext('2d'), lcdTex = new THREE.CanvasTexture(lcdCv);
    const lcdMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.22), new THREE.MeshBasicMaterial({ map: lcdTex }));
    lcdMesh.position.set(0, yHead, 1.51); g.add(lcdMesh);
    function drawLCD(c, ohm, ma, p) {
      lcdCtx.fillStyle = '#0f172a'; lcdCtx.fillRect(0, 0, 256, 160);
      lcdCtx.strokeStyle = '#334155'; lcdCtx.lineWidth = 4; lcdCtx.strokeRect(4, 4, 248, 152);
      lcdCtx.fillStyle = '#94a3b8'; lcdCtx.font = 'bold 19px monospace'; lcdCtx.textAlign = 'left';
      lcdCtx.fillText('TT-102 ' + (val.sensor === 'pt1000' ? 'Pt1000' : 'Pt100') + ' ' + val.wires + 'W', 14, 30);
      lcdCtx.fillStyle = p > .75 ? '#f87171' : p > .45 ? '#fbbf24' : '#38bdf8';
      lcdCtx.font = 'bold 56px monospace'; lcdCtx.textAlign = 'right'; lcdCtx.fillText(Math.round(c) + ' °C', 240, 96);
      lcdCtx.fillStyle = '#cbd5e1'; lcdCtx.font = 'bold 21px monospace'; lcdCtx.fillText(ohm + ' Ω  ' + ma.toFixed(1) + ' mA', 240, 138);
      lcdTex.needsUpdate = true;
    }

    // Side conduit gland & 4-20 mA signal cable to control room
    add(g, X(.42, .42, .75, 16), [1.75, yHead, 0], Z, steel);
    add(g, X(.52, .52, .28, 6), [2.15, yHead, 0], Z, sky);
    add(g, X(.3, .3, .65, 12), [2.55, yHead, 0], Z, steel);
    const cablePts = [V(2.85, yHead, 0), V(4.2, yHead, 0), V(4.2, yHead + 2.2, 0)];
    g.add(segs([cablePts[0], cablePts[1], cablePts[1], cablePts[2]], volt));
    const sigDots = dots(g, 10, new THREE.Color(0xfacc15)), sigPath = new THREE.CatmullRomCurve3(cablePts, false, 'catmullrom', 0);

    // 7. Round puck-style head-mounted transmitter
    add(g, C(1.1, 1.1, .55, 24).rotateX(H), [0, yHead, -.15], Z, steel);
    add(g, C(.12, .12, .8, 8).rotateX(H), [-.75, yHead, -.15], Z, ink);
    add(g, C(.12, .12, .8, 8).rotateX(H), [.75, yHead, -.15], Z, ink);

    // 8. Heated fluid molecules, inward heat pulses, and sensing-current electrons
    const fluidDots = dots(g, 48, cCool.clone()), heat = dots(g, 16, cCool.clone()), elec = dots(g, 16, volt);

    const val = { temp: 105, sensor: 'pt100', wires: '3', particles: true, cutaway: true };
    let temp = 105 / MAX_C, statusUI = null, maMeter = null;

    function applyState() {
      temp = Math.max(0, Math.min(1, val.temp / MAX_C));
      const c = temp * MAX_C, mult = val.sensor === 'pt1000' ? 10 : 1;
      const ohm = ((100 + c * .385) * mult).toFixed(1), ma = 4 + temp * 16;
      heatCol(fluidMat.color, temp); fluidMat.opacity = .14 + temp * .24;
      heatCol(fluidDots.m.color, temp); heatCol(heat.m.color, temp);
      heatCol(coilMat.color, temp); heatCol(atoms.m.color, temp);
      Object.keys(wireGroups).forEach((k) => (wireGroups[k].visible = k === val.wires));
      wellMat.opacity = val.cutaway ? .18 : .94; wellMat.depthWrite = !val.cutaway;
      [fluidDots, heat, atoms, elec, sigDots].forEach((d) => (d.m.visible = val.particles));
      drawLCD(c, ohm, ma, temp);
    }
    applyState();

    return {
      g, fit: 1.18,
      labels: [
        ['Digital transmitter (LCD)', () => V(-1.8, 4.7, 1.2)],
        ['Transmitter puck', () => V(-1.5, 3.3, -.2)],
        ['4-20 mA conduit', () => V(3.4, 4.2, 0)],
        ['Nipple-union-nipple', () => V(1.1, 1.0, 0)],
        ['Bolted mounting flange', () => V(2.1, -1.0, 0)],
        ['Tapered thermowell', () => V(1.1, -3.2, 0)],
        ['Platinum sensing coil', () => V(-1.1, -4.8, 0)],
        ['Heated process fluid', () => V(-4.2, -2.5, 0)]
      ],
      set(p) { val.temp = p * MAX_C; applyState(); },
      setControl(name, v) {
        if (name in val) { val[name] = v; applyState(); }
        else if (name === 'status') statusUI = v;
        else if (name === 'maMeter') maMeter = v;
      },
      tick(t) {
        if (val.particles) {
          const vibAmp = .04 + temp * .26, vibFreq = 2.5 + temp * 11, riseSpd = .12 + temp * .95;
          for (let i = 0; i < fluidDots.n; i++) {
            const bx = -5.1 + hash(i, 1) * 10.2, bz = (hash(i, 2) * 2 - 1) * (rPipe - .5);
            const maxDy = Math.sqrt(Math.max(.1, (rPipe - .35) ** 2 - bz * bz)), uRise = (hash(i, 3) + t * riseSpd * (.4 + hash(i, 6) * .6)) % 1;
            let x = bx + Math.sin(t * vibFreq + i * 2.1) * vibAmp, y = (yPipe - maxDy) + uRise * (2 * maxDy) + Math.cos(t * vibFreq * 1.2 + i * 3.7) * vibAmp * .6, z = bz + Math.sin(t * vibFreq * .9 + i * 4.3) * vibAmp;
            if (Math.abs(x) < .95 && y > -5.6 && Math.abs(z) < .85) z += (z >= 0 ? 1 : -1) * (.9 - Math.abs(z));
            fluidDots.a.set([x, y, z], i * 3);
          }
          fluidDots.geo.attributes.position.needsUpdate = true;

          const hSpd = .35 + temp * 1.25;
          for (let i = 0; i < heat.n; i++) {
            const u = (t * hSpd + i / heat.n) % 1, a = hash(i, 4) * Math.PI * 2, r = .85 - u * .6;
            heat.a.set([Math.cos(a) * r, -5.2 + hash(i, 5) * 1.5, Math.sin(a) * r], i * 3);
          }
          heat.geo.attributes.position.needsUpdate = true; heat.m.opacity = .15 + temp * .85;

          const amp = .015 + temp * .11, freq = 6 + temp * 18;
          for (let i = 0; i < atoms.n; i++) {
            const u = i / (atoms.n - 1), a = u * 16 * Math.PI;
            atoms.a.set([Math.cos(a) * .16 + Math.sin(t * freq + i * 3.1) * amp, -5.2 + u * 1.4 + Math.cos(t * freq * 1.1 + i * 2.3) * amp, Math.sin(a) * .16 + Math.sin(t * freq * .9 + i * 4.7) * amp], i * 3);
          }
          atoms.geo.attributes.position.needsUpdate = true;

          const eSpd = .85 - temp * .55, wOff = WIRE_MAP[val.wires] || WIRE_MAP['3'];
          for (let i = 0; i < elec.n; i++) {
            const u = (t * eSpd + i / elec.n) % 1;
            if (u < .4) { const c = u / .4, a = c * 16 * Math.PI; elec.a.set([Math.cos(a) * .16, -5.2 + c * 1.4, Math.sin(a) * .16], i * 3); }
            else { const w = (u - .4) / .6, [wx, wz] = wOff[i % wOff.length], sp = 1 + w * 4; elec.a.set([wx * sp, -3.8 + w * 7.4, wz * sp], i * 3); }
          }
          elec.geo.attributes.position.needsUpdate = true;

          for (let i = 0; i < sigDots.n; i++) sigDots.a.set(sigPath.getPoint((t * (.2 + temp * .6) + i / sigDots.n) % 1).toArray(), i * 3);
          sigDots.geo.attributes.position.needsUpdate = true;
        }

        const c = temp * MAX_C, mult = val.sensor === 'pt1000' ? 10 : 1;
        const ohm = ((100 + c * .385) * mult).toFixed(1), ma = 4 + temp * 16;
        const st = temp > .8 ? 'bad' : temp > .55 ? 'warn' : 'ok';
        if (maMeter) maMeter.render(ma, ma.toFixed(1) + ' mA', st);
        if (statusUI) statusUI.render([
          { head: true, label: 'Signal chain' },
          { label: 'Process temp', value: Math.round(c) + ' °C', state: st },
          { label: (val.sensor === 'pt1000' ? 'Pt1000' : 'Pt100') + ' resistance', value: ohm + ' Ω', state: st },
          { label: 'Transmitter output', value: ma.toFixed(1) + ' mA', state: st }
        ]);
      }
    };
  }

  PowerEd.addItem('instruments', {
    id: 'rtd-sensor',
    name: 'RTD Transmitter (Pt100)',
    category: 'Temperature',
    title: 'RTD transmitter',
    principle: 'An industrial RTD transmitter measures pipe temperature using a coil of pure platinum wire (Pt100 or Pt1000) inside a bolted thermowell. As the fluid heats up, atomic vibration in the platinum raises its electrical resistance predictably. The head-mounted transmitter measures this resistance over 2, 3, or 4 wires, displays °C and Ω on the digital LCD, and sends a 4–20 mA signal to the control room.',
    more: '<h4>How it measures</h4><ol><li><strong>Heat transfer:</strong> Process heat conducts through the tapered thermowell into the spring-loaded platinum tip.</li><li><strong>Resistance rises:</strong> Higher temperature increases atomic vibration, raising resistance smoothly (~0.385 Ω/°C for Pt100, ~3.85 Ω/°C for Pt1000).</li><li><strong>Lead compensation:</strong> 3-wire and 4-wire circuits cancel out lead-wire resistance for higher accuracy over long runs.</li><li><strong>Digital transmitter:</strong> The electronics display °C, Ω, and mA locally and transmit 4–20 mA through the side conduit.</li></ol>',
    controls: [
      { type: 'slider', label: 'Process temp', param: 'temp', min: 0, max: MAX_C, step: 1, start: 105, unit: '°C', decimals: 0 },
      { type: 'meter', label: '4–20 mA output', param: 'maMeter', min: 4, max: 20 },
    ],
    build: build
  });
})();