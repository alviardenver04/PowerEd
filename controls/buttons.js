// CONTROL TYPE: 'buttons' - a row of push buttons. Each press calls  model.setControl(param, true)  on the drawing/simulator.
// Options:  buttons:[ { label:'Start pump', param:'start' }, { label:'Stop', param:'stop' }, ... ]
// Example:  { type:'buttons', buttons:[ { label:'Start pump', param:'start' }, { label:'Stop pump', param:'stop' }, { label:'Reset trip', param:'reset' } ] }
PowerEd.defineControl('buttons', {
  create: function (o, ctx) {
    var el = document.createElement('div'); el.className = 'cbody';
    var row = document.createElement('div'); row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
    (o.buttons || []).forEach(function (b) {
      var x = document.createElement('button'); x.type = 'button'; x.className = 'btn ghost'; x.textContent = b.label;
      x.onclick = function () { ctx.setParam(b.param, true); }; row.append(x);
    });
    el.append(row); return { el: el };
  }
});
