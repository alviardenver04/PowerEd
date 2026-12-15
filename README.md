# PowerEd — beginner guide

You do not need web development knowledge. The site is built from small files; **each file does one job**.
To change something, find its file below, give **only that file** (plus a template) to an AI, and paste the answer back.

**To run the site:** open `index.html` in a browser (needs internet for fonts and the 3D library). To put it online, upload the whole `PowerEd` folder to any web host.

---

## 1. The folders

| Folder / file | What it is | Do you edit it? |
|---|---|---|
| `index.html` | The empty page shell + loading screen. | Almost never |
| **`config/`** | **All settings in one place** | **Yes, often** |
| `config/site.config.js` | Site name, logo, menu links, hero/About/footer texts | Yes |
| `config/libraries.config.js` | The list of libraries (Equipment, Instruments, Valves, Simulator, Quiz) | Yes |
| `config/theme.css` | Colours (dark and light) and fonts | Yes |
| `config/files.js` | The list of every file the site loads. **Add one line here for every new file you create.** | Yes |
| **`libraries/`** | **The content.** One folder per library, one file per item | **Yes, often** |
| `libraries/equipment/` | One file per equipment item (e.g. `centrifugal-pump.js`) | Yes |
| `libraries/instruments/` | One file per instrument; `_shared/process-pipe.js` draws the pipe under every gauge | Yes |
| `libraries/valves/` | One file per valve | Yes |
| **`controls/`** | **Control types** (slider+play, on/off switch...). Reusable by every item | When you need a new kind of control |
| **`templates/`** | **Copy-and-fill starting files** + ready-made AI prompts (`AI-PROMPTS.md`) | Copy from here |
| `quiz/` | Future quiz: categories, questions, question types, quizzes (each its own file) | Later |
| `simulators/` | Future simulators: each gets its own folder with drawing, controls, logic, ui | Later |
| `css/` | Page layout styles, one file per area (header, hero, library screen...) | Rarely |
| `js/core/` | The engine: shared 3D toolkit, page builder, library screen, router | Rarely |
| `js/home/` | Home page animations (PowerEd letters, plant drawing, 3D carousel) | Rarely |
| `_archive/` | Old unused code, kept just in case | No |
| `PROGRESS.md` | Notes so work can continue in a new AI session | Read when resuming |

---

## 2. Change general settings (one place each)

| I want to change... | Edit this file |
|---|---|
| Site name, logo, browser tab title | `config/site.config.js` → `siteName`, `logoSvg`, `pageTitle` |
| Menu links at the top | `config/site.config.js` → `nav` |
| Home page, About and footer texts | `config/site.config.js` → `hero`, `about`, `hub`, `footer` |
| Colours (dark and light mode) | `config/theme.css` (top block) |
| Fonts | `config/theme.css` (`--font-sans`, `--font-mono`) **and** `fontsUrl` in `config/site.config.js` |
| A library's name, icon, description | `config/libraries.config.js` |

Note: the big animated "PowerEd" letters on the home page are a drawing (`js/home/hero-word.js`), not text. Changing the site name does not redraw them.

---

## 3. Add things

### Add an equipment / instrument / valve
1. Copy `templates/item.template.js` into the right folder, e.g. `libraries/equipment/steam-turbine.js`.
2. Give it to an AI with the prompt **#1** from `templates/AI-PROMPTS.md` (also attach `js/core/three-kit.js`). Paste the result back into the file.
3. Add **one line** to the `items` list in `config/files.js`:  `'libraries/equipment/steam-turbine.js',`
4. Refresh the page. It appears in the library's list, with search, labels and controls.

For an instrument, give it a `tag` (e.g. `tag: 'PT'`) and add the meaning in `config/libraries.config.js` → instruments → `tags`.

### Add a category / subcategory
Already built in, and optional. In any item file add one or two lines next to `name`:
```js
category: 'Gate valves',        // folding heading in the list
subcategory: 'Rising stem',     // optional second level
```
Items with the same category are grouped automatically (the heading is created for you, and the breadcrumb shows it). Items with no category stay loose at the top of the list, so you can start using categories whenever you like and change only the items you want. To control the ORDER of the headings, add `categories: ['Gate valves','Globe valves']` to that library's entry in `config/libraries.config.js` (otherwise they appear in the order the items are loaded).

### Browsing items
The two arrows above the 3D view (or the **keyboard arrow keys**: Left/Up = previous, Right/Down = next) go to the previous / next item in the list (they follow the search filter and the category order, and wrap around). The list scrolls by itself when it gets long, while the library switcher and search box stay in place.

### Add a whole new library (a new page)
1. In `config/libraries.config.js` copy the `valves` entry, change `id`, `name`, `icon`, texts.
2. Create the folder `libraries/<id>/` and add items as above, using `PowerEd.addItem('<id>', {...})`.
3. (Optional) give it its own 3D model on the home carousel: add an entry with the same id in `js/home/hub-models.js`. Without one a plain cube is shown.
The menu, carousel, routing and footer update automatically.

### Add a new page that is not a library
In `config/libraries.config.js` add an entry with `type: 'custom'`, then create a file containing `PowerEd.pages.<id> = { mount(el){ el.innerHTML = '...' } }` and add it to `config/files.js`.

---

## 4. Controls
Each item lists its controls, e.g.
```js
controls:[ { type:'sweep', label:'Motor speed', start:.6, read:p=>Math.round(p*2900)+' rpm' } ]
```
Ready types: **`sweep`** (slider + Play sweep) and **`toggle`** (on/off switch). An item can have several controls.
**New control type:** copy `templates/control.template.js` to `controls/<name>.js`, ask an AI to make it do what you want (prompt #3), add it to the `controls` list in `config/files.js`, then use `type:'<name>'` in any item.

---

## 5. Use drawings/animations made by another AI
- **3D drawing in this site's style:** use prompt #1 above.
- **Any other HTML / SVG / canvas animation:** copy `templates/custom-drawing.template.js` into the library folder, paste the AI's code in the marked spot (everything goes into the `box`), add it to `config/files.js`. The item's controls still work (`set(p)` receives the slider value).

---

## 6. Future Quiz and Simulator
- **Quiz** (`quiz/`): `categories.js` (topics), `questions/` (one file per topic; copy `_example-questions.js`), `question-types/` (how each kind of question works), `quizzes.js` (which questions make a quiz), `quiz-engine.js` (glue). The page itself is not built yet: steps are written at the top of `quiz-engine.js`.
- **Simulators** (`simulators/`): one folder per simulator with `drawing.js`, `controls.js`, `logic.js`, `ui.js`, `index.js`. Start from `templates/simulator-index.template.js`. Steps are in `simulators/simulators.config.js`.
Until then both show "Coming soon".

---

## 7. If something breaks
1. Open the browser console (F12 → Console) and copy the red message to an AI together with the file you last changed.
2. A new file not showing? Check it is listed in `config/files.js` and the path/spelling is exact.
3. Keep a copy of the folder before big changes.
