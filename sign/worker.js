import { build, DesignError } from '../functions/model.js'

const cache = new Map()
self.onmessage = ({ data }) => {
  try {
    const ids = new Set(['base', 'name', ...data.widgets.map((w) => w.id)])
    for (const id of cache.keys()) if (!ids.has(id)) cache.delete(id)
    const model = build(data, cache)
    delete model.info.support
    delete model.p.pockets
    self.postMessage({ model })
  } catch (e) {
    self.postMessage({
      error:
        e instanceof DesignError ? e.message : 'Try a different font or size',
    })
  }
}
