// CONTROL TYPE: 'choice' - exactly ONE option selected, shown as a sliding pill. Same look as 'segmented' (kept so older items still work).
// Calls  model.setControl(param, value)  at the start and on every change.
// Options: label, param, start (a value from options), options:[ { label:'Auto', value:'auto' }, { label:'Manual', value:'manual' } ]
// Example:  { type:'choice', label:'Mode', param:'mode', start:'auto', options:[{label:'Auto',value:'auto'},{label:'Manual',value:'manual'}] }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-segmented-style')) return;
    var s = document.createElement('style'); s.id = 'pc-segmented-style';
    s.textContent = '.pc-seg{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;height:var(--pc-h);padding:4px;box-sizing:border-box;border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill)}.pc-seg .thumb{position:absolute;top:4px;bottom:4px;left:4px;border-radius:calc(var(--pc-r) - 4px);background:var(--accent);box-shadow:0 2px 8px color-mix(in srgb,var(--accent) 35%,transparent);transition:transform .28s cubic-bezier(.3,.7,.3,1),width .28s}.pc-seg button{position:relative;z-index:1;font:inherit;font-size:14px;font-weight:600;padding:0 10px;border:0;border-radius:calc(var(--pc-r) - 4px);background:none;color:var(--muted);cursor:pointer;transition:color .2s;white-space:nowrap}.pc-seg button[aria-checked=true]{color:var(--accent-ink)}.pc-seg button:not([aria-checked=true]):hover{color:var(--ink)}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('choice', {
    create: function (o, ctx) {
      baseCss(); css();
      var opts = o.options || [], cur = Math.max(0, opts.findIndex(function (x) { return x.value === o.start; }));
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div><span class="pc-lbl"></span><div class="pc-seg" role="radiogroup"><i class="thumb"></i></div></div>';
      el.querySelector('.pc-lbl').textContent = o.label;
      var box = el.querySelector('.pc-seg'), thumb = box.querySelector('.thumb'), btns = [];
      function paint(push) {
        btns.forEach(function (b, i) { b.setAttribute('aria-checked', i === cur); b.tabIndex = i === cur ? 0 : -1; });
        thumb.style.width = 'calc((100% - 8px) / ' + opts.length + ')'; thumb.style.transform = 'translateX(' + cur * 100 + '%)';
        if (push) ctx.setParam(o.param, opts[cur].value);
      }
      opts.forEach(function (x, i) {
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = x.label;
        b.onclick = function () { cur = i; paint(true); };
        b.onkeydown = function (e) {
          var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
          if (d) { e.preventDefault(); cur = (cur + d + opts.length) % opts.length; paint(true); btns[cur].focus(); }
        };
        box.append(b); btns.push(b);
      });
      paint(true); return { el: el };
    }
  });
})();
