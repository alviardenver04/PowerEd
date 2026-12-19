// Instrument: Capacitive Point Level Sensor (LSH) — top-mounted probe + grounded tank wall capacitor.
(function () {
  const { H, Z, V, C, X, T, cyan, sky, steel, volt, ghost, add, segs, dots } = PowerEd.kit;

  function build() {
    const g = new THREE.Group();
    const rTank = 4.4, yBot = -5.4, yMax = 3.6, span = yMax - yBot;
    const xS = 2.85, yTip = 1.35; // probe positioned near grounded tank wall (gap d = 1.55)

    // 1. Grounded metallic tank (Plate 2), conical roof, foundation, and bottom outlet
    add(g, C(rTank, rTank, 9.6, 40), [0, -.8, 0], Z, cyan, ghost);
    add(g, C(.5, rTank + .15, .95, 40), [0, 4.45, 0], Z, steel, ghost);
    add(g, C(5.0, 5.2, .65, 40), [0, -5.92, 0], Z, steel);
    add(g, X(.5, .5, 1.0, 16), [-rTank - .45, -4.5, 0], Z, steel);
    add(g, X(.85, .85, .2, 20), [-rTank - .95, -4.5, 0], Z, steel);

    // 2. Top-mounted vertical capacitive point level switch (pointing straight down)
    const sensorG = new THREE.Group();
    sensorG.position.set(xS, 0, 0);
    g.add(sensorG);

    add(sensorG, C(.45, .45, 1.05, 18), [0, 4.55, 0], Z, steel);      // roof nozzle
    add(sensorG, C(.62, .62, .28, 6), [0, 5.18, 0], Z, sky);         // hex process connection
    add(sensorG, C(.7, .7, 1.2, 24), [0, 5.98, 0], Z, cyan);         // electronics housing
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const ledRing = new THREE.Mesh(C(.74, .74, .22, 24), ledMat); ledRing.position.set(0, 6.68, 0); sensorG.add(ledRing);
    add(sensorG, C(.64, .64, .16, 24), [0, 6.86, 0], Z, steel);

    // Side cable gland & discrete relay output cable
    add(sensorG, X(.18, .18, .45, 12), [.85, 5.98, 0], Z, steel);
    add(sensorG, X(.26, .26, .18, 6), [1.1, 5.98, 0], Z, sky);
    const cablePts = [V(xS + 1.2, 5.98, 0), V(xS + 2.2, 5.98, 0), V(xS + 2.2, 7.5, 0)];
    g.add(segs([cablePts[0], cablePts[1], cablePts[1], cablePts[2]], volt));
    const sigDots = dots(g, 8, new THREE.Color(0xfacc15)), sigPath = new THREE.CatmullRomCurve3(cablePts, false, 'catmullrom', 0);

    // Probe hanging down: inactive ground shield -> PTFE insulator -> active sensing electrode (Plate 1)
    add(sensorG, C(.22, .22, 1.7, 16), [0, 3.45, 0], Z, steel);
    add(sensorG, C(.21, .21, .42, 16), [0, 2.4, 0], Z, 0xe2e8f0);
    add(sensorG, C(.18, .18, .85, 16), [0, 1.77, 0], Z, cyan);
    add(sensorG, new THREE.SphereGeometry(.18, 14, 12), [0, yTip, 0], Z, cyan);

    // 3. Electric field bridging the gap (d) between active probe (Plate 1) and grounded tank wall (Plate 2)
    const efCurves = [], efPts = [];
    for (let r = 0; r < 4; r++) {
      const y0 = 2.08 - r * .24;
      for (let zOff of [-.45, 0, .45]) {
        const xWall = Math.sqrt(Math.max(.1, rTank * rTank - zOff * zOff)) - .06;
        const curve = new THREE.QuadraticBezierCurve3(
          V(xS + .18, y0, 0),
          V((xS + xWall) * .5, y0 + (r === 0 ? .12 : r === 3 ? -.16 : 0), zOff * .7),
          V(xWall, y0, zOff)
        );
        efCurves.push(curve);
        const pts = curve.getPoints(10);
        for (let j = 0; j < pts.length - 1; j++) efPts.push(pts[j], pts[j + 1]);
      }
    }
    const eField = segs(efPts, sky);
    eField.material.transparent = true; eField.material.opacity = .32;
    g.add(eField);
    const efDots = dots(g, 36, new THREE.Color(0x38bdf8));

    // 4. Liquid volume, surface ring, and 75% trip-level reference ring
    const fluidM = new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: .24, depthWrite: false });
    const liquid = add(g, C(rTank - .14, rTank - .14, 1, 40), [0, yBot, 0], Z, sky, fluidM);
    const surface = add(g, T(rTank - .16, .055, 40), [0, yBot, 0], [H, 0, 0], sky);
    add(g, T(rTank + .04, .03, 40), [0, yTip, 0], [H, 0, 0], steel);

    let level = 45, ySurf = yBot + .45 * span, cover = 0, capPf = 12, tripped = false, tripLamp = null, capUI = null;

    function applyState() {
      const p = Math.max(0, Math.min(1, level / 100));
      const h = Math.max(.08, p * span);
      ySurf = yBot + h;
      liquid.scale.y = h; liquid.position.y = yBot + h / 2;
      surface.position.y = ySurf;

      // Dielectric jump as liquid replaces air (εr ≈ 1 -> 80) in the electric field gap
      cover = Math.max(0, Math.min(1, (ySurf - (yTip - .1)) / .65));
      capPf = 12 + cover * 68;
      tripped = ySurf >= yTip;

      ledMat.color.setHex(tripped ? 0xef4444 : 0x22c55e);
      eField.material.color.setHex(tripped ? 0xf59e0b : 0x38bdf8);
      efDots.m.color.setHex(tripped ? 0xfbbf24 : 0x38bdf8);
      sigDots.m.visible = tripped;
    }
    applyState();

    return {
      g, fit: 1.22,
      labels: [
        ['Electronics & threshold switch', () => V(xS - 1.5, 6.6, 0)],
        ['Discrete switch output', () => V(xS + 2.6, 6.9, 0)],
        ['PTFE insulator', () => V(xS - 1.1, 2.4, 0)],
        ['Active probe (Plate 1)', () => V(xS - 1.1, 1.65, 0)],
        ['E-field & dielectric gap (d)', () => V(xS + .8, 2.35, 0)],
        ['Grounded tank wall (Plate 2)', () => V(rTank + 1.0, 1.35, 0)],
        ['Process medium (εr ≈ 80)', () => V(-1.4, ySurf + .25, 1.8)]
      ],
      set(p) { level = p * 100; applyState(); },
      setControl(name, v) {
        if (name === 'level') { level = v; applyState(); }
        else if (name === 'tripLamp') tripLamp = v;
        else if (name === 'capOut') capUI = v;
      },
      tick(t) {
        const fSpd = .35 + cover * 1.1;
        for (let i = 0; i < efDots.n; i++) {
          const curve = efCurves[i % efCurves.length];
          const phase = Math.floor(i / efCurves.length) / Math.ceil(efDots.n / efCurves.length);
          const u = (t * fSpd + phase + (i % 4) * .09) % 1;
          efDots.a.set(curve.getPoint(u).toArray(), i * 3);
        }
        efDots.geo.attributes.position.needsUpdate = true;
        efDots.m.opacity = .4 + cover * .55;
        eField.material.opacity = .22 + cover * .42 + Math.sin(t * 8) * .06;

        if (tripped) {
          for (let i = 0; i < sigDots.n; i++) sigDots.a.set(sigPath.getPoint((t * .65 + i / sigDots.n) % 1).toArray(), i * 3);
          sigDots.geo.attributes.position.needsUpdate = true;
        }
        if (tripLamp) tripLamp.render(tripped ? 'bad' : 'ok', tripped ? 'HIGH LEVEL TRIP' : 'UNCOVERED (AIR)');
        if (capUI) capUI.render(capPf.toFixed(1) + ' pF', tripped ? 'warn' : 'ok');
      }
    };
  }

  PowerEd.addItem('instruments', {
    id: 'capacitive-point-level',
    name: 'Capacitive Point Level Sensor',
    category: 'Level',
    title: 'Capacitive point level sensor',
    principle: 'A capacitive point level sensor detects a sudden jump in electrical capacitance when liquid, powder, or bulk solid replaces air around its sensing probe at a specific height. The probe acts as one capacitor plate and the grounded metal tank wall acts as the other. When material enters the electric field, the higher dielectric constant raises capacitance past a setpoint and flips a discrete switch output.',
    more: '<h4>How it works</h4><ol><li><strong>Capacitor setup:</strong> The active sensing probe acts as one electrode (plate), and the grounded metal tank wall—or a built-in reference shield—acts as the other.</li><li><strong>Dielectric shift:</strong> Capacitance follows C = ε · A / d. Air has a dielectric constant near 1, while process media are higher (water ≈ 80 at 20 °C, diesel ≈ 2.1).</li><li><strong>Threshold switching:</strong> When material enters the electric field at the probe tip, capacitance jumps above the setpoint and flips a discrete switch output (relay, LED, or alarm) rather than reporting a continuous level.</li></ol>',
    controls: [
      { type: 'slider', label: 'Liquid level', param: 'level', min: 0, max: 100, step: 1, start: 45, unit: '%', decimals: 0 },
      { type: 'readout', label: 'Capacitance', param: 'capOut' },
      { type: 'lamp', label: 'High-level switch', param: 'tripLamp' }
    ],
    build: build
  });
})();