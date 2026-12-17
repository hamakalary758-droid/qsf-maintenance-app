# How to Add a New Item

You do NOT add export, full screen, how-to-read or phone layout code. The kit gives them to you.

1. **Copy the template:** Copy `public/material/items/_TEMPLATE.js` to `public/material/items/<name>.js` (for example, `gasket.js`). Never start the file name with `_` unless you want the tools to skip it.
2. **Replace the placeholders:** Open `public/material/items/<name>.js` and replace the uppercase placeholders (`ITEMID`, `ITEMNAME`, `ITEM_KEYWORD`, `LIST_ONE`, `LIST_ONE_LABEL`, `OPTION_A`...) at every `// CHANGE THIS` comment. Keep `<div id="<prefix>-drawing-frame" class="drawing-frame"></div>` intact inside the drawing card — the prefix can be any short letters/digits word (for example `brg` or `hj`), and if the item uses 3D, `<prefix>-3d-canvas-container` and `<prefix>-3d-error` must use the SAME prefix.
3. **Register the script tag:** Open `material/index.html` and add `<script src="items/<name>.js"></script>` next to the other item `<script>` lines inside `ITEM MODULES LIST`.
4. **Run the item checker:** Run `npm run check:items` and fix every `FAIL` until your new item passes every column (`load`, `required keys`, `script tag`, `drawing frame`, `3D ids`, `how-to-read`).
5. **Run the kit and explainer tests:** Run `npm run test:kit` and `npm run test:items` to confirm the kit and auto how-to-read explainer work with your new item.
