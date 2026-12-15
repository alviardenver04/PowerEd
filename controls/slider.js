// CONTROL TYPE: 'slider' - a NAMED slider. Use as many as you like in one item (unlike 'sweep', which drives only the main value).
// It calls  model.setControl(param, number)  on the drawing/simulator every time it moves (and once at the start).
// Options:
//   label, param (the name your item's setControl() listens for), min, max, step (default 1), start,
//   unit (text after the number, e.g. 'bar'), decimals (digits after the point, default 0)
// Example:  { type:'slider', label:'Feed pressure', param:'suction', min:0, max:5, step:.1, start:3, unit:'bar', decimals:1 }
PowerEd.defineControl('slider', {
  create: function (o, ctx, uid) {
    var dec = o.decimals || 0, unit = o.unit ? ' ' + o.unit : '';
    var el = document.createElement('div'); el.className = 'cbody';
    el.innerHTML = '<label for="' + uid + '"><span>' + o.label + '</span><b class="pv"></b></label>' +
      '<input id="' + uid + '" type="range" min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + o.start + '">';
    var inp = el.querySelector('input'), pv = el.querySelector('.pv');
    function push() { var v = +inp.value; pv.textContent = v.toFixed(dec) + unit; ctx.setParam(o.param, v); }
    inp.oninput = push; push();
    return { el: el };
  }
});
