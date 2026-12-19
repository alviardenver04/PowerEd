// CONTROL TYPE: 'estop' - a big red EMERGENCY STOP button that LATCHES.
// Click once: it stays pushed in and sends setControl(param, true). Click again (or press Reset) to release: sends setControl(param, false).
// Options: label (text on the button, default 'EMERGENCY STOP'), param (default 'estop').
// Example:  { type:'estop', label:'EMERGENCY STOP', param:'estop' }
PowerEd.defineControl('estop', {
  create: function (o, ctx) {
    if (!document.getElementById('pc-base-style')) { var bs = document.createElement('style'); bs.id = 'pc-base-style'; bs.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}'; document.head.appendChild(bs); }
    if (!document.getElementById('estop-ctl-style')) {
      var st = document.createElement('style'); st.id = 'estop-ctl-style';
      st.textContent = '.es{display:grid;gap:8px}.es button{height:calc(var(--pc-h) + 8px);font:700 15px/1.2 var(--font-sans,system-ui);letter-spacing:.06em;color:#fff;background:linear-gradient(#e5392d,#c4231a);border:0;border-radius:var(--pc-r);padding:0 20px;cursor:pointer;box-shadow:0 0 0 3px color-mix(in srgb,#dc2626 22%,transparent),0 6px 16px color-mix(in srgb,#dc2626 35%,transparent);transition:transform .12s,box-shadow .2s,filter .2s}.es button:hover{filter:brightness(1.1)}.es button:active{transform:scale(.98)}.es button[aria-pressed="true"]{background:#8f1a12;box-shadow:0 0 0 3px color-mix(in srgb,#dc2626 55%,transparent),inset 0 3px 8px rgba(0,0,0,.45);animation:esblink 1s ease-in-out infinite}.es small{color:var(--muted);font-size:12.5px;text-align:center}@keyframes esblink{50%{box-shadow:0 0 0 7px color-mix(in srgb,#dc2626 15%,transparent),inset 0 3px 8px rgba(0,0,0,.45)}}';
      document.head.appendChild(st);
    }
    var param = o.param || 'estop', on = false;
    var el = document.createElement('div'); el.className = 'cbody es';
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    var hint = document.createElement('small');
    function paint() { b.textContent = on ? 'EMERGENCY STOP ACTIVE' : (o.label || 'EMERGENCY STOP'); b.setAttribute('aria-pressed', on); hint.textContent = on ? 'Latched. Click again to release.' : 'Click to cut the motor. It stays latched until released.'; }
    function set(v) { on = v; paint(); ctx.setParam(param, on); }
    b.onclick = function () { set(!on); };
    el.append(b, hint); paint(); ctx.setParam(param, false);
    return { el: el };
  }
});
