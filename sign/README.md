# Name signs

The shop links to /sign. The iframe loads editor.html only on demand. The supplied Lattice Initial Sign Maker provided the editor and the bundled Three.js, font data, geometry and archive code in functions/vendor.js. That bundle exposes the contact surface for placement checks and simplifies text contours at 0.015 mm. The browser worker and the function use functions/model.js to build the same parts.

## Local checks

- Run `npm ci --prefix functions`, then `node --test functions/model.test.js` and `npm run build`.
- `npm run dev` serves the preview and a local quote endpoint. For local order writes run the Functions and Firestore emulators together on the default ports. Vite proxies sign orders to the Functions emulator. Use test email settings since checkout also uses the shop's existing email flow.
- In admin orders open **3MF / STL** and select **Prepare for printing**. Split keeps each two-colour label stacked. Flat lays out every body separately. Inspect fit and layer changes in the slicer. Larger layouts may require multiple plates.

## Font catalogue

The original picker indices are stored in orders. Append new faces independently to each list in functions/model.js. The six new block faces are available for initials, names and widgets. Four decorative faces are limited to names and widgets. The editor uses the model's text contours for the samples and loads extra WOFF files on demand. Deploy signApi before hosting when adding fonts.

Marck Script, Caveat, Great Vibes, Bad Script and Comforter are appended for names and text decorations. The picker groups handwriting visually while keeping the saved indices unchanged. The gift card editor also uses these faces, plus separate Pacifico and Lobster web fonts. Deploy signApi before publishing the expanded gift card options.

The new files in functions/fonts are unmodified normal WOFF subsets (latin, latin-ext and cyrillic) from @fontsource packages version 5.3.1. Their file names identify the package and weight. Each package's SIL Open Font License and copyright notice is distributed in public/sign-licenses under its package name. Use Node 22 for the function and local tests.

## Before launch

1. Apply the order create rule from SETUP.md in the active Firestore rules, preserving any stricter checks. The server alone must be able to set signPriced on creation. Check for overlapping permissive rules. Legacy catalogue checkout still writes directly to Firestore.
2. Install the functions dependencies. Set SIGN_RSD_PER_GRAM in functions/.env if changing the default 10 RSD/g. Only the rounded item price leaves the quote endpoint. The estimate uses 1.24 g/cm³ for solid PLA in each body, excluding purge, supports and slicer infill. Compare representative slicer weights before accepting orders, particularly solid letters.
3. Deploy `firebase deploy --only functions:signApi` before the hosting release. The existing hosting-only workflow does not release the API. Verify a test order and its downloaded parts before opening sales.

The saved design version is tied to the embedded font order and geometry. Version 1 reprints with the original cradle. Version 2 uses the shell extrusion callback in functions/vendor.js to cut matching sockets before triangulation. The flat 4 mm base has one or two 5 mm pins. Print pins up, letter on its back. Check the 0.2 mm clearance per side and 0.4 mm tip clearance on a sample print before production. Colours represent requested finishes and are not tied to live filament inventory.
