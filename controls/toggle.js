// CONTROL TYPE: 'toggle' - an on/off switch.  Calls  model.setControl(param, true|false)  on the drawing.
// Options:  label (text), param (name your drawing's setControl listens for), start (true/false, default false)
// Example in an item:  controls:[{ type:'toggle', label:'Show flow', param:'flow', start:true }]
// In the drawing's build() result add:  setControl(name,value){ if(name==='flow') ... }
PowerEd.defineControl('toggle', {
  create: function (o, ctx, uid) {
    var on = !!o.start;
    var el = document.createElement('div'); el.className = 'cbody';
    el.innerHTML = '<div><button class="btn ghost pbtn" type="button" role="switch"></button></div>';
    var b = el.querySelector('button');
    function paint() { b.textContent = o.label + ': ' + (on ? 'On' : 'Off'); b.setAttribute('aria-checked', on); ctx.setParam(o.param, on); }
    b.onclick = function () { on = !on; paint(); };
    paint();
    return { el: el };
  }
});
