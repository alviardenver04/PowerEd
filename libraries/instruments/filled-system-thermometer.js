// Instrument: Filled-System Thermometer — realistic power plant setup with selectable fill medium.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, volt, ink, ghost, add, reshape, segs, dots, hash } = PowerEd.kit;
  const D = Math.PI / 180, MAX_C = 250;
  const cCool = new THREE.Color(0x38bdf8), cWarm = new THREE.Color(0xf59e0b), cHot = new THREE.Color(0xef4444);
  const heatCol = (out, p) => p < .5 ? out.copy(cCool).lerp(cWarm, p * 2) : out.copy(cWarm).lerp(cHot, (p - .5) * 2);

  function build() {
    const g = new THREE.Group(), xW = -2.8, yPipe = -3.8, rPipe = 2.0, xD = 3.2, yD = 2.6;

    // 1. Horizontal process pipe (see-through), raised-face end flanges, and color-shifting fluid volume
    add(g, X(rPipe, rPipe, 7.6, 32), [xW, yPipe, 0], Z, cyan, ghost);
    add(g, X(2.7, 2.7, .32, 32), [xW - 3.8, yPipe, 0], Z, steel);
    add(g, X(2.7, 2.7, .32, 32), [xW + 3.8, yPipe, 0], Z, steel);
    const fluidMat = new THREE.MeshBasicMaterial({ color: cCool.clone(), transparent: true, opacity: .16, depthWrite: false });
    const fluidCore = new THREE.Mesh(X(rPipe - .12, rPipe - .12, 7.3, 28), fluidMat); fluidCore.position.set(xW, yPipe, 0); g.add(fluidCore);

    // 2. Welded pipe nozzle, bolted mating flanges, and hex union nut
    add(g, C(1.05, 1.05, 1.0, 24), [xW, -1.4, 0], Z, steel, ghost);
    add(g, C(1.8, 1.8, .26, 24), [xW, -.82, 0], Z, steel);
    add(g, C(1.8, 1.8, .26, 24), [xW, -.52, 0], Z, cyan);
    for (let i = 0; i < 8; i++) {
      const a = i * 45 * D, bx = xW + Math.cos(a) * 1.44, bz = Math.sin(a) * 1.44;
      add(g, C(.1, .1, .84, 6), [bx, -.67, bz], Z, steel);
      add(g, C(.17, .17, .14, 6), [bx, -.28, bz], Z, ink);
      add(g, C(.17, .17, .14, 6), [bx, -1.06, bz], Z, ink);
    }
    add(g, C(.68, .68, .48, 6), [xW, -.12, 0], Z, sky);

    // 3. Tapered barstock thermowell (cutaway toggleable) and sealed sensing bulb
    const wellMat = new THREE.MeshBasicMaterial({ color: steel, transparent: true, opacity: .18, depthWrite: false });
    add(g, C(.76, .48, 4.1, 24), [xW, -2.6, 0], Z, steel, wellMat);
    add(g, C(.48, .34, .26, 24), [xW, -4.78, 0], Z, steel);

    const bulb = add(g, C(.32, .32, 1.85, 20), [xW, -3.65, 0], Z, cCool.clone(), ghost), bulbEdgeMat = bulb.children[0].material;
    const bulbCoreMat = new THREE.MeshBasicMaterial({ color: cCool.clone(), transparent: true, opacity: .45, depthWrite: false });
    const bulbCore = new THREE.Mesh(C(.26, .26, 1.72, 18), bulbCoreMat); bulbCore.position.set(xW, -3.65, 0); g.add(bulbCore);

    // 4. Flexible armored stainless-steel capillary tube routing from the bulb to the remote dial case
    const capCurve = new THREE.CatmullRomCurve3([V(xW, -2.72, 0), V(xW, .5, 0), V(xW + .3, 2.2, 0), V(.2, 2.3, 0), V(1.6, -.6, 0), V(xD, -.85, 0), V(xD, .15, 0)]);
    add(g, new THREE.TubeGeometry(capCurve, 48, .12, 8, false), Z, Z, steel, ghost, 35);
    const capLineMat = new THREE.LineBasicMaterial({ color: cCool.clone() });
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(capCurve.getPoints(64)), capLineMat));

    // 5. Remote wall/panel-mounted dial case (cutaway toggleable)
    const dialG = new THREE.Group(); dialG.position.set(xD, yD, 0); g.add(dialG);
    const caseMat = new THREE.MeshBasicMaterial({ color: cyan, transparent: true, opacity: .18, depthWrite: false });
    add(dialG, C(2.65, 2.65, 1.1, 40).rotateX(H), [0, 0, -.15], Z, cyan, caseMat);
    add(dialG, T(2.68, .16, 40), [0, 0, .46], Z, cyan);
    add(dialG, C(2.48, 2.48, .06, 40).rotateX(H), [0, 0, .28], Z, steel, ghost);
    add(dialG, B(.95, .75, .85), [0, -2.25, -.1], Z, steel);
    add(dialG, C(.42, .42, .65, 6), [0, -2.8, -.1], Z, sky);

    const ticks = [];
    for (let k = 0; k <= 25; k++) {
      const a = (225 - 270 * k / 25) * D, rIn = k % 5 ? 2.15 : 1.92;
      ticks.push(V(Math.cos(a) * rIn, Math.sin(a) * rIn, .34), V(Math.cos(a) * 2.34, Math.sin(a) * 2.34, .34));
    }
    dialG.add(segs(ticks, ink));

    // 6. C-type Bourdon tube inside the dial case
    const bTube = add(dialG, B(.1, .1, .1), Z, Z, cCool.clone(), ghost, 28), bEdgeMat = bTube.children[0].material;
    const tipPin = add(dialG, C(.14, .14, .35, 10).rotateX(H), [0, 0, .05], Z, ink);
    const linkLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, .08), V(0, 0, .08)]), new THREE.LineBasicMaterial({ color: ink }));
    dialG.add(linkLine);

    const nd = new THREE.Group(); nd.position.set(0, 0, .38); dialG.add(nd);
    add(nd, C(.08, .08, .65, 10).rotateX(H), [0, 0, -.25], Z, ink);
    add(nd, B(.14, 2.05, .06), [0, .82, .06], Z, ink);
    add(nd, B(.18, .55, .06), [0, -.32, .06], Z, ink);
    add(nd, C(.22, .22, .14, 12).rotateX(H), [0, 0, .06], Z, volt);

    function bourdonGeo(p) {
      const sw = (245 - 32 * p) * D, R = 1.48 * (245 * D) / sw, a0 = -105 * D;
      const cX = -.35 - Math.cos(a0) * R, cY = -1.65 - Math.sin(a0) * R;
      const pts = [V(0, -2.05, -.05), V(-.35, -1.65, -.05)];
      for (let k = 1; k <= 32; k++) { const a = a0 - sw * (k / 32); pts.push(V(cX + Math.cos(a) * R, cY + Math.sin(a) * R, -.05)); }
      return { geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, .16, 8, false), tip: pts[pts.length - 1] };
    }

    // 7. Animated heated fluid molecules, inward heat pulses, and expanding fill-fluid pulses
    const fluidDots = dots(g, 42, cCool.clone()), heat = dots(g, 14, cCool.clone()), capFlow = dots(g, 20, cCool.clone());

    const val = { temp: 88, fillType: 'liquid', particles: true, cutaway: true };
    let temp = 88 / MAX_C, effP = temp, nAng = 0, bTipWorld = V(xD, yD, 0), statusUI = null;

    function applyState() {
      temp = Math.max(0, Math.min(1, val.temp / MAX_C));
      // Class II (vapor) expands nonlinearly; Class I (liquid) and Class III (gas) are linear
      effP = val.fillType === 'vapor' ? Math.pow(temp, 1.65) : temp;

      heatCol(fluidMat.color, temp); fluidMat.opacity = .12 + temp * .24;
      heatCol(fluidDots.m.color, temp); heatCol(heat.m.color, temp);
      heatCol(bulbEdgeMat.color, temp); heatCol(bulbCoreMat.color, temp);
      heatCol(capLineMat.color, effP); heatCol(capFlow.m.color, effP); heatCol(bEdgeMat.color, effP);

      const b = bourdonGeo(effP);
      reshape(bTube, b.geo, 28);
      tipPin.position.set(b.tip.x, b.tip.y, .05);
      bTipWorld = V(xD + b.tip.x, yD + b.tip.y, 0);

      nAng = (225 - 270 * effP) * D;
      nd.rotation.z = nAng - H;
      const crankA = nAng - 120 * D;
      linkLine.geometry.setFromPoints([V(b.tip.x, b.tip.y, .08), V(Math.cos(crankA) * .55, Math.sin(crankA) * .55, .08)]);

      wellMat.opacity = val.cutaway ? .18 : .94; wellMat.depthWrite = !val.cutaway;
      caseMat.opacity = val.cutaway ? .18 : .85; caseMat.depthWrite = !val.cutaway;
      [fluidDots, heat, capFlow].forEach((d) => (d.m.visible = val.particles));
    }
    applyState();

    return {
      g, fit: 1.25,
      labels: [
        ['Remote dial & pointer (°C)', () => V(xD + Math.cos(nAng) * 1.9, yD + Math.sin(nAng) * 1.9, .6)],
        ['Bourdon tube (expands)', () => bTipWorld.clone().add(V(.6, .5, .3))],
        ['Armored capillary tube', () => V(.1, 2.6, 0)],
        ['Bolted flange & union', () => V(xW + 2.0, -.5, 0)],
        ['Tapered thermowell', () => V(xW + 1.1, -2.4, 0)],
        ['Sealed sensing bulb', () => V(xW - 1.2, -3.7, 0)],
        ['Heated process fluid', () => V(xW - 2.6, -1.6, 0)]
      ],
      set(p) { val.temp = p * MAX_C; applyState(); },
      setControl(name, v) {
        if (name in val) { val[name] = v; applyState(); }
        else if (name === 'status') statusUI = v;
      },
      tick(t) {
        if (val.particles) {
          const vibAmp = .04 + temp * .24, vibFreq = 2.5 + temp * 11, riseSpd = .12 + temp * .95;
          for (let i = 0; i < fluidDots.n; i++) {
            const bx = (xW - 3.5) + hash(i, 1) * 7.0, bz = (hash(i, 2) * 2 - 1) * (rPipe - .45);
            const maxDy = Math.sqrt(Math.max(.1, (rPipe - .32) ** 2 - bz * bz)), uRise = (hash(i, 3) + t * riseSpd * (.4 + hash(i, 6) * .6)) % 1;
            let x = bx + Math.sin(t * vibFreq + i * 2.1) * vibAmp, y = (yPipe - maxDy) + uRise * (2 * maxDy) + Math.cos(t * vibFreq * 1.2 + i * 3.7) * vibAmp * .6, z = bz + Math.sin(t * vibFreq * .9 + i * 4.3) * vibAmp;
            if (Math.abs(x - xW) < .95 && y > -4.9 && Math.abs(z) < .85) z += (z >= 0 ? 1 : -1) * (.9 - Math.abs(z));
            fluidDots.a.set([x, y, z], i * 3);
          }
          fluidDots.geo.attributes.position.needsUpdate = true;

          const hSpd = .35 + temp * 1.25;
          for (let i = 0; i < heat.n; i++) {
            const u = (t * hSpd + i / heat.n) % 1, a = hash(i, 4) * Math.PI * 2, r = .88 - u * .56;
            heat.a.set([xW + Math.cos(a) * r, -4.5 + hash(i, 5) * 1.7, Math.sin(a) * r], i * 3);
          }
          heat.geo.attributes.position.needsUpdate = true; heat.m.opacity = .15 + temp * .85;

          const cSpd = .12 + effP * .85;
          for (let i = 0; i < capFlow.n; i++) {
            const pt = capCurve.getPoint((t * cSpd + i / capFlow.n) % 1);
            capFlow.a.set([pt.x, pt.y, pt.z], i * 3);
          }
          capFlow.geo.attributes.position.needsUpdate = true; capFlow.m.opacity = .25 + effP * .75;
        }

        if (statusUI) {
          const c = temp * MAX_C, st = temp > .8 ? 'bad' : temp > .55 ? 'warn' : 'ok';
          const bar = val.fillType === 'liquid' ? 10 + effP * 35 : val.fillType === 'vapor' ? 1 + effP * 18 : 5 + effP * 12;
          const cls = val.fillType === 'liquid' ? 'Class I (Linear)' : val.fillType === 'vapor' ? 'Class II (Nonlinear)' : 'Class III (Linear)';
          statusUI.render([
            { head: true, label: 'Filled-system state' },
            { label: 'Process temp', value: Math.round(c) + ' °C', state: st },
            { label: 'Capillary pressure', value: bar.toFixed(1) + ' bar', state: st },
            { label: 'Fill response', value: cls, state: 'ok' }
          ]);
        }
      }
    };
  }

  PowerEd.addItem('instruments', {
    id: 'filled-bulb-thermometer',
    name: 'Filled-System Thermometer',
    category: 'Temperature',
    title: 'Filled-System Thermometer',
    principle: 'A filled-system (or filled-bulb) thermometer measures temperature using thermal expansion inside a completely sealed metal circuit: a sensing bulb, a thin armored capillary tube, and a coiled Bourdon tube inside a remote dial gauge. As the process fluid heats the bulb, the trapped liquid, vapor, or gas expands and pushes pressure through the capillary to uncoil the Bourdon tube and sweep the pointer—with no electrical power required.',
    more: '<h4>How it measures</h4><ol><li><strong>Heat conduction:</strong> Hot process fluid conducts heat through the tapered thermowell into the sealed sensing bulb.</li><li><strong>Thermal expansion:</strong> Liquid (Class I) and gas (Class III) expand linearly, while vapor pressure (Class II) rises nonlinearly with temperature.</li><li><strong>Capillary transmission:</strong> Internal pressure travels through the armored capillary tube to a remote panel-mounted dial gauge.</li><li><strong>Mechanical indication:</strong> Rising pressure uncoils the Bourdon tube, sweeping the pointer across the °C scale.</li></ol>',
    controls: [
      { type: 'slider', label: 'Process temp', param: 'temp', min: 0, max: MAX_C, step: 1, start: 88, unit: '°C', decimals: 0 },
    ],
    build: build
  });
})();