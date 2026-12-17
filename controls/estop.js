// CONTROL TYPE: 'estop' - a big red EMERGENCY STOP button that LATCHES.
// Click once: it stays pushed in and sends setControl(param, true). Click again (or press Reset) to release: sends setControl(param, false).
// Options: label (text on the button, default 'EMERGENCY STOP'), param (default 'estop').
// Example:  { type:'estop', label:'EMERGENCY STOP', param:'estop' }
PowerEd.defineControl('estop', {
  create: function (o, ctx) {
    if (!document.getElementById('estop-ctl-style')) {
      var st = document.createElement('style'); st.id = 'estop-ctl-style';
      st.textContent = '.es{display:grid;gap:6px;margin-top:6px}' +
        '.es button{font:700 15px/1.2 var(--font-sans,system-ui);letter-spacing:.04em;color:#fff;background:#d12a1f;border:3px solid #7f1710;border-radius:999px;padding:14px 18px;cursor:pointer;box-shadow:0 4px 0 #7f1710;transition:transform .08s,box-shadow .08s,background .15s}' +
        '.es button:hover{background:#e13a2e}.es button[aria-pressed="true"]{background:#8f1a12;transform:translateY(3px);box-shadow:0 1px 0 #5c0f0a;animation:esblink 1s steps(2) infinite}' +
        '.es small{color:var(--muted);font-size:12.5px}@keyframes esblink{50%{background:#a8221a}}@media (prefers-reduced-motion:reduce){.es button[aria-pressed="true"]{animation:none}}';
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
