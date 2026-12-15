// Instrument: Ultrasonic level transmitter (tag LT) — power plant storage tank setup.
// Offset roof mounting with standpipe, sun shield, and blanking zone.
(function () {
  const { H, Z, V, C, X, B, T, cyan, sky, steel, volt, ink, fill, ghost, add, segs } = PowerEd.kit;
  const fluidM = new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: .22, depthWrite: false });

  function build() {
    const g = new THREE.Group();
    const xL = 2.0;                                // offset LT position (clear of tank wall)
    const yBot = -6.3, yMax = 1.8, yTrans = 3.1;   // tank floor, 100% max level, transducer face
    const span = yMax - yBot;

    // Tank shell, conical roof, concrete foundation pad, and side manway
    add(g, C(5.2, 5.2, 10, 40), [0, -1.5, 0], Z, cyan, ghost);
    add(g, C(.6, 5.35, 1.1, 40), [0, 4.05, 0], Z, steel, ghost);
    add(g, C(5.8, 6.0, .7, 40), [0, -6.85, 0], Z, steel);
    add(g, C(1.05, 1.05, .6, 20).rotateX(H), [0, -4.8, 5.3], Z, steel);
    add(g, C(1.32, 1.32, .22, 20).rotateX(H), [0, -4.8, 5.65], Z, steel);

    // Offset mounting standpipe, mating flanges, and instrument neck
    add(g, C(.85, .85, 1.6, 24), [xL, 4.4, 0], Z, steel);
    add(g, C(1.45, 1.45, .25, 24), [xL, 5.25, 0], Z, steel);
    add(g, C(1.45, 1.45, .25, 24), [xL, 5.55, 0], Z, cyan);
    add(g, C(.55, .55, 1.0, 20), [xL, 6.15, 0], Z, steel);

    // Transmitter housing, local LCD display, cable gland, and outdoor sun-shield hood
    add(g, C(1.25, 1.25, 1.9, 28).rotateX(H), [xL, 7.5, 0], Z, cyan);
    add(g, T(1.0, .12, 28), [xL, 7.5, .97], Z, ink);
    add(g, C(.92, .92, .06, 28).rotateX(H), [xL, 7.5, .94], Z, sky, ghost);
    add(g, X(.24, .24, .65, 12), [xL + 1.45, 7.5, 0], Z, steel);
    add(g, B(2.8, .12, 2.5), [xL, 8.95, .1], Z, steel);
    add(g, B(2.8, 2.0, .12), [xL, 7.95, -1.1], Z, steel);
    add(g, B(.12, 1.6, 2.4), [xL - 1.35, 8.15, .1], Z, steel);
    add(g, B(.12, 1.6, 2.4), [xL + 1.35, 8.15, .1], Z, steel);

    // Ultrasonic transducer horn and emitting face
    add(g, C(.55, .9, 1.1, 24), [xL, 3.65, 0], Z, sky);
    add(g, T(.85, .07, 24), [xL, yTrans, 0], [H, 0, 0], ink);

    // Blanking zone (dead band) limit ring at 100% level
    add(g, T(1.15, .035, 24), [xL, yMax, 0], [H, 0, 0], steel);

    // Liquid body and surface ring
    const liquid = add(g, C(5.0, 5.0, 1, 40), [0, yBot, 0], Z, sky, fluidM);
    const surface = add(g, T(4.98, .06, 40), [0, yBot, 0], [H, 0, 0], sky);

    // Acoustic beam-cone guide lines
    const beam = segs([V(xL, yTrans, 0), V(xL, yBot, 0)], steel);
    g.add(beam);

    // Animated ultrasonic pulses (downward) and echo waves (upward)
    const txWaves = [], rxWaves = [];
    for (let i = 0; i < 3; i++) {
      txWaves.push(add(g, T(1, .045, 28), [xL, yTrans, 0], [H, 0, 0], cyan));
      rxWaves.push(add(g, T(1, .04, 28), [xL, yBot, 0], [H, 0, 0], volt));
    }

    let ySurf = yBot + .5 * span;

    return {
      g, fit: 1.2,
      labels: [
        ['Transmitter & sun shield', () => V(xL - 1.5, 8.9, 0)],
        ['Mounting standpipe', () => V(xL - 1.2, 5.2, 0)],
        ['Ultrasonic transducer', () => V(xL + 1.0, 3.5, 0)],
        ['Blanking zone (dead band)', () => V(xL + 1.3, 2.4, 0)],
        ['Sound waves (pulse)', () => V(xL + 1.2, ySurf + (yTrans - ySurf) * .65, 0)],
        ['Echo (reflected)', () => V(xL - 1.2, ySurf + (yTrans - ySurf) * .35, 0)],
        ['Liquid surface', () => V(-1.2, ySurf + .2, 2.0)],
        ['Tank shell', () => V(-5.4, -1.5, 0)]
      ],
      set(p) {
        const h = Math.max(.1, p * span);
        ySurf = yBot + h;
        liquid.scale.y = h;
        liquid.position.y = yBot + h / 2;
        surface.position.y = ySurf;

        const rTop = .75, rBot = Math.min(2.4, .75 + (yTrans - ySurf) * .2);
        const pts = [];
        for (let k = 0; k < 4; k++) {
          const a = k * H + H / 2;
          pts.push(
            V(xL + Math.cos(a) * rTop, yTrans, Math.sin(a) * rTop),
            V(xL + Math.cos(a) * rBot, ySurf, Math.sin(a) * rBot)
          );
        }
        beam.geometry.setFromPoints(pts);
      },
      tick(t) {
        const dist = Math.max(.5, yTrans - ySurf);
        const travel = Math.max(.4, dist / 4.5);
        for (let i = 0; i < 3; i++) {
          const uTx = (t / travel + i / 3) % 1;
          const rTx = .55 + uTx * Math.min(2.1, dist * .2);
          txWaves[i].position.y = yTrans - uTx * dist;
          txWaves[i].scale.set(rTx, rTx, 1);

          const uRx = (t / travel + i / 3 + .5) % 1;
          const rRx = .55 + (1 - uRx) * Math.min(2.1, dist * .2);
          rxWaves[i].position.y = ySurf + uRx * dist;
          rxWaves[i].scale.set(rRx, rRx, 1);
        }
      }
    };
  }

  PowerEd.addItem('instruments', {
    id: 'ultrasonic-level',
    name: 'Ultrasonic Level Transmitter',
    tag: 'LT',
    title: 'Ultrasonic level transmitter',
    principle: 'Mounted on a flanged standpipe on the tank roof, the transmitter fires short bursts of high-frequency sound down toward the liquid and listens for the returning echo. Because sound travels at a known speed through air, the electronics time the round trip to calculate how far down the surface is—and from that, how full the tank is—without ever touching the liquid. In power plants, the sensor is offset away from the tank wall so wall reflections do not confuse the reading.',
    more: '<h4>How it measures</h4><ol><li><strong>Pulse:</strong> The transducer fires a brief ultrasonic burst downward through the air space.</li><li><strong>Blanking zone:</strong> A short gap is kept between the transducer face and the 100% level so the sensor has time to switch from sending to listening.</li><li><strong>Reflection:</strong> The sound wave hits the liquid surface and echoes back upward.</li><li><strong>Level output:</strong> The transmitter halves the round-trip time to find the empty distance, subtracts it from the tank height, and sends a 4–20 mA signal to the control room.</li></ol>',
    controls: [
      { type: 'sweep', label: 'Liquid level', start: .5, read: p => Math.round(p * 100) + ' %' }
    ],
    build: build
  });
})();