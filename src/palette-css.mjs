/**
 * 配色覆盖块的唯一生成点。
 * ----------------------------------------------------------------------------
 * build.mjs（产出 lib/client.js）与 tools/preview（本地视觉预览）都从这里取，
 * 避免两处各写一份模板后悄悄漂移——预览看到的配色必须就是线上注入的那一份。
 *
 * 2×3 结构：材质（crystal / frost）× 色相（pistachio / mist / taro）。
 * 每个组合各出浅色、深色两块；默认组合也在这里生成，theme.css 不再手写色板，
 * 所以客户端必须给 body 同时打上 data-lp-style 与 data-lp-palette 才有效果。
 */

/** theme.css 里留给配色块的注入锚点，build 与预览共用同一处。 */
export const PALETTE_MARKER = '/* --- 10. 无障碍与降低透明度降级 ---'

/** 把一套扁平变量表渲染成 CSS 声明串。 */
function declarations(vars) {
  return Object.entries(vars)
    .map(([key, value]) => `${key}: ${value};`)
    .join('\n  ')
}

/**
 * 生成全部 (材质, 配色) 的浅色 + 深色覆盖块。
 * @param {Record<string, Record<string, {label:string, light:object, dark:object}>>} palettes
 * @param {string[]} styleIds 材质顺序
 */
export function buildPaletteCss(palettes, styleIds) {
  const blocks = []
  for (const style of styleIds) {
    const set = palettes[style] || {}
    for (const [id, palette] of Object.entries(set)) {
      const base = `body[data-dsh-style-liquid-pistachio][data-lp-style="${style}"][data-lp-palette="${id}"]`
      blocks.push(
        `/* 材质 ${style} · 配色 ${palette.label}（浅色） */\n${base} {\n  color: ${palette.light['--lp-text-primary']};\n  background-color: ${palette.light['--lp-bg-base']};\n  ${declarations(palette.light)}\n}`,
      )
      blocks.push(
        `/* 材质 ${style} · 配色 ${palette.label}（深色） */\n${base}[data-ds-dark-theme] {\n  color: ${palette.dark['--lp-text-primary']};\n  background-color: ${palette.dark['--lp-bg-base']};\n  ${declarations(palette.dark)}\n}`,
      )
    }
  }
  return blocks.join('\n\n')
}
