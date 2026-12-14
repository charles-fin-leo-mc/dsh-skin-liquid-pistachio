/**
 * CSS 模块类名边界扩展器
 * ----------------------------------------------------------------------------
 * DSH 的 CSS Module 类名有两种编译形态，而且会随版本变：
 *   DSH 0.3.x   `an3WzG_card`        ← 哈希前缀 + 下划线 + 局部名（局部名在末尾）
 *   DSH 0.2.x   `_card_ee5_8`        ← 下划线 + 局部名 + 哈希（局部名在开头）
 * 所以 [class*="_card_"]（旧皮肤里的写法）在新版上一条都不命中：[class*="_composerSeat"]
 * 这类「只带前导下划线」的还能中，因为它们不依赖尾部边界。
 *
 * 规则：theme.css 里一律不手写带下划线的 class*=，改写 `[class*="@card"]` 这种宏。
 * 构建期与本地预览都用本模块展开成三选一，同时覆盖两种命名、又保持整词边界：
 *
 *   [class*="@card"]
 *     → :is([class$="_card"], [class*="_card "], [class*="_card_"])
 *
 * 三个分支分别对应「class 属性以它结尾」「后面还跟别的类」「旧版尾部哈希」。
 * 不加边界就会误伤兄弟类（_cardWorkspaceTrigger、_triggerLabel 是踩过的坑）。
 */

const MACRO = /\[class\*=["']@([A-Za-z][A-Za-z0-9]*)["']\]/g
const ANY_CLASS_VALUE = /\[class\*=["']([^"']+)["']\]/g

/** 宏名 → 三选一选择器。 */
export function classMacroSelector(name) {
  return `:is([class$="_${name}"], [class*="_${name} "], [class*="_${name}_"])`
}

/** 把 theme.css 里的全部宏展开成真正可用的选择器。 */
export function expandClassSelectors(css) {
  return css.replace(MACRO, (_match, name) => classMacroSelector(name))
}

/**
 * 构建期守卫（在展开之前跑，展开后的三选一是宏的正常产物）：
 *   1. 宏名必须是纯字母数字的局部名（`@` 后不能带下划线与哈希）；
 *   2. 不允许手写 `[class*="_xxx"]` / `[class*="_xxx_"]`——要么新版全哑，要么误伤兄弟类；
 *   3. 不带 `_` / `@` 的取值只能是整词局部名（如 brandName）。
 * 返回错误列表，空数组即通过。
 */
export function assertClassSelectors(css) {
  const errors = []
  // 注释里的示例写法（解释为什么不能用 _card_）不算违规
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '')

  const values = [...stripped.matchAll(ANY_CLASS_VALUE)].map((m) => m[1])
  const badMacros = values.filter((v) => v.startsWith('@') && !/^@[A-Za-z][A-Za-z0-9]*$/.test(v))
  if (badMacros.length) errors.push(`class*= 宏名非法：${[...new Set(badMacros)].join(', ')}`)

  const handwritten = values.filter((v) => v.startsWith('_'))
  if (handwritten.length) {
    errors.push(
      `[class*=] 不允许手写局部名（会随 DSH 版本失效或误伤兄弟类），请改用 [class*="@名字"]：${[...new Set(handwritten)].join(', ')}`,
    )
  }

  const nonWord = values.filter(
    (v) => !v.startsWith('_') && !v.startsWith('@') && !/^[A-Za-z][A-Za-z0-9]*$/.test(v),
  )
  if (nonWord.length) errors.push(`[class*=] 取值必须是不含下划线的整词局部名：${[...new Set(nonWord)].join(', ')}`)

  return errors
}

/** 展开后自检：不允许再残留宏写法。 */
export function assertExpanded(css) {
  const leftover = css.match(/\[class\*=["']@[^"']*["']\]/g)
  return leftover ? leftover.map((v) => `宏未展开：${v}`) : []
}
