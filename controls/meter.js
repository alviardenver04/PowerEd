// CONTROL TYPE: 'meter' - a live semicircle gauge the simulation drives (an OUTPUT: the visitor does not change it). Shows a value with a coloured arc.
// The item receives an object in  setControl(param, obj)  and calls  obj.render(value, 'text to show', 'ok' | 'warn' | 'bad')  every frame.
// Options: label, param (default 'meter'), min, max, unit (shown in the readout text only if you pass none), start (needle position before the first render)
// Example: { type:'meter', label:'Line pressure', param:'pMeter', min:0, max:10 }
//   in the item:  if (name==='pMeter') pMeter = v;     later:  pMeter.render(p, p.toFixed(1)+' bar', p>8?'bad':'ok')
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-meter-style')) return;
    var s = document.createElement('style'); s.id = 'pc-meter-style';
    s.textContent = '.pc-mt{display:grid;justify-items:center}.pc-mt .cap{justify-self:start;margin-bottom:4px;font-size:14px;font-weight:500;color:var(--muted)}.pc-mt svg{width:100%;max-width:220px;display:block;margin-top:-14px}.pc-mt .trk{stroke:color-mix(in srgb,var(--ink) 14%,transparent)}.pc-mt .val{stroke:var(--accent);transition:stroke .3s}.pc-mt.ok .val{stroke:#16a34a}.pc-mt.warn .val{stroke:#f5a524}.pc-mt.bad .val{stroke:#dc2626}.pc-mt .txt{margin-top:-30px;font:500 22px/1 var(--font-mono);color:var(--ink);position:relative;font-variant-numeric:tabular-nums}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('meter', {
    create: function (o, ctx) {
      baseCss(); css();
      var min = o.min == null ? 0 : o.min, max = o.max == null ? 100 : o.max, R = 80, L = Math.PI * R;
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div class="pc-mt"><span class="cap"></span><svg viewBox="0 0 200 110" aria-hidden="true"><path class="trk" d="M20 100A80 80 0 0 1 180 100" fill="none" stroke-width="14" stroke-linecap="round"/><path class="val" d="M20 100A80 80 0 0 1 180 100" fill="none" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + L + '" stroke-dashoffset="' + L + '"/></svg><b class="txt" role="status">-</b></div>';
      el.querySelector('.cap').textContent = o.label;
      var root = el.firstChild, val = el.querySelector('.val'), txt = el.querySelector('.txt'), lastT = '', lastS = '', lastF = -1;
      ctx.setParam(o.param || 'meter', { render: function (v, text, state) {
        var f = Math.min(1, Math.max(0, (v - min) / (max - min)));
        if (Math.abs(f - lastF) > .002) { val.style.strokeDashoffset = L * (1 - f); lastF = f; }
        text = text == null ? String(Math.round(v * 10) / 10) : text;
        if (text !== lastT) { txt.textContent = text; lastT = text; }
        if ((state || '') !== lastS) { root.className = 'pc-mt ' + (state || ''); lastS = state || ''; }
      } });
      return { el: el };
    }
  });
})();
