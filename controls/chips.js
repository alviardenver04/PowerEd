// CONTROL TYPE: 'chips' - small pills where you can turn SEVERAL options on at once (like checkboxes). Good for "which extras are fitted".
// Calls  model.setControl(param, [list of the selected values])  at the start and on every change.
// Options: label, param, start (a list of values that begin selected), options:[ { label:'Isolation valve', value:'iso' }, ... ]
// Example: { type:'chips', label:'Fitted', param:'extras', start:['iso'], options:[{label:'Isolation valve',value:'iso'},{label:'Drain',value:'drain'},{label:'Siphon',value:'siphon'}] }
// In the item:  setControl(name, list){ if(name==='extras'){ valve.visible = list.includes('iso'); } }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-chips-style')) return;
    var s = document.createElement('style'); s.id = 'pc-chips-style';
    s.textContent = '.pc-chips{display:flex;flex-wrap:wrap;gap:8px}.pc-chip{display:inline-flex;align-items:center;gap:8px;height:36px;box-sizing:border-box;font:inherit;font-size:14px;font-weight:500;padding:0 14px 0 10px;border-radius:10px;border:1px solid var(--line);background:var(--pc-fill);color:var(--muted);cursor:pointer;transition:all .2s}.pc-chip::before{content:"";width:14px;height:14px;border-radius:4px;border:1.5px solid var(--line);box-sizing:border-box;transition:all .2s}.pc-chip:hover{color:var(--ink);border-color:var(--accent)}.pc-chip:focus-visible{outline:none;box-shadow:0 0 0 3px var(--pc-ring)}.pc-chip[aria-pressed=true]{color:var(--ink);border-color:var(--accent);background:var(--pc-tint)}.pc-chip[aria-pressed=true]::before{background:var(--accent) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23fff\' stroke-width=\'4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m5 12 5 5 9-10\'/%3E%3C/svg%3E") center/10px no-repeat;border-color:var(--accent)}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('chips', {
    create: function (o, ctx) {
      baseCss(); css();
      var opts = o.options || [], on = (o.start || []).slice();
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div><span class="pc-lbl"></span><div class="pc-chips" role="group"></div></div>';
      el.querySelector('.pc-lbl').textContent = o.label;
      var box = el.querySelector('.pc-chips'), btns = [];
      function paint() { btns.forEach(function (b, i) { b.setAttribute('aria-pressed', on.indexOf(opts[i].value) >= 0); }); ctx.setParam(o.param, on.slice()); }
      opts.forEach(function (x) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'pc-chip'; b.textContent = x.label;
        b.onclick = function () { var k = on.indexOf(x.value); if (k >= 0) on.splice(k, 1); else on.push(x.value); paint(); };
        box.append(b); btns.push(b);
      });
      paint(); return { el: el };
    }
  });
})();
