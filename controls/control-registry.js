// CONTROL REGISTRY: controls (sliders, switches...) are small reusable pieces, one file each in controls/.
// A library item picks them by name:  controls:[{ type:'sweep', label:'Motor speed', ... }]
//
// To make a NEW control type: copy templates/control.template.js to controls/<name>.js,
// then add its path to the "controls" list in config/files.js.
PowerEd.controlTypes = {};
PowerEd.defineControl = function (type, def) { PowerEd.controlTypes[type] = def; };

// A control type is  { create(options, ctx, uid) -> { el, tick?(t,dt), destroy?() } }
//   options : the settings written in the item file (label, start, ...)
//   ctx     : ctx.setPrimary(v 0..1) drives the drawing's main value, i.e. model.set(v)
//             ctx.setParam(name,value) calls model.setControl(name,value) if the drawing has it
//   uid     : a unique id string, for form labels
//   el      : the HTML element shown in the Controls panel
