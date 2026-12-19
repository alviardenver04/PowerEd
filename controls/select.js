// CONTROL TYPE: 'select' - a modern drop-down list. Calls  model.setControl(param, value)  with the chosen option's value. Best for many options.
// Options: label, param, start (a value from options), options:[ { label:'Water', value:'water' }, { label:'Oil', value:'oil' } ]
// Example:  { type:'select', label:'Fluid', param:'fluid', start:'water', options:[{label:'Water',value:'water'},{label:'Oil',value:'oil'}] }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-select-style')) return;
    var s = document.createElement('style'); s.id = 'pc-select-style';
    s.textContent = '.pc-select{-webkit-appearance:none;appearance:none;display:block;width:100%;height:var(--pc-h);box-sizing:border-box;font:inherit;font-size:15px;font-weight:500;padding:0 40px 0 14px;border-radius:var(--pc-r);border:1px solid var(--line);color:var(--ink);cursor:pointer;background-color:var(--pc-fill);background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'14\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%238b97a8\' stroke-width=\'3\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center;transition:border-color .2s,box-shadow .2s}.pc-select:hover{border-color:var(--accent)}.pc-select:focus-visible{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}.pc-select option{background:var(--bg);color:var(--ink)}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('select', {
    create: function (o, ctx, uid) {
      baseCss(); css();
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div><label class="pc-lbl" for="' + uid + '"></label><select id="' + uid + '" class="pc-select"></select></div>';
      el.querySelector('label').textContent = o.label;
      var sel = el.querySelector('select'), opts = o.options || [];
      opts.forEach(function (x, i) { var op = document.createElement('option'); op.value = i; op.textContent = x.label; if (x.value === o.start) op.selected = true; sel.append(op); });
      function push() { var x = opts[+sel.value]; if (x) ctx.setParam(o.param, x.value); }
      sel.onchange = push; push(); return { el: el };
    }
  });
})();
