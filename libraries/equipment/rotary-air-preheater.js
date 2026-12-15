// Equipment: rotary regenerative air preheater (tri-sector, vertical shaft) with primary air, secondary air and flue gas.
// This file registers ONE item. To make another, copy templates/item.template.js, not this file.
(function () {
  const { H, Z, V, C, X, B, T, steel, volt, ink, fill, ghost, add, segs, dots, hash } = PowerEd.kit;

  // Plan view: angle th goes from +x towards +z. The rotor turns towards increasing th: gas -> primary -> secondary.
  const RI = 1.6, RO = 10, HR = 4;                       // hub radius, rotor radius, rotor half height
  const D = Math.PI / 180, PI2 = Math.PI * 2;
  const GAS = [90, 270], PRI = [270, 330], SEC = [330, 450];
  const pt = (r, th, y) => V(r * Math.cos(th), y, r * Math.sin(th));
  const line = (P, a, b) => P.push(a, b);                // segs() draws points in pairs
  const arc = (P, r, a0, a1, y, n) => { for (let i = 0; i < n; i++) line(P, pt(r, a0 + (a1 - a0) * i / n, y), pt(r, a0 + (a1 - a0) * (i + 1) / n, y)); };

  // Temperature colours, the same everywhere in the drawing: 0 = cold (blue), 0.5 = warm (yellow), 1 = hot (red)
  const COLD = new THREE.Color('#2f8cff'), WARM = new THREE.Color('#ffc21a'), HOT = new THREE.Color('#ff3b2f');
  const temp = (out, t) => t < .5 ? out.copy(COLD).lerp(WARM, t * 2) : out.copy(WARM).lerp(HOT, t * 2 - 1);
  const tone = t => temp(new THREE.Color(), t);
  const clip = v => Math.max(0, Math.min(1, v));
  // Metal temperature by angle past the start of the gas side: heats in the gas, then cools in primary and secondary air
  const metal = d => d < 180 ? d / 180 : d < 240 ? 1 - .4 * (d - 180) / 60 : .6 * (360 - d) / 120;
  const past = a => ((a / D - 90) % 360 + 360) % 360;

  function build() {
    const g = new THREE.Group(), rotor = new THREE.Group(), pinion = new THREE.Group(), drive = new THREE.Group(), lance = new THREE.Group();
    g.add(rotor, drive, lance);
    g.rotation.y = .35;

    // ---- Rotor: 24 heating plates. Each plate is coloured by its own metal temperature.
    add(rotor, C(RI, RI, 2 * HR + 1.4, 24), Z, Z, steel, fill);
    add(rotor, C(.8, .8, 26, 14), Z, Z, steel);
    for (const y of [-HR, HR]) add(rotor, T(RO, .12, 72), [0, y, 0], [H, 0, 0], steel);
    const plates = [];
    for (let k = 0; k < 24; k++) {
      const a = k / 24 * PI2, m = new THREE.MeshBasicMaterial({ transparent: true, opacity: .6, depthWrite: false });
      plates.push({ a, o: add(rotor, B(RO - RI, 2 * HR, .16), [(RO + RI) / 2 * Math.cos(a), 0, (RO + RI) / 2 * Math.sin(a)], [0, -a, 0], ink, m) });
    }

    // ---- Drive: pin rack on the rotor, pinion, gearbox and motor
    add(rotor, T(10.35, .16, 72), Z, [H, 0, 0], steel);
    drive.rotation.y = -135 * D;
    drive.add(pinion); pinion.position.set(11.6, 0, 0);
    add(pinion, C(.95, .95, .6, 14), Z, Z, volt);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI2; add(pinion, B(.45, .6, .3), [1.1 * Math.cos(a), 0, 1.1 * Math.sin(a)], [0, -a, 0], volt); }
    add(drive, C(.3, .3, 2, 10), [11.6, -1.1, 0], Z, steel);
    add(drive, B(2.2, 1.6, 2.4), [11.6, -2.7, 0], Z, steel);
    add(drive, X(1, 1, 2.8, 18), [14.1, -2.7, 0], Z, steel);

    // ---- Sector plates: the walls that keep gas and air apart
    for (const deg of [90, 270, 330]) {
      const a = deg * D;
      for (const y of [-4.5, 4.5]) add(g, B(9, .35, 1.5), [6 * Math.cos(a), y, 6 * Math.sin(a)], [0, -a, 0], ink, fill);
    }

    // ---- Ducts: an open outline above and below each sector, coloured by the temperature of what is inside
    function duct(span, side, t) {
      const P = [], a0 = (span[0] + 5) * D, a1 = (span[1] - 5) * D, n = Math.round((span[1] - span[0]) / 10);
      for (const h of [5, 11.5]) { const y = side * h; arc(P, 2, a0, a1, y, 3); arc(P, RO + .3, a0, a1, y, n); for (const a of [a0, a1]) line(P, pt(2, a, y), pt(RO + .3, a, y)); }
      for (const a of [a0, a1]) for (const r of [2, RO + .3]) line(P, pt(r, a, side * 5), pt(r, a, side * 11.5));
      g.add(segs(P, tone(t)));
    }
    duct(GAS, 1, 1); duct(GAS, -1, .5); duct(PRI, -1, 0); duct(PRI, 1, .9); duct(SEC, -1, 0); duct(SEC, 1, .8);

    // ---- Flow: clouds of round puffs that drift through the ducts and rotor, changing colour as they heat or cool
    const puffs = [], ball = new THREE.SphereGeometry(.45, 10, 8);
    function stream(span, n, dir, out, seed) {
      for (let j = 0; j < n; j++) {
        const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: .85 }), o = add(g, ball, Z, Z, ink, m);
        o.children[0].visible = false;
        o.position.copy(pt(3 + hash(j, seed) * 6, (span[0] + 9 + hash(j, seed + 1) * (span[1] - span[0] - 18)) * D, 0));
        puffs.push({ o, m, dir, out, u: (j + .5 * hash(j, seed + 2)) / n });
      }
    }
    stream(GAS, 44, -1, .5, 1);      // flue gas: down, red to yellow
    stream(PRI, 14, 1, .9, 11);      // primary air: up, blue to red
    stream(SEC, 30, 1, .8, 21);      // secondary air: up, blue to orange

    // ---- Heat transfer: small dots jump from the gas into the plates, then from the plates into the air
    const hd = dots(g, 72, ink); hd.m.size = .5;

    // ---- Dampers, bearings, supports and soot blower
    const blades = [];
    for (const [deg, len] of [[300, 6], [20, 7]]) {
      const arm = new THREE.Group(); arm.rotation.y = -deg * D; g.add(arm);
      blades.push(add(arm, B(len, .2, 2.2), [6.2, -9.5, 0], Z, steel, ghost));
    }
    add(g, C(1.9, 1.9, 1.3, 24), [0, 12.7, 0], Z, steel);
    add(g, C(2.2, 2.6, 1.5, 24), [0, -12.7, 0], Z, steel);
    for (const y of [-13.9, 13.8]) add(g, B(26, .5, 1), [0, y, 0], Z, steel);
    for (const x of [-12.7, 12.7]) add(g, B(.5, 28, .5), [x, 0, 0], Z, steel);
    add(lance, X(.22, .22, 9, 8), Z, Z, steel);
    for (const x of [-.5, 1.5, 3.5]) add(lance, B(.3, .55, .3), [x, .3, 0], Z, steel);

    let turn = 0, clock = 0;
    function set(p) { for (const b of blades) b.rotation.x = (.08 + .92 * p) * H; }
    function tick(t, dt, p) {
      clock += dt;
      turn = (turn + dt * .25) % PI2;                     // constant speed; drawn faster than the real 1 to 3 rpm
      rotor.rotation.y = -turn;
      pinion.rotation.y = turn * 10.35 / 1.1;
      lance.position.set(-9.8 + 2.6 * Math.sin(clock * .5), -4.75, 0);

      for (const q of plates) {
        const m = q.o.material; temp(m.color, metal(past(q.a + turn)));
        q.o.children[0].material.color.copy(m.color);
      }
      for (const s of puffs) {
        s.u = (s.u + dt * (.04 + .14 * p)) % 1;
        const y = s.dir * (-11 + 22 * s.u), hot = clip((y + HR) / (2 * HR));      // hot end is at the top
        s.o.position.y = y; s.o.scale.setScalar(.7 + .3 * p + .25 * hot);      // hot gas and air expand
        temp(s.m.color, s.dir < 0 ? s.out + (1 - s.out) * hot : s.out * hot);
      }
      let n = 0;
      for (let i = 0; i < 72; i++) {
        const a = plates[i % 24].a + turn, d = past(a);
        if (d < 8 || Math.abs(d - 180) < 8 || Math.abs(d - 240) < 8 || d > 352) continue;    // under a sector plate
        const f = (clock * (.5 + p) + hash(i, 3)) % 1, gap = (d < 180 ? 1 - f : f) * 13 * D;
        const q = pt(3.6 + 2.2 * Math.floor(i / 24), a + gap, -2.6 + 2.6 * Math.floor(i / 24));
        hd.a.set([q.x, q.y, q.z], 3 * n++);
      }
      hd.geo.setDrawRange(0, n); hd.geo.attributes.position.needsUpdate = true;
    }
    set(.5); tick(0, 0, .5);

    return {
      g, fit: 1.3,
      labels: [
        ['Hot flue gas IN (flows down)', () => pt(10.3, 180 * D, 10.5)],
        ['Cooled flue gas OUT', () => pt(10.3, 180 * D, -10.5)],
        ['Cold primary air IN (flows up)', () => pt(10.3, 300 * D, -10.5)],
        ['Hot primary air OUT', () => pt(10.3, 300 * D, 10.5)],
        ['Cold secondary air IN (flows up)', () => pt(10.3, 30 * D, -10.5)],
        ['Hot secondary air OUT', () => pt(10.3, 30 * D, 10.5)],
        ['Heating plates (colour = temperature)', () => pt(10, 60 * D, 2)],
        ['Sector plate (separates gas and air)', () => pt(9, 90 * D, 4.5)],
        ['Drive motor and pinion', () => pt(14.1, 135 * D, -2.7)],
        ['Guide bearing', () => V(0, 13.2, 1.9)],
        ['Support bearing', () => V(0, -12.7, 2.6)],
        ['Soot blower', () => pt(10.5, 180 * D, -4.75)]
      ],
      set, tick
    };
  }

  PowerEd.addItem('equipment', {
    id: 'rotary-air-preheater',
    name: 'Rotary Air Preheater',
    title: 'Rotary Air Preheater',
    controls: [{ type: 'sweep', label: 'Boiler load', start: .5, read: p => Math.round(p * 100) + ' %' }],
    principle: 'An air preheater recovers heat that would otherwise go up the chimney. A large slowly turning wheel is packed with thin, wavy steel plates. On one side, hot flue gas leaving the boiler flows down through the plates and warms them. As the wheel turns, those warm plates move into the path of cold air flowing up, and give their heat to it. The hot air then goes to the boiler, so less fuel is needed. Primary air dries and carries the powdered coal to the burners. Secondary air supplies most of the oxygen for burning.',
    more: '<h4>Reading the colours</h4><p><b>Red is hot, yellow is warm, blue is cold.</b> The round puffs are gas and air, and they swell when hot. The flat plates in the wheel are the metal. The small white dots are heat on the move.</p><h4>Follow the heat</h4><ol><li><b>Gas heats the metal.</b> Red puffs come down through the gas side. Dots move into the plates, the plates turn from blue to red, and the gas leaves cooler (yellow).</li><li><b>The wheel carries the heat.</b> The hot plates turn across a sector plate into the air side.</li><li><b>Primary air.</b> Blue puffs rise past the hottest plates first and leave hot. This air goes to the coal mills.</li><li><b>Secondary air.</b> The wider stream takes most of the remaining heat and goes to the burners.</li><li><b>Repeat.</b> The plates, now cool, turn back into the gas.</li></ol><p>Raising the boiler load opens the air dampers and speeds up the flows. The wheel keeps the same speed, which is drawn faster than in real life. The colours show relative temperature, not exact values.</p>',
    build: build
  });
})();
