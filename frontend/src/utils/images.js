export const imageTypes = 'image/jpeg,image/png,image/webp'

export function validateImage(file) {
  if (!file.size) return 'invalidImage'
  if (file.size > 10 * 1024 * 1024) return 'tooLarge'
  if (!imageTypes.split(',').includes(file.type)) return 'unsupported'
  return null
}

export async function loadImage(file) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function thumbnail(image) {
  const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext('2d')
  context.fillStyle = '#f8f7f0'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.78)
}
