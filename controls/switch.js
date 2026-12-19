// CONTROL TYPE: 'switch' - a modern on/off switch with a sliding knob and an optional hint line. Use it for a simple yes/no setting.
// Calls  model.setControl(param, true|false)  at the start and on every change.
// Options: label, param, start (true/false, default false), hint (small text under the label, optional)
// Example: { type:'switch', label:'Show flow arrows', param:'arrows', start:true, hint:'Arrows show the flow direction' }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-switch-style')) return;
    var s = document.createElement('style'); s.id = 'pc-switch-style';
    s.textContent = '.pc-sw{display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%;min-height:var(--pc-h);font:inherit;text-align:left;padding:0;border:0;background:none;color:var(--ink);cursor:pointer}.pc-sw b{display:block;font-size:14px;font-weight:500;color:var(--muted)}.pc-sw small{display:block;font-size:12.5px;color:var(--muted);opacity:.8;margin-top:2px}.pc-sw .tr{position:relative;flex:none;width:46px;height:26px;border-radius:999px;background:color-mix(in srgb,var(--ink) 20%,transparent);transition:background .25s}.pc-sw .tr::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.35);transition:transform .25s cubic-bezier(.3,.7,.3,1)}.pc-sw[aria-checked=true] .tr{background:var(--accent)}.pc-sw[aria-checked=true] .tr::after{transform:translateX(20px)}.pc-sw:focus-visible .tr{box-shadow:0 0 0 3px var(--pc-ring)}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('switch', {
    create: function (o, ctx) {
      baseCss(); css();
      var on = !!o.start, el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<button type="button" class="pc-sw" role="switch"><span><b></b>' + (o.hint ? '<small></small>' : '') + '</span><span class="tr"></span></button>';
      var b = el.firstChild; b.querySelector('b').textContent = o.label; if (o.hint) b.querySelector('small').textContent = o.hint;
      function paint() { b.setAttribute('aria-checked', on); ctx.setParam(o.param, on); }
      b.onclick = function () { on = !on; paint(); };
      paint(); return { el: el };
    }
  });
})();
