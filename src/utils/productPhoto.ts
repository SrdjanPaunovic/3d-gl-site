// These paths are also used as keys for finish selection. Resolve them only
// at the image boundary, leaving admin uploads and site assets untouched.
const bucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'dgadgetlab-shop.firebasestorage.app'
const prefix = 'products/storefront/v1'

export function productPhoto(path: string) {
  if (!/^\/(?:studio\/|finishes\/|in-use\/|dragon(?:-small)?\.webp$)/.test(path)) return path
  const object = encodeURIComponent(prefix + path)
  return 'https://firebasestorage.googleapis.com/v0/b/' + bucket + '/o/' + object + '?alt=media'
}
