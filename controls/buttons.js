// CONTROL TYPE: 'buttons' - a row of modern pill buttons. Each press calls  model.setControl(param, true)  on the drawing/simulator.
// Options:  buttons:[ { label:'Start pump', param:'start', style:'primary' }, { label:'Stop', param:'stop', style:'danger' }, ... ]
//   style (optional per button): 'primary' (filled), 'danger' (red outline). Leave out for a plain outline button.
// Example:  { type:'buttons', buttons:[ { label:'Start pump', param:'start', style:'primary' }, { label:'Stop pump', param:'stop' }, { label:'Reset trip', param:'reset' } ] }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-btn-style')) return;
    var s = document.createElement('style'); s.id = 'pc-btn-style';
    s.textContent = '.pc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex:1 1 auto;height:var(--pc-h);box-sizing:border-box;font:inherit;font-size:14px;font-weight:600;padding:0 18px;border-radius:var(--pc-r);border:1px solid var(--line);background:var(--pc-fill);color:var(--ink);cursor:pointer;transition:background .18s,border-color .18s,color .18s,transform .1s,box-shadow .18s;user-select:none;touch-action:manipulation}.pc-btn:hover{border-color:var(--accent)}.pc-btn:active,.pc-btn[aria-pressed=true]{transform:scale(.98)}.pc-btn:focus-visible{outline:none;box-shadow:0 0 0 3px var(--pc-ring)}.pc-btn.primary{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);box-shadow:0 2px 10px color-mix(in srgb,var(--accent) 30%,transparent)}.pc-btn.primary:hover{filter:brightness(1.08)}.pc-btn.danger{color:#dc2626;border-color:color-mix(in srgb,#dc2626 50%,var(--line));background:color-mix(in srgb,#dc2626 6%,transparent)}.pc-btn.danger:hover{background:#dc2626;color:#fff;border-color:#dc2626}.pc-btn.hold{display:flex;width:100%;height:calc(var(--pc-h) + 8px);font-size:15px}.pc-btn.hold[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);box-shadow:0 0 0 5px var(--pc-ring)}.pc-row{display:flex;flex-wrap:wrap;gap:8px}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('buttons', {
    create: function (o, ctx) {
      baseCss(); css();
      var el = document.createElement('div'); el.className = 'cbody';
      var row = document.createElement('div'); row.className = 'pc-row';
      (o.buttons || []).forEach(function (b) {
        var x = document.createElement('button'); x.type = 'button'; x.className = 'pc-btn' + (b.style ? ' ' + b.style : ''); x.textContent = b.label;
        x.onclick = function () { ctx.setParam(b.param, true); }; row.append(x);
      });
      el.append(row); return { el: el };
    }
  });
})();
