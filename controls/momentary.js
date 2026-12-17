// CONTROL TYPE: 'momentary' - a push-and-HOLD button (like a jog or test button). While held: setControl(param, true). When released: setControl(param, false).
// Options: label, param.   (Also works with the Space / Enter key.)
// Example:  { type:'momentary', label:'Hold to test alarm', param:'testAlarm' }
function ctlStyle(){if(document.getElementById('ctl-form-style'))return;var s=document.createElement('style');s.id='ctl-form-style';s.textContent='.cf{display:grid;gap:6px;margin-top:6px}.cf label{display:flex;justify-content:space-between;gap:8px;font-size:14px;color:var(--muted)}.cf input[type=number],.cf select{font:inherit;font-size:14px;padding:8px 10px;border-radius:4px;border:1px solid var(--line);background:var(--surface);color:var(--ink);width:100%}.cf input:focus,.cf select:focus{outline:2px solid var(--accent);outline-offset:1px}.seg{display:flex;flex-wrap:wrap;gap:6px}.seg button{font:inherit;font-size:14px;padding:8px 12px;border-radius:4px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer}.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}.ro{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-top:6px}.ro span{font-size:14px;color:var(--muted)}.ro b{font-family:var(--font-mono);font-size:22px;font-weight:500;color:var(--ink)}.ro.warn b{color:#f5a524}.ro.bad b{color:#dc2626}.ro.ok b{color:#16a34a}.lp{display:flex;align-items:center;gap:10px;margin-top:6px;font-size:14px}.lp i{width:14px;height:14px;border-radius:50%;background:#8b97a8;box-shadow:0 0 0 2px var(--line)}.lp.ok i{background:#16a34a;box-shadow:0 0 8px #16a34a}.lp.warn i{background:#f5a524;box-shadow:0 0 8px #f5a524}.lp.bad i{background:#dc2626;box-shadow:0 0 8px #dc2626}.lp b{margin-left:auto;font-family:var(--font-mono);font-weight:500}';document.head.appendChild(s)}
PowerEd.defineControl('momentary', {
  create: function (o, ctx) {
    ctlStyle();
    var el = document.createElement('div'); el.className = 'cbody cf';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.textContent = o.label; el.append(b);
    var down = false;
    function set(v) { if (down === v) return; down = v; b.setAttribute('aria-pressed', v); ctx.setParam(o.param, v); }
    b.onpointerdown = function (e) { b.setPointerCapture && b.setPointerCapture(e.pointerId); set(true); };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = function () { set(false); };
    b.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); set(true); } };
    b.onkeyup = function (e) { if (e.key === ' ' || e.key === 'Enter') set(false); };
    b.onblur = function () { set(false); };
    ctx.setParam(o.param, false); return { el: el, destroy: function () { set(false); } };
  }
});
