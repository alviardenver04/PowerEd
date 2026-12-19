// CONTROL TYPE: 'cards' - option cards with a title and a short description; exactly ONE is selected. Best for configurations that need explaining.
// Calls  model.setControl(param, value)  at the start and on every change.
// Options: label, param, start (a value from options),
//   options:[ { label:'With transmitter', value:'tx', hint:'Adds a 4-20 mA signal to the control room', icon:'📡' }, ... ]   (hint and icon are optional)
// Example: { type:'cards', label:'Configuration', param:'config', start:'local', options:[{label:'Local gauge',value:'local',hint:'Reads on site only'},{label:'Transmitter',value:'tx',hint:'Signal to control room'}] }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-cards-style')) return;
    var s = document.createElement('style'); s.id = 'pc-cards-style';
    s.textContent = '.pc-cards{display:grid;gap:8px}.pc-card{position:relative;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;text-align:left;font:inherit;padding:12px 14px;border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);color:var(--ink);cursor:pointer;transition:border-color .2s,background .2s}.pc-card:hover{border-color:var(--accent)}.pc-card:focus-visible{outline:none;box-shadow:0 0 0 3px var(--pc-ring)}.pc-card[aria-checked=true]{border-color:var(--accent);background:var(--pc-tint);box-shadow:0 0 0 1px var(--accent) inset}.pc-card .ic{font-size:18px;line-height:1;width:32px;height:32px;display:grid;place-items:center;border-radius:8px;background:color-mix(in srgb,var(--ink) 7%,transparent)}.pc-card:not(:has(.ic)){grid-template-columns:1fr auto}.pc-card b{display:block;font-size:15px;font-weight:600}.pc-card small{display:block;font-size:13px;line-height:1.4;color:var(--muted);margin-top:2px}.pc-card .ck{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center;transition:all .2s}.pc-card[aria-checked=true] .ck{background:var(--accent);border-color:var(--accent)}.pc-card[aria-checked=true] .ck::after{content:"";width:5px;height:9px;border:solid var(--accent-ink);border-width:0 2px 2px 0;transform:translateY(-1px) rotate(45deg)}';
    document.head.appendChild(s);
  }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  PowerEd.defineControl('cards', {
    create: function (o, ctx) {
      baseCss(); css();
      var opts = o.options || [], cur = Math.max(0, opts.findIndex(function (x) { return x.value === o.start; }));
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div><span class="pc-lbl">' + esc(o.label) + '</span><div class="pc-cards" role="radiogroup" aria-label="' + esc(o.label) + '"></div></div>';
      var box = el.querySelector('.pc-cards'), btns = [];
      function paint(push) {
        btns.forEach(function (b, i) { b.setAttribute('aria-checked', i === cur); b.tabIndex = i === cur ? 0 : -1; });
        if (push) ctx.setParam(o.param, opts[cur].value);
      }
      opts.forEach(function (x, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'pc-card'; b.setAttribute('role', 'radio');
        b.innerHTML = (x.icon ? '<span class="ic">' + esc(x.icon) + '</span>' : '') + '<span><b>' + esc(x.label) + '</b>' + (x.hint ? '<small>' + esc(x.hint) + '</small>' : '') + '</span><span class="ck"></span>';
        b.onclick = function () { cur = i; paint(true); };
        b.onkeydown = function (e) {
          var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
          if (d) { e.preventDefault(); cur = (cur + d + opts.length) % opts.length; paint(true); btns[cur].focus(); }
        };
        box.append(b); btns.push(b);
      });
      paint(true); return { el: el };
    }
  });
})();
