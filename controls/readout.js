// CONTROL TYPE: 'readout' - one big live value (a number the simulation shows, not something the visitor changes).
// The item receives an object in  setControl(param, obj)  and calls  obj.render('60.2 bar', 'ok')  every frame (state: 'ok' | 'warn' | 'bad' | '' for plain).
// Options: label, param (default 'readout')
// Example:  { type:'readout', label:'Tank level', param:'levelOut' }   then in the item:  if (name==='levelOut') levelOut = v;   and later  levelOut.render(level.toFixed(1)+' m', 'ok')
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-readout-style')) return;
    var s = document.createElement('style'); s.id = 'pc-readout-style';
    s.textContent = '.pc-ro{--c:var(--ink);display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:var(--pc-h);box-sizing:border-box;padding:8px 16px;border-radius:var(--pc-r);border:1px solid color-mix(in srgb,var(--c) 30%,var(--line));background:color-mix(in srgb,var(--c) 6%,transparent);transition:background .3s,border-color .3s}.pc-ro span{font-size:14px;font-weight:500;color:var(--muted)}.pc-ro b{font:500 22px/1 var(--font-mono);color:var(--c);font-variant-numeric:tabular-nums}.pc-ro.ok{--c:#16a34a}.pc-ro.warn{--c:#f5a524}.pc-ro.bad{--c:#dc2626}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('readout', {
    create: function (o, ctx) {
      baseCss(); css();
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div class="pc-ro"><span></span><b>-</b></div>';
      el.querySelector('span').textContent = o.label;
      var row = el.firstChild, b = row.querySelector('b'), last = '', lastS = '';
      ctx.setParam(o.param || 'readout', { render: function (text, state) {
        if (text !== last) { b.textContent = text; last = text; }
        if ((state || '') !== lastS) { row.className = 'pc-ro ' + (state || ''); lastS = state || ''; }
      } });
      return { el: el };
    }
  });
})();
