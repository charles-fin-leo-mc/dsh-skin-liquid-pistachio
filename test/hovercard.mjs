// 悬停预览卡令牌回归：DSH 0.3.x 的 HoverCard 原生按「深底白字」取色，
// label-primary 默认是纯白。皮肤把卡底换成了跟随主题的浅底玻璃，这里钉死
// 三档文字与两档状态色都必须整套映射到 --lp-*，并校验 12 套配色的对比度。
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PALETTES, PALETTE_ORDER, STYLE_ORDER } from '../src/palettes.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const failures = []
function check(name, ok, detail) {
  if (!ok) failures.push(`${name}${detail ? '：' + detail : ''}`)
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : ' -> ' + detail}`)
}

// --- 1. 产物 CSS 必须映射整套 hovercard 令牌 ---
const built = readFileSync(join(ROOT, 'lib', 'client.js'), 'utf8')
const themeMatch = built.match(/const THEME_CSS = ("(?:[^"\\]|\\.)*");/)
if (!themeMatch) {
  failures.push('产物里找不到 THEME_CSS')
} else {
  const css = JSON.parse(themeMatch[1])
  const mapped = {}
  for (const match of css.matchAll(/--dsw-alias-hovercard-([a-z-]+)\s*:\s*([^;]+);/g)) {
    ;(mapped[match[1]] ??= []).push(match[2].trim())
  }

  const expected = {
    'label-primary': 'var(--lp-text-primary) !important',
    'label-secondary': 'var(--lp-text-secondary) !important',
    'label-tertiary': 'var(--lp-text-tertiary) !important',
    'state-done': 'var(--lp-success) !important',
    'state-error': 'var(--lp-danger) !important',
  }
  for (const [token, value] of Object.entries(expected)) {
    check(`hovercard-${token} 跟随皮肤文字令牌`, mapped[token]?.includes(value), mapped[token]?.join(' / '))
  }
  const bgValues = mapped.bg ?? []
  check(
    'hovercard 卡底由当前配色的 bg-1 派生，不写死色值',
    bgValues.some((value) => /^color-mix\(in srgb, var\(--lp-bg-1\) \d+%, transparent\) !important$/.test(value))
      && bgValues.every((value) => value.includes('var(--lp-bg-1)')),
    bgValues.join(' / '),
  )
}

// --- 2. 12 套配色下，卡面文字对比度都够读 ---
function hexToRgb(hex) {
  const clean = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16))
}
function luminance(rgb) {
  const channels = rgb.map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}
function contrast(a, b) {
  let l1 = luminance(hexToRgb(a))
  let l2 = luminance(hexToRgb(b))
  if (l2 > l1) [l1, l2] = [l2, l1]
  return (l1 + 0.05) / (l2 + 0.05)
}

for (const style of STYLE_ORDER) {
  for (const palette of PALETTE_ORDER) {
    for (const mode of ['light', 'dark']) {
      const colors = PALETTES[style][palette][mode]
      const surface = colors['--lp-bg-1']
      const label = `${style}/${palette}/${mode}`
      const primary = contrast(colors['--lp-text-primary'], surface)
      const secondary = contrast(colors['--lp-text-secondary'], surface)
      check(`${label} 标题对比度 ≥ 7`, primary >= 7, primary.toFixed(2))
      check(`${label} 次级文字对比度 ≥ 4.5`, secondary >= 4.5, secondary.toFixed(2))
    }
  }
}

if (failures.length) {
  console.error('\n' + failures.length + ' 项失败：\n- ' + failures.join('\n- '))
  process.exit(1)
}
console.log('\n悬停卡用例全部通过')
