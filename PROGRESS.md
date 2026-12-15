# PROGRESS (read this first when continuing in a new AI session)

## Status: restructuring COMPLETE and tested (Chromium: no errors; all 5 library items, home, carousel, quiz/simulator pages, templates verified; layout identical to original, only live animations differ frame to frame).

## Architecture in one paragraph
Plain classic scripts (no build step, no modules, works from any web host). Global namespace `PowerEd`. `index.html` loads `config/*.js`, then `PowerEd.loadScripts()` (in `config/files.js`) injects every script in order. `js/core/shell.js` builds the page from `config/site.config.js` + `config/libraries.config.js`. `js/core/library-engine.js` builds one library screen per library of type 'viewer' from items registered with `PowerEd.addItem(libId, item)`. Items use `PowerEd.kit` (`js/core/three-kit.js`) and pick control types from `PowerEd.controlTypes` (`controls/`). `js/core/router.js` runs last (mounts libraries, routing, loading screen, switcher menu, nav).

## Done
- CSS split by area (`css/`), theme + fonts in `config/theme.css`
- Home animations split (`js/home/`); hub carousel is now data-driven (N libraries, models in `hub-models.js`)
- Items split: bourdon, bellows (+`_shared/process-pipe.js`), pump, butterfly valve
- Instrument library now uses the same engine as equipment/valves (was duplicated code)
- Control types: sweep, toggle (+ registry); custom-drawing support (`mount`) for AI-made HTML/SVG/canvas
- Quiz and simulator skeletons; templates + AI prompts; README

## Not done / ideas for next sessions
1. (DONE) Category/subcategory grouping: optional `category` / `subcategory` on items, optional `categories:[...]` order list per library in `config/libraries.config.js`. Back/forward history arrows were replaced by previous/next-item arrows with a slide+fade transition (`select`/`step` in `js/core/library-engine.js`). List scrolls inside the left panel.
2. Build Quiz page (`quiz/quiz-page.js`, switch quiz entry to `type:'custom'`) and Simulator page
3. Dead code archived: `_archive/old-hero-pump.js.txt` (never ran in original)
4. Old unused CSS remains in `css/components.css` and `css/sections.css` (harmless; could be pruned)
5. Possible: download three.js / lucide locally for offline use (see comment in `index.html`)

## Known behaviour notes
- Instrument/equipment/valve pages now all use `overflow:hidden` + same fixed-height layout (instruments had it before; equipment/valves matched it).
- `model.tick` signature is `(t,dt,p)` everywhere; instrument drawings internally still use `(t,p)` and are wrapped in `process-pipe.js`.
