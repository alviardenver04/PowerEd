// CONTROL TYPE: 'sweep'  - a slider (0 to 100%) with a "Play sweep" button that moves it back and forth by itself.
// Drives the drawing's main value:  model.set(p)  with p from 0 to 1.
// Options:
//   label : text above the slider                      start : starting position 0..1 (default .5)
//   read  : p => 'text' shown next to the label        OR  max + unit  (shows p*max and the unit, e.g. max:10, unit:'bar')
PowerEd.defineControl('sweep', {
  create: function (o, ctx, uid) {
    var start = o.start === undefined ? .5 : o.start, play = false;
    var read = o.read || function (p) { var v = p * o.max; return v.toFixed(v < 10 ? 1 : 0) + ' ' + o.unit; };
    var el = document.createElement('div'); el.className = 'cbody';
    el.innerHTML = '<label for="' + uid + '"><span>' + o.label + '</span><b class="pv"></b></label><input id="' + uid + '" type="range" min="0" max="100" value="' + Math.round(start * 100) + '"><div><button class="btn ghost pbtn" type="button">Play sweep</button></div>';
    var ps = el.querySelector('input'), pp = el.querySelector('.pbtn'), pv = el.querySelector('.pv');
    function setP(v) { ctx.setPrimary(v); pv.textContent = read(v); }
    ps.oninput = function () { play = false; pp.textContent = 'Play sweep'; setP(ps.value / 100); };
    pp.onclick = function () { play = !play; pp.textContent = play ? 'Pause' : 'Play sweep'; };
    setP(start);
    return { el: el, tick: function (t) { if (play) { var v = .5 - .5 * Math.cos(t * .7); setP(v); ps.value = v * 100; } } };
  }
});
