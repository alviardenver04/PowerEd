// LIBRARIES: the list of libraries. One entry = one library page.
// This single list drives: the home page carousel, the Switch-library menu, the page routing, and the footer links.
//
// type: 'viewer'  -> the standard library screen (list + 3D viewer + controls). Items are added in libraries/<id>/
//       'soon'    -> a "Coming soon" page
//       'custom'  -> your own page: write PowerEd.pages.<id> = { mount(el){...} } (see quiz/ and simulators/)
// icon: any icon name from https://lucide.dev/icons
// footer: which footer column lists it ('explore' or 'learn')
//
// To ADD A LIBRARY: copy one entry, change id/name/etc., create the folder libraries/<id>/, add its files in config/files.js.
PowerEd.libraries = [
  { id: 'equipment', name: 'Equipment Library', icon: 'cog', type: 'viewer', footer: 'explore',
    blurb: 'Pumps, boilers, fans and generators, each with drawings and plain-language explanations.',
    search: 'Search equipment', root: 'Equipment', noun: 'a piece of equipment', kind: 'piece of equipment', plural: 'equipment' },

  { id: 'instruments', name: 'Instrument Library', icon: 'gauge', type: 'viewer', footer: 'explore',
    blurb: 'The sensors and indicators that measure the plant, tagged like real instruments: PI, PT and more.',
    search: 'Search instruments', root: 'Instruments', noun: 'an instrument', kind: 'instrument', plural: 'instruments',
    // instrument tags shown in the list. Add new ones here (e.g. PT: 'Pressure transmitter')
    tags: { PI: 'Pressure indicator', LT: 'Level transmitter', FT: 'Flow transmitter', TT: 'Temperature transmitter', PT: 'Pressure transmitter', TI: 'Temperature indicator', FI: 'Flow indicator', LI: 'Level indicator' },
    emptyHelp: 'Choose an instrument from the list to see how it is built and how it measures the process.' },

  { id: 'valves', name: 'Valves Library', icon: 'git-commit-horizontal', type: 'viewer', footer: 'explore',
    blurb: 'Gate, globe, check and control valves, and how each one controls flow.',
    search: 'Search valves', root: 'Valves', noun: 'a valve', kind: 'valve', plural: 'valves' },

  /*{ id: 'simulator', name: 'Operations Simulator', icon: 'workflow', type: 'viewer', footer: 'explore',
  blurb: 'Simulate how instruments, valves and equipment work together when a limit is reached or an event occurs.',
  search: 'Search simulators', root: 'Operations Simulator', noun: 'a simulator', kind: 'simulator', plural: 'simulators',
  emptyHelp: 'Choose a simulator from the list, then operate its controls and watch how the connected equipment responds.' },*/

  { id: 'quiz', name: 'Quiz', icon: 'trophy', type: 'custom', footer: 'learn',
    blurb: 'A random quiz game that tests what you have learned.',
    soonText: 'A random quiz game will go here to test what you have learned.' }
];
