// TEMPLATE: A NEW CONTROL TYPE (for the Controls panel on the right of a library page)
// -----------------------------------------------------------------------------------------------
//  1. Copy this file to controls/<your-name>.js and change 'my-control' below to your name (no spaces).
//  2. Add its path to the "controls" list in config/files.js.
//  3. Use it in any item:   controls:[{ type:'my-control', label:'Hello', ...your own options }]
//
// create() receives:
//   o    the options written in the item (label, start, anything you invent)
//   ctx  ctx.setPrimary(p)        drive the drawing's main value (calls model.set(p), p from 0 to 1)
//        ctx.setParam(name,v)     call model.setControl(name,v) on the drawing (for extra named controls)
//   uid  a unique id for form labels
// It returns { el, tick?, destroy? }:  el = the element shown, tick(t,dt) = runs every frame, destroy() = cleanup.
PowerEd.defineControl('my-control', {
  create: function (o, ctx, uid) {
    var el = document.createElement('div');
    el.className = 'cbody';
    el.innerHTML = '<label for="' + uid + '"><span>' + o.label + '</span></label>' +
                   '<select id="' + uid + '"><option value="0">Low</option><option value="0.5">Medium</option><option value="1">High</option></select>';
    el.querySelector('select').onchange = function (e) { ctx.setPrimary(+e.target.value); };
    return { el: el };
  }
});
