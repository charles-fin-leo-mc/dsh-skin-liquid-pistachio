/**
 * Liquid Glass SVG Refraction Engine (Chromium feDisplacementMap)
 * ----------------------------------------------------------------------------
 * 精准定位整个圆角输入框胶囊卡片（同时兼容 textarea 与 contenteditable 富文本编辑器）：
 * - 从页面中的主输入区向上查找真正的圆角卡片容器（绝不误伤外层全宽 dock）
 * - 用圆角矩形 SDF 生成边缘法线位移贴图（中心 0 位移，保证输入文字 100% 锐利）
 * - 严格声明 color-interpolation-filters="sRGB"
 * - 仅在 Chromium 环境启用，非 Chromium 自动回退到纯 CSS 液态玻璃
 */

export const SVG_FILTER_ID = 'dsh-liquid-pistachio-refract'
const SVG_HOST_ID = 'dsh-liquid-pistachio-svg-host'

function isChromiumEngine() {
  if (typeof navigator === 'undefined') return false
  const brands = navigator.userAgentData && navigator.userAgentData.brands
  if (Array.isArray(brands)) {
    return brands.some((b) => /Chromium|Chrome|Edge|Electron/i.test(b.brand))
  }
  return /Chrome|Chromium|Edg|Electron/i.test(navigator.userAgent || '')
}

/**
 * 为指定宽高的圆角矩形生成 SDF 边缘折射位移贴图 DataURL。
 * 0.5x 降采样绘制（feImage 自动双线性插值），计算开销降为 1/4。
 */
function makeDisplacementMap(width, height, radius, bezel) {
  const scaleFactor = 0.5
  const w = Math.max(24, Math.round(width * scaleFactor))
  const h = Math.max(24, Math.round(height * scaleFactor))
  const r = Math.max(4, Math.min(Math.round(radius * scaleFactor), Math.floor(Math.min(w, h) / 2)))
  const bz = Math.max(5, Math.round(bezel * scaleFactor))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const img = ctx.createImageData(w, h)
  const data = img.data
  const hw = w / 2
  const hh = h / 2

  const sdf = (x, y) => {
    const qx = Math.abs(x - hw) - (hw - r)
    const qy = Math.abs(y - hh) - (hh - r)
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const inset = -sdf(x, y)
      let dx = 0
      let dy = 0
      if (inset > 0 && inset < bz) {
        const nx = sdf(x + 1, y) - sdf(x - 1, y)
        const ny = sdf(x, y + 1) - sdf(x, y - 1)
        const len = Math.hypot(nx, ny) || 1
        const t = 1 - inset / bz
        const strength = t * t * (3 - 2 * t)
        dx = (-nx / len) * strength
        dy = (-ny / len) * strength
      }
      const idx = (y * w + x) * 4
      data[idx] = Math.round(128 + dx * 127)
      data[idx + 1] = Math.round(128 + dy * 127)
      data[idx + 2] = 128
      data[idx + 3] = 255
    }
  }

  ctx.putImageData(img, 0, 0)
  return canvas.toDataURL('image/png')
}

function createSvgFilterHost() {
  /* 冒烟测试与 SSR 环境没有 createElementNS，直接放弃增强层、退回纯 CSS 玻璃。 */
  if (typeof document.createElementNS !== 'function') return null
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.id = SVG_HOST_ID
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.setAttribute('aria-hidden', 'true')
  svg.style.position = 'fixed'
  svg.style.width = '0'
  svg.style.height = '0'
  svg.style.pointerEvents = 'none'

  const filter = document.createElementNS(ns, 'filter')
  filter.id = SVG_FILTER_ID
  filter.setAttribute('x', '0')
  filter.setAttribute('y', '0')
  filter.setAttribute('width', '100%')
  filter.setAttribute('height', '100%')
  filter.setAttribute('color-interpolation-filters', 'sRGB')

  const feImage = document.createElementNS(ns, 'feImage')
  feImage.setAttribute('x', '0')
  feImage.setAttribute('y', '0')
  feImage.setAttribute('preserveAspectRatio', 'none')
  feImage.setAttribute('result', 'displacement_map')

  const feDisp = document.createElementNS(ns, 'feDisplacementMap')
  feDisp.setAttribute('in', 'SourceGraphic')
  feDisp.setAttribute('in2', 'displacement_map')
  /* 位移幅度与折射带沿用 1.3 的 26 / 22：这一对数值是那版「玻璃会掰弯底下文字」
     的手感来源，v1.4 只换色，不重新调参。 */
  feDisp.setAttribute('scale', '26')
  feDisp.setAttribute('xChannelSelector', 'R')
  feDisp.setAttribute('yChannelSelector', 'G')

  filter.appendChild(feImage)
  filter.appendChild(feDisp)
  svg.appendChild(filter)
  document.body.appendChild(svg)

  return { svg, feImage }
}

/**
 * 精准寻找整个“圆角输入框胶囊卡片”：
 * 优先直接命中 DSH app.asar 实扫确认的真实结构 `[class*="_composerSeat"] [class*="_card"]`，
 * 若未来版本改名再回退到从 textarea / contenteditable 向上查找圆角卡片。
 */
function findComposerCard() {
  /* 局部名边界：DSH 0.3.x 的类名是 `hash_card`，0.2.x 是 `_card_ee5_8`，
     三选一才能同时命中、又不把 `_cardWorkspaceTrigger` 当成卡片。 */
  const word = (name) => `:is([class$="_${name}"], [class*="_${name} "], [class*="_${name}_"])`
  const direct = document.querySelector(
    `[class*="_composerSeat"] ${word('card')}, [class*="_composerHero"] ${word('card')}`,
  )
  if (direct instanceof HTMLElement) {
    const r = direct.getBoundingClientRect()
    if (r.width >= 200 && r.height >= 48) return direct
  }

  const inputs = Array.from(
    document.querySelectorAll('textarea, [contenteditable="true"], [role="textbox"]'),
  )
  for (const input of inputs) {
    if (!(input instanceof HTMLElement)) continue
    const inRect = input.getBoundingClientRect()
    if (inRect.width < 120 || inRect.height < 16) continue

    let el = input.parentElement
    let best = null
    for (let depth = 0; depth < 8 && el && el !== document.body; depth++) {
      const style = window.getComputedStyle(el)
      const rect = el.getBoundingClientRect()
      const br = parseFloat(style.borderTopLeftRadius) || 0
      const hasBorder = (parseFloat(style.borderTopWidth) || 0) > 0
      const hasBg =
        style.backgroundColor &&
        style.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
        style.backgroundColor !== 'transparent'
      const hasShadow = style.boxShadow && style.boxShadow !== 'none'
      const isFullWidthDock = rect.width >= window.innerWidth * 0.78 && br < 8

      if (isFullWidthDock) break

      if (
        br >= 10 &&
        rect.width >= 260 &&
        rect.height >= 64 &&
        rect.height <= 460 &&
        (hasBorder || hasBg || hasShadow)
      ) {
        best = el
        // 包含输入区 + 底部按钮栏的完整卡片，高度一般在 84px 以上
        if (rect.height >= 84 && el.querySelector('button')) {
          return el
        }
      }
      el = el.parentElement
    }
    if (best) return best
  }
  return null
}

/**
 * 挂载液态玻璃折射引擎，返回清理函数。
 */
export function mountLiquidRefraction() {
  if (typeof document === 'undefined' || !document.body) return () => {}

  const chromium = isChromiumEngine()
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-transparency: reduce)').matches

  const host = chromium && !prefersReduced ? createSvgFilterHost() : null
  let currentTarget = null
  let lastW = 0
  let lastH = 0
  let resizeTimer = null
  let scanTimer = null

  const updateMapForTarget = (el) => {
    el.dataset.dshLiquidGlass = 'composer'
    if (!host) return

    const rect = el.getBoundingClientRect()
    const w = Math.round(rect.width)
    const h = Math.round(rect.height)
    if (w < 120 || h < 44) return
    if (Math.abs(w - lastW) < 4 && Math.abs(h - lastH) < 4) return

    lastW = w
    lastH = h
    const br = parseFloat(window.getComputedStyle(el).borderTopLeftRadius) || 20
    /* bezel 是折射带的宽度，1.3 用 22：边缘一圈约 22px 的水晶折光。 */
    const dataUrl = makeDisplacementMap(w, h, br, 22)
    if (!dataUrl) return

    host.feImage.setAttribute('width', String(w))
    host.feImage.setAttribute('height', String(h))
    host.feImage.setAttribute('href', dataUrl)
    el.dataset.dshLiquidRefract = 'on'
  }

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          if (!currentTarget) return
          if (resizeTimer) clearTimeout(resizeTimer)
          resizeTimer = setTimeout(() => {
            if (currentTarget) updateMapForTarget(currentTarget)
          }, 140)
        })
      : null

  const attachTarget = () => {
    const next = findComposerCard()
    if (next === currentTarget) {
      if (currentTarget) updateMapForTarget(currentTarget)
      return
    }
    if (currentTarget) {
      if (resizeObserver) resizeObserver.unobserve(currentTarget)
      delete currentTarget.dataset.dshLiquidGlass
      delete currentTarget.dataset.dshLiquidRefract
    }
    currentTarget = next
    lastW = 0
    lastH = 0
    if (currentTarget) {
      if (resizeObserver) resizeObserver.observe(currentTarget)
      updateMapForTarget(currentTarget)
    }
  }

  const mutationObserver =
    typeof MutationObserver !== 'undefined'
      ? new MutationObserver(() => {
          // 短路：目标仍在文档中且尺寸有效，说明只是聊天流在刷新，无需重新扫描整棵树
          if (currentTarget && currentTarget.isConnected) {
            const r = currentTarget.getBoundingClientRect()
            if (r.width >= 120 && r.height >= 44) return
          }
          if (scanTimer) clearTimeout(scanTimer)
          scanTimer = setTimeout(attachTarget, 200)
        })
      : null

  if (mutationObserver) {
    mutationObserver.observe(document.body, { childList: true, subtree: true })
  }
  attachTarget()

  return () => {
    if (resizeTimer) clearTimeout(resizeTimer)
    if (scanTimer) clearTimeout(scanTimer)
    if (resizeObserver) resizeObserver.disconnect()
    if (mutationObserver) mutationObserver.disconnect()
    if (currentTarget) {
      delete currentTarget.dataset.dshLiquidGlass
      delete currentTarget.dataset.dshLiquidRefract
      currentTarget = null
    }
    if (host) host.svg.remove()
  }
}
