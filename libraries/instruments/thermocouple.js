// Instrument: Thermocouple (Type K, tag TE) — realistic cutaway showing the sensing element & Seebeck effect.
// Two thick, clearly separated dissimilar metal legs (Chromel + and Alumel -) are welded at the hot junction
// inside a see-through thermowell. Heating the tip drives electrons at different rates along each leg,
// generating a measurable millivolt (EMF) difference across the cold-junction terminals.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, volt, ink, fill, ghost, add, segs, dots, hash } = PowerEd.kit;
  const D = Math.PI / 180;
  const cCool = new THREE.Color(0x38bdf8), cWarm = new THREE.Color(0xf59e0b), cHot = new THREE.Color(0xef4444);
  const heatCol = (out, p) => p < .5 ? out.copy(cCool).lerp(cWarm, p * 2) : out.copy(cWarm).lerp(cHot, (p - .5) * 2);

  function build() {
    const g = new THREE.Group();
    const yPipe = -4.6, rPipe = 2.3;

    // 1. Horizontal process pipe (see-through), end flanges, and color-shifting fluid volume
    add(g, X(rPipe, rPipe, 11.4, 32), [0, yPipe, 0], Z, cyan, ghost);
    add(g, X(3.0, 3.0, .34, 32), [-5.7, yPipe, 0], Z, steel);
    add(g, X(3.0, 3.0, .34, 32), [5.7, yPipe, 0], Z, steel);

    const fluidMat = new THREE.MeshBasicMaterial({ color: cCool.clone(), transparent: true, opacity: .15, depthWrite: false });
    const fluidCore = new THREE.Mesh(X(rPipe - .12, rPipe - .12, 11.1, 28), fluidMat);
    fluidCore.position.set(0, yPipe, 0);
    g.add(fluidCore);

    // 2. Welded pipe nozzle and bolted mounting flanges
    add(g, C(1.25, 1.25, 1.1, 24), [0, -1.85, 0], Z, steel, ghost);
    add(g, C(2.1, 2.1, .28, 24), [0, -1.15, 0], Z, steel);
    add(g, C(2.1, 2.1, .28, 24), [0, -.82, 0], Z, cyan);
    for (let i = 0; i < 8; i++) {
      const a = i * 45 * D, bx = Math.cos(a) * 1.72, bz = Math.sin(a) * 1.72;
      add(g, C(.11, .11, .9, 6), [bx, -.98, bz], Z, steel);
      add(g, C(.19, .19, .15, 6), [bx, -.58, bz], Z, ink);
      add(g, C(.19, .19, .15, 6), [bx, -1.38, bz], Z, ink);
    }

    // 3. Wide see-through tapered thermowell & lagging neck (uncluttered so the two legs are clearly visible)
    add(g, C(1.05, .72, 4.4, 24), [0, -3.15, 0], Z, steel, ghost);
    add(g, C(.72, .52, .3, 24), [0, -5.5, 0], Z, steel, ghost);
    add(g, C(.85, .85, 2.6, 20), [0, .6, 0], Z, steel, ghost);
    add(g, C(1.05, 1.05, .42, 6), [0, .6, 0], Z, steel, ghost); // union hex

    // 4. SENSING ELEMENT: Two distinct 3D dissimilar metal legs welded at the hot junction
    // Left leg: Chromel (+) in sky blue | Right leg: Alumel (-) in volt indigo
    const xLeg = .44;
    // Vertical parallel sections running from near the tip up to the cold-junction terminals
    add(g, C(.13, .13, 6.75, 12), [-xLeg, -.95, 0], Z, sky);
    add(g, C(.13, .13, 6.75, 12), [xLeg, -.95, 0], Z, volt);
    // Ceramic insulating beads separating the two legs (classic industrial thermocouple look)
    for (let y = -3.4; y <= 1.2; y += 1.5) {
      add(g, B(1.22, .24, .34), [0, y, 0], Z, steel, ghost);
    }
    // Angled bottom tips converging into the welded hot junction bead
    add(g, C(.13, .11, .86, 12), [-.22, -4.68, 0], [0, 0, .54], sky);
    add(g, C(.13, .11, .86, 12), [.22, -4.68, 0], [0, 0, -.54], volt);

    // Prominent welded hot (measuring) junction bead + heat halo
    const bead = add(g, C(.28, .22, .38, 16), [0, -5.08, 0], Z, cCool.clone());
    const beadEdgeMat = bead.children[0].material;
    const beadHalo = add(g, T(.44, .05, 20), [0, -5.08, 0], [H, 0, 0], cCool.clone());
    const haloEdgeMat = beadHalo.children[0].material;

    // 5. Cast explosion-proof connection head (see-through) with cold-junction terminal block
    const yHead = 4.15;
    add(g, C(2.15, 2.15, 2.1, 32).rotateX(H), [0, yHead, -.1], Z, cyan, ghost);
    add(g, T(2.18, .16, 32), [0, yHead, .98], Z, cyan);
    // Side conduit entry & cable gland
    add(g, X(.38, .38, .85, 14), [2.5, yHead, -.1], Z, steel);
    add(g, X(.5, .5, .28, 6), [2.85, yHead, -.1], Z, sky);

    // Ceramic cold-junction terminal block (bottom of head) with clearly separated + and - posts
    add(g, B(2.2, .46, .75), [0, 2.65, 0], Z, steel);
    add(g, C(.18, .18, .48, 12), [-xLeg, 2.85, 0], Z, sky);   // Chromel (+) terminal
    add(g, C(.18, .18, .48, 12), [xLeg, 2.85, 0], Z, volt);   // Alumel (-) terminal
    // Dynamic EMF (voltage difference) bar bridging the + and - cold-junction terminals
    const emfBar = add(g, B(.12, .16, .16), [0, 2.95, .28], Z, cCool.clone());
    const emfBarMat = emfBar.children[0].material;

    // Wires connecting the cold-junction terminals up to the millivolt / °C indicator
    g.add(segs([
      V(-xLeg, 3.05, 0), V(-xLeg, 3.65, .35),
      V(xLeg, 3.05, 0), V(xLeg, 3.65, .35)
    ], ink));

    // 6. Millivolt / Temperature indicator dial inside the upper head
    const yDial = 4.55;
    add(g, C(1.25, 1.25, .12, 28).rotateX(H), [0, yDial, .42], Z, steel, ghost);
    add(g, T(1.27, .09, 28), [0, yDial, .48], Z, ink);
    const ticks = [];
    for (let k = 0; k <= 12; k++) {
      const a = (210 - 240 * k / 12) * D, rIn = k % 3 ? .98 : .86;
      ticks.push(
        V(Math.cos(a) * rIn, yDial + Math.sin(a) * rIn, .50),
        V(Math.cos(a) * 1.12, yDial + Math.sin(a) * 1.12, .50)
      );
    }
    g.add(segs(ticks, ink));

    const nd = new THREE.Group();
    nd.position.set(0, yDial, .54);
    g.add(nd);
    add(nd, B(.09, .95, .04), [0, .38, 0], Z, ink);
    add(nd, C(.14, .14, .1, 10).rotateX(H), Z, Z, volt);

    // 7. Animated heated fluid, inward heat pulses, and differential Seebeck electron drift
    const fluidDots = dots(g, 44, cCool.clone());
    const heat = dots(g, 14, cCool.clone());
    const driftPos = dots(g, 14, sky);   // fast thermal electron diffusion on Chromel (+) leg
    const driftNeg = dots(g, 14, volt);  // slower thermal electron diffusion on Alumel (-) leg
    let temp = .35, nAng = 0;

    return {
      g, fit: 1.2,
      labels: [
        ['Millivolt / °C indicator', () => V(-1.7, 5.3, .6)],
        ['Cold-junction terminals (EMF)', () => V(-1.5, 2.9, .3)],
        ['Conduit / cable gland', () => V(3.2, yHead, 0)],
        ['Chromel (+) leg', () => V(-1.25, -.6, 0)],
        ['Alumel (-) leg', () => V(1.25, -.6, 0)],
        ['Ceramic insulators', () => V(1.25, -1.9, 0)],
        ['Tapered thermowell', () => V(1.3, -3.5, 0)],
        ['Welded hot junction (T_hot)', () => V(1.15, -5.08, 0)],
        ['Heated process fluid', () => V(-4.2, -2.5, 0)]
      ],
      set(p) {
        temp = p;
        // Fluid, heat pulses, hot-junction bead, halo, and EMF bar shift cool blue -> amber -> hot red
        heatCol(fluidMat.color, p);
        fluidMat.opacity = .12 + p * .22;
        heatCol(fluidDots.m.color, p);
        heatCol(heat.m.color, p);
        heatCol(beadEdgeMat.color, p);
        heatCol(haloEdgeMat.color, p);
        heatCol(emfBarMat.color, p);

        // EMF bar widens between + and - terminals as voltage (ΔT) increases
        emfBar.scale.x = 1 + p * 6.2;
        // Indicator needle sweeps from 0 °C (0 mV) to 600 °C (24.9 mV)
        nAng = (210 - 240 * p) * D;
        nd.rotation.z = nAng - H;
      },
      tick(t) {
        // Heated fluid molecules: faster thermal agitation + rising convection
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
          if (Math.abs(x) < 1.15 && y > -5.7 && Math.abs(z) < 1.05) {
            z += (z >= 0 ? 1 : -1) * (1.1 - Math.abs(z));
          }
          fluidDots.a.set([x, y, z], i * 3);
        }
        fluidDots.geo.attributes.position.needsUpdate = true;

        // Heat pulses conducting inward from the hot fluid into the welded hot junction
        const hSpd = .35 + temp * 1.25;
        for (let i = 0; i < heat.n; i++) {
          const u = (t * hSpd + i / heat.n) % 1;
          const a = hash(i, 4) * Math.PI * 2;
          const r = 1.05 - u * .7;
          const y = -5.3 + hash(i, 5) * .55;
          heat.a.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
        }
        heat.geo.attributes.position.needsUpdate = true;
        heat.m.opacity = .15 + temp * .85;

        // Seebeck effect: heat drives electrons from the hot tip toward the cold terminals
        // at visibly DIFFERENT speeds in the two dissimilar metals, creating the voltage difference
        const spdPos = .20 + temp * 1.45;  // fast drift along Chromel (+) leg
        const spdNeg = .07 + temp * .50;   // slower drift along Alumel (-) leg
        for (let i = 0; i < driftPos.n; i++) {
          const uP = (t * spdPos + i / driftPos.n) % 1;
          const yP = -5.0 + uP * 7.85;
          const xP = uP < .1 ? -xLeg * (uP / .1) : -xLeg;
          driftPos.a.set([xP, yP, .22], i * 3);

          const uN = (t * spdNeg + i / driftNeg.n) % 1;
          const yN = -5.0 + uN * 7.85;
          const xN = uN < .1 ? xLeg * (uN / .1) : xLeg;
          driftNeg.a.set([xN, yN, .22], i * 3);
        }
        driftPos.geo.attributes.position.needsUpdate = true;
        driftNeg.geo.attributes.position.needsUpdate = true;
        driftPos.m.opacity = .25 + temp * .75;
        driftNeg.m.opacity = .25 + temp * .75;
      }
    };
  }

  PowerEd.addItem('instruments', {
    id: 'thermocouple-sensor',
    name: 'Thermocouple (Type K)',
    tag: 'TE',
    title: 'Thermocouple (Type K)',
    principle: 'A thermocouple generates its own tiny electrical voltage directly from heat—no external power needed for sensing. Inside a protective thermowell, two rods of different metals (Chromel and Alumel in a Type K) are kept apart by ceramic insulators and welded together at the bottom tip to form the hot junction. When the pipe fluid heats that tip while the terminal block in the head stays cooler, heat pushes electrons toward the cold end at different speeds in each metal (the Seebeck effect). That imbalance creates a measurable millivolt voltage between the two terminals, which the indicator converts into degrees.',
    more: '<h4>How it measures</h4><ol><li><strong>Heat conduction:</strong> Hot process fluid heats the welded hot junction bead at the tip of the thermowell.</li><li><strong>Two dissimilar metals:</strong> Chromel (+) and Alumel (-) respond differently to the same temperature gradient between the hot tip and the cooler head.</li><li><strong>Seebeck voltage (EMF):</strong> Because electrons diffuse faster in one metal than the other, a predictable voltage (~41 µV per °C for Type K) builds up across the cold-junction terminals.</li><li><strong>Temperature readout:</strong> Measuring that millivolt signal (compensated for the head temperature) gives the exact process temperature.</li></ol>',
    controls: [
      {
        type: 'sweep',
        label: 'Process temperature',
        start: .35,
        read: p => {
          const c = Math.round(p * 600);
          const mv = (c * .0415).toFixed(1);
          return c + ' °C (' + mv + ' mV)';
        }
      }
    ],
    build: build
  });
})();