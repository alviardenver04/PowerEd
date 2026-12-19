// CONTROL TYPE: 'sweep' - a slider (0 to 100%) with a Play button that moves it back and forth by itself.
// Drives the drawing's main value:  model.set(p)  with p from 0 to 1.
// Options:
//   label : text above the slider                      start : starting position 0..1 (default .5)
//   read  : p => 'text' shown in the value pill        OR  max + unit  (shows p*max and the unit, e.g. max:10, unit:'bar')
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function cssBtn() {
    if (document.getElementById('pc-btn-style')) return;
    var s = document.createElement('style'); s.id = 'pc-btn-style';
    s.textContent = '.pc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex:1 1 auto;height:var(--pc-h);box-sizing:border-box;font:inherit;font-size:14px;font-weight:600;padding:0 18px;border-radius:var(--pc-r);border:1px solid var(--line);background:var(--pc-fill);color:var(--ink);cursor:pointer;transition:background .18s,border-color .18s,color .18s,transform .1s,box-shadow .18s;user-select:none;touch-action:manipulation}.pc-btn:hover{border-color:var(--accent)}.pc-btn:active,.pc-btn[aria-pressed=true]{transform:scale(.98)}.pc-btn:focus-visible{outline:none;box-shadow:0 0 0 3px var(--pc-ring)}.pc-btn.primary{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);box-shadow:0 2px 10px color-mix(in srgb,var(--accent) 30%,transparent)}.pc-btn.primary:hover{filter:brightness(1.08)}.pc-btn.danger{color:#dc2626;border-color:color-mix(in srgb,#dc2626 50%,var(--line));background:color-mix(in srgb,#dc2626 6%,transparent)}.pc-btn.danger:hover{background:#dc2626;color:#fff;border-color:#dc2626}.pc-btn.hold{display:flex;width:100%;height:calc(var(--pc-h) + 8px);font-size:15px}.pc-btn.hold[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);box-shadow:0 0 0 5px var(--pc-ring)}.pc-row{display:flex;flex-wrap:wrap;gap:8px}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-range-style')) return;
    var s = document.createElement('style'); s.id = 'pc-range-style';
    s.textContent = '.pc-rh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:6px;min-height:26px}.pc-rh label,.pc-rh span{font-size:14px;font-weight:500;color:var(--muted)}.pc-rh output{font:500 13px/1 var(--font-mono);color:var(--ink);padding:6px 10px;border-radius:8px;background:var(--pc-tint);border:1px solid color-mix(in srgb,var(--accent) 28%,transparent);font-variant-numeric:tabular-nums}input.pc-range{-webkit-appearance:none;appearance:none;display:block;width:100%;height:24px;margin:0;background:transparent;cursor:pointer;--p:50%}input.pc-range::-webkit-slider-runnable-track{height:6px;border-radius:999px;background:linear-gradient(to right,var(--accent) var(--p),color-mix(in srgb,var(--ink) 16%,transparent) var(--p))}input.pc-range::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;margin-top:-7px;border-radius:50%;background:#fff;border:3px solid var(--accent);box-shadow:0 2px 6px rgba(0,0,0,.3);transition:transform .15s,box-shadow .15s}input.pc-range:hover::-webkit-slider-thumb{transform:scale(1.12)}input.pc-range:active::-webkit-slider-thumb{transform:scale(1.2);box-shadow:0 0 0 6px var(--pc-ring)}input.pc-range::-moz-range-track{height:6px;border-radius:999px;background:color-mix(in srgb,var(--ink) 16%,transparent)}input.pc-range::-moz-range-progress{height:6px;border-radius:999px;background:var(--accent)}input.pc-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid var(--accent);box-shadow:0 2px 6px rgba(0,0,0,.3)}input.pc-range:focus-visible{outline:2px solid var(--accent);outline-offset:4px;border-radius:999px}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('sweep', {
    create: function (o, ctx, uid) {
      baseCss(); css(); cssBtn();
      var start = o.start === undefined ? .5 : o.start, play = false;
      var read = o.read || function (p) { var v = p * o.max; return v.toFixed(v < 10 ? 1 : 0) + ' ' + o.unit; };
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div><div class="pc-rh"><label for="' + uid + '"><span></span></label><output></output></div>' +
        '<input id="' + uid + '" class="pc-range" type="range" min="0" max="100" step="any" value="' + (start * 100) + '"></div>' +
        '<div class="pc-row"><button class="pc-btn primary" type="button"></button></div>';
      el.querySelector('label span').textContent = o.label;
      var ps = el.querySelector('input'), pp = el.querySelector('.pc-btn'), pv = el.querySelector('output');
      function label() { pp.textContent = play ? '\u23F8 Pause' : '\u25B6 Play sweep'; }
      function setP(v) { ctx.setPrimary(v); pv.textContent = read(v); ps.style.setProperty('--p', (v * 100) + '%'); }
      ps.oninput = function () { play = false; label(); setP(ps.value / 100); };
      pp.onclick = function () { play = !play; label(); };
      label(); setP(start);
      return { el: el, tick: function (t) { if (play) { var v = .5 - .5 * Math.cos(t * .7); setP(v); ps.value = v * 100; } } };
    }
  });
})();
