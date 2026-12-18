<template>
  <div class="gift-controls">
    <div class="segments">
      <button type="button" :aria-pressed="!decorating" @click="select(-1)">
        <Type :size="17" /> {{ sr ? 'Tekst' : 'Text' }}
      </button>
      <button type="button" :aria-pressed="decorating" @click="openDecorations">
        <Sparkles :size="17" /> {{ sr ? 'Ukrasi' : 'Decorations' }}
        <small>{{ design.decorations.length }}/8</small>
      </button>
    </div>

    <template v-if="!decorating">
      <div>
        <div class="line">
          <label for="gift-text">{{ sr ? 'Poruka' : 'Message' }}</label>
          <div class="alignment" role="group" :aria-label="sr ? 'Poravnanje' : 'Alignment'">
            <button v-for="choice in alignments" :key="choice.value" type="button"
              :aria-label="sr ? choice.sr : choice.en" :title="sr ? choice.sr : choice.en"
              :aria-pressed="design.align === choice.value" @click="update({ align: choice.value })">
              <component :is="choice.icon" :size="17" />
            </button>
          </div>
        </div>
        <textarea id="gift-text" :value="design.text" rows="3" maxlength="80" wrap="off"
          :aria-invalid="tooManyLines" aria-describedby="gift-limit"
          @input="update({ text: ($event.target as HTMLTextAreaElement).value })" />
        <div id="gift-limit" class="line hint">
          <span :class="{ warning: tooManyLines }">{{ sr ? 'Najviše 3 reda' : 'Up to 3 lines' }}</span>
          <span>{{ design.text.length }}/80</span>
        </div>
      </div>
      <div role="group" aria-label="Font">
        <p>Font</p>
        <div class="fonts">
          <button v-for="font in giftFonts" :key="font" type="button" :style="{ fontFamily: font }"
            :aria-pressed="design.font === font" @click="update({ font })">{{ font }}</button>
        </div>
      </div>
    </template>

    <template v-else>
      <div>
        <p>{{ full ? (sr ? 'Ukloni ukras da dodaš novi' : 'Remove a decoration to add another')
          : (sr ? 'Dodaj ukras' : 'Add a decoration') }}</p>
        <div class="motifs">
          <button v-for="kind in giftKinds" :key="kind" type="button" :disabled="full"
            :title="nameOf(kind)" :aria-label="nameOf(kind)" @click="add(kind)">
            <GiftMotif :kind="kind" />
          </button>
        </div>
      </div>
      <div v-if="decoration" class="line">
        <select :aria-label="sr ? 'Izabrani ukras' : 'Selected decoration'" :value="selected"
          @change="select(Number(($event.target as HTMLSelectElement).value))">
          <option v-for="(item, index) in design.decorations" :key="index" :value="index">
            {{ index + 1 }} · {{ nameOf(item.kind) }}
          </option>
        </select>
        <button type="button" class="remove" @click="remove">
          <Trash2 :size="16" /> {{ sr ? 'Ukloni' : 'Remove' }}
        </button>
      </div>
    </template>

    <div v-if="!decorating || decoration" class="sliders">
      <label v-for="range in ranges" :key="range.key">
        {{ range.label }}
        <input type="range" :min="range.min" :max="range.max" :value="target[range.key]"
          :aria-label="range.label" :disabled="range.min === range.max"
          @input="transform(range.key, ($event.target as HTMLInputElement).valueAsNumber)" />
        <span>{{ Math.round(target[range.key]) }}{{ range.key === 'rotation' ? '°' : '' }}</span>
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { Type, Sparkles, Trash2, TextAlignStart, TextAlignCenter, TextAlignEnd } from '@lucide/vue'
import { giftFonts, giftKinds, addDecoration, type GiftDesign, type GiftKind } from '@/utils/giftDesign'
import { giftLayout } from '@/utils/giftLayout'
import GiftMotif from './GiftMotif.vue'

const props = defineProps<{ design: GiftDesign; selected: number; sr: boolean }>()
const emit = defineEmits<{
  'update:design': [design: GiftDesign]
  'update:selected': [index: number]
}>()
const alignments = [
  { value: 'left', icon: TextAlignStart, sr: 'Poravnaj levo', en: 'Align left' },
  { value: 'center', icon: TextAlignCenter, sr: 'Centriraj', en: 'Center' },
  { value: 'right', icon: TextAlignEnd, sr: 'Poravnaj desno', en: 'Align right' }
] as const
const names = {
  house: ['Kuća', 'House'], heart: ['Srce', 'Heart'], star: ['Zvezda', 'Star'],
  flower: ['Cvet', 'Flower'], gift: ['Poklon', 'Gift'], sparkle: ['Iskra', 'Sparkle'],
  flourish: ['Ukrasna linija', 'Flourish']
}
function nameOf(kind: GiftKind) {
  return names[kind][props.sr ? 0 : 1]
}

const tooManyLines = computed(() => props.design.text.split('\n').length > 3)
const full = computed(() => props.design.decorations.length >= 8)
const emptyPicker = ref(false)
const decoration = computed(() => props.design.decorations[props.selected])
const decorating = computed(() => !!decoration.value || (emptyPicker.value && !props.design.decorations.length))
// Use the same limits as dragging, including the selected font's actual width.
const fontsRevision = ref(0)
function refreshLimits() { fontsRevision.value++ }
document.fonts.addEventListener('loadingdone', refreshLimits)
onBeforeUnmount(() => document.fonts.removeEventListener('loadingdone', refreshLimits))
const block = computed(() => {
  void fontsRevision.value
  return giftLayout(props.design)[decoration.value ? props.selected + 1 : 0]
})
const min = computed(() => block.value.position(8, 8))
const max = computed(() => block.value.position(476, 199))
const target = computed(() => ({
  size: (decoration.value ?? props.design).size,
  rotation: block.value.rotation,
  x: Math.round(block.value.x),
  y: Math.round(block.value.y)
}))
const ranges = computed(() => [
  { key: 'size', label: props.sr ? 'Veličina' : 'Size', min: decoration.value ? 14 : 20, max: decoration.value ? 120 : 96 },
  { key: 'rotation', label: props.sr ? 'Rotacija' : 'Rotation', min: decoration.value ? -180 : -30, max: decoration.value ? 180 : 30 },
  { key: 'x', label: props.sr ? 'Levo–desno' : 'Horizontal', min: Math.round(min.value.x), max: Math.round(max.value.x) },
  { key: 'y', label: props.sr ? 'Gore–dole' : 'Vertical', min: Math.round(min.value.y), max: Math.round(max.value.y) }
] as const)

function select(index: number) {
  emptyPicker.value = false
  emit('update:selected', index)
}
function openDecorations() {
  if (props.design.decorations.length) select(decoration.value ? props.selected : 0)
  else emptyPicker.value = true
}
function update(patch: Partial<GiftDesign>) {
  emit('update:design', { ...props.design, ...patch })
}
function transform(key: 'size' | 'rotation' | 'x' | 'y', value: number) {
  if (!decoration.value) return update({ [key]: value })
  const decorations = props.design.decorations.slice()
  decorations[props.selected] = { ...decoration.value, [key]: value }
  update({ decorations })
}
function add(kind: GiftKind) {
  if (full.value) return
  const design = addDecoration(props.design, kind)
  emit('update:design', design)
  select(design.decorations.length - 1)
}
function remove() {
  const decorations = props.design.decorations.filter((_, i) => i !== props.selected)
  update({ decorations })
  select(Math.min(props.selected, decorations.length - 1))
  emptyPicker.value = !decorations.length
}
</script>

<style scoped lang="scss">
.gift-controls {
  display: grid;
  gap: 16px;
  grid-template-columns: minmax(0, 1fr);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}
button, textarea, select {
  border-radius: 9px;
  border: 1px solid var(--border-color);
  background: var(--bg-color);
  color: inherit;
  font: inherit;
  min-width: 0;
}
button, select { cursor: pointer; }
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 38px;
  &:disabled { opacity: .45; cursor: default; }
  &:hover:enabled { background: var(--card-bg-hover); }
  &[aria-pressed=true] {
    background: color-mix(in srgb, var(--primary-color) 12%, var(--card-bg));
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
}
:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
.segments, .alignment, .fonts, .motifs, .line {
  display: flex;
  align-items: center;
  gap: 6px;
}
.segments button { flex: auto; }
small, .hint { color: var(--muted-color); font-size: 12px; font-weight: 500; }
.line { justify-content: space-between; }
.alignment button { min-height: 32px; width: 36px; }
textarea {
  display: block;
  resize: vertical;
  padding: 8px 12px;
  width: 100%;
  margin: 6px 0;
  font-size: 16px;
  font-weight: 500;
}
.warning { color: var(--warning-color); }
p { margin-bottom: 7px; }
.fonts {
  flex-wrap: wrap;
  button { flex: 1 1 28%; font-weight: normal; font-size: clamp(12px, 3.4vw, 14px); }
}
.motifs {
  flex-wrap: wrap;
  button { flex: 1 1 32px; }
  svg { width: 23px; height: 23px; }
}
select { flex: 1; padding: 8px; font-size: 16px; }
.remove { color: var(--error-color); padding: 0 12px; }
.sliders {
  display: grid;
  gap: 4px;
  label {
    display: grid;
    grid-template-columns: 82px minmax(0, 1fr) 38px;
    align-items: center;
    gap: 6px;
    font-size: 13px;
  }
  input { width: 100%; height: 30px; accent-color: var(--primary-color); cursor: pointer; }
  span { color: var(--muted-color); font-variant-numeric: tabular-nums; text-align: right; }
}
@media (pointer: coarse) {
  .sliders input, .alignment button { min-height: 38px; }
}
</style>
