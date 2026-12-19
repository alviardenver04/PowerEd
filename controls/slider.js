// CONTROL TYPE: 'slider' - a NAMED slider with a filled track and a value pill. Use as many as you like in one item (unlike 'sweep', which drives only the main value).
// Calls  model.setControl(param, number)  on the drawing/simulator every time it moves (and once at the start).
// Options: label, param (the name your item's setControl() listens for), min, max, step (default 1), start,
//   unit (text after the number, e.g. 'bar'), decimals (digits after the point, default 0)
// Example:  { type:'slider', label:'Feed pressure', param:'suction', min:0, max:5, step:.1, start:3, unit:'bar', decimals:1 }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-range-style')) return;
    var s = document.createElement('style'); s.id = 'pc-range-style';
    s.textContent = '.pc-rh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:6px;min-height:26px}.pc-rh label,.pc-rh span{font-size:14px;font-weight:500;color:var(--muted)}.pc-rh output{font:500 13px/1 var(--font-mono);color:var(--ink);padding:6px 10px;border-radius:8px;background:var(--pc-tint);border:1px solid color-mix(in srgb,var(--accent) 28%,transparent);font-variant-numeric:tabular-nums}input.pc-range{-webkit-appearance:none;appearance:none;display:block;width:100%;height:24px;margin:0;background:transparent;cursor:pointer;--p:50%}input.pc-range::-webkit-slider-runnable-track{height:6px;border-radius:999px;background:linear-gradient(to right,var(--accent) var(--p),color-mix(in srgb,var(--ink) 16%,transparent) var(--p))}input.pc-range::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;margin-top:-7px;border-radius:50%;background:#fff;border:3px solid var(--accent);box-shadow:0 2px 6px rgba(0,0,0,.3);transition:transform .15s,box-shadow .15s}input.pc-range:hover::-webkit-slider-thumb{transform:scale(1.12)}input.pc-range:active::-webkit-slider-thumb{transform:scale(1.2);box-shadow:0 0 0 6px var(--pc-ring)}input.pc-range::-moz-range-track{height:6px;border-radius:999px;background:color-mix(in srgb,var(--ink) 16%,transparent)}input.pc-range::-moz-range-progress{height:6px;border-radius:999px;background:var(--accent)}input.pc-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid var(--accent);box-shadow:0 2px 6px rgba(0,0,0,.3)}input.pc-range:focus-visible{outline:2px solid var(--accent);outline-offset:4px;border-radius:999px}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('slider', {
    create: function (o, ctx, uid) {
      baseCss(); css();
      var dec = o.decimals || 0, unit = o.unit ? ' ' + o.unit : '';
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div><div class="pc-rh"><label for="' + uid + '"><span></span></label><output></output></div>' +
        '<input id="' + uid + '" class="pc-range" type="range" min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + o.start + '"></div>';
      el.querySelector('label span').textContent = o.label;
      var inp = el.querySelector('input'), out = el.querySelector('output');
      function push() { var v = +inp.value; out.textContent = v.toFixed(dec) + unit; inp.style.setProperty('--p', ((v - o.min) / (o.max - o.min) * 100) + '%'); ctx.setParam(o.param, v); }
      inp.oninput = push; push();
      return { el: el };
    }
  });
})();
