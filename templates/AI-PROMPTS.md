# Copy-paste prompts for AI helpers

Always attach ONLY the files named in each prompt (not the whole website).

## 1. New equipment / instrument / valve (3D drawing)
Attach: `templates/item.template.js` and `js/core/three-kit.js`

> Edit the attached template file to create a new library item: **[NAME, e.g. "Gate valve"]**.
> Keep the structure exactly (the `PowerEd.addItem(...)` call and `build()` returning `g`, `labels`, `set`, `tick`).
> Draw it in 3D using only the helper functions from three-kit.js (`add`, `C`, `B`, `T`, `dots`, ...), as a wireframe-style drawing that matches the style of the other items.
> The slider should control **[WHAT, e.g. "how far the valve is open"]** (value p from 0 to 1 passed to `set(p)`).
> Add 6-10 labels for the main parts. Write `principle` as one plain-language paragraph for non-engineers.
> Return the complete file.

## 2. A drawing/animation made in another AI (HTML, SVG, canvas)
Attach: `templates/custom-drawing.template.js` and the AI's code

> Put the attached code into the `mount(box, api)` function of the template. Everything must be created inside `box`.
> Connect the slider: implement `set(p)` (p from 0 to 1) so it changes **[WHAT]**. Return the complete file.

## 3. A new control type
Attach: `templates/control.template.js` and `controls/sweep.js`

> Create a new control type called **[NAME]** that **[WHAT IT DOES, e.g. "a dropdown with 3 pump speeds"]**.
> Follow the template exactly. Return the complete file.

## 4. Quiz questions
Attach: `quiz/questions/_example-questions.js`

> Write **[10]** more questions about **[TOPIC]** in exactly this format, with unique ids.

## 5. Change the site look or text
Attach: `config/theme.css` (colours, fonts) or `config/site.config.js` (names, texts, menu)

> Change **[WHAT]**. Return the complete file.

## 6. Add a whole new library
Attach: `config/libraries.config.js`

> Add a new library entry called **[NAME]** by copying the pattern of the "valves" entry. Return the complete file.
