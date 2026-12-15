// TEMPLATE: A DRAWING MADE BY ANOTHER AI (plain HTML / SVG / canvas / any JavaScript), no 3D toolkit needed.
// -----------------------------------------------------------------------------------------------
// Use this when an AI gives you its own animation or interactive drawing (e.g. an SVG diagram, a <canvas> animation).
//  1. Copy this file into the right library folder, e.g. libraries/equipment/my-heat-exchanger.js
//  2. Paste the AI's code inside mount() (see the marked spot).  It gets an empty box called `box` to draw into.
//  3. Add the file path to config/files.js ("items" list).
//
// Rules for the pasted code:
//  - Put everything inside `box` (box.innerHTML = '...svg...' or box.appendChild(canvas)). Do not use document.body.
//  - Any <style> it needs can go inside the same innerHTML string.
//  - The slider from `controls` calls set(p) with p from 0 to 1. Use it, or remove the controls line.
//  - tick(t,dt,p) is optional and runs every frame (t seconds, dt = seconds since last frame, p = slider value).
(function () {
  PowerEd.addItem('equipment', {
    id: 'template-custom',
    name: 'Custom drawing (template)',
    principle: 'Explain the drawing in plain language here.',
    controls: [{ type: 'sweep', label: 'Value', start: .5, read: p => Math.round(p * 100) + ' %' }],

    mount(box, api) {                       // api.THREE and api.kit are available if the code wants them
      // ===== PASTE THE AI-GENERATED DRAWING HERE (replace the lines below) =====
      box.innerHTML = '<svg viewBox="0 0 200 100" style="width:100%;height:100%"><circle id="dot" cx="100" cy="50" r="20" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
      const dot = box.querySelector('#dot');
      // ===== END OF PASTED CODE =====
      return {
        set(p) { dot.setAttribute('r', 10 + p * 30); },     // called when the slider moves
        tick(t, dt, p) { },                                  // called every frame (optional)
        destroy() { }                                        // called when the user picks another item (optional)
      };
    }
  });
})();
