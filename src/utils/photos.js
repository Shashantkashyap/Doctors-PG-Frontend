/**
 * Topic photos on the device: compress before upload, fetch full images once, and tell every
 * screen when the set changes (a photo saved on a topic shows up in Saved and Profile at once).
 */
import { apiService } from '../api/client'

export const PHOTOS_EVENT = 'cliniq:photos'
export const notifyPhotosChanged = () => window.dispatchEvent(new Event(PHOTOS_EVENT))

const MAX_SIDE = 1600
const THUMB_SIDE = 360
const MAX_BYTES = 850 * 1024
const THUMB_MAX_BYTES = 70 * 1024

async function loadBitmap(file) {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      // older browsers: fall back to an <img>
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    return img
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

function draw(bitmap, maxSide) {
  const w0 = bitmap.width || bitmap.naturalWidth
  const h0 = bitmap.height || bitmap.naturalHeight
  const scale = Math.min(1, maxSide / Math.max(w0, h0))
  const w = Math.max(1, Math.round(w0 * scale))
  const h = Math.max(1, Math.round(h0 * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // transparent PNGs become white, like paper
  ctx.fillRect(0, 0, w, h)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  return { canvas, w, h }
}

const bytesOf = (dataUrl) => Math.ceil(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4)

/** JPEG at falling quality until it fits. Notes stay legible at 0.6 on 1600px. */
function encode(canvas, maxBytes, qualities) {
  let out = ''
  for (const q of qualities) {
    out = canvas.toDataURL('image/jpeg', q)
    if (bytesOf(out) <= maxBytes) return out
  }
  return out
}

/** Phone photo (often 4–12 MB) -> ~150–600 KB image + ~20 KB thumbnail, orientation fixed. */
export async function compressPhoto(file) {
  if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('Pick a photo or an image file.')
  const bitmap = await loadBitmap(file)
  let { canvas, w, h } = draw(bitmap, MAX_SIDE)
  let image = encode(canvas, MAX_BYTES, [0.82, 0.72, 0.62, 0.52])
  if (bytesOf(image) > MAX_BYTES) {
    ;({ canvas, w, h } = draw(bitmap, 1200))
    image = encode(canvas, MAX_BYTES, [0.7, 0.55, 0.45])
  }
  const thumb = encode(draw(bitmap, THUMB_SIDE).canvas, THUMB_MAX_BYTES, [0.72, 0.6, 0.45])
  bitmap.close?.()
  if (bytesOf(image) > MAX_BYTES) throw new Error('This image is too large even after compressing. Try a smaller one.')
  return { image, thumb, width: w, height: h, bytes: bytesOf(image) }
}

// Full images. In production the API gives a signed Cloud Storage URL the browser loads directly;
// without a bucket (local dev) the bytes come from the API once and are kept as an object URL.
const fullCache = new Map()
export function getFullImageUrl(photo) {
  if (photo.imageUrl) return Promise.resolve(photo.imageUrl)
  const id = photo.id
  if (!fullCache.has(id)) {
    fullCache.set(
      id,
      apiService.getPhotoBlob(id).then((blob) => URL.createObjectURL(blob)).catch((e) => {
        fullCache.delete(id)
        throw e
      })
    )
  }
  return fullCache.get(id)
}
export function forgetFullImage(id) {
  const p = fullCache.get(id)
  fullCache.delete(id)
  p?.then((url) => URL.revokeObjectURL(url)).catch(() => {})
}

export function photoErrorMessage(err) {
  const code = err?.response?.data?.code
  const msg = err?.response?.data?.message
  if (err?.response?.status === 401) return 'Sign in again to save photos to your account.'
  if (code === 'PHOTO_LIMIT' || code === 'PHOTO_TOPIC_LIMIT' || code === 'PHOTO_TOO_LARGE') return msg
  if (!err?.response) return err?.message && !/Network/i.test(err.message) ? err.message : 'No connection. Your photo was not saved; try again when online.'
  return msg || 'Could not save the photo. Try again.'
}

export const formatDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return ''
  }
}
