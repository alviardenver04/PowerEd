// CONTROL TYPE: 'number' - a modern box where the visitor types a number, with the unit shown inside. Calls  model.setControl(param, number)  when the value changes.
// Options: label, param, min, max, step (default 1), start, unit (text shown inside the box)
// Example:  { type:'number', label:'Tank height', param:'height', min:0, max:20, step:.5, start:10, unit:'m' }
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-number-style')) return;
    var s = document.createElement('style'); s.id = 'pc-number-style';
    s.textContent = '.pc-num{display:flex;align-items:center;gap:8px;height:var(--pc-h);box-sizing:border-box;padding:0 14px;border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-num:hover{border-color:var(--accent)}.pc-num:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}.pc-num input{flex:1;min-width:0;height:100%;font:500 15px/1 var(--font-mono);color:var(--ink);background:none;border:0;outline:none;padding:0;font-variant-numeric:tabular-nums}.pc-num span{font-size:14px;color:var(--muted)}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('number', {
    create: function (o, ctx, uid) {
      baseCss(); css();
      var el = document.createElement('div'); el.className = 'cbody';
      el.innerHTML = '<div><label class="pc-lbl" for="' + uid + '"></label><div class="pc-num"><input id="' + uid + '" type="number" inputmode="decimal" min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + o.start + '"><span></span></div></div>';
      el.querySelector('label').textContent = o.label; el.querySelector('.pc-num span').textContent = o.unit || '';
      var inp = el.querySelector('input');
      function push() { var v = parseFloat(inp.value); if (isNaN(v)) return; v = Math.min(o.max, Math.max(o.min, v)); ctx.setParam(o.param, v); }
      inp.oninput = push;
      inp.onchange = function () { var v = parseFloat(inp.value); if (isNaN(v)) v = o.start; v = Math.min(o.max, Math.max(o.min, v)); inp.value = v; push(); };
      push(); return { el: el };
    }
  });
})();
