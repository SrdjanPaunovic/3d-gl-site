const sr = {
  Assembled: 'Pregled', 'Print layout': 'Delovi', 'Reset view': 'Vrati prikaz',
  Name: 'Ime', Initial: 'Inicijal', 'Display stand': 'Postolje', 'Separate base': 'Postolje',
  'Push-fit base': 'Postolje sa klinovima',
  'Change the font or size, or turn off the stand': 'Promeni font ili veličinu, ili isključi postolje',
  'A separate base for standing the sign upright.': 'Za uspravno postavljanje na sto ili policu.',
  Colors: 'Boje', Letter: 'Slovo', Base: 'Baza', Grid: 'Mreža', Outline: 'Okvir', Text: 'Tekst',
  'Custom color': 'Boja po izboru', Decorations: 'Ukrasi', Weight: 'Težina', Footprints: 'Stopala',
  Height: 'Visina', 'Birth date': 'Datum rođenja', Time: 'Vreme', Balloon: 'Balon', Cloud: 'Oblak', Heart: 'Srce',
  'Drag pieces to position them. Turn the orange handle to rotate.': 'Prevuci ukras ili ime da ih pomeriš. Za rotaciju povuci narandžastu tačku.',
  'Letter and layout': 'Slovo i raspored', Type: 'Tip',
  'Name font': 'Font imena', 'Initial font': 'Font inicijala', 'Widget font': 'Font ukrasa',
  'Missing characters': 'Nedostaju znakovi', 'Font unavailable': 'Font nije dostupan',
  'Close': 'Zatvori', 'Cyrillic': 'Ćirilica',
  'Handwriting': 'Pisani fontovi', 'Other fonts': 'Ostali fontovi',
  'Lattice: shell with a lattice insert': 'Slovo sa mrežom',
  'Solid: one block, pieces pressed in': 'Puno slovo', Depth: 'Dubina', 'Closed back': 'Zatvorena poleđina',
  Size: 'Veličina', 'Outline width': 'Širina okvira', Position: 'Položaj', Rotation: 'Rotacija',
  'Drag the name or a widget': 'Prevuci ime ili ukras', 'on the preview to move it. Drag the': 'na prikazu. Povuci',
  'orange knob to turn it. Arrows nudge by 1 mm.': 'narandžastu tačku za rotaciju. Strelice pomeraju za 1 mm.',
  'Piece thickness, per layer': 'Debljina sloja', 'Press into the letter': 'Dubina udubljenja',
  Lattice: 'Mreža', 'Position in the letter': 'Položaj u slovu', 'Front, flush with the face': 'Napred',
  'Middle of the depth': 'U sredini', Pattern: 'Šara', Diamonds: 'Rombovi', Hearts: 'Srca', Stars: 'Zvezde',
  Honeycomb: 'Saće', Circles: 'Krugovi', 'Opening size': 'Veličina otvora', 'Bar width': 'Širina linije',
  Style: 'Stil', Shaped: 'Oblik', Plate: 'Pločica', Motif: 'Motiv', None: 'Bez motiva', Scale: 'Vaga',
  Ruler: 'Lenjir', Calendar: 'Kalendar', Clock: 'Sat', 'Remove this widget': 'Ukloni ukras',
  'Choose a font that supports your text': 'Izaberi font koji podržava uneta slova.',
  'Enter text for each piece': 'Unesi tekst za svaki deo.',
  'Choose a letter or number for the initial': 'Za inicijal unesi slovo ili broj.',
  'Change the text or font': 'Promeni tekst ili font.', 'Invalid design': 'Proveri podešavanja.',
  'Choose a different letter or size': 'Izaberi drugo slovo ili veličinu.',
  'Reduce the size to fit the print bed': 'Smanji dimenzije da deo stane na podlogu za štampu.',
  'Move the name and widgets above the stand': 'Pomeri ime i ukrase iznad postolja.',
  'Move each piece onto the letter': 'Pomeri svaki deo na slovo.',
  'Move overlapping pieces apart': 'Razdvoji delove koji se preklapaju.',
  'Try a different font or size': 'Probaj drugi font ili veličinu.',
}

export const translate = text => document.documentElement.lang === 'sr' ? sr[text] ?? text : text

// Retain the original labels so changing the shop language keeps the live design.
const originals = new WeakMap()
export function localize(root) {
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (nodes.nextNode()) {
    const node = nodes.currentNode
    const original = originals.get(node) ?? node.data
    const text = original.trim().replace(/^\+ /, '')
    if (!Object.hasOwn(sr, text)) continue
    originals.set(node, original)
    node.data = original.replace(text, translate(text))
  }
  for (const el of root.querySelectorAll('[aria-label]')) {
    const original = originals.get(el) ?? el.getAttribute('aria-label')
    originals.set(el, original)
    el.setAttribute('aria-label', translate(original))
  }
}
