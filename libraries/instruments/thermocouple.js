// Instrument: Thermocouple Transmitter (Type K, tag TT) — cutaway sensing element + realistic digital head transmitter.
(function () {
  const {
    H,
    Z,
    V,
    C,
    X,
    B,
    T,
    cyan,
    sky,
    steel,
    volt,
    ink,
    ghost,
    add,
    segs,
    dots,
    hash,
  } = PowerEd.kit;
  const D = Math.PI / 180,
    MAX_C = 600;
  const cCool = new THREE.Color(0x38bdf8),
    cWarm = new THREE.Color(0xf59e0b),
    cHot = new THREE.Color(0xef4444);
  const heatCol = (out, p) =>
    p < 0.5
      ? out.copy(cCool).lerp(cWarm, p * 2)
      : out.copy(cWarm).lerp(cHot, (p - 0.5) * 2);

  function build() {
    const g = new THREE.Group(),
      yPipe = -4.6,
      rPipe = 2.3,
      xLeg = 0.44,
      yHead = 4.25;

    // 1. Horizontal process pipe (see-through), end flanges, and color-shifting fluid volume
    add(g, X(rPipe, rPipe, 11.4, 32), [0, yPipe, 0], Z, cyan, ghost);
    add(g, X(3.0, 3.0, 0.34, 32), [-5.7, yPipe, 0], Z, steel);
    add(g, X(3.0, 3.0, 0.34, 32), [5.7, yPipe, 0], Z, steel);
    const fluidMat = new THREE.MeshBasicMaterial({
      color: cCool.clone(),
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    });
    const fluidCore = new THREE.Mesh(
      X(rPipe - 0.12, rPipe - 0.12, 11.1, 28),
      fluidMat,
    );
    fluidCore.position.set(0, yPipe, 0);
    g.add(fluidCore);

    // 2. Welded pipe nozzle and bolted mounting flanges
    add(g, C(1.25, 1.25, 1.1, 24), [0, -1.85, 0], Z, steel, ghost);
    add(g, C(2.1, 2.1, 0.28, 24), [0, -1.15, 0], Z, steel);
    add(g, C(2.1, 2.1, 0.28, 24), [0, -0.82, 0], Z, cyan);
    for (let i = 0; i < 8; i++) {
      const a = i * 45 * D,
        bx = Math.cos(a) * 1.72,
        bz = Math.sin(a) * 1.72;
      add(g, C(0.11, 0.11, 0.9, 6), [bx, -0.98, bz], Z, steel);
      add(g, C(0.19, 0.19, 0.15, 6), [bx, -0.58, bz], Z, ink);
      add(g, C(0.19, 0.19, 0.15, 6), [bx, -1.38, bz], Z, ink);
    }

    // 3. Tapered thermowell & nipple-union-nipple neck
    add(g, C(1.05, 0.72, 4.4, 24), [0, -3.15, 0], Z, steel, ghost);
    add(g, C(0.72, 0.52, 0.3, 24), [0, -5.5, 0], Z, steel, ghost);
    add(g, C(0.82, 0.82, 2.75, 20), [0, 0.7, 0], Z, steel, ghost);
    add(g, C(1.1, 1.1, 0.45, 6), [0, 0.7, 0], Z, sky); // union hex

    // 4. Sensing element: Chromel (+) & Alumel (-) legs, ceramic insulators, welded hot junction
    add(g, C(0.13, 0.13, 6.75, 12), [-xLeg, -0.95, 0], Z, sky);
    add(g, C(0.13, 0.13, 6.75, 12), [xLeg, -0.95, 0], Z, volt);
    for (let y = -3.4; y <= 1.2; y += 1.5)
      add(g, B(1.22, 0.24, 0.34), [0, y, 0], Z, steel, ghost);
    add(g, C(0.13, 0.11, 0.86, 12), [-0.22, -4.68, 0], [0, 0, 0.54], sky);
    add(g, C(0.13, 0.11, 0.86, 12), [0.22, -4.68, 0], [0, 0, -0.54], volt);
    const bead = add(
        g,
        C(0.28, 0.22, 0.38, 16),
        [0, -5.08, 0],
        Z,
        cCool.clone(),
      ),
      beadEdgeMat = bead.children[0].material;
    const beadHalo = add(
        g,
        T(0.44, 0.05, 20),
        [0, -5.08, 0],
        [H, 0, 0],
        cCool.clone(),
      ),
      haloEdgeMat = beadHalo.children[0].material;

    // 5. Realistic cast explosion-proof transmitter head (horizontal barrel + threaded front bezel + side conduit)
    add(g, C(1.95, 1.95, 2.4, 32).rotateX(H), [0, yHead, -0.2], Z, cyan, ghost);
    add(g, C(2.1, 2.1, 0.42, 32).rotateX(H), [0, yHead, 0.98], Z, steel); // threaded front cover ring
    add(g, T(1.88, 0.14, 32), [0, yHead, 1.18], Z, sky); // glass window bezel
    add(g, C(1.95, 1.95, 0.25, 32).rotateX(H), [0, yHead, -1.42], Z, steel); // rear terminal cover
    // Cold-junction terminal block (visible inside lower neck entry)
    add(g, B(1.85, 0.38, 0.65), [0, 2.55, -0.1], Z, steel);
    add(g, C(0.15, 0.15, 0.42, 12), [-xLeg, 2.75, -0.1], Z, sky);
    add(g, C(0.15, 0.15, 0.42, 12), [xLeg, 2.75, -0.1], Z, volt);
    const emfBar = add(
        g,
        B(0.12, 0.14, 0.14),
        [0, 2.82, 0.18],
        Z,
        cCool.clone(),
      ),
      emfBarMat = emfBar.children[0].material;

    // 6. Live 3D Digital LCD indicator on the transmitter face
    const lcdCv = document.createElement("canvas");
    lcdCv.width = 256;
    lcdCv.height = 160;
    const lcdCtx = lcdCv.getContext("2d"),
      lcdTex = new THREE.CanvasTexture(lcdCv);
    const lcdMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 1.48),
      new THREE.MeshBasicMaterial({ map: lcdTex }),
    );
    lcdMesh.position.set(0, yHead, 1.21);
    g.add(lcdMesh);
    function drawLCD(c, mv, p) {
      lcdCtx.fillStyle = "#0f172a";
      lcdCtx.fillRect(0, 0, 256, 160);
      lcdCtx.strokeStyle = "#334155";
      lcdCtx.lineWidth = 4;
      lcdCtx.strokeRect(4, 4, 248, 152);
      lcdCtx.fillStyle = "#94a3b8";
      lcdCtx.font = "bold 20px monospace";
      lcdCtx.textAlign = "left";
      lcdCtx.fillText("TT-101  TYPE K", 16, 30);
      lcdCtx.fillStyle =
        p > 0.75 ? "#f87171" : p > 0.45 ? "#fbbf24" : "#38bdf8";
      lcdCtx.font = "bold 58px monospace";
      lcdCtx.textAlign = "right";
      lcdCtx.fillText(Math.round(c) + " °C", 240, 96);
      lcdCtx.fillStyle = "#cbd5e1";
      lcdCtx.font = "bold 24px monospace";
      lcdCtx.fillText(mv + " mV   4-20mA", 240, 138);
      lcdTex.needsUpdate = true;
    }

    // Side conduit gland & 4-20 mA signal cable to control room
    add(g, X(0.34, 0.34, 0.8, 14), [2.25, yHead, -0.2], Z, steel);
    add(g, X(0.46, 0.46, 0.26, 6), [2.6, yHead, -0.2], Z, sky);
    const cablePts = [
      V(2.75, yHead, -0.2),
      V(4.2, yHead, -0.2),
      V(4.2, yHead + 2.2, -0.2),
    ];
    g.add(segs([cablePts[0], cablePts[1], cablePts[1], cablePts[2]], volt));
    const sigDots = dots(g, 10, new THREE.Color(0xfacc15)),
      sigPath = new THREE.CatmullRomCurve3(cablePts, false, "catmullrom", 0);

    // 7. Animated heated fluid, inward heat pulses, and differential Seebeck electron drift
    const fluidDots = dots(g, 44, cCool.clone()),
      heat = dots(g, 14, cCool.clone());
    const driftPos = dots(g, 14, sky),
      driftNeg = dots(g, 14, volt);
    let temp = 0.35,
      emfUI = null;

    function set(p) {
      temp = Math.max(0, Math.min(1, p));
      const c = temp * MAX_C,
        mv = (c * 0.0415).toFixed(1);
      heatCol(fluidMat.color, temp);
      fluidMat.opacity = 0.12 + temp * 0.22;
      heatCol(fluidDots.m.color, temp);
      heatCol(heat.m.color, temp);
      heatCol(beadEdgeMat.color, temp);
      heatCol(haloEdgeMat.color, temp);
      heatCol(emfBarMat.color, temp);
      emfBar.scale.x = 1 + temp * 6.2;
      drawLCD(c, mv, temp);
      if (emfUI)
        emfUI.render(
          mv + " mV",
          temp > 0.75 ? "bad" : temp > 0.45 ? "warn" : "ok",
        );
    }
    set(210 / MAX_C);

    return {
      g,
      fit: 1.2,
      labels: [
        ["Digital transmitter (LCD)", () => V(-2.1, yHead + 0.9, 1.2)],
        ["4-20 mA conduit", () => V(3.6, yHead + 0.5, 0)],
        ["Cold-junction terminals", () => V(-1.5, 2.75, 0.2)],
        ["Chromel (+) leg", () => V(-1.25, -0.6, 0)],
        ["Alumel (-) leg", () => V(1.25, -0.6, 0)],
        ["Ceramic insulators", () => V(1.25, -1.9, 0)],
        ["Tapered thermowell", () => V(1.3, -3.5, 0)],
        ["Welded hot junction", () => V(1.15, -5.08, 0)],
        ["Heated process fluid", () => V(-4.2, -2.5, 0)],
      ],
      set,
      setControl(name, v) {
        if (name === "temp") set(v / MAX_C);
        else if (name === "emfOut") {
          emfUI = v;
          set(temp);
        }
      },
      tick(t) {
        const vibAmp = 0.04 + temp * 0.26,
          vibFreq = 2.5 + temp * 11,
          riseSpd = 0.12 + temp * 0.95;
        for (let i = 0; i < fluidDots.n; i++) {
          const bx = -5.1 + hash(i, 1) * 10.2,
            bz = (hash(i, 2) * 2 - 1) * (rPipe - 0.5);
          const maxDy = Math.sqrt(Math.max(0.1, (rPipe - 0.35) ** 2 - bz * bz)),
            uRise = (hash(i, 3) + t * riseSpd * (0.4 + hash(i, 6) * 0.6)) % 1;
          let x = bx + Math.sin(t * vibFreq + i * 2.1) * vibAmp,
            y =
              yPipe -
              maxDy +
              uRise * (2 * maxDy) +
              Math.cos(t * vibFreq * 1.2 + i * 3.7) * vibAmp * 0.6,
            z = bz + Math.sin(t * vibFreq * 0.9 + i * 4.3) * vibAmp;
          if (Math.abs(x) < 1.15 && y > -5.7 && Math.abs(z) < 1.05)
            z += (z >= 0 ? 1 : -1) * (1.1 - Math.abs(z));
          fluidDots.a.set([x, y, z], i * 3);
        }
        fluidDots.geo.attributes.position.needsUpdate = true;

        const hSpd = 0.35 + temp * 1.25;
        for (let i = 0; i < heat.n; i++) {
          const u = (t * hSpd + i / heat.n) % 1,
            a = hash(i, 4) * Math.PI * 2,
            r = 1.05 - u * 0.7;
          heat.a.set(
            [Math.cos(a) * r, -5.3 + hash(i, 5) * 0.55, Math.sin(a) * r],
            i * 3,
          );
        }
        heat.geo.attributes.position.needsUpdate = true;
        heat.m.opacity = 0.15 + temp * 0.85;

        const spdPos = 0.2 + temp * 1.45,
          spdNeg = 0.07 + temp * 0.5;
        for (let i = 0; i < driftPos.n; i++) {
          const uP = (t * spdPos + i / driftPos.n) % 1,
            uN = (t * spdNeg + i / driftNeg.n) % 1;
          driftPos.a.set(
            [uP < 0.1 ? -xLeg * (uP / 0.1) : -xLeg, -5.0 + uP * 7.7, 0.22],
            i * 3,
          );
          driftNeg.a.set(
            [uN < 0.1 ? xLeg * (uN / 0.1) : xLeg, -5.0 + uN * 7.7, 0.22],
            i * 3,
          );
        }
        driftPos.geo.attributes.position.needsUpdate = true;
        driftNeg.geo.attributes.position.needsUpdate = true;
        driftPos.m.opacity = 0.25 + temp * 0.75;
        driftNeg.m.opacity = 0.25 + temp * 0.75;

        for (let i = 0; i < sigDots.n; i++)
          sigDots.a.set(
            sigPath
              .getPoint((t * (0.2 + temp * 0.6) + i / sigDots.n) % 1)
              .toArray(),
            i * 3,
          );
        sigDots.geo.attributes.position.needsUpdate = true;
      },
    };
  }

  PowerEd.addItem("instruments", {
    id: "thermocouple-sensor",
    name: "Thermocouple Transmitter (Type K)",
    category: "Temperature",
    title: "Thermocouple transmitter (Type K)",
    principle:
      "A thermocouple generates a tiny millivolt voltage directly from heat. Two dissimilar metal rods (Chromel and Alumel) are welded at the hot junction inside a thermowell. Heating the tip drives electrons at different rates along each leg (the Seebeck effect), creating a voltage at the cold-junction terminals that the head-mounted transmitter converts into a digital °C readout and a 4–20 mA control signal.",
    more: "<h4>How it measures</h4><ol><li><strong>Heat conduction:</strong> Hot process fluid heats the welded hot junction bead at the tip of the thermowell.</li><li><strong>Seebeck voltage (EMF):</strong> Because electrons diffuse faster in Chromel (+) than Alumel (-), a predictable voltage (~41.5 µV/°C for Type K) builds up across the cold-junction terminals.</li><li><strong>Digital transmitter:</strong> The head electronics compensate for cold-junction temperature, display °C and mV on the LCD, and send a 4–20 mA signal through the side conduit.</li></ol>",
    controls: [
      {
        type: "slider",
        label: "Process temp",
        param: "temp",
        min: 0,
        max: MAX_C,
        step: 1,
        start: 210,
        unit: "°C",
        decimals: 0,
      },
      { type: "readout", label: "Seebeck EMF", param: "emfOut" },
    ],
    build: build,
  });
})();
