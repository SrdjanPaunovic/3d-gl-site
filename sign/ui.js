import { setupPicker, refreshPickers } from './fontPicker.js'
import { loadDesignFonts } from './fontFiles.js'
// Adapted from the supplied Lattice Initial Sign Maker.
import { upright } from '../functions/stand.js'
import '@fontsource-variable/space-grotesk'
import { createPalette } from './palette.js'
import { localize, translate } from './language.js'
import {
  wa,
  fo,
  zn,
  Ca,
  xo,
  Mr,
  Qi,
  go,
  Qn,
  Ci,
  mi,
  Wi,
  zi,
  he,
  la,
  po,
  Tr,
  pa,
  Et,
  bn,
  ia,
  vf,
  Rr,
  R0,
  L0,
  I0,
  P0,
} from '../functions/vendor.js'
import {
  letters, scripts,
  validate,
  finishes,
  partColor,
  ranges,
  fonts as F0,
  widgets as as,
} from '../functions/model.js'
var vt = (n) => document.getElementById(n),
  Hn = 1.2,
  Rs = 1.2
setupPicker(vt('letterFont'), letters, 'Initial font', () =>
  vt('initial').value || vt('name').value.trim()[0]?.toUpperCase() || 'M')
setupPicker(vt('nameFont'), scripts, 'Name font', () => vt('name').value.trim() || 'Mila')
var uC = [
    'letterHeight',
    'depth',
    'nameSize',
    'rot',
    'cell',
    'bar',
    'outline',
    'inset',
    'thick',
  ],
  U0 = !1,
  Po = 'assembled',
  In = null,
  lu = !0,
  wn = { name: { x: 0, y: -12, rot: 8 } },
  As = [],
  an = 'name',
  hC = 0,
  fC = (n) =>
    n === 'name'
      ? translate('Name')
      : (() => {
          let e = As.find((t) => t.id === n)
          return e
            ? as[e.kind][3]
              ? translate(as[e.kind][0])
              : `${translate(as[e.kind][0])} \u201C${e.text}\u201D`
            : ''
        })()
function dC() {
  let n = wn[an] || wn.name
  vt('rot').value = n.rot
  for (let e of uC) {
    let t = e === 'rot' ? '\xB0' : ' mm'
    vt(e + 'Out').textContent = (+vt(e).value).toString() + t
  }
  ;((vt('posOut').textContent =
    `X ${n.x.toFixed(1)} \xB7 Y ${n.y.toFixed(1)} mm`),
    (vt('selName').textContent = '\xB7 ' + fC(an)),
    document.querySelectorAll('.wcard').forEach((e) => {
      e.dataset.sel = e.dataset.id === an
    }))
}
function mC(n) {
  if (As.length >= 9) return

  let e = 'w' + ++hC,
    t = As.length,
    s = parseFloat(vt('letterHeight').value),
    l = {
      id: e,
      kind: n,
      text: n === 'text' && document.documentElement.lang === 'sr' ? 'Zdravo' : as[n][1],
      font: 0,
      size: Math.round(s * 0.11),
      style: as[n][2] === 'none' ? 'tag' : 'shape',
      icon: as[n][2],
    }
  ;(As.push(l),
    (wn[e] = {
      x: Math.round([-0.28, 0.28, 0, -0.28, 0.28, 0][t % 6] * s),
      y: Math.round((t % 6 < 3 ? 0.31 : -0.39) * s),
      rot: 0,
    }))
  let h = document.createElement('div')
  ;((h.className = 'wcard'),
    (h.dataset.id = e),
    (h.innerHTML = `<div class="head"><div class="row"><label for="${e}t">${as[n][0]}</label><input type="text" id="${e}t" maxlength="24" autocomplete="off"></div><button type="button" class="ghost" aria-label="Remove this widget">\u2715</button></div>
    <div class="row"><label for="${e}s">Size <output id="${e}so"></output></label><input type="range" id="${e}s" min="6" max="40" step="1"></div>
    <div class="opts"><div class="row"><label for="${e}f">Font</label><select id="${e}f"></select></div><div class="row"><label for="${e}y">Style</label><select id="${e}y"><option value="shape">Shaped</option><option value="tag">Plate</option><option value="outline">Outline</option></select></div>
    <div class="row"><label for="${e}i">Motif</label><select id="${e}i"><option value="none">None</option><option value="scale">Scale</option><option value="feet">Footprints</option><option value="ruler">Ruler</option><option value="calendar">Calendar</option><option value="clock">Clock</option></select></div></div>`),
    as[n][3] &&
      ((h.querySelector('.head .row').innerHTML =
        `<label>${as[n][0]}</label><input type="text" id="${e}t" hidden>`),
      (h.querySelector('.opts').hidden = !0)),
    vt('widgets').appendChild(h))
  localize(h)
  let d = (g) => h.querySelector('#' + e + g)
  ;(setupPicker(d('f'), F0, 'Widget font', () => d('t').value.trim() || '123'),
    (d('t').value = l.text),
    (d('s').value = l.size),
    (d('so').textContent = l.size + ' mm'),
    d('t').addEventListener('input', (g) => {
      ;((l.text = g.target.value), os())
    }),
    d('s').addEventListener('input', (g) => {
      ;((l.size = +g.target.value),
        (d('so').textContent = l.size + ' mm'),
        os())
    }),
    d('f').addEventListener('input', (g) => {
      ;((l.font = +g.target.value), os())
    }),
    (d('y').value = l.style),
    d('y').addEventListener('input', (g) => {
      ;((l.style = g.target.value), os())
    }),
    (d('i').value = l.icon),
    d('i').addEventListener('input', (g) => {
      ;((l.icon = g.target.value), os())
    }),
    h.addEventListener('focusin', () => {
      ;((an = e), lr())
    }),
    h.querySelector('button').addEventListener('click', () => {
      ;((As = As.filter((g) => g !== l)),
        delete wn[e],
        h.remove(),
        an === e && (an = 'name'),
        (vt('widgetHint').hidden = As.length > 0),
        os())
    }),
    (an = e),
    (vt('widgetHint').hidden = !0),
    (vt('panel').scrollTop = Math.max(0, vt('panel').scrollTop + h.getBoundingClientRect().bottom - vt('panel').getBoundingClientRect().bottom + 14)),
    os())
}
document
  .querySelectorAll('[data-add]')
  .forEach((n) => n.addEventListener('click', () => mC(n.dataset.add)))
var ni = vt('view'),
  Ff = new wa({
    canvas: ni,
    antialias: !0,
    alpha: !0,
    preserveDrawingBuffer: !0,
  })
Ff.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
var Nr = new fo(),
  Yi = new zn(32, 1, 1, 5e3),
  Or = new Ca(Yi, ni)
Or.enableDamping = !0
Or.dampingFactor = 0.12
Nr.add(new xo(16777215, 9080729, 1.15))
var B0 = new Mr(16777215, 1.6)
B0.position.set(-120, 220, 320)
Nr.add(B0)
var k0 = new Mr(16777215, 0.5)
k0.position.set(200, -80, 120)
Nr.add(k0)
var Uf = new Qi()
Nr.add(Uf)
var cu = {}
for (let n of Object.keys(finishes))
  cu[n] = new go({ roughness: 0.62, metalness: 0.02, flatShading: !0 })
var G0 = {}
const palette = createPalette((role, color) => {
  cu[role].color.set(color)
  dirty = true
  parent.postMessage({ type: 'sign-colors', colors: palette.values }, location.origin)
})
function Bf() {
  dirty = true
  let n = ni.clientWidth,
    e = ni.clientHeight
  !n ||
    !e ||
    (Ff.setSize(n, e, !1), (Yi.aspect = n / e), Yi.updateProjectionMatrix())
}
new ResizeObserver(() => {
  Bf()
}).observe(ni)

const worker = new Worker(new URL('./worker.js', import.meta.url), {
  type: 'module',
})
let running = false,
  pending = null,
  revision = 0,
  sent
worker.onerror = () => report('Preview unavailable. Reload the page.')
function invalidate() {
  revision++
  pending = null
  vt('export').disabled = true
  report()
}
function dispatch() {
  if (!pending || running) return
  running = true
  sent = revision
  worker.postMessage(pending)
  pending = null
}
worker.onmessage = ({ data }) => {
  running = false
  if (sent === revision) {
    if (data.error) {
      vt('status').textContent = translate(data.error)
      report(translate(data.error))
    } else display(data.model)
  }
  dispatch()
}

const report = (issue = '', design = null) =>
  parent.postMessage({ type: 'sign', issue, design }, location.origin)
const strings = [
  'name',
  'initial',
  'letterType',
  'pattern',
  'latticePos',
]
let autoStand = true
let designVersion = 2
vt('stand').addEventListener('input', () => { autoStand = false })
function readDesign() {
  if (autoStand) {
    const initial = vt('initial').value || vt('name').value.trim()[0] || ''
    vt('stand').checked = /^[CGJOQSU0689СОЈЗФЏ]$/iu.test(initial)
  }
  Hn = Rs = +vt('thick').value
  vt('inset').max = (Hn * 2).toFixed(1)
  const d = {
    ...palette.values,
    version: designVersion,
    backPlate: vt('backPlate').checked,
    stand: vt('stand').checked,
    position: wn.name,
    widgets: As.map((w) => ({ ...w, position: wn[w.id] })),
  }
  for (const k of strings) d[k] = vt(k).value
  for (const k in ranges) d[k] = +vt(k).value
  return d
}
function restore(d) {
  validate(d)
  if (window.frameElement?.dataset.print === 'true') designVersion = d.version
  palette.restore(d)
  for (const k of [...strings, ...Object.keys(ranges)]) {
    if (k === 'inset') vt(k).max = (2 * d.thick).toFixed(1)
    vt(k).value = d[k]
  }
  vt('backPlate').checked = d.backPlate
  autoStand = false
  vt('stand').checked = !!d.stand
  wn.name = d.position
  for (const w of d.widgets) {
    mC(w.kind)
    const id = an
    wn[id] = w.position
    for (const [suffix, key] of Object.entries({
      t: 'text',
      s: 'size',
      f: 'font',
      y: 'style',
      i: 'icon',
    })) {
      if (suffix === 'i' && as[w.kind][3]) continue
      const input = vt(id + suffix)
      input.value = w[key]
      input.dispatchEvent(new Event('input'))
    }
  }
  an = 'name'
  U0 = !!d.initial
}
function packPlate(parts) {
  const s = []
  for (const part of [...parts].sort((a, b) => b.h - a.h)) {
    let shelf = s.find((row) => row.w + 6 + part.w <= 250)
    if (!shelf) {
      shelf = { row: [], w: 0, h: part.h }
      s.push(shelf)
    }
    const left = shelf.w ? shelf.w + 6 : 0
    shelf.row.push({ it: part, x: left })
    shelf.w = left + part.w
  }
  let x = (s.reduce((b, w) => b + w.h, 0) + 6 * (s.length - 1)) / 2,
    _ = {}
  for (let b of s) {
    for (let { it: w, x: E } of b.row)
      _[w.k] = [-b.w / 2 + E + w.w / 2 - w.cx, x - b.h / 2 - w.cy]
    x -= b.h + 6
  }
  return _
}
function kf(n, e = Po) {
  let t = {},
    s = n.info
  if (e === 'assembled' || e === 'grouped') {
    ;((t.shell = { t: [0, 0, 0], r: 0 }),
      (t.lattice = { t: [0, 0, s.latZ ?? s.depth - s.latT], r: 0 }))
    for (let g of n.items) {
      let x = wn[g.id]
      ;((t[g.id + 'Base'] = { t: [x.x, x.y, s.depth - s.inset], r: x.rot }),
        (t[g.id + 'Top'] = {
          t: [x.x, x.y, s.depth - s.inset + Hn],
          r: x.rot,
        }))
    }
    if (s.stand) {
      if (e === 'grouped') {
        for (const part of n.parts) {
          const tris = part.key === 'stand' ? part.tris : upright(part.tris, t[part.key], s)
          t[part.key] = { tris, t: [0, 0, 0], r: 0 }
        }
      } else {
        t.stand = { t: [0, s.stand.bottom, s.depth / 2], r: 0, tilt: -Math.PI / 2 }
      }
    }
    return t
  }
  let l = (g, x) =>
      x
        ? [
            {
              k: g,
              w: x.w,
              h: x.h,
              cx: (x.x0 + x.x1) / 2,
              cy: (x.y0 + x.y1) / 2,
            },
          ]
        : [],
    h = [...l('shell', s.shell), ...l('lattice', s.lattice), ...l('stand', s.stand)]
  for (let g of n.items)
    (h.push(...l(g.id + 'Base', g.box)),
      e === 'flat' && h.push(...l(g.id + 'Top', g.box)))
  let d = packPlate(h)
  for (let g of Object.keys(d)) t[g] = { t: [d[g][0], d[g][1], 0], r: 0 }
  if (e !== 'flat')
    for (let g of n.items)
      t[g.id + 'Top'] = {
        t: [t[g.id + 'Base'].t[0], t[g.id + 'Base'].t[1], Hn],
        r: 0,
      }
  return t
}
function V0(n, e, t) {
  for (; n.children.length;)
    (n.children[0].geometry.dispose(), n.remove(n.children[0]))
  let s = {}
  for (let l of e.parts) {
    let h = new Qn()
    ;(h.setAttribute('position', new Ci(t[l.key]?.tris ?? l.tris, 3)), h.computeVertexNormals())
    let d = new mi(h, cu[l.role]),
      g = t[l.key] || { t: [0, 0, 0], r: 0 }
    ;(d.position.set(...g.t),
      (d.rotation.x = g.tilt ?? 0),
      (d.rotation.z = Wi.degToRad(g.r)),
      n.add(d),
      (s[l.key] = d))
  }
  return s
}
function H0() {
  let n = new zi().setFromObject(Uf)
  if (n.isEmpty()) return
  let e = n.getCenter(new he()),
    t = n.getSize(new he()),
    l =
      ((Math.max(t.x / Yi.aspect, t.y, 40) * 0.5) /
        Math.tan(Wi.degToRad(Yi.fov / 2))) *
        1.25 +
      t.z,
    h = Po === 'assembled' ? new he(-0.42, In?.info.stand ? 0.24 : -0.18, 1) : new he(0, -0.45, 1)
  ;(Yi.position.copy(e).add(h.normalize().multiplyScalar(l)),
    (Yi.near = l / 50),
    (Yi.far = l * 10),
    Yi.updateProjectionMatrix(),
    Or.target.copy(e),
    Or.update())
}
function X0() {
  document
    .querySelectorAll('[data-add]')
    .forEach((b) => (b.disabled = As.length >= 9))
  refreshPickers()
  pending = readDesign()
  dispatch()
}
function display(n) {
  if (!!In?.info.stand !== !!n.info.stand) lu = true
  In = n
  let e = n.p
  ;(U0 || (vt('initial').placeholder = e.initial),
    n.items.some((g) => g.id === an) ||
      (an = n.items.length ? n.items[0].id : 'name'))
  for (const role of Object.keys(cu)) cu[role].color.set(partColor(palette.values, role))
  ;((G0 = V0(Uf, n, kf(n))), lr())
  let t = parseFloat(vt('inset').value),
    s = !!n.info.solid
  ;(document.querySelectorAll('[data-lat]').forEach((g) => {
    g.hidden = s
  }),
    (vt('insetNote').textContent = n.info.middle
      ? t === 0
        ? 'The name and widgets sit on the rim, in front of the lattice.'
        : `Notch cut into the rim only${t > n.info.inset + 1e-6 ? ', limited to ' + n.info.inset.toFixed(1) + ' mm' : ''}. The lattice is set back, so the pieces rest on the rim.`
      : s
        ? t === 0
          ? 'The name and widgets sit on top of the letter.'
          : `Recess cut into the solid letter; the letter itself keeps its shape, and parts hanging past its edge are carried by their own plate. At ${Hn.toFixed(1)} mm the plates sit flush and only the text stands proud; at ${(Hn + Rs).toFixed(1)} mm everything is flush.`
        : t === 0
          ? 'The name and widgets sit on top of the letter.'
          : n.info.through
            ? `Cut right through the lattice. The shell has a support under each piece, ${n.info.inset.toFixed(1)} mm below the front. At ${(Hn + Rs).toFixed(1)} mm the text is flush with the front.`
            : t > n.info.inset + 1e-6
              ? `Limited to ${n.info.inset.toFixed(1)} mm: going through the lattice needs \u201CClosed back\u201D on, so the shell can support the pieces.`
              : 'Shallow recess with a solid floor. Past 1.4 mm the cut goes right through the lattice.'))
  palette.update(!!n.info.stand)
  let l = n.info,
    h = (g) => g.toFixed(0)
  vt('dims').textContent =
    (l.shell
      ? `${translate('Letter')} ${h(l.shell.w)} \xD7 ${h(l.shell.h)} \xD7 ${h(l.depth)} mm`
      : '') +
    (l.name ? `  \xB7  ${translate('Name')} ${h(l.name.w)} \xD7 ${h(l.name.h)} mm` : '')
  if (document.documentElement.lang === 'sr') {
    vt('insetNote').textContent = l.inset ? `Dubina udubljenja: ${l.inset.toFixed(1)} mm.` : 'Ime i ukrasi stoje na površini slova.'
  }
  vt('status').textContent = translate(n.issue)
  vt('standHint').textContent = l.stand
    ? `${translate(l.stand.pins ? 'Push-fit base' : 'Separate base')} · ${l.stand.w} × ${l.stand.h} × ${l.stand.height} mm`
    : translate('A separate base for standing the sign upright.')
  vt('export').disabled = !!n.issue
  report(translate(n.issue), readDesign())
  if (lu) {
    Bf()
    H0()
    lu = false
  }
}
var Cs = new mi(
    new la(1, 24, 16),
    new go({ color: 16742938, roughness: 0.4, emissive: 3347456 }),
  ),
  uu = new po(
    new Qn().setFromPoints([new he(), new he(1, 0, 0)]),
    new Tr({ color: 16742938 }),
  )
Cs.visible = uu.visible = !1
Nr.add(Cs)
Nr.add(uu)
var W0 = (n) => In && In.items.find((e) => e.id === n),
  Y0 = (n) => [n.box.x1 + Math.max(5, n.box.h * 0.3), (n.box.y0 + n.box.y1) / 2]
function lr() {
  dirty = true
  dC()
  let n = W0(an),
    e = Po === 'assembled' && n
  if (((Cs.visible = uu.visible = !!e), Po !== 'assembled' || !In)) return
  let t = In.info.depth - In.info.inset
  for (let E of In.items) {
    let A = wn[E.id],
      C = Wi.degToRad(A.rot)
    for (let [N, I] of [
      ['Base', t],
      ['Top', t + Hn],
    ]) {
      let P = G0[E.id + N]
      P && (P.position.set(A.x, A.y, I), (P.rotation.z = C))
    }
  }
  if (!e) return
  let s = wn[an],
    l = Wi.degToRad(s.rot),
    h = t + Hn + Rs / 2,
    [d, g] = Y0(n),
    x = Math.cos(l),
    _ = Math.sin(l),
    b = Math.min(4.5, Math.max(2.2, n.box.h * 0.09))
  ;(Cs.scale.setScalar(b),
    Cs.position.set(s.x + d * x - g * _, s.y + d * _ + g * x, h))
  let w = n.box.x1 * 0.8
  uu.geometry.setFromPoints([
    new he(s.x + w * x - g * _, s.y + w * _ + g * x, h),
    Cs.position.clone(),
  ])
}
var hu = new pa(),
  D0 = new Et()
function q0(n) {
  let e = ni.getBoundingClientRect()
  ;(D0.set(
    ((n.clientX - e.left) / e.width) * 2 - 1,
    -(((n.clientY - e.top) / e.height) * 2 - 1),
  ),
    hu.setFromCamera(D0, Yi))
}
function zf(n) {
  q0(n)
  let e = hu.ray.origin,
    t = hu.ray.direction,
    s = In.info.depth
  if (Math.abs(t.z) < 1e-6) return null
  let l = (s - e.z) / t.z
  return l > 0 ? [e.x + t.x * l, e.y + t.y * l] : null
}
function Z0(n) {
  if (Po !== 'assembled' || !In) return null
  if ((q0(n), Cs.visible)) {
    let s = hu.ray.distanceToPoint(Cs.position),
      l = (n.pointerType === 'touch' ? 3.2 : 1.6) * Cs.scale.x
    if (s < l) return { kind: 'turn', id: an }
  }
  let e = zf(n)
  if (!e) return null
  let t = [...In.items].reverse().sort((s, l) => (l.id === an) - (s.id === an))
  for (let s of t) {
    let l = wn[s.id],
      h = -Wi.degToRad(l.rot),
      d = e[0] - l.x,
      g = e[1] - l.y,
      x = d * Math.cos(h) - g * Math.sin(h),
      _ = d * Math.sin(h) + g * Math.cos(h),
      b = s.box,
      w = 3
    if (x > b.x0 - w && x < b.x1 + w && _ > b.y0 - w && _ < b.y1 + w)
      return { kind: 'move', id: s.id }
  }
  return null
}
var vi = null,
  O0 = 0,
  fu = () => {
    invalidate()
    clearTimeout(O0)
    O0 = setTimeout(os, 100)
  },
  N0 = (n, e, t) => Math.min(t, Math.max(e, n))
ni.addEventListener(
  'pointerdown',
  (n) => {
    let e = Z0(n)
    if (!e) return
    let t = zf(n)
    if (!t) return
    an = e.id
    let s = wn[an]
    ;((vi = { kind: e.kind, id: n.pointerId, pt: t, x: s.x, y: s.y }),
      (Or.enabled = !1),
      n.stopPropagation(),
      n.preventDefault())
    try {
      ni.setPointerCapture(n.pointerId)
    } catch {}
    invalidate()
    ;((ni.style.cursor = 'grabbing'), lr())
  },
  !0,
)
ni.addEventListener('pointermove', (n) => {
  if (!vi) {
    n.pointerType === 'mouse' && (ni.style.cursor = Z0(n) ? 'grab' : '')
    return
  }
  if (n.pointerId !== vi.id) return
  let e = zf(n)
  if (!e) return
  let t = wn[an]
  if (vi.kind === 'move') {
    let s = Math.max(60, In.p.letterHeight)
    ;((t.x = N0(Math.round((vi.x + e[0] - vi.pt[0]) * 2) / 2, -s, s)),
      (t.y = N0(Math.round((vi.y + e[1] - vi.pt[1]) * 2) / 2, -s, s)))
  } else {
    let [s, l] = Y0(W0(an)),
      h = Wi.radToDeg(Math.atan2(e[1] - vi.y, e[0] - vi.x) - Math.atan2(l, s))
    h = ((h + 540) % 360) - 180
    for (let d of [0, 90, -90, 180, -180, 45, -45])
      Math.abs(h - d) < 2.5 && (h = d)
    t.rot = Math.round(h)
  }
  lr()
})
var $0 = (n) => {
  !vi ||
    n.pointerId !== vi.id ||
    ((vi = null), (Or.enabled = !0), (ni.style.cursor = ''), fu())
}
ni.addEventListener('pointerup', $0)
ni.addEventListener('pointercancel', $0)
document.querySelectorAll('[data-nudge]').forEach((n) =>
  n.addEventListener('click', () => {
    let [e, t] = n.dataset.nudge.split(',').map(Number),
      s = wn[an]
    s &&
      (!e && !t ? ((s.x = 0), (s.y = 0)) : ((s.x += e), (s.y += t)), lr(), fu())
  }),
)
vt('rotZero').addEventListener('click', () => {
  ;(wn[an] && (wn[an].rot = 0), lr(), fu())
})
vt('latticePos').addEventListener('input', (n) => {
  n.target.value === 'middle' && (vt('backPlate').checked = !1)
})
let timer
function os() {
  invalidate()
  clearTimeout(timer)
  timer = setTimeout(X0, 85)
}
document
  .querySelectorAll(
    '#inset, #thick, .font-fields select, #panel section > .row input, #panel section > .row select, #panel .two input, #panel .check input, #rot',
  )
  .forEach((n) =>
    n.addEventListener('input', (e) => {
      if (
        (e.target.id === 'initial' && (U0 = !!e.target.value),
        e.target.id === 'letterHeight' && (lu = !0),
        e.target.id === 'rot')
      ) {
        ;(wn[an] && (wn[an].rot = +e.target.value), lr(), fu())
        return
      }
      os()
    }),
  )
;['name', 'nameFont', 'nameSize', 'outline'].forEach((n) =>
  vt(n === 'nameFont' ? 'nameFont-button' : n).addEventListener('focus', () => {
    an !== 'name' && ((an = 'name'), lr())
  }),
)
document.querySelectorAll('[data-view]').forEach((n) =>
  n.addEventListener('click', () => {
    ;((Po = n.dataset.view),
      (lu = !0),
      document
        .querySelectorAll('[data-view]')
        .forEach((e) => e.setAttribute('aria-pressed', e === n)),
      os())
  }),
)
vt('reset').addEventListener('click', () => {
  H0()
})
var ar = 256,
  yC = {
    split:
      'Each group laid flat and arranged on the plate. The name and each widget stay one piece.',
    grouped: 'The whole sign as assembled, standing on the plate.',
    flat: 'Every body flat on the plate, text separate from its outline or plate.',
  },
  Ps = 'split',
  Is = null,
  za = [0, 0],
  pu = !1
function vC() {
  let n = vt('prepView'),
    e = new wa({
      canvas: n,
      antialias: !0,
      alpha: !0,
      preserveDrawingBuffer: !0,
    })
  e.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  let t = new fo(),
    s = new zn(30, 1, 5, 5e3),
    l = new Ca(s, n)
  ;((l.enableDamping = !0),
    (l.dampingFactor = 0.12),
    t.add(new xo(16777215, 9080729, 1.15)))
  let h = new Mr(16777215, 1.6)
  ;(h.position.set(-120, -160, 320), t.add(h))
  let d = ar / 2,
    g = [
      -d,
      -d,
      0,
      d,
      -d,
      0,
      d,
      -d,
      0,
      d,
      d,
      0,
      d,
      d,
      0,
      -d,
      d,
      0,
      -d,
      d,
      0,
      -d,
      -d,
      0,
      0,
      -d,
      0,
      0,
      d,
      0,
      -d,
      0,
      0,
      d,
      0,
      0,
    ],
    x = new Qn()
  ;(x.setAttribute('position', new bn(g, 3)),
    t.add(new ia(x, new Tr({ color: 9411237 }))))
  let _ = new Qi()
  t.add(_)
  let b = () => {
      let E = n.clientWidth,
        A = n.clientHeight
      E &&
        A &&
        (e.setSize(E, A, !1), (s.aspect = E / A), s.updateProjectionMatrix())
    },
    w = () => {
      let A =
        ((ar * 0.5 * Math.max(1, 1 / s.aspect)) /
          Math.tan(Wi.degToRad(s.fov / 2))) *
        1.45
      ;(s.position.copy(
        new he(-0.12, -0.72, 0.75).normalize().multiplyScalar(A),
      ),
        s.up.set(0, 0, 1),
        l.target.set(0, 0, 0),
        l.update())
    }
  ;(new ResizeObserver(() => {
    ;(b(), w())
  }).observe(n),
    (Is = { r: e, sc: t, cam: s, ct: l, grp: _, size: b, frame: w }))
}
function J0() {
  let n = Is.grp
  ;(n.position.set(0, 0, 0), V0(n, In, kf(In, Ps)))
  let e = new zi().setFromObject(n),
    t = e.getCenter(new he()),
    s = e.getSize(new he())
  ;((za = [-t.x, -t.y]), n.position.set(za[0], za[1], 0))
  let l = s.x <= ar && s.y <= ar
  ;((vt('prepDesc').textContent = yC[Ps]),
    (vt('prepFit').textContent = l
      ? `${s.x.toFixed(0)} \xD7 ${s.y.toFixed(0)} mm on a ${ar} mm plate`
      : `${s.x.toFixed(0)} \xD7 ${s.y.toFixed(0)} mm is larger than a ${ar} mm plate. Lower the letter height, or move parts to a second plate in your slicer.`),
    (vt('prepFit').dataset.state = l ? 'ok' : 'warn'),
    document
      .querySelectorAll('[data-mode]')
      .forEach((h) => h.setAttribute('aria-pressed', h.dataset.mode === Ps)))
}
function K0() {
  pu && (Is.ct.update(), Is.r.render(Is.sc, Is.cam), requestAnimationFrame(K0))
}
vt('export').addEventListener('click', () => {
  In &&
    ((vt('prep').hidden = !1),
    (pu = !0),
    Is || vC(),
    Is.size(),
    Is.frame(),
    J0(),
    K0(),
    (vt('prepStatus').textContent = ''))
})
vt('prepClose').addEventListener('click', () => {
  ;((vt('prep').hidden = !0), (pu = !1))
})
document.addEventListener('keydown', (n) => {
  n.key === 'Escape' && pu && vt('prepClose').click()
})
document.querySelectorAll('[data-mode]').forEach((n) =>
  n.addEventListener('click', () => {
    ;((Ps = n.dataset.mode), J0())
  }),
)
function _C() {
  let n = In,
    e = n.p,
    t = kf(n, Ps),
    s = n.parts.map((d) => ({
      name: d.name,
      color: partColor(palette.values, d.role),
      tris: t[d.key].tris ?? d.tris,
      r: t[d.key].r,
      t: [
        t[d.key].t[0] + za[0] + ar / 2,
        t[d.key].t[1] + za[1] + ar / 2,
        t[d.key].t[2],
      ],
    })),
    l = vf({
      '[Content_Types].xml': Rr(R0),
      '_rels/.rels': Rr(L0),
      '3D/3dmodel.model': Rr(I0(s)),
    }),
    h = { [`sign-${Ps}.3mf`]: [l, { level: 0 }] }
  return (
    n.parts.forEach((d, g) => {
      h[`${String(g + 1).padStart(2, '0')}-${d.file}.stl`] = P0(d.tris)
    }),
    (h['README.txt'] =
      Rr(`Lattice initial sign: "${e.initial}" + "${e.name}"${As.length ? ' + ' + As.map((d) => '"' + d.text + '"').join(', ') : ''}

sign-${Ps}.3mf holds all parts in the "${Ps}" layout, each with its colour.
The STL files are the same parts one by one, each flat at z = 0 (millimetres).

Print flat, no supports. 0.2 mm layers work well.
The name and each widget are two bodies: an outline or plate (${Hn} mm) with the text on top (${Rs} mm). In the split layout they are stacked: assign two filaments, or change colour at ${Hn} mm.
${n.info.stand?.pins ? 'Print the stand flat with pins up and the letter on its back. Align the sockets underneath the letter with the pins and slide down until seated. Check fit before pressing. Use split or flat layout for printing.' : n.info.stand ? 'Print the stand flat with the groove facing up. Dry-fit the lower edge of the letter into the cradle, then glue it in place. Use split or flat layout for printing.' : ''}
${n.info.lattice ? 'The lattice insert drops into the front of the shell onto a small ledge.' : ''} Glue the name and widgets on top.
`)),
    vf(h)
  )
}
vt('download').addEventListener('click', async () => {
  if (!In) return
  let n = vt('prepStatus')
  ;((n.textContent = 'Building files\u2026'),
    await new Promise((l) => setTimeout(l, 30)))
  let e = _C(),
    s = `${(In.p.name.trim() || In.p.initial).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'sign'}-lattice-sign-${Ps}.zip`
  try {
    let l = document.createElement('a')
    ;((l.href = URL.createObjectURL(
      new Blob([e], { type: 'application/zip' }),
    )),
      (l.download = s),
      l.click(),
      (n.textContent = `Download started: ${s}.`))
  } catch (l) {
    n.textContent =
      l && l.code === 'declined'
        ? 'Save cancelled.'
        : 'Could not save the file here. Try again, check your browser settings.'
  }
})

let dirty = true
function render() {
  if (Or.update() || dirty) {
    Ff.render(Nr, Yi)
    dirty = false
  }
  requestAnimationFrame(render)
}
Or.addEventListener('change', () => (dirty = true))
function updateLanguage() {
  document.documentElement.lang = parent.document.documentElement.lang
  localize(vt('app'))
  palette.translate(document.documentElement.lang === 'sr')
}
if (window.frameElement) {
  updateLanguage()
  const languageObserver = new MutationObserver(() => {
    updateLanguage()
    os()
  })
  languageObserver.observe(parent.document.documentElement, { attributes: true, attributeFilter: ['lang'] })
  window.addEventListener('pagehide', () => languageObserver.disconnect(), { once: true })
}
async function start() {
  const preset = window.frameElement?.dataset
  if (preset?.design) {
    const design = JSON.parse(preset.design)
    await loadDesignFonts(design)
    restore(design)
    vt('panel').scrollTop = 0
  } else if (preset) {
    if (preset.name) vt('name').value = preset.name
    if (preset.color) palette.restore({ ...palette.values, cShell: preset.color, cStand: preset.color })
  }
  vt('export').parentElement.hidden =
    window.frameElement?.dataset.print !== 'true'
  if (!vt('export').parentElement.hidden) {
    vt('export').disabled = true
    vt('panel').prepend(vt('export').parentElement)
    vt('panel').scrollTop = 0
  }
  Bf()
  clearTimeout(timer)
  X0()
  render()
}
start().catch(() => report(translate('Preview unavailable. Reload the page.')))
