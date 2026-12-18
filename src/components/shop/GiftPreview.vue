<template>
  <svg ref="svg" viewBox="0 0 484 344" :role="interactive ? 'group' : 'img'"
    :aria-label="design.text" class="gift-preview">
    <defs>
      <linearGradient :id="uid + 'surface'" x2=".25" y2="1">
        <stop stop-color="white" stop-opacity=".15"/>
        <stop offset=".55" stop-color="white" stop-opacity="0"/>
        <stop offset="1" stop-opacity=".12"/>
      </linearGradient>
      <linearGradient :id="uid + 'paper'" x2="0" y2="1">
        <stop stop-color="#898875"/>
        <stop offset=".22" stop-color="#eeefdc"/>
        <stop offset=".4" stop-color="#fffef3"/>
        <stop offset=".84" stop-color="#c1c4ac"/>
        <stop offset="1" stop-color="#626856"/>
      </linearGradient>
    </defs>
    <g fill-rule="evenodd">
      <path :d="card" transform="translate(0 3)" fill="#261b16" opacity=".65" data-preview/>
      <path :d="card" :fill="material" stroke="#000" stroke-opacity=".15"/>
      <path :d="card" :fill="paint('surface')" stroke="white" stroke-opacity=".23" data-preview/>
    </g>
    <g v-if="money" data-preview style="filter:drop-shadow(1px 4px 4px #150b0680)">
      <path d="M56 208H427C448 208 449 311 427 311H56C34 311 34 208 56 208" :fill="paint('paper')"/>
      <g fill="none" stroke="#507464" opacity=".4">
        <ellipse v-for="i in 21" :key="i" cx="246" cy="259" rx="110" ry="32" :transform="`rotate(${i-11} 246 259)`"/>
        <path d="M64 212H410M64 307H410M124 210V309M373 210V309" stroke-width="4"/>
        <circle cx="89" cy="258" r="23" stroke-width="3"/>
        <path d="M65 290H112M65 295H112M385 218V300M392 218V300M400 218V300"/>
      </g>
      <text x="246" y="275" fill="#4f7464" font-family="serif" font-size="48" text-anchor="middle">€</text>
      <ellipse cx="427" cy="259" rx="14" ry="50" fill="#515649" stroke="#dedec3" stroke-width="3"/>
      <ellipse cx="431" cy="259" rx="8" ry="42" fill="#313328" stroke="#babca7" stroke-width="2"/>
    </g>
    <g v-for="block in blocks" :key="block.id"
      :transform="`translate(${block.x} ${block.y}) rotate(${block.rotation})`"
      :class="{ movable: interactive }" :tabindex="interactive ? 0 : undefined"
      :aria-label="interactive ? label(block) : undefined"
      @keydown="keyMove($event, block)" @pointerdown="start($event, block)"
      @pointermove="dragMove($event, block)" @lostpointercapture="drag = undefined">
      <g :transform="`scale(${block.scale})`" class="relief">
        <GiftMotif v-if="block.kind" :kind="block.kind" x="-50" y="-50" width="100" height="100"
          :color="block.kind === 'sparkle' ? '#9fdcf6' : ink"/>
        <text v-else :font-family="design.font" font-size="100" :fill="ink">
          <tspan v-for="(line, i) in block.lines" :key="i" :x="line.x" :y="line.y"
            style="white-space:pre">{{ line.text }}</tspan>
        </text>
      </g>
      <rect v-if="interactive" data-preview :x="-block.width/2-4" :y="-block.height/2-4"
        :width="block.width+8" :height="block.height+8" rx="5" fill="transparent"
        :class="{ active: selected === block.id }"/>
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useId, watch, watchEffect } from 'vue'
import type { GiftDesign } from '@/utils/giftDesign'
import { giftFontCss } from '@/utils/giftFonts'
import { giftLayout, textOverlap } from '@/utils/giftLayout'
import GiftMotif from './GiftMotif.vue'

const props = defineProps<{ design: GiftDesign; selected?: number; interactive?: boolean; money?: boolean; sr?: boolean }>()
const emit = defineEmits<{
  'update:design': [design: GiftDesign]
  'update:selected': [selected: number]
  invalid: [invalid: boolean]
  overlap: [overlap: boolean]
}>()

const svg = ref<SVGSVGElement>()
const uid = useId()
const paint = (name: string) => `url(#${uid}${name})`
const card = 'M28 0H456Q484 0 484 28V316Q484 344 456 344H28Q0 344 0 316V28Q0 0 28 0Z M64 208H420Q442 208 442 230V290Q442 312 420 312H64A21 21 0 0 1 64 270H418A9 9 0 0 0 418 252H64A22 22 0 0 1 64 208Z'
// The catalog swatches are much darker than the lit filament in the product photo.
const material = computed(() => props.design.background.toLowerCase() === '#0e0a09' ? '#422921' : props.design.background)
const ink = computed(() => {
  if (props.design.ink.toLowerCase() !== '#dd955a') return props.design.ink
  return ['#f1efef', '#ffffff'].includes(material.value.toLowerCase()) ? '#dd955a' : '#f6dfb7'
})
const fontReady = ref(false)
watch([() => props.design.font, () => props.design.text], async ([font, text], _, cleanup) => {
  let current = true
  cleanup(() => { current = false })
  fontReady.value = false
  try {
    await document.fonts.load(`100px "${font}"`, text)
    if (current) fontReady.value = true
  } catch {
    // Keep checkout disabled if we can't measure the selected face.
  }
}, { immediate: true })
const blocks = computed(() => {
  // Re-measure once the matching font subsets become available.
  void fontReady.value
  return giftLayout(props.design)
})
watchEffect(() => emit('invalid', !fontReady.value || blocks.value[0].scale < .12 || !props.design.text.trim()))
watchEffect(() => emit('overlap', textOverlap(blocks.value)))

type Block = ReturnType<typeof giftLayout>[number]
function label(block: Block) {
  if (!block.kind) return props.design.text
  const names = { house: 'Kuća', heart: 'Srce', star: 'Zvezda', flower: 'Cvet', gift: 'Poklon', sparkle: 'Iskra', flourish: 'Linija' }
  return props.sr ? names[block.kind] : block.kind
}

function move(block: Block, x: number, y: number) {
  const pos = block.position(Math.round(x), Math.round(y))
  const design = props.design
  emit('update:design', block.id === -1 ? { ...design, ...pos } : {
    ...design, decorations: design.decorations.map((d, i) => i === block.id ? { ...d, ...pos } : d)
  })
}
function keyMove(event: KeyboardEvent, block: Block) {
  if (!props.interactive) return
  const step = event.shiftKey ? 10 : 1
  const delta: Record<string, number[]> = { ArrowUp: [0,-step], ArrowDown: [0,step], ArrowLeft: [-step,0], ArrowRight: [step,0] }
  const offset = delta[event.key]
  if (!offset && event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  emit('update:selected', block.id)
  if (offset) move(block, block.x + offset[0], block.y + offset[1])
}

let drag: { pointer: number; dx: number; dy: number } | undefined
function point(event: PointerEvent) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.value!.getScreenCTM()!.inverse())
}
function start(event: PointerEvent, block: Block) {
  if (!props.interactive || !event.isPrimary || event.button !== 0) return
  emit('update:selected', block.id)
  const p = point(event)
  drag = { pointer: event.pointerId, dx: block.x - p.x, dy: block.y - p.y }
  const target = event.currentTarget as SVGGElement
  target.setPointerCapture(event.pointerId)
}
function dragMove(event: PointerEvent, block: Block) {
  if (drag?.pointer !== event.pointerId) return
  const p = point(event)
  move(block, p.x + drag.dx, p.y + drag.dy)
}

async function download() {
  const css = await giftFontCss(props.design.font)
  await nextTick()
  if (!fontReady.value || !svg.value) throw new Error('Preview unavailable')
  const copy = svg.value.cloneNode(true) as SVGSVGElement
  copy.querySelectorAll('[data-preview], defs').forEach(el => el.remove())
  const style = document.createElementNS(copy.namespaceURI, 'style')
  style.textContent = css
  copy.prepend(style)
  const blob = new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'gift-card.svg'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
defineExpose({ download })
</script>

<style scoped>
.gift-preview {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  user-select: none;
  letter-spacing: normal;
  font-weight: normal;
}
.relief { filter: drop-shadow(0 1.5px 0 #432c2159) drop-shadow(0 2px 2px #160e0933); }
.movable { cursor: grab; touch-action: none; outline: none; }
.movable:active { cursor: grabbing; }
.movable > rect.active, .movable:hover > rect, .movable:focus-visible > rect {
  stroke: #29b7fe;
  stroke-width: 1.5;
  stroke-dasharray: 5 3;
  vector-effect: non-scaling-stroke;
  filter: drop-shadow(0 0 1px #043657);
}
.movable:focus-visible > rect { stroke-dasharray: none; }
</style>
