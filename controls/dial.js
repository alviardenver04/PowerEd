// CONTROL TYPE: 'dial' - a round knob. Drag it around, use the mouse wheel, or the arrow keys. Looks like a real panel knob; good for set points and speeds.
// Calls  model.setControl(param, number)  at the start and on every change.
// Options: label, param, min, max, step (default 1), start, unit, decimals (default 0)
// Example: { type:'dial', label:'Pump speed', param:'speed', min:0, max:100, step:1, start:60, unit:'%' }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-dial-style')) return;
    var s = document.createElement('style'); s.id = 'pc-dial-style';
    s.textContent = '.pc-dl{display:flex;align-items:center;justify-content:space-between;gap:16px}.pc-dl .lb{display:grid;gap:6px;font-size:14px;font-weight:500;color:var(--muted)}.pc-dl .lb output{font:500 24px/1 var(--font-mono);color:var(--ink);font-variant-numeric:tabular-nums}.pc-dl .kn{position:relative;width:88px;height:88px;flex:none;cursor:grab;touch-action:none;border-radius:50%;outline-offset:4px}.pc-dl .kn:active{cursor:grabbing}.pc-dl .kn:focus-visible{outline:2px solid var(--accent)}.pc-dl svg{width:100%;height:100%;display:block;overflow:visible}.pc-dl .trk{stroke:color-mix(in srgb,var(--ink) 14%,transparent)}.pc-dl .val{stroke:var(--accent);transition:stroke-dashoffset .08s linear}.pc-dl .face{fill:var(--surface,var(--bg));stroke:var(--line)}.pc-dl .ptr{stroke:var(--accent);stroke-linecap:round}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('dial', {
    create: function (o, ctx) {
      baseCss(); css();
      var min = o.min == null ? 0 : o.min, max = o.max == null ? 100 : o.max, st = o.step || 1, dec = o.decimals || 0, unit = o.unit ? o.unit : '';
      var v = Math.min(max, Math.max(min, o.start == null ? min : o.start));
      var A0 = 135, SW = 270, R = 40, C = 50;
      function pt(a, r) { var t = a * Math.PI / 180; return [C + Math.cos(t) * r, C + Math.sin(t) * r]; }
      var p0 = pt(A0, R), p1 = pt(A0 + SW, R), L = Math.PI * 2 * R * SW / 360;
      var arc = 'M' + p0[0] + ' ' + p0[1] + 'A' + R + ' ' + R + ' 0 1 1 ' + p1[0] + ' ' + p1[1];
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div class="pc-dl"><div class="lb"><span></span><output></output></div><div class="kn" tabindex="0" role="slider"><svg viewBox="0 0 100 100"><path class="trk" d="' + arc + '" fill="none" stroke-width="6" stroke-linecap="round"/><path class="val" d="' + arc + '" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + L + '"/><circle class="face" cx="50" cy="50" r="30" stroke-width="1.5"/><line class="ptr" stroke-width="4"/></svg></div></div>';
      el.querySelector('.lb span').textContent = o.label;
      var kn = el.querySelector('.kn'), val = el.querySelector('.val'), ptr = el.querySelector('.ptr'), out = el.querySelector('.lb output');
      kn.setAttribute('aria-label', o.label); kn.setAttribute('aria-valuemin', min); kn.setAttribute('aria-valuemax', max);
      function paint() {
        var f = (v - min) / (max - min), a = A0 + SW * f, q1 = pt(a, 10), q2 = pt(a, 24);
        val.style.strokeDashoffset = L * (1 - f); ptr.setAttribute('x1', q1[0]); ptr.setAttribute('y1', q1[1]); ptr.setAttribute('x2', q2[0]); ptr.setAttribute('y2', q2[1]);
        out.textContent = v.toFixed(dec) + unit; kn.setAttribute('aria-valuenow', v); kn.setAttribute('aria-valuetext', v.toFixed(dec) + ' ' + unit);
        ctx.setParam(o.param, v);
      }
      function set(n) { n = Math.round(n / st) * st; n = Math.min(max, Math.max(min, +n.toFixed(6))); if (n !== v) { v = n; paint(); } }
      function fromPointer(e) {
        var r = kn.getBoundingClientRect(), ang = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
        var rel = ((ang - A0) % 360 + 360) % 360;
        if (rel > SW) rel = rel - SW < (360 - SW) / 2 ? SW : 0;       // in the gap at the bottom: snap to the nearer end
        set(min + (max - min) * rel / SW);
      }
      kn.onpointerdown = function (e) { e.preventDefault(); kn.setPointerCapture(e.pointerId); kn.focus(); fromPointer(e); kn.onpointermove = fromPointer; };
      kn.onpointerup = kn.onpointercancel = function () { kn.onpointermove = null; };
      kn.onwheel = function (e) { e.preventDefault(); set(v + (e.deltaY < 0 ? 1 : -1) * st); };
      kn.onkeydown = function (e) {
        var d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); set(v + d * st * (e.shiftKey ? 10 : 1)); } else if (e.key === 'Home') set(min); else if (e.key === 'End') set(max);
      };
      paint(); return { el: el };
    }
  });
})();
