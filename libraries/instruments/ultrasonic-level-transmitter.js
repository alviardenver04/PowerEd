// Instrument: Ultrasonic Level Transmitter — realistic power plant storage tank setup.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, volt, ink, ghost, add, segs, dots } = PowerEd.kit;
  const D = Math.PI / 180, TANK_H = 8.0; // 8.0 m measuring span
  const fluidM = new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: .22, depthWrite: false });
  const deadM = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: .10, depthWrite: false });

  function build() {
    const g = new THREE.Group();
    const xL = 2.0, yBot = -6.3, yMax = 1.7, yTrans = 2.8, span = yMax - yBot;

    // 1. Storage tank shell (cutaway toggleable), conical roof, breather vent, foundation, manway & outlet
    const shellM = new THREE.MeshBasicMaterial({ color: cyan, transparent: true, opacity: .14, depthWrite: false });
    add(g, C(5.2, 5.2, 10, 40), [0, -1.5, 0], Z, cyan, shellM);
    add(g, C(.5, 5.35, 1.1, 40), [0, 4.05, 0], Z, steel, ghost);
    add(g, C(.42, .42, .65, 16), [0, 4.85, 0], Z, steel); // roof breather vent
    add(g, C(.62, .62, .16, 16), [0, 5.22, 0], Z, sky);   // vent hood
    add(g, C(5.8, 6.0, .7, 40), [0, -6.85, 0], Z, steel); // concrete foundation pad

    // Side bolted manway + bottom process outlet nozzle
    add(g, C(1.0, 1.0, .55, 20).rotateX(H), [0, -4.8, 5.28], Z, steel);
    add(g, C(1.28, 1.28, .2, 20).rotateX(H), [0, -4.8, 5.6], Z, steel);
    for (let i = 0; i < 8; i++) { const a = i * 45 * D; add(g, C(.08, .08, .28, 6).rotateX(H), [Math.cos(a) * 1.08, -4.8 + Math.sin(a) * 1.08, 5.62], Z, ink); }
    add(g, X(.55, .55, 1.1, 16), [-5.65, -5.3, 0], Z, steel);
    add(g, X(.92, .92, .22, 20), [-6.2, -5.3, 0], Z, steel);

    // 2. Offset mounting standpipe with bolted mating flanges (transducer clears nozzle bottom)
    add(g, C(.78, .78, 1.65, 24), [xL, 4.35, 0], Z, steel);
    add(g, C(1.38, 1.38, .22, 24), [xL, 5.22, 0], Z, steel);
    add(g, C(1.38, 1.38, .22, 24), [xL, 5.48, 0], Z, cyan);
    for (let i = 0; i < 6; i++) { const a = i * 60 * D; add(g, C(.09, .09, .62, 6), [xL + Math.cos(a) * 1.12, 5.35, Math.sin(a) * 1.12], Z, ink); }
    add(g, C(.48, .48, 1.05, 20), [xL, 6.1, 0], Z, steel);

    // 3. Explosion-proof transmitter head, live 3D LCD, 4-20 mA conduit, and stainless sun shield
    const yHead = 7.45;
    add(g, C(1.22, 1.22, 1.85, 28).rotateX(H), [xL, yHead, -.05], Z, cyan);
    add(g, C(1.3, 1.3, .28, 28).rotateX(H), [xL, yHead, .88], Z, steel);
    add(g, T(1.06, .1, 28), [xL, yHead, 1.03], Z, sky);

    const lcdCv = document.createElement('canvas'); lcdCv.width = 256; lcdCv.height = 160;
    const lcdCtx = lcdCv.getContext('2d'), lcdTex = new THREE.CanvasTexture(lcdCv);
    const lcdMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, .96), new THREE.MeshBasicMaterial({ map: lcdTex }));
    lcdMesh.position.set(xL, yHead, 1.05); g.add(lcdMesh);
    function drawLCD(pct, lvlM, ma) {
      lcdCtx.fillStyle = '#0f172a'; lcdCtx.fillRect(0, 0, 256, 160);
      lcdCtx.strokeStyle = '#334155'; lcdCtx.lineWidth = 4; lcdCtx.strokeRect(4, 4, 248, 152);
      lcdCtx.fillStyle = '#94a3b8'; lcdCtx.font = 'bold 20px monospace'; lcdCtx.textAlign = 'left'; lcdCtx.fillText('LT-201  ULTRA', 16, 30);
      lcdCtx.fillStyle = pct > 85 ? '#f87171' : pct < 15 ? '#fbbf24' : '#38bdf8';
      lcdCtx.font = 'bold 58px monospace'; lcdCtx.textAlign = 'right'; lcdCtx.fillText(Math.round(pct) + ' %', 240, 96);
      lcdCtx.fillStyle = '#cbd5e1'; lcdCtx.font = 'bold 22px monospace'; lcdCtx.fillText(lvlM.toFixed(2) + ' m  ' + ma.toFixed(1) + ' mA', 240, 138);
      lcdTex.needsUpdate = true;
    }

    // Side conduit gland + 4-20 mA signal cable
    add(g, X(.26, .26, .65, 14), [xL + 1.48, yHead, -.05], Z, steel);
    add(g, X(.36, .36, .22, 6), [xL + 1.82, yHead, -.05], Z, sky);
    const cablePts = [V(xL + 1.95, yHead, -.05), V(xL + 3.2, yHead, -.05), V(xL + 3.2, yHead + 1.8, -.05)];
    g.add(segs([cablePts[0], cablePts[1], cablePts[1], cablePts[2]], volt));
    const sigDots = dots(g, 8, new THREE.Color(0xfacc15)), sigPath = new THREE.CatmullRomCurve3(cablePts, false, 'catmullrom', 0);

    // Clean outdoor sun-shield hood
    add(g, B(2.8, .1, 2.4), [xL, 8.95, .05], Z, steel);
    add(g, B(2.8, 1.9, .1), [xL, 8.0, -1.1], Z, steel);
    add(g, B(.1, 1.5, 2.3), [xL - 1.35, 8.2, .05], Z, steel);
    add(g, B(.1, 1.5, 2.3), [xL + 1.35, 8.2, .05], Z, steel);

    // 4. Ultrasonic transducer horn (protruding clear of standpipe) & blanking zone (dead band)
    add(g, C(.48, .82, 1.05, 24), [xL, 3.35, 0], Z, sky);
    add(g, T(.78, .06, 24), [xL, yTrans, 0], [H, 0, 0], ink);
    const deadBand = new THREE.Mesh(C(.95, 1.12, yTrans - yMax, 24), deadM);
    deadBand.position.set(xL, (yTrans + yMax) / 2, 0); g.add(deadBand);
    add(g, T(1.12, .03, 24), [xL, yMax, 0], [H, 0, 0], steel); // 100% max level ring

    // 5. Liquid body, surface ring, acoustic beam cone, and animated pulse/echo waves
    const liquid = add(g, C(5.0, 5.0, 1, 40), [0, yBot, 0], Z, sky, fluidM);
    const surface = add(g, T(4.98, .06, 40), [0, yBot, 0], [H, 0, 0], sky);
    const beam = segs([V(xL, yTrans, 0), V(xL, yBot, 0)], steel); g.add(beam);

    const txWaves = [], rxWaves = [];
    for (let i = 0; i < 3; i++) {
      txWaves.push(add(g, T(1, .045, 28), [xL, yTrans, 0], [H, 0, 0], cyan));
      rxWaves.push(add(g, T(1, .04, 28), [xL, yBot, 0], [H, 0, 0], volt));
    }

    const val = { level: 50, waves: true, cutaway: true };
    let ySurf = yBot + .5 * span, statusUI = null, maMeter = null;

    function applyState() {
      const p = Math.max(0, Math.min(1, val.level / 100));
      const h = Math.max(.08, p * span);
      ySurf = yBot + h;
      liquid.scale.y = h; liquid.position.y = yBot + h / 2;
      surface.position.y = ySurf;

      const rTop = .72, rBot = Math.min(2.3, .72 + (yTrans - ySurf) * .18), pts = [];
      for (let k = 0; k < 4; k++) {
        const a = k * H + H / 2;
        pts.push(V(xL + Math.cos(a) * rTop, yTrans, Math.sin(a) * rTop), V(xL + Math.cos(a) * rBot, ySurf, Math.sin(a) * rBot));
      }
      beam.geometry.setFromPoints(pts);

      beam.visible = val.waves;
      txWaves.forEach((w) => (w.visible = val.waves));
      rxWaves.forEach((w) => (w.visible = val.waves));
      shellM.opacity = val.cutaway ? .14 : .88; shellM.depthWrite = !val.cutaway;

      const lvlM = p * TANK_H, ma = 4 + p * 16;
      drawLCD(val.level, lvlM, ma);
    }
    applyState();

    return {
      g, fit: 1.2,
      labels: [
        ['Transmitter & sun shield', () => V(xL - 1.5, 8.9, 0)],
        ['4-20 mA conduit', () => V(xL + 3.4, yHead + .8, 0)],
        ['Bolted standpipe', () => V(xL - 1.2, 5.2, 0)],
        ['Ultrasonic transducer', () => V(xL + 1.0, 3.3, 0)],
        ['Blanking zone (dead band)', () => V(xL + 1.3, 2.25, 0)],
        ['Sound pulse (down)', () => V(xL + 1.2, ySurf + (yTrans - ySurf) * .65, 0)],
        ['Echo wave (up)', () => V(xL - 1.2, ySurf + (yTrans - ySurf) * .35, 0)],
        ['Liquid surface', () => V(-1.2, ySurf + .2, 2.0)],
        ['Tank shell', () => V(-5.4, -1.5, 0)]
      ],
      set(p) { val.level = p * 100; applyState(); },
      setControl(name, v) {
        if (name in val) { val[name] = v; applyState(); }
        else if (name === 'status') statusUI = v;
        else if (name === 'maMeter') maMeter = v;
      },
      tick(t) {
        const p = Math.max(0, Math.min(1, val.level / 100));
        if (val.waves) {
          const dist = Math.max(.5, yTrans - ySurf), travel = Math.max(.4, dist / 4.5);
          for (let i = 0; i < 3; i++) {
            const uTx = (t / travel + i / 3) % 1, rTx = .52 + uTx * Math.min(2.0, dist * .18);
            txWaves[i].position.y = yTrans - uTx * dist; txWaves[i].scale.set(rTx, rTx, 1);
            const uRx = (t / travel + i / 3 + .5) % 1, rRx = .52 + (1 - uRx) * Math.min(2.0, dist * .18);
            rxWaves[i].position.y = ySurf + uRx * dist; rxWaves[i].scale.set(rRx, rRx, 1);
          }
        }
        for (let i = 0; i < sigDots.n; i++) sigDots.a.set(sigPath.getPoint((t * (.2 + p * .6) + i / sigDots.n) % 1).toArray(), i * 3);
        sigDots.geo.attributes.position.needsUpdate = true;

        const lvlM = p * TANK_H, airGap = (TANK_H - lvlM) + 1.1; // 1.1 m blanking distance
        const tofMs = (2 * airGap / 343) * 1000, ma = 4 + p * 16;
        const st = val.level > 85 ? 'bad' : val.level < 15 ? 'warn' : 'ok';
        if (maMeter) maMeter.render(ma, ma.toFixed(1) + ' mA', st);
        if (statusUI) statusUI.render([
          { head: true, label: 'Time-of-flight' },
          { label: 'Liquid level', value: Math.round(val.level) + ' % (' + lvlM.toFixed(2) + ' m)', state: st },
          { label: 'Air gap (distance)', value: airGap.toFixed(2) + ' m', state: 'ok' },
          { label: 'Echo round-trip', value: tofMs.toFixed(1) + ' ms', state: 'ok' },
          { label: 'Transmitter output', value: ma.toFixed(1) + ' mA', state: st }
        ]);
      }
    };
  }

  PowerEd.addItem('instruments', {
    id: 'ultrasonic-level',
    name: 'Ultrasonic Level Transmitter',
    category: 'Level',
    title: 'Ultrasonic Level Transmitter',
    principle: 'Mounted on an offset flanged standpipe on the tank roof, the transmitter fires short bursts of high-frequency sound down toward the liquid and times the returning echo. Knowing the speed of sound in air (343 m/s), it calculates the empty air gap, subtracts it from the tank height, and outputs a 4–20 mA signal without ever touching the liquid.',
    more: '<h4>How it measures</h4><ol><li><strong>Pulse:</strong> The transducer fires a brief ultrasonic burst downward through the air space.</li><li><strong>Blanking zone:</strong> A short dead band below the transducer face gives the element time to switch from sending to listening.</li><li><strong>Reflection:</strong> The acoustic wave reflects off the liquid surface and returns upward.</li><li><strong>Level output:</strong> Halving the round-trip time gives the air gap; subtracting from tank height yields level and drives the 4–20 mA output.</li></ol>',
    controls: [
      { type: 'slider', label: 'Liquid level', param: 'level', min: 0, max: 100, step: 1, start: 50, unit: '%', decimals: 0 },
      { type: 'meter', label: '4–20 mA output', param: 'maMeter', min: 4, max: 20 },
    ],
    build: build
  });
})();