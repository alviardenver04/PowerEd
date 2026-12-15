// SITE SETTINGS: the one place for website-wide text and elements.
// Colours and fonts are in config/theme.css. The list of libraries is in config/libraries.config.js.
window.PowerEd = window.PowerEd || {};

PowerEd.config = {
  // Browser tab title and the name shown in the logo ("Power" + coloured "Ed")
  pageTitle: 'PowerEd — Power plant engineering, explored',
  siteName: { plain: 'Power', accent: 'Ed' },

  // Google Fonts link. If you change fonts in theme.css, put the new Google Fonts link here too.
  fontsUrl: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap',

  // The small logo drawing next to the name (any SVG works; it uses the accent colour)
  logoSvg: '<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M14 2 24.5 8v12L14 26 3.5 20V8z"/><path d="M15.5 7 9.5 15H14l-1.5 6 6-8.5H14z" fill="currentColor" fill-opacity=".25"/></svg>',

  // Top navigation links. href "#something" scrolls to the section with that id.
  nav: [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Libraries', href: '#sections' }
  ],
  // The nav link that stays highlighted while you are inside any library page
  libraryNavKey: 'sections',

  // Home page: top section
  hero: {
    hint: 'Move through the letters. Click or tap to rebuild.',
    title: 'Explore the engineering behind power generation.',
    lead: 'Discover the systems, equipment, and technologies that power an entire plant through an interactive engineering learning experience.',
    button: { label: 'START EXPLORING', href: '#sections' }
  },

  // Home page: About section. Wrap words in <em>...</em> to colour them.
  about: {
    statement: 'PowerEd is a power plant you can <em>take apart</em>, one machine at a time.',
    text: 'Most people never see what happens between a fuel source and the light switch. PowerEd turns the turbines, pumps, valves and gauges inside a power plant into 3D drawings you can spin, open up and understand, explained in plain language with no engineering degree needed.',
    plantCaption: '3D drawing of a simple steam power plant: boiler, turbine, generator, transformer and cooling tower'
  },

  // Home page: library picker (the cards come from config/libraries.config.js)
  hub: {
    title: 'Where do you want to start?',
    sub: 'Pick a library. Each one opens into its own collection of drawings and explanations.',
    enterLabel: 'ENTER'
  },

  // Footer. Each column lists its own links, then every library whose footer value matches libraryGroup.
  footer: {
    blurb: 'An interactive learning platform for the systems, equipment and instruments that make up a power plant.',
    copyright: '© 2026 PowerEd. Built for learning.',
    columns: [
      { title: 'Explore', links: [{ label: 'Home', href: '#home' }], libraryGroup: 'explore', extraLinks: [] },
      { title: 'Learn', links: [], libraryGroup: 'learn', extraLinks: [{ label: 'About PowerEd', href: '#about' }] }
    ]
  }
};

document.title = PowerEd.config.pageTitle;
document.write('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="' + PowerEd.config.fontsUrl + '">');
