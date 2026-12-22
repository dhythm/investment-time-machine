export type ShareImageModel = {
  title: string
  conditions: string[]
  period: string
  rows: { label: string; value: string }[]
}

function escapeXml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function line(text: string, y: number, size: number, width = 1100, right = false) {
  const estimate = Array.from(text).reduce((sum, char) => sum + (char.charCodeAt(0) < 128 ? 0.68 : 1), 0)
  const fit = estimate * size > width ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : ''
  return `<text x="${right ? 1130 : 70}" y="${y}" font-size="${size}" text-anchor="${right ? 'end' : 'start'}"${fit}>${escapeXml(text)}</text>`
}

export function buildShareImageSvg({ title, conditions, period, rows }: ShareImageModel) {
  const top = 84 + conditions.length * 28
  const step = (540 - top) / rows.length
  const size = Math.min(30, Math.floor(step * 0.62))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="sans-serif" fill="#203b32">
    <rect width="1200" height="630" fill="#f5f7f3"/>
    <g fill="#217953" font-weight="bold">${line(title, 53, 36, 1060)}</g>
    ${conditions.map((text, i) => line(text, 89 + i * 28, 22, 1060)).join('')}
    ${rows.map(({ label, value }, i) => {
      const y = top + step * i
      const baseline = y + step / 2 + size * 0.33
      return `<rect x="45" y="${y}" width="1110" height="${step - 3}" rx="8" fill="${i % 2 ? '#fff' : '#e3f1e8'}"/>
        ${line(label, baseline, size, 355)}
        <g font-weight="bold">${line(value, baseline, size, 680, true)}</g>`
    }).join('')}
    ${line('データ期間　' + period, 573, 20, 1060)}
    ${line('過去データによるシミュレーションであり、投資助言ではありません', 605, 19)}
  </svg>`
}

export async function downloadShareImage(model: ShareImageModel): Promise<void> {
  const svg = new Blob([buildShareImageSvg(model)], { type: 'image/svg+xml;charset=utf-8' })
  const source = URL.createObjectURL(svg)
  try {
    const image = new Image()
    image.src = source
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 2400
    canvas.height = 1260
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas unavailable')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!png) throw new Error('PNG encoding failed')
    const link = document.createElement('a')
    const url = URL.createObjectURL(png)
    try {
      link.href = url
      link.download = 'investment-time-machine-result.png'
      link.click()
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 0)
    }
  } finally {
    URL.revokeObjectURL(source)
  }
}
