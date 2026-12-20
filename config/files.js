// FILE LIST: every file the website loads, in order.
// ADDING SOMETHING NEW = add one line to the right list below (order inside a list rarely matters).
window.PowerEd = window.PowerEd || {};

PowerEd.files = {
  css: [
    "config/theme.css",
    "css/base.css",
    "css/header.css",
    "css/components.css",
    "css/hero.css",
    "css/about.css",
    "css/lighting.css",
    "css/transition.css",
    "css/hub.css",
    "css/sections.css",
    "css/footer.css",
    "css/library.css",
    "css/lib-switcher.css",
  ],

  // Core engine. Do not reorder these.
  core: ["js/core/three-kit.js", "js/core/shell.js"],

  // Home page animations
  home: [
    "js/home/hero-word.js",
    "js/home/about-plant.js",
    "js/home/hub-models.js",
    "js/home/hub-carousel.js",
  ],

  // The library screen engine and the control types (sliders, switches...)
  engine: ["js/core/library-engine.js"],
  controls: [
    "controls/control-registry.js",
    "controls/sweep.js",
    "controls/toggle.js",
    "controls/slider.js",
    "controls/buttons.js",
    "controls/status.js",
    "controls/choice.js",
    "controls/segmented.js",
    "controls/cards.js",
    "controls/switch.js",
    "controls/stepper.js",
    "controls/dial.js",
    "controls/chips.js",
    "controls/meter.js",
    "controls/number.js",
    "controls/select.js",
    "controls/momentary.js",
    "controls/readout.js",
    "controls/lamp.js",
    "controls/estop.js",
  ],

  // ---- LIBRARY ITEMS: one line per equipment / instrument / valve ----
  items: [
    "libraries/instruments/_shared/process-pipe.js",
    "libraries/instruments/bourdon-gauge-c-type.js",
    "libraries/instruments/rtd.js",
    "libraries/instruments/filled-system-thermometer.js",
    "libraries/instruments/capacitive-point-level-sensor.js",
    "libraries/instruments/bimetallic-thermometer.js",
    "libraries/instruments/bellows-gauge.js",
    "libraries/instruments/thermocouple.js",
    "libraries/instruments/ultrasonic-level-transmitter.js",
    "libraries/equipment/centrifugal-pump.js",
    "libraries/equipment/plate-type-heat-exchanger.js",
    "libraries/equipment/rotary-air-preheater.js",
    "libraries/equipment/shell-and-tube-heat-exchanger.js",
    "libraries/equipment/self-induce-spray-wet-dust-collector.js",
    "libraries/equipment/condenser.js",
    "libraries/equipment/screw.js",
    "libraries/valves/butterfly-valve.js",
    "libraries/valves/ball-valve.js",
    "libraries/valves/plug-valve.js",
    "libraries/valves/diaphragm-valve.js",
    "libraries/valves/gate-valve.js",
    "libraries/valves/globe-valve.js",
    "libraries/simulator/fly-ash-chute.js",
  ],

  // ---- FUTURE FEATURES (structure ready, see quiz/ and simulators/) ----
  quiz: [
    "libraries/quiz/quiz-engine.js",
    "libraries/quiz/question-types/multiple-choice.js",
    "libraries/quiz/categories.js",
    "libraries/quiz/questions/_example-questions.js",
    "libraries/quiz/quizzes.js",
    "libraries/quiz/quiz-page.js",
  ],
  simulators: [
    "simulators/simulators.config.js",
    "simulators/fly-ash-chute.js",
  ],

  // Must stay last: builds the library pages, routing, menus and navigation
  last: ["js/core/router.js"],
};

// Load the stylesheets (called from <head>)
PowerEd.files.css.forEach(function (f) {
  document.write('<link rel="stylesheet" href="' + f + '">');
});

// Load all scripts in order (called at the end of <body>)
PowerEd.loadScripts = function () {
  var F = PowerEd.files;
  []
    .concat(
      F.core,
      F.home,
      F.engine,
      F.controls,
      F.items,
      F.quiz,
      F.simulators,
      F.last,
    )
    .forEach(function (f) {
      document.write('<script src="' + f + '"><\/script>');
    });
};
