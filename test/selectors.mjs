// 选择器回归：DSH 0.3.x 的类名是 `an3WzG_card`（局部名在末尾），0.2.x 是 `_card_ee5_8`。
// 皮肤里 [class*="_card_"] 这种写法在新版上一条都不命中——这正是 v3 修掉的问题，
// 这里用三条断言把它钉死：宏必须展开成三选一、两种命名都要能被覆盖、旧写法必须被拒绝。
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertClassSelectors,
  assertExpanded,
  classMacroSelector,
  expandClassSelectors,
} from '../src/class-selectors.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const failures = []
function check(name, ok, detail) {
  if (!ok) failures.push(`${name}${detail ? '：' + detail : ''}`)
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : ' -> ' + detail}`)
}

// --- 1. 宏展开形态 ---
const expanded = classMacroSelector('card')
check(
  '宏展开为整词三选一',
  expanded === ':is([class$="_card"], [class*="_card "], [class*="_card_"])',
  expanded,
)

// --- 2. 两种真实命名都能落在三选一里 ---
function matchesMacro(selectorValue, className) {
  const m = /^:is\(\[class\$="_([A-Za-z0-9]+)"\], \[class\*="_([A-Za-z0-9]+) "\], \[class\*="_([A-Za-z0-9]+)_"\]\)$/.exec(
    selectorValue,
  )
  if (!m) return false
  const name = m[1]
  return className.endsWith('_' + name) || className.includes('_' + name + ' ') || className.includes('_' + name + '_')
}
check('新版 hash_local 命中', matchesMacro(expanded, 'an3WzG_card'))
check('旧版 _local_hash_line 命中', matchesMacro(expanded, '_card_ee5_8'))
check('兄弟类不误伤（_cardWorkspaceTrigger）', !matchesMacro(expanded, 'an3WzG_cardWorkspaceTrigger'))
check('兄弟类不误伤（_triggerLabel）', !matchesMacro(classMacroSelector('trigger'), 'BI5uFG_triggerLabel'))

// --- 3. 守卫拒绝旧写法 ---
const oldStyle = assertClassSelectors('body [class*="_card_"] { color: red; }')
check('守卫拒绝 [class*="_card_"]', oldStyle.length > 0, JSON.stringify(oldStyle))
const good = assertClassSelectors('body [class*="@card"] { color: red; }')
check('守卫放行宏写法', good.length === 0, JSON.stringify(good))
const badMacro = assertClassSelectors('body [class*="@card_ee5"] { color: red; }')
check('守卫拒绝带哈希的宏名', badMacro.length > 0, JSON.stringify(badMacro))

// --- 4. 源 theme.css 本身必须全部走宏 ---
const source = readFileSync(join(ROOT, 'src', 'theme.css'), 'utf8')
const sourceErrors = assertClassSelectors(source)
check('theme.css 无手写局部名 class*=', sourceErrors.length === 0, sourceErrors.join(' / '))

// --- 5. 产物里的宏必须全部展开 ---
const built = readFileSync(join(ROOT, 'lib', 'client.js'), 'utf8')
const themeMatch = built.match(/const THEME_CSS = ("(?:[^"\\]|\\.)*");/)
if (!themeMatch) {
  failures.push('产物里找不到 THEME_CSS')
} else {
  const builtCss = JSON.parse(themeMatch[1])
  const leftover = assertExpanded(builtCss)
  check('产物 CSS 无残留宏', leftover.length === 0, leftover.join(' / '))
  const expandedOnce = expandClassSelectors(builtCss)
  check('产物 CSS 不会被二次展开改变', expandedOnce === builtCss)
}

if (failures.length) {
  console.error('\n' + failures.length + ' 项失败：\n- ' + failures.join('\n- '))
  process.exit(1)
}
console.log('\n选择器用例全部通过')
