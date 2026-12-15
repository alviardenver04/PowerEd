// TEMPLATE: ONE SIMULATOR
// -----------------------------------------------------------------------------------------------
//  1. Create a folder simulators/<name>/ and copy this file there as index.js
//  2. Next to it create drawing.js, controls.js, logic.js, ui.js (one job each, see simulators/simulators.config.js)
//  3. Add all five paths to the "simulators" list in config/files.js
//
// Simulators are not shown on the website yet. When you build the simulator page, it will list PowerEd.simulators.list
// and call  sim.mount(container)  for the one the visitor picks.
(function () {
  PowerEd.simulators.register({
    id: 'my-simulator',
    name: 'My simulator',
    description: 'One line about what the visitor can operate.',
    mount: function (container) {
      // 1. drawing  : build the picture inside container   (code from drawing.js)
      // 2. controls : create buttons/sliders              (code from controls.js)
      // 3. logic    : on every change, compute the new state (code from logic.js)
      // 4. ui       : show readouts and instructions       (code from ui.js)
      container.innerHTML = '<p>Simulator goes here.</p>';
      return { destroy: function () { container.innerHTML = ''; } };
    }
  });
})();
