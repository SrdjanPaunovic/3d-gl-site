# Name signs

The shop links to /sign. The iframe loads editor.html only on demand. The supplied Lattice Initial Sign Maker provided the editor and the bundled Three.js, font data, geometry and archive code in functions/vendor.js. That bundle exposes the contact surface for placement checks and simplifies text contours at 0.015 mm. The browser worker and the function use functions/model.js to build the same parts.

## Local checks

- Run `npm ci --prefix functions`, then `node --test functions/model.test.js` and `npm run build`.
- `npm run dev` serves the preview and a local quote endpoint. For local order writes run the Functions and Firestore emulators together on the default ports. Vite proxies sign orders to the Functions emulator. Use test email settings since checkout also uses the shop's existing email flow.
- In admin orders open **3MF / STL** and select **Prepare for printing**. Split keeps each two-colour label stacked. Flat lays out every body separately. Inspect fit and layer changes in the slicer. Larger layouts may require multiple plates.

## Before launch

1. Apply the order create rule from SETUP.md in the active Firestore rules, preserving any stricter checks. The server alone must be able to set signPriced on creation. Check for overlapping permissive rules. Legacy catalogue checkout still writes directly to Firestore.
2. Install the functions dependencies. Set SIGN_RSD_PER_GRAM in functions/.env if changing the default 10 RSD/g. Only the rounded item price leaves the quote endpoint. The estimate uses 1.24 g/cm³ for solid PLA in each body, excluding purge, supports and slicer infill. Compare representative slicer weights before accepting orders, particularly solid letters.
3. Deploy `firebase deploy --only functions:signApi` before the hosting release. The existing hosting-only workflow does not release the API. Verify a test order and its downloaded parts before opening sales.

The saved design version is tied to the embedded font order and geometry. Preserve version 1 when introducing new defaults or shapes. Colours represent requested finishes and are not tied to live filament inventory.
