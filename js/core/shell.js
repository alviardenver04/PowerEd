// PAGE SHELL: builds the header, home page sections, library pages and footer from the settings in config/.
// To change TEXT, edit config/site.config.js and config/libraries.config.js. You rarely need to edit this file.
(function () {
  var P = PowerEd, cfg = P.config, libs = P.libraries;
  var $ = function (id) { return document.getElementById(id); };

  // ---- Header ----
  var links = cfg.nav.map(function (n, i) { return '<a href="' + n.href + '"' + (i === 0 ? ' aria-current="page"' : '') + '>' + n.label + '</a>'; }).join('');
  $('site-header').innerHTML =
    '<nav class="wrap nav" aria-label="Main">' +
    '<a href="#home" class="logo">' + cfg.logoSvg + '<span>' + cfg.siteName.plain + '<span class="ed">' + cfg.siteName.accent + '</span></span></a>' +
    '<div class="links" id="links"><span class="pill" aria-hidden="true"></span>' + links + '</div>' +
    '<button class="menu" id="menu" aria-label="Open menu" aria-expanded="false"><i data-lucide="menu"></i></button></nav>';

  // ---- Home page: hero, about, library picker ----
  var cards = libs.map(function (l) {
    return '<article class="card" data-href="#' + l.id + '" data-lib="' + l.id + '"><h3>' + l.name + '</h3><p>' + l.blurb + '</p></article>';
  }).join('');
  var h = cfg.hero, a = cfg.about, hub = cfg.hub;
  var html =
    '<div class="hero">' +
      '<div class="word" id="word" aria-hidden="true"><span class="hint">' + h.hint + '</span></div>' +
      '<div class="wrap hero-copy"><h1><span class="sr">' + cfg.siteName.plain + cfg.siteName.accent + ': </span>' + h.title + '</h1>' +
      '<p class="lead">' + h.lead + '</p><div class="ctas"><a href="' + h.button.href + '" class="btn primary">' + h.button.label + '</a></div></div>' +
    '</div>' +
    '<section id="about"><div class="wrap about-grid"><div><h2 class="statement">' + a.statement + '</h2><p class="about-copy">' + a.text + '</p></div>' +
      '<figure class="plant-fig"><div class="plant" id="plant" role="img" aria-label="' + a.plantCaption + '"></div></figure></div></section>' +
    '<section id="sections"><div class="wrap"><h2>' + hub.title + '</h2><p class="sub">' + hub.sub + '</p>' +
      '<div class="carousel" id="hub"><div class="ring" id="hubring" aria-label="3D carousel of the site’s main sections"></div><div class="panel">' +
      '<div class="rail">' + cards + '</div><a class="btn primary" id="hubopen" href="#' + libs[0].id + '">' + hub.enterLabel + '</a></div>' +
      '<button class="arrow" id="prev2" aria-label="Previous section"><i data-lucide="chevron-left"></i></button><button class="arrow" id="next2" aria-label="Next section"><i data-lucide="chevron-right"></i></button></div></div></section>';

  // ---- One page (section) per library ----
  libs.forEach(function (l) {
    var sw = '<button class="libsw" data-lib="' + l.id + '"></button>';
    if (l.type === 'viewer') html += '<section id="' + l.id + '" class="lib-page"></section>';   // filled by js/core/library-engine.js
    else if (l.type === 'custom') html += '<section id="' + l.id + '" class="soon"><div class="wrap">' + sw + '<div class="page-body"></div></div></section>'; // filled by PowerEd.pages[id].mount()
    else html += '<section id="' + l.id + '" class="soon"><div class="wrap">' + sw + '<div class="soonbox"><i data-lucide="' + l.icon + '"></i><h2>' + l.name + '</h2><p>' + l.soonText + '</p><span class="chip">Coming soon</span></div></div></section>';
  });
  $('home').innerHTML = html;

  // ---- Footer ----
  var f = cfg.footer, link = function (x) { return '<a href="' + x.href + '">' + x.label + '</a>'; };
  var cols = f.columns.map(function (c) {
    var fromLibs = libs.filter(function (l) { return l.footer === c.libraryGroup; }).map(function (l) { return { label: l.name, href: '#' + l.id }; });
    return '<div><h4>' + c.title + '</h4>' + c.links.concat(fromLibs, c.extraLinks || []).map(link).join('') + '</div>';
  }).join('');
  $('site-footer').innerHTML = '<div class="wrap"><div class="fgrid"><div><a href="#home" class="logo" style="color:var(--ink);margin-bottom:12px"><span>' + cfg.siteName.plain + '<span class="ed">' + cfg.siteName.accent + '</span></span></a><p style="max-width:28em;margin:0">' + f.blurb + '</p></div>' + cols + '</div><p class="copy">' + f.copyright + '</p></div>';
})();
