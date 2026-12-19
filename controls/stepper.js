// CONTROL TYPE: 'stepper' - a number with  -  and  +  buttons. Hold a button to repeat; arrow keys also work. Good for counts and settings (set point, number of units).
// Calls  model.setControl(param, number)  at the start and on every change.
// Options: label, param, min, max, step (default 1), start, unit (text after the number), decimals (default 0)
// Example: { type:'stepper', label:'Set point', param:'sp', min:0, max:10, step:.5, start:4, unit:'bar', decimals:1 }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-stepper-style')) return;
    var s = document.createElement('style'); s.id = 'pc-stepper-style';
    s.textContent = '.pc-st{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-st>span{font-size:14px;font-weight:500;color:var(--muted)}.pc-st .box{display:flex;align-items:center;height:var(--pc-h);box-sizing:border-box;padding:3px;border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill)}.pc-st button{width:36px;height:36px;border-radius:calc(var(--pc-r) - 3px);border:0;background:transparent;color:var(--ink);font:500 20px/1 var(--font-sans);cursor:pointer;display:grid;place-items:center;transition:background .15s,color .15s;user-select:none;touch-action:manipulation}.pc-st button:hover:not(:disabled){background:var(--accent);color:var(--accent-ink)}.pc-st button:disabled{opacity:.3;cursor:default}.pc-st button:focus-visible{outline:none;box-shadow:0 0 0 3px var(--pc-ring)}.pc-st output{min-width:84px;text-align:center;font:500 15px/1 var(--font-mono);color:var(--ink);font-variant-numeric:tabular-nums}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('stepper', {
    create: function (o, ctx) {
      baseCss(); css();
      var min = o.min == null ? -Infinity : o.min, max = o.max == null ? Infinity : o.max, st = o.step || 1, dec = o.decimals || 0, unit = o.unit ? ' ' + o.unit : '';
      var v = Math.min(max, Math.max(min, o.start == null ? (isFinite(min) ? min : 0) : o.start)), timer = null;
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div class="pc-st"><span></span><div class="box" role="group"><button type="button" aria-label="Decrease">&minus;</button><output aria-live="polite"></output><button type="button" aria-label="Increase">+</button></div></div>';
      el.querySelector('span').textContent = o.label;
      var bs = el.querySelectorAll('button'), out = el.querySelector('output');
      function paint() { out.textContent = v.toFixed(dec) + unit; bs[0].disabled = v <= min; bs[1].disabled = v >= max; ctx.setParam(o.param, v); }
      function go(d) { var n = Math.round((v + d * st) / st * 1e6) / 1e6 * st; v = Math.min(max, Math.max(min, +n.toFixed(6))); paint(); }
      [[bs[0], -1], [bs[1], 1]].forEach(function (p) {
        var b = p[0], d = p[1];
        function stop() { clearTimeout(timer); clearInterval(timer); timer = null; }
        b.onpointerdown = function (e) { e.preventDefault(); go(d); stop(); timer = setTimeout(function () { timer = setInterval(function () { go(d); }, 70); }, 380); };
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { b.addEventListener(n, stop); });
        b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(d); } };
      });
      paint(); return { el: el, destroy: function () { clearTimeout(timer); clearInterval(timer); } };
    }
  });
})();
