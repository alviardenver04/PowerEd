// Valve: plug valve (a tapered plug with a rectangular through-port turns a quarter-turn inside a tapered body).
(function () {
  const {
    H,
    Z,
    V,
    C,
    X,
    B,
    T,
    col,
    cyan,
    sky,
    steel,
    volt,
    ink,
    add,
    segs,
    dots,
    hash,
  } = PowerEd.kit;

  function build() {
    const g = new THREE.Group();
    const dg = new THREE.Group();
    g.add(dg);
    g.rotation.set(0.26, 0.58, 0);
    g.position.set(0, -1.6, 0);

    const Rb = 2.5;
    const portW = 1.7;
    const portH = 3.4;
    let al = H * 0.5;
    let fq = 0;

    const thin = new THREE.MeshBasicMaterial({
      color: col("--surface"),
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    });
    const plugMat = new THREE.MeshBasicMaterial({
      color: volt,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    });
    const portMat = new THREE.MeshBasicMaterial({
      color: col("--surface"),
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const water = (o) =>
      new THREE.MeshBasicMaterial({
        color: sky,
        transparent: true,
        opacity: o,
        depthWrite: false,
      });

    // Connected pipes, raised-face end flanges, wall lines, rings and water columns
    const flg = new THREE.LatheGeometry(
      [
        [Rb, -0.38],
        [4.2, -0.38],
        [4.2, 0.38],
        [Rb, 0.38],
        [Rb, -0.38],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      36,
    ).rotateZ(H);

    const wl = [];
    for (const s of [-1, 1]) {
      add(g, X(Rb, Rb, 6.8, 32), [s * 7.1, 0, 0], Z, cyan, thin);
      add(g, flg, [s * 3.4, 0, 0], Z, sky);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const y = Math.cos(a) * Rb;
        const z = Math.sin(a) * Rb;
        wl.push(V(s * 3.8, y, z), V(s * 10.5, y, z));
      }
      for (const x of [5.7, 8.1, 10.3]) {
        for (let k = 0; k < 32; k++) {
          const a = (k / 32) * Math.PI * 2;
          const b = ((k + 1) / 32) * Math.PI * 2;
          wl.push(
            V(s * x, Math.cos(a) * Rb, Math.sin(a) * Rb),
            V(s * x, Math.cos(b) * Rb, Math.sin(b) * Rb),
          );
        }
      }
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        add(
          g,
          X(0.22, 0.22, 1.25, 8),
          [s * 3.4, Math.cos(a) * 3.55, Math.sin(a) * 3.55],
          Z,
          steel,
        );
      }
    }
    g.add(segs(wl, cyan));

    const wU = new THREE.Mesh(X(Rb - 0.1, Rb - 0.1, 6.8, 32), water(0.2));
    const wD = new THREE.Mesh(X(Rb - 0.1, Rb - 0.1, 6.8, 32), water(0.04));
    wU.position.x = -7.1;
    wD.position.x = 7.1;
    g.add(wU, wD);

    // Tapered vertical valve body, horizontal pipe ports, sleeve liner and bottom cap
    add(g, X(Rb + 0.35, Rb + 0.35, 6.2, 28), Z, Z, cyan, thin);
    add(g, C(3.35, 2.7, 6.8, 32), [0, 0, 0], Z, cyan, thin);
    add(g, C(2.85, 2.25, 6.4, 28), [0, 0, 0], Z, sky, thin); // internal PTFE sleeve/liner
    add(g, C(2.95, 2.85, 0.55, 28), [0, -3.65, 0], Z, steel);

    // Bolted top cover (bonnet) and packing gland
    add(g, C(4.15, 4.15, 0.5, 32), [0, 3.65, 0], Z, sky);
    add(g, C(4.15, 4.15, 0.5, 32), [0, 4.18, 0], Z, sky);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      add(
        g,
        C(0.2, 0.2, 1.4, 8),
        [Math.cos(a) * 3.55, 3.92, Math.sin(a) * 3.55],
        Z,
        steel,
      );
    }
    add(g, C(1.55, 1.85, 1.1, 20), [0, 4.95, 0], Z, cyan, thin);
    add(g, C(1.1, 1.15, 0.85, 18), [0, 5.85, 0], Z, steel);
    add(g, B(1.2, 0.35, 2.6), [0, 6.35, 0], Z, sky);

    // Moving tapered plug with an open rectangular through-port (along Z when closed, rotates to X when open)
    add(dg, C(2.68, 2.52, 1.45, 32), [0, 2.42, 0], Z, volt, plugMat);
    add(dg, C(2.22, 2.06, 1.45, 32), [0, -2.42, 0], Z, volt, plugMat);

    // Two solid side walls flanking the open rectangular port
    const hw = portW / 2;
    const hh = portH / 2;
    const depth = 4.3;
    for (const sx of [-1, 1]) {
      add(
        dg,
        B(1.25, portH, depth),
        [sx * (hw + 0.625), 0, 0],
        Z,
        volt,
        plugMat,
      );
    }

    // Inner port liner walls and bright outline so the through-passage is clearly visible
    for (const sx of [-1, 1]) {
      add(
        dg,
        B(0.06, portH - 0.06, depth),
        [sx * (hw - 0.03), 0, 0],
        Z,
        ink,
        portMat,
      );
    }
    for (const sy of [-1, 1]) {
      add(
        dg,
        B(portW - 0.06, 0.06, depth),
        [0, sy * (hh - 0.03), 0],
        Z,
        ink,
        portMat,
      );
    }
    const pm = [];
    const hz = depth / 2;
    for (const sz of [-hz, hz]) {
      pm.push(
        V(-hw, -hh, sz),
        V(hw, -hh, sz),
        V(hw, -hh, sz),
        V(hw, hh, sz),
        V(hw, hh, sz),
        V(-hw, hh, sz),
        V(-hw, hh, sz),
        V(-hw, -hh, sz),
      );
    }
    for (const sx of [-hw, hw]) {
      for (const sy of [-hh, hh]) {
        pm.push(V(sx, sy, -hz), V(sx, sy, hz));
      }
    }
    dg.add(segs(pm, ink));

    // Stem and quarter-turn wrench/lever handle
    add(dg, C(0.48, 0.48, 4.3, 14), [0, 5.2, 0], Z, steel);
    const lv = new THREE.Group();
    lv.position.y = 7.35;
    dg.add(lv);
    add(lv, C(0.9, 0.9, 0.7, 16), Z, Z, sky);
    add(lv, C(0.48, 0.48, 0.4, 6), [0, 0.5, 0], Z, steel);
    add(lv, B(0.95, 0.38, 7.8), [0, 0.05, 3.6], Z, sky);
    add(lv, B(1.15, 0.52, 3.2), [0, 0.08, 6.2], Z, volt);

    // Water flow particles: squeeze through the rectangular port as it aligns with the pipe
    const N = 72;
    const fl = dots(g, N, ink);
    const pr = [...Array(N)].map((_, i) => {
      const r = Math.sqrt(hash(i, 1)) * (Rb - 0.35);
      const a = hash(i, 2) * Math.PI * 2;
      return { y: r * Math.cos(a), z: r * Math.sin(a) };
    });
    let ph = 0;
    fl.m.size = 0.95;
    {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 32;
      const ctx = cv.getContext("2d");
      const gr = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "#fff");
      gr.addColorStop(0.6, "#fff");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, 32, 32);
      fl.m.map = new THREE.CanvasTexture(cv);
      fl.m.alphaTest = 0.05;
    }

    const pos = (s, o) => {
      const x = -10.5 + 21.0 * s;
      const w = Math.exp(-(x * x) / 6);
      const scaleY = 1 - (1 - (hh - 0.15) / Rb) * w;
      const scaleZ =
        1 - (1 - Math.max(0.14, Math.sin(al)) * ((hw - 0.1) / Rb)) * w;
      return [x, o.y * scaleY, o.z * scaleZ];
    };

    return {
      g,
      fit: 1.25,
      labels: [
        ["Tapered plug", () => V(0, 2.4, 2.6)],
        ["Through-port", () => V(Math.sin(al) * hz, 0, Math.cos(al) * hz)],
        ["Sleeve liner", () => V(0, -1.8, 2.5)],
        ["Valve body", () => V(-1.4, -3.2, 2.4)],
        ["Top cover", () => V(0, 4.18, 4.15)],
        ["Packing gland", () => V(0, 6.0, 1.3)],
        ["Stem", () => V(0, 5.1, 0.55)],
        ["Lever handle", () => V(Math.sin(al) * 6.2, 7.6, Math.cos(al) * 6.2)],
        ["Pipe", () => V(-7.1, 0, Rb)],
      ],
      set(p) {
        al = p * H;
        dg.rotation.y = al;
      },
      setControl(param, v) {
        if (param === "open") {
          al = (v / 90) * H;
          dg.rotation.y = al;
        }
      },
      tick(t, dt) {
        fq = Math.pow(Math.sin(al), 0.8);
        ph += dt * fq * 0.22;
        for (let i = 0; i < N; i++) {
          fl.a.set(pos((ph + i / N) % 1, pr[i]), i * 3);
        }
        fl.geo.attributes.position.needsUpdate = true;
        fl.m.opacity = 0.35 + 0.65 * fq;
        wD.material.opacity = 0.04 + 0.18 * fq;
      },
    };
  }

  PowerEd.addItem("valves", {
    id: "plug",
    name: "Plug valve",
    title: "Plug valve",
    principle:
      "A plug valve uses a tapered metal cylinder—the plug—with a rectangular hole cut straight through its middle. Turning the handle a quarter turn rotates the plug inside a matching tapered body sleeve so the hole lines up with the pipe for straight-through flow, or turns sideways to block the passage completely. Its simple, compact design has no cavities where debris can trap, making it reliable for quick shut-off on gas, slurry, and utility lines.",
    controls: [
      {
        type: "slider",
        label: "Valve opening",
        param: "open",
        min: 0,
        max: 90,
        step: 1,
        start: 45,
        unit: "\u00b0 open",
      },
    ],
    build: build,
  });
})();
