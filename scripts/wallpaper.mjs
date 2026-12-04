/**
 * 液态玻璃壁纸生成器（纯 Node，零依赖）
 * ----------------------------------------------------------------------------
 * 不描图、不跑扩散模型：背景、玻璃体、投影、焦散、色散全部由代码算出来，
 * 取色直接来自皮肤色板（src/palettes.mjs + theme.css 的 pistachio），
 * 所以壁纸和皮肤是同一套色，不是"看起来像"。
 *
 * 渲染管线（和皮肤 CSS 里的液态玻璃同一套逻辑）：
 *   1. 背景层：底色径向渐变 + 超柔焦散色斑 + 低频噪声，右侧留层次给折射
 *   2. 玻璃层：圆角矩形 / 圆 SDF 求内外与法线；法线决定折射偏移（边缘最厚、
 *      中心为零），R/G/B 用 1.0 / 1.025 / 1.055 倍偏移采样同一张快照 →
 *      边缘自然出现棱镜色散。采样走快照，避免边写边读的反馈脏块。
 *   3. 材质层：菲涅尔边缘高光 + 双光源高光 + 白玻璃薄着色 + 厚边压暗
 *   4. 光影层：SDF 软投影（偏移 + 扩散）、玻璃下方焦散亮带
 *   5. 收尾：暗角 + 胶片颗粒 + PNG 输出
 *
 * 用法：
 *   node scripts/wallpaper.mjs                          # 三套配色，3840×2160
 *   node scripts/wallpaper.mjs --size 2560x1440
 *   node scripts/wallpaper.mjs --palette sakura --out E:/tmp
 */

import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULT_PALETTE, PALETTES } from '../src/palettes.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** 当前画布尺寸：bounds() 与 PNG 编码都要用，提前声明避免 TDZ */
let widthInt = 0
let heightInt = 0

/** 默认配色（变量写在 theme.css 里），这里取它浅色模式的关键色 */
const PISTACHIO = {
  label: '奶油开心果与蜜瓜',
  accent: '#10b981',
  warm: '#ff9f68',
  butter: '#ffef9f',
  cool: '#96ebf5',
  base: '#f5fbf7',
}

const args = parseArgs(process.argv.slice(2))
const size = parseSize(args.size || '3840x2160')
const outDir = resolve(args.out || join(ROOT, 'assets', 'wallpapers'))
const only = args.palette ? String(args.palette).toLowerCase() : null

const palettes = [
  palette({ ...PISTACHIO, id: DEFAULT_PALETTE }),
  ...Object.entries(PALETTES).map(([id, p]) => palette(ofPalette(id, p))),
]

function ofPalette(id, p) {
  const light = p.light
  return {
    id,
    label: p.label,
    accent: light['--lp-primary'],
    warm: light['--lp-melon'],
    butter: light['--lp-orb-butter'],
    cool: light['--lp-orb-mint'],
    base: light['--lp-bg-base'],
  }
}

function palette(src) {
  return {
    id: src.id,
    label: src.label,
    accent: rgb(src.accent),
    warm: rgb(src.warm),
    butter: rgb(src.butter),
    cool: rgb(src.cool),
    base: rgb(src.base),
  }
}

/* ------------------------------------------------------------------ 渲染 -- */

function render(pal, W, H) {
  const S = H / 1000 // 以画面高度为基准的尺寸单位，换分辨率不跑形
  const buf = background(pal, W, H)
  const shapes = layout(W, H, S)

  for (const shape of shapes) {
    castShadow(buf, W, H, shape)
    drawGlass(buf, W, H, shape, pal)
  }
  caustics(buf, W, H, shapes, pal)
  finish(buf, W, H)

  const out = new Uint8Array(W * H * 3)
  for (let i = 0, j = 0; i < buf.length; i += 3, j += 3) {
    out[j] = clamp255(buf[i])
    out[j + 1] = clamp255(buf[i + 1])
    out[j + 2] = clamp255(buf[i + 2])
  }
  return out
}

/** 场景：右侧一块竖版玻璃卡 + 交叠的圆形透镜 + 右上角一滴小玻璃珠，左侧留白给图标 */
function layout(W, H, S) {
  return [
    {
      kind: 'pearl',
      cx: W * 0.838,
      cy: H * 0.178,
      rad: H * 0.052,
      tint: 0.09,
      blur: 0.8,
    },
    {
      kind: 'card',
      cx: W * 0.652,
      cy: H * 0.462,
      hw: H * 0.186,
      hh: H * 0.252,
      radius: H * 0.07,
      rot: -0.1,
      tint: 0.09,
      blur: 1,
    },
    {
      kind: 'lens',
      cx: W * 0.508,
      cy: H * 0.596,
      rad: H * 0.124,
      tint: 0.1,
      blur: 1.15,
    },
  ].map((s) => ({ ...s, S }))
}

/* ------------------------------------------------------------ 背景层 -- */

function background(pal, W, H) {
  const buf = new Float32Array(W * H * 3)
  const cream = mix3(pal.base, [1, 1, 1], 0.4)
  const blobs = [
    { x: 0.92, y: 0.14, r: 0.5, c: pal.cool, a: 0.42 },
    { x: 0.74, y: 0.94, r: 0.52, c: pal.warm, a: 0.5 },
    { x: 0.58, y: 0.3, r: 0.4, c: pal.butter, a: 0.36 },
    { x: 0.34, y: 0.82, r: 0.46, c: pal.accent, a: 0.2 },
    { x: 0.62, y: 0.66, r: 0.34, c: pal.base, a: 0.5 },
    { x: 0.6, y: 0.4, r: 0.24, c: pal.accent, a: 0.34 },
    { x: 0.73, y: 0.58, r: 0.2, c: pal.butter, a: 0.3 },
    { x: 0.18, y: 0.12, r: 0.42, c: [1, 1, 1], a: 0.55 },
  ]
  // 斜向柔光带：玻璃边缘的折射需要有横向结构才看得出来，纯渐变会被"折射"得毫无变化
  const ribbons = [
    { x1: 0.44, y1: 0.05, x2: 0.92, y2: 0.85, w: 0.14, c: pal.accent, a: 0.2 },
    { x1: 0.46, y1: 0.95, x2: 1.0, y2: 0.35, w: 0.11, c: pal.butter, a: 0.18 },
    { x1: 0.5, y1: 0.7, x2: 0.84, y2: 0.16, w: 0.09, c: pal.warm, a: 0.14 },
  ]

  for (let y = 0; y < H; y++) {
    const v = y / H
    for (let x = 0; x < W; x++) {
      const u = x / W
      // 底色：左上角近奶白，向右下渐入配色，保证图标区不抢眼
      const d = Math.hypot((u - 0.1) * 1.1, v - 0.04)
      const wash = smoothstep(0.12, 1.1, d) * 0.7
      let r = mix(cream[0], pal.base[0], wash)
      let g = mix(cream[1], pal.base[1], wash)
      let b = mix(cream[2], pal.base[2], wash)

      // 超柔色斑：液态玻璃背后必须有可折射的层次，否则玻璃像贴纸
      for (const blob of blobs) {
        const dist = Math.hypot((u - blob.x) * (W / H), v - blob.y)
        const k = 1 - smoothstep(0, blob.r, dist)
        if (k <= 0) continue
        const w = k * k * blob.a
        r = mix(r, blob.c[0], w)
        g = mix(g, blob.c[1], w)
        b = mix(b, blob.c[2], w)
      }

      // 斜向柔光带：宽窄不同的两三条，穿过玻璃体，折射时会被掰弯
      for (const rb of ribbons) {
        const ax = rb.x1 * (W / H)
        const ay = rb.y1
        const dx = rb.x2 * (W / H) - ax
        const dy = rb.y2 - ay
        const len2 = dx * dx + dy * dy || 1e-6
        const qx = u * (W / H) - ax
        const qy = v - ay
        const t = clamp((qx * dx + qy * dy) / len2, 0, 1)
        const dist = Math.hypot(qx - dx * t, qy - dy * t)
        const k = Math.exp(-Math.pow(dist / rb.w, 2)) * rb.a * smoothstep(0.34, 0.56, u)
        if (k <= 0.002) continue
        r = mix(r, rb.c[0], k)
        g = mix(g, rb.c[1], k)
        b = mix(b, rb.c[2], k)
      }

      const n = (noise2(u * 5.5, v * 5.5, 11) - 0.5) * 2.6
      const idx = (y * W + x) * 3
      buf[idx] = r * 255 + n
      buf[idx + 1] = g * 255 + n
      buf[idx + 2] = b * 255 + n * 0.9
    }
  }
  drawBokeh(buf, W, H, pal)
  return buf
}

/** 几颗失焦光点做景深，全部落在右侧玻璃区，左图标区保持干净 */
function drawBokeh(buf, W, H, pal) {
  const dots = [
    { x: 0.8, y: 0.31, r: 0.018, a: 0.42, c: [1, 1, 1] },
    { x: 0.9, y: 0.44, r: 0.012, a: 0.36, c: pal.butter },
    { x: 0.63, y: 0.85, r: 0.016, a: 0.26, c: pal.warm },
    { x: 0.95, y: 0.72, r: 0.009, a: 0.3, c: [1, 1, 1] },
    { x: 0.72, y: 0.13, r: 0.008, a: 0.28, c: pal.cool },
  ]
  for (const dot of dots) {
    const cx = dot.x * W
    const cy = dot.y * H
    const r = dot.r * H
    const y0 = Math.max(0, Math.floor(cy - r * 2.2))
    const y1 = Math.min(H - 1, Math.ceil(cy + r * 2.2))
    const x0 = Math.max(0, Math.floor(cx - r * 2.2))
    const x1 = Math.min(W - 1, Math.ceil(cx + r * 2.2))
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy) / r
        const disc = 1 - smoothstep(0.7, 1, d)
        const ring = Math.exp(-Math.pow((d - 0.9) / 0.1, 2)) * 0.55
        const a = (disc * 0.8 + ring) * dot.a
        if (a <= 0.001) continue
        const idx = (y * W + x) * 3
        buf[idx] = mix(buf[idx], dot.c[0] * 255, a)
        buf[idx + 1] = mix(buf[idx + 1], dot.c[1] * 255, a)
        buf[idx + 2] = mix(buf[idx + 2], dot.c[2] * 255, a)
      }
    }
  }
}

/* ------------------------------------------------------------ 形状 SDF -- */

function sdf(shape, x, y) {
  if (shape.kind === 'lens' || shape.kind === 'pearl') {
    return Math.hypot(x - shape.cx, y - shape.cy) - shape.rad
  }
  const dx = x - shape.cx
  const dy = y - shape.cy
  const c = Math.cos(shape.rot)
  const s = Math.sin(shape.rot)
  const px = dx * c + dy * s
  const py = -dx * s + dy * c
  return roundedBox(px, py, shape.hw, shape.hh, shape.radius)
}

function roundedBox(px, py, hw, hh, r) {
  const qx = Math.abs(px) - (hw - r)
  const qy = Math.abs(py) - (hh - r)
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
}

function radiusOf(shape) {
  return shape.kind === 'card' ? Math.hypot(shape.hw, shape.hh) : shape.rad
}

/** SDF 梯度即朝外法线 */
function normalAt(shape, x, y, eps) {
  const dx = sdf(shape, x + eps, y) - sdf(shape, x - eps, y)
  const dy = sdf(shape, x, y + eps) - sdf(shape, x, y - eps)
  const len = Math.hypot(dx, dy) || 1
  return [dx / len, dy / len]
}

function bounds(shape, pad, extra) {
  const r = radiusOf(shape)
  return {
    x0: Math.max(0, Math.floor(shape.cx - r - pad)),
    x1: Math.min(widthInt - 1, Math.ceil(shape.cx + r + pad)),
    y0: Math.max(0, Math.floor(shape.cy - r - pad + extra)),
    y1: Math.min(heightInt - 1, Math.ceil(shape.cy + r + pad + extra)),
  }
}

/* ------------------------------------------------------------ 投影层 -- */

function castShadow(buf, W, H, shape) {
  const S = shape.S
  const offset = S * 30 * shape.blur
  const soft = S * 78 * shape.blur
  const strength = 0.22
  const box = bounds(shape, soft * 1.1, offset)
  for (let y = box.y0; y <= box.y1; y++) {
    for (let x = box.x0; x <= box.x1; x++) {
      const d = sdf(shape, x, y - offset)
      if (d < 0) continue
      const k = Math.pow(1 - smoothstep(0, soft, d), 2) * strength
      if (k <= 0.001) continue
      const idx = (y * W + x) * 3
      // 阴影带一点配色的冷色，比纯灰更贴皮肤
      const tintR = 44 + 26 * (1 - k)
      const tintG = 52 + 26 * (1 - k)
      const tintB = 58 + 26 * (1 - k)
      buf[idx] = mix(buf[idx], tintR, k)
      buf[idx + 1] = mix(buf[idx + 1], tintG * (1 - k), k)
      buf[idx + 2] = mix(buf[idx + 2], tintB * (1 - k), k)
    }
  }
}

/* ------------------------------------------------------------ 玻璃层 -- */

function drawGlass(buf, W, H, shape, pal) {
  const S = shape.S
  const r0 = radiusOf(shape)
  const rim = Math.min(r0 * 0.2, H * 0.055)
  const refract = S * 72 * shape.blur
  const pad = Math.ceil(refract * 2.4) + 4
  const box = bounds(shape, pad, 0)

  // 折射采样走快照：同一张图里既读又写会留下块状脏边
  const snap = snapshot(buf, W, H, box, pad)
  const world = mix3(pal.base.map((c) => c * 255), [255, 255, 255], 0.55)

  const L1 = norm3(-0.42, -0.78, 0.62)
  const L2 = norm3(0.55, -0.5, 0.68)
  const V = [0, 0, 1]

  // 玻璃面上的大面积柔光：像凹面玻璃反出一片天光，比纯边缘高光更像"厚玻璃"
  const glossCx = shape.kind === 'card' ? shape.cx - shape.hw * 0.45 : shape.cx - shape.rad * 0.35
  const glossCy = shape.kind === 'card' ? shape.cy - shape.hh * 0.5 : shape.cy - shape.rad * 0.4
  const glossR = (shape.kind === 'card' ? Math.min(shape.hw, shape.hh) : shape.rad) * 0.55

  for (let y = box.y0; y <= box.y1; y++) {
    for (let x = box.x0; x <= box.x1; x++) {
      const d = sdf(shape, x, y)
      const cover = 1 - smoothstep(-1.1, 0.9, d)
      if (cover <= 0.0005) continue

      const idx = (y * W + x) * 3
      const edge = clamp(-d / rim, 0, 1) // 0 在轮廓，1 在中心
      const bulge = Math.pow(1 - edge, 1.7)

      let r = buf[idx]
      let g = buf[idx + 1]
      let b = buf[idx + 2]

      if (d < 0) {
        const n = normalAt(shape, x, y, Math.max(1.2, S * 1.6))
        const ox = n[0] * refract * bulge
        const oy = n[1] * refract * bulge
        const sr = samplePatch(snap, x + ox, y + oy)
        const sg = samplePatch(snap, x + ox * 1.045, y + oy * 1.045)
        const sb = samplePatch(snap, x + ox * 1.1, y + oy * 1.1)
        r = sr[0]
        g = sg[1]
        b = sb[2]

        // 白玻璃薄雾与配色着色都按"深入程度"平滑变化：
        // 用 saturate 的 edge 会在 -d == rim 处出现可见台阶，这里改用 depth
        const depth = clamp(-d / (r0 * 0.9), 0, 1)
        const haze = 0.02 + 0.04 * depth
        r = mix(r, world[0], haze)
        g = mix(g, world[1], haze)
        b = mix(b, world[2], haze)

        const tintAmt = shape.tint * (0.3 + 1.0 * depth)
        r = mix(r, pal.accent[0] * 255, tintAmt)
        g = mix(g, pal.accent[1] * 255, tintAmt)
        b = mix(b, pal.accent[2] * 255, tintAmt)

        // 菲涅尔边缘亮线：朝光的边更亮，背光的边收住，玻璃才不会像白塑料框
        const facing = 0.32 + 0.68 * Math.max(0, n[0] * -0.45 + n[1] * -0.78)
        const fres = Math.pow(1 - edge, 5) * facing
        const inner = 1 - smoothstep(0, rim * 0.5, -d)
        r += fres * 62 + inner * 6
        g += fres * 62 + inner * 6
        b += fres * 68 + inner * 8

        // 双光源高光：法线抬到 2.5D 空间做 Blinn-Phong
        const n3 = norm3(
          n[0] * (0.5 + edge),
          n[1] * (0.5 + edge),
          Math.sqrt(Math.max(0.05, 1 - (n[0] * n[0] + n[1] * n[1]) * 0.35)),
        )
        const s1 = specular(n3, L1, V, 170) * 175
        const s2 = specular(n3, L2, V, 70) * 48
        const gd = ((x - glossCx) * (x - glossCx) + (y - glossCy) * (y - glossCy)) / (glossR * glossR)
        const gloss = Math.exp(-gd) * 24
        r += s1 + s2 + gloss
        g += s1 + s2 + gloss
        b += s1 + s2 + gloss + 2
      }

      // 轮廓外侧 2px 轻微压暗 + 紧贴轮廓的接触阴影，玻璃才"贴"在背景上而不是浮着
      const edgeDark = (1 - smoothstep(0, 2.6, -d)) * smoothstep(-2.6, 0, d) * 0.22
      r = mix(r, r * 0.8, edgeDark)
      g = mix(g, g * 0.8, edgeDark)
      b = mix(b, b * 0.8, edgeDark)

      buf[idx] = mix(buf[idx], r, cover)
      buf[idx + 1] = mix(buf[idx + 1], g, cover)
      buf[idx + 2] = mix(buf[idx + 2], b, cover)
    }
  }
}

/** 把画布的一块区域拷成快照，采样时按绝对坐标取 */
function snapshot(buf, W, H, box, pad) {
  const x0 = Math.max(0, box.x0 - pad)
  const y0 = Math.max(0, box.y0 - pad)
  const x1 = Math.min(W - 1, box.x1 + pad)
  const y1 = Math.min(H - 1, box.y1 + pad)
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const data = new Float32Array(w * h * 3)
  for (let y = 0; y < h; y++) {
    const srcStart = ((y0 + y) * W + x0) * 3
    data.set(buf.subarray(srcStart, srcStart + w * 3), y * w * 3)
  }
  return { data, x0, y0, w, h }
}

function samplePatch(snap, x, y) {
  const fx = clamp(x - snap.x0, 0, snap.w - 1.001)
  const fy = clamp(y - snap.y0, 0, snap.h - 1.001)
  const x0 = fx | 0
  const y0 = fy | 0
  const x1 = Math.min(snap.w - 1, x0 + 1)
  const y1 = Math.min(snap.h - 1, y0 + 1)
  const tx = fx - x0
  const ty = fy - y0
  const i00 = (y0 * snap.w + x0) * 3
  const i10 = (y0 * snap.w + x1) * 3
  const i01 = (y1 * snap.w + x0) * 3
  const i11 = (y1 * snap.w + x1) * 3
  const d = snap.data
  const topR = d[i00] + (d[i10] - d[i00]) * tx
  const topG = d[i00 + 1] + (d[i10 + 1] - d[i00 + 1]) * tx
  const topB = d[i00 + 2] + (d[i10 + 2] - d[i00 + 2]) * tx
  const botR = d[i01] + (d[i11] - d[i01]) * tx
  const botG = d[i01 + 1] + (d[i11 + 1] - d[i01 + 1]) * tx
  const botB = d[i01 + 2] + (d[i11 + 2] - d[i01 + 2]) * tx
  return [topR + (botR - topR) * ty, topG + (botG - topG) * ty, topB + (botB - topB) * ty]
}

function specular(n, L, V, power) {
  const hx = L[0] + V[0]
  const hy = L[1] + V[1]
  const hz = L[2] + V[2]
  const len = Math.hypot(hx, hy, hz) || 1
  const dot = Math.max(0, (n[0] * hx + n[1] * hy + n[2] * hz) / len)
  return Math.pow(dot, power)
}

/* ------------------------------------------------------------ 焦散层 -- */

/** 光穿过玻璃在地面收成一圈亮带：轮廓下移后取高斯亮线，亮度带起伏 */
function caustics(buf, W, H, shapes, pal) {
  const S = shapes[0].S
  const shift = S * 44
  const band = S * 12
  for (const shape of shapes) {
    const box = bounds(shape, S * 36, shift)
    for (let y = box.y0; y <= box.y1; y++) {
      for (let x = box.x0; x <= box.x1; x++) {
        const d = sdf(shape, x, y - shift)
        const dist = Math.abs(d)
        if (dist > band * 3.6) continue
        const wobble = 0.7 + 0.3 * noise2(x / (S * 80), y / (S * 80), 3)
        const k = Math.exp(-Math.pow(dist / band, 2)) * 0.3 * wobble * (d > 0 ? 1 : 0.45)
        if (k <= 0.002) continue
        const idx = (y * W + x) * 3
        buf[idx] += pal.butter[0] * 255 * k
        buf[idx + 1] += pal.butter[1] * 255 * k
        buf[idx + 2] += pal.butter[2] * 255 * k
      }
    }
  }
}

/* ------------------------------------------------------------ 收尾 -- */

function finish(buf, W, H) {
  const cx = W * 0.5
  const cy = H * 0.5
  const maxR = Math.hypot(cx, cy)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 3
      const r = Math.hypot(x - cx, y - cy) / maxR
      const vig = 1 - 0.11 * r * r * r
      const grain = (noise2(x * 0.9, y * 0.9, 77) - 0.5) * 2.2
      buf[idx] = buf[idx] * vig + grain
      buf[idx + 1] = buf[idx + 1] * vig + grain
      buf[idx + 2] = buf[idx + 2] * vig + grain * 0.95
    }
  }
}

/* ------------------------------------------------------------ 工具 -- */

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v
}
function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v)
}
function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a || 1e-6), 0, 1)
  return t * t * (3 - 2 * t)
}
function mix(a, b, t) {
  return a + (b - a) * t
}
/** 三通道混色：调色板变量都是 [r,g,b] 数组，不能走标量 mix */
function mix3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}
function norm3(x, y, z) {
  const l = Math.hypot(x, y, z) || 1
  return [x / l, y / l, z / l]
}
function rgb(hex) {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]
}
/** 确定性哈希噪声：同一份参数每次渲染结果一致，方便复现与比对 */
function hash2(x, y, seed) {
  let h = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453
  h -= Math.floor(h)
  return h
}
function noise2(x, y, seed) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const fx = x - xi
  const fy = y - yi
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash2(xi, yi, seed)
  const b = hash2(xi + 1, yi, seed)
  const c = hash2(xi, yi + 1, seed)
  const d = hash2(xi + 1, yi + 1, seed)
  return mix(mix(a, b, ux), mix(c, d, ux), uy)
}

/* ------------------------------------------------------------ PNG -- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(bytes) {
  let c = 0xffffffff
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([len, body, crc])
}

function encodePNG(width, height, rgbData) {
  const stride = width * 3
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0 // filter: none
    raw.set(rgbData.subarray(y * stride, y * stride + stride), y * (stride + 1) + 1)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // truecolor
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

/* ------------------------------------------------------------ 主流程 -- */

function main() {
  mkdirSync(outDir, { recursive: true })
  const started = Date.now()
  for (const p of palettes) {
    if (only && p.id !== only) continue
    const t0 = Date.now()
    const rgbBuf = render(p, size.width, size.height)
    const file = join(outDir, `liquid-${p.id}-${size.width}x${size.height}.png`)
    writeFileSync(file, encodePNG(size.width, size.height, rgbBuf))
    console.log(
      `${p.id.padEnd(9)} ${size.width}x${size.height}  ${((Date.now() - t0) / 1000).toFixed(1)}s  ->  ${file}`,
    )
  }
  console.log(`总计 ${((Date.now() - started) / 1000).toFixed(1)}s`)
}

/* ------------------------------------------------------------ CLI -- */

function parseArgs(argv) {
  const out = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith('--')) continue
    const key = a.slice(2)
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) out[key] = true
    else {
      out[key] = next
      i++
    }
  }
  return out
}

function parseSize(value) {
  const m = /^(\d+)x(\d+)$/.exec(String(value))
  if (!m) throw new Error('--size 需要 WxH，例如 3840x2160')
  const width = Number(m[1])
  const height = Number(m[2])
  widthInt = width
  heightInt = height
  return { width, height }
}

main()
