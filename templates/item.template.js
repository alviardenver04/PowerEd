// TEMPLATE: ONE LIBRARY ITEM (equipment, instrument or valve)
// -----------------------------------------------------------------------------------------------
// HOW TO USE
//  1. Copy this file into the right folder, e.g. libraries/equipment/steam-turbine.js
//  2. Change the 'equipment' word below if it belongs to another library ('instruments' or 'valves', or a new one).
//  3. Change id, name, text and the drawing in build().  (Ask an AI: "edit this file to draw a <thing>")
//  4. Add the file path as one new line in config/files.js, in the "items" list.  Done: it shows in the list.
//
// WHAT build() MUST RETURN
//   g        the 3D group (everything you drew)
//   labels   names shown when the user presses the tag button:  [ ['Name', () => V(x,y,z)], ... ]
//   set(p)   reshape/move the drawing for the main control value p (0 to 1). Leave empty {} if nothing changes.
//   tick(t,dt,p)  runs every frame for animation (t = seconds, dt = time since last frame). Leave empty if still.
//   fit      (optional) bigger number = camera further away. Use if the drawing looks too big.
//   setControl(name,value)   (optional) called by 'toggle' controls
//
// This template draws a simple tank whose liquid level follows the slider.
(function () {
  const { H, V, C, B, T, add, cyan, sky, steel, ghost, segs, dots } = PowerEd.kit;   // shared drawing tools (see js/core/three-kit.js)

  function build() {
    const g = new THREE.Group();
    add(g, C(5, 5, 12, 40), [0, 0, 0], [0, 0, 0], cyan, ghost);          // tank shell (see-through)
    add(g, C(5.2, 5.2, .6, 40), [0, -6.3, 0], [0, 0, 0], steel);          // base plate
    add(g, C(1, 1, 3, 16), [7, -3, 0], [0, 0, H], steel);                 // outlet pipe
    const liquid = add(g, C(4.8, 4.8, 1, 40), [0, -6, 0], [0, 0, 0], sky, ghost);   // liquid block, resized in set()
    const bubbles = dots(g, 20, sky);
    let level = .5;
    return {
      g, fit: 1,
      labels: [['Tank shell', () => V(5.2, 3, 0)], ['Outlet pipe', () => V(7, -2, 1)], ['Liquid', () => V(0, -3, 5)]],
      set(p) { level = p; liquid.scale.y = Math.max(.05, p * 11); liquid.position.y = -6 + (p * 11) / 2; },
      tick(t) { for (let i = 0; i < bubbles.n; i++) bubbles.a.set([Math.sin(i * 7) * 3.5, -6 + ((t * .8 + i / bubbles.n) % 1) * level * 11, Math.cos(i * 5) * 3.5], i * 3); bubbles.geo.attributes.position.needsUpdate = true; }
    };
  }

  PowerEd.addItem('equipment', {            // <- library id: 'equipment', 'instruments', 'valves'
    id: 'template-tank',                    // unique, no spaces
    name: 'Storage tank (template)',        // name in the list
    title: 'Storage tank',                  // heading on the right panel
    // category: 'Gate valves',             // optional: groups items under a folding heading in the list
    // subcategory: 'Rising stem',          // optional: a second level under the category
    // tag: 'PI',                           // instruments only: the tag chip (must exist in libraries.config.js "tags")
    principle: 'One short paragraph explaining how it works, in plain language.',
    more: '<h4>Extra section</h4><p>Optional. Any HTML: more paragraphs, lists, headings.</p>',
    controls: [                             // pick control types from the controls/ folder
      { type: 'sweep', label: 'Fill level', start: .5, read: p => Math.round(p * 100) + ' %' }
      // { type: 'toggle', label: 'Show flow', param: 'flow', start: true },
    ],
    build: build
  });
})();
