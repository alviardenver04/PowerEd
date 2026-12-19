// CONTROL TYPE: 'lamp' - an indicator light with a label (green / amber / red / off), driven by the simulation.
// The item receives an object in  setControl(param, obj)  and calls  obj.render('ok'|'warn'|'bad'|'off', 'optional text')  every frame.
// Options: label, param (default 'lamp')
// Example:  { type:'lamp', label:'Pump running', param:'runLamp' }   then in the item:  runLamp.render(running ? 'ok' : 'off', running ? 'RUN' : 'STOP')
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-lamp-style')) return;
    var s = document.createElement('style'); s.id = 'pc-lamp-style';
    s.textContent = '.pc-lp{--c:#8b97a8;display:flex;align-items:center;gap:12px;min-height:var(--pc-h);box-sizing:border-box;padding:0 16px;border-radius:var(--pc-r);border:1px solid var(--line);background:var(--pc-fill);font-size:14px;transition:border-color .3s,background .3s}.pc-lp i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--c);transition:background .3s,box-shadow .3s}.pc-lp span{font-weight:500;color:var(--muted)}.pc-lp b{margin-left:auto;font:500 13px/1 var(--font-mono);color:var(--c)}.pc-lp.ok{--c:#16a34a}.pc-lp.warn{--c:#f5a524}.pc-lp.bad{--c:#dc2626}.pc-lp.ok,.pc-lp.warn,.pc-lp.bad{border-color:color-mix(in srgb,var(--c) 45%,var(--line));background:color-mix(in srgb,var(--c) 7%,transparent)}.pc-lp.ok i,.pc-lp.warn i,.pc-lp.bad i{box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 25%,transparent),0 0 10px var(--c)}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('lamp', {
    create: function (o, ctx) {
      baseCss(); css();
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div class="pc-lp"><i></i><span></span><b></b></div>';
      el.querySelector('span').textContent = o.label;
      var row = el.firstChild, b = row.querySelector('b'), lastT = null, lastS = '';
      ctx.setParam(o.param || 'lamp', { render: function (state, text) {
        state = state || 'off'; text = text || '';
        if (state !== lastS) { row.className = 'pc-lp ' + state; lastS = state; }
        if (text !== lastT) { b.textContent = text; lastT = text; }
      } });
      return { el: el };
    }
  });
})();
