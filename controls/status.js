// CONTROL TYPE: 'status' - a live read-out panel (a list of  name | value | colour dot  rows) in a rounded card.
// The simulator item supplies the rows. In the item's setControl(name, value), when name === 'status' it receives an object
// with a  render(rows)  function; call it every frame with  rows = [ { label:'Pressure', value:'60.2 bar', state:'ok' }, ... ]
//   state: 'ok' (green) | 'warn' (amber) | 'bad' (red) | 'off' (grey).  A row with  head:true  is shown as a heading.
// Options:  title (heading above the panel), param (default 'status')
// See libraries/simulator/swro-skid.js for a complete example.
(function () {
  function baseCss() {
    if (document.getElementById('pc-base-style')) return;
    var s = document.createElement('style'); s.id = 'pc-base-style';
    s.textContent = '.cbody{--pc-h:44px;--pc-r:12px;--pc-fill:color-mix(in srgb,var(--ink) 4%,transparent);--pc-ring:color-mix(in srgb,var(--accent) 25%,transparent);--pc-tint:color-mix(in srgb,var(--accent) 10%,transparent)}.pc-lbl{display:block;margin:0 0 8px;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-inline{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:var(--pc-h)}.pc-inline .pc-lbl{margin:0}.pc-field{border:1px solid var(--line);border-radius:var(--pc-r);background:var(--pc-fill);transition:border-color .2s,box-shadow .2s}.pc-field:hover{border-color:var(--accent)}.pc-field:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--pc-ring)}@media (prefers-reduced-motion:reduce){.cbody *{transition:none!important;animation:none!important}}';
    document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById('pc-status-style')) return;
    var s = document.createElement('style'); s.id = 'pc-status-style';
    s.textContent = '.pc-st-t{margin:0;font-size:14px;font-weight:500;line-height:1.2;color:var(--muted)}.pc-stat{display:grid;padding:6px 16px 10px;border-radius:var(--pc-r);border:1px solid var(--line);background:var(--pc-fill);font-size:14px}.pc-stat .h{margin-top:10px;padding-bottom:4px;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600;border-bottom:1px solid var(--line)}.pc-stat .h:first-child{margin-top:4px}.pc-stat .r{--c:#8b97a8;display:flex;align-items:center;gap:10px;padding:6px 0}.pc-stat .r i{flex:none;width:9px;height:9px;border-radius:50%;background:var(--c);transition:background .25s,box-shadow .25s}.pc-stat .r.ok{--c:#16a34a}.pc-stat .r.warn{--c:#f5a524}.pc-stat .r.bad{--c:#dc2626}.pc-stat .r.ok i,.pc-stat .r.warn i,.pc-stat .r.bad i{box-shadow:0 0 8px var(--c)}.pc-stat .r span{color:var(--muted)}.pc-stat .r b{margin-left:auto;font:500 13px/1.3 var(--font-mono);color:var(--ink);text-align:right;font-variant-numeric:tabular-nums}.pc-stat .r.bad b{color:#dc2626}';
    document.head.appendChild(s);
  }
  PowerEd.defineControl('status', {
    create: function (o, ctx) {
      baseCss(); css();
      var el = document.createElement('div'); el.className = 'cbody'; el.style.gap = '8px';
      el.innerHTML = (o.title ? '<div class="pc-st-t"></div>' : '') + '<div class="pc-stat" role="status" aria-live="off"></div>';
      if (o.title) el.querySelector('.pc-st-t').textContent = o.title;
      var box = el.querySelector('.pc-stat'), rowsEls = [], lastKey = '';
      function render(rows) {
        var key = rows.length + '|' + rows.map(function (r) { return (r.head ? 'h' : '') + r.label; }).join('|');
        if (key !== lastKey) {   // rebuild only when the list of rows changes
          lastKey = key; box.textContent = ''; rowsEls = rows.map(function (r) {
            var d = document.createElement('div');
            if (r.head) { d.className = 'h'; d.textContent = r.label; }
            else d.innerHTML = '<i></i><span></span><b></b>';
            box.append(d); return d;
          });
        }
        rows.forEach(function (r, i) {
          if (r.head) return; var d = rowsEls[i], c = 'r ' + (r.state || 'off');
          if (d.className !== c) d.className = c;
          var s = d.children[1], b = d.children[2];
          if (s.textContent !== r.label) s.textContent = r.label; if (b.textContent !== r.value) b.textContent = r.value;
        });
      }
      ctx.setParam(o.param || 'status', { render: render });
      return { el: el };
    }
  });
})();
