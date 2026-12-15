// CONTROL TYPE: 'status' - a live read-out panel (a list of  name | value | colour dot  rows).
// The simulator item supplies the rows. In the item's setControl(name, value), when name === 'status' it receives an object
// with a  render(rows)  function; call it every frame with  rows = [ { label:'Pressure', value:'60.2 bar', state:'ok' }, ... ]
//   state: 'ok' (green) | 'warn' (amber) | 'bad' (red) | 'off' (grey).  A row with  head:true  is shown as a heading.
// Options:  title (heading above the panel), param (default 'status')
// See libraries/simulator/swro-skid.js for a complete example.
PowerEd.defineControl('status', {
  create: function (o, ctx) {
    if (!document.getElementById('status-ctl-style')) {
      var st = document.createElement('style'); st.id = 'status-ctl-style';
      st.textContent = '.stat{display:grid;gap:4px;font-size:14px}.stat .r{display:flex;align-items:center;gap:8px;padding:3px 0}' +
        '.stat .r i{flex:none;width:9px;height:9px;border-radius:50%;background:#8b97a8}.stat .r.ok i{background:#16a34a}.stat .r.warn i{background:#f5a524}.stat .r.bad i{background:#dc2626}' +
        '.stat .r span{color:var(--muted)}.stat .r b{margin-left:auto;font-family:var(--font-mono);font-weight:500;color:var(--ink);text-align:right}.stat .r.bad b{color:#dc2626}' +
        '.stat .h{margin-top:8px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}';
      document.head.appendChild(st);
    }
    var el = document.createElement('div'); el.className = 'cbody';
    el.innerHTML = (o.title ? '<div class="h" style="font-size:13px;color:var(--muted);letter-spacing:.04em;text-transform:uppercase;font-weight:600">' + o.title + '</div>' : '') + '<div class="stat" role="status" aria-live="off"></div>';
    var box = el.querySelector('.stat'), rowsEls = [], lastKey = '';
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
