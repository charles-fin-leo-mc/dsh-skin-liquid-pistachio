// 临时冒烟测试：用最小 DOM 桩真跑一遍 lib/client.js 的 apply / 配置 / 清理路径。
// 不是视觉验证，只证明新加的 rebrand 分支、配色切换与卸载清理没有运行时错误。
import { PALETTES } from '../src/palettes.mjs'

const headChildren = []
const bodyChildren = []
let capturedDef = null

class HTMLElementStub {}

function makeEl(tag) {
  const el = {
    tagName: tag.toUpperCase(),
    dataset: {},
    style: {},
    rel: '',
    href: '',
    textContent: '',
    removed: false,
    remove() {
      el.removed = true
    },
  }
  return el
}

globalThis.HTMLElement = HTMLElementStub

const doc = {
  title: 'DSH 原标签页标题',
  documentElement: { lang: 'zh-CN' },
  body: {
    dataset: {},
    appendChild(node) {
      bodyChildren.push(node)
      return node
    },
  },
  head: {
    appendChild(node) {
      headChildren.push(node)
      return node
    },
    append(node) {
      headChildren.push(node)
      return node
    },
  },
  createElement(tag) {
    return makeEl(tag)
  },
  querySelector() {
    return null
  },
  querySelectorAll() {
    return []
  },
}

globalThis.document = doc
globalThis.window = globalThis.window || {}
globalThis.window.__ModuleLoader__ = {
  load(def) {
    capturedDef = def
  },
}

await import('../lib/client.js')

if (!capturedDef) throw new Error('客户端没有注册到 __ModuleLoader__')

const reactStub = { createElement: () => ({}), useState: (v) => [v, () => {}], useEffect: () => {} }
const exportsObj = capturedDef.factory((id) => {
  if (id !== 'react') throw new Error('未预期的 require: ' + id)
  return reactStub
})

const failures = []
function check(name, actual, expected) {
  const ok = actual === expected
  if (!ok) failures.push(`${name}: 期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`)
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} -> ${JSON.stringify(actual)}`)
}

function makeCtx() {
  let disposer = null
  return {
    effect(fn) {
      disposer = fn()
    },
    runDispose() {
      if (typeof disposer === 'function') disposer()
      disposer = null
    },
  }
}

const sakura = PALETTES.sakura
const sakuraDot0 = sakura.dot[0]

// --- 用例 1：rebrand 开启 + 樱花配色 ---
{
  const ctx = makeCtx()
  exportsObj.apply(ctx, { palette: 'sakura', rebrand: true })
  check('开启 rebrand 后标题跟随配色', doc.title, '樱花海盐苏打 · 液态玻璃')
  check('配色属性写入 body', doc.body.dataset.lpPalette, 'sakura')

  const link = headChildren.filter((n) => n.tagName === 'LINK').pop()
  if (!link) failures.push('favicon: 没有插入 <link rel=icon>')
  const svg = link ? decodeURIComponent(link.href) : ''
  const dotOk = svg.indexOf(sakuraDot0) !== -1
  if (!dotOk) failures.push(`favicon: 渐变首色应为 ${sakuraDot0}`)
  console.log(`${dotOk ? 'PASS' : 'FAIL'}  favicon 渐变首色 -> ${sakuraDot0}`)

  ctx.runDispose()
  check('卸载后标题还原', doc.title, 'DSH 原标签页标题')
  check('卸载后 favicon 移除', link ? link.removed : false, true)
  check('卸载后配色属性清除', doc.body.dataset.lpPalette, undefined)
}

// --- 用例 2：rebrand 关闭（默认）+ 薄荷配色 ---
{
  headChildren.length = 0
  const ctx = makeCtx()
  exportsObj.apply(ctx, { palette: 'mint', rebrand: false })
  check('关闭 rebrand 时标题不动', doc.title, 'DSH 原标签页标题')
  check('关闭 rebrand 时不插入 favicon', headChildren.filter((n) => n.tagName === 'LINK').length, 0)
  check('配色仍正常切换', doc.body.dataset.lpPalette, 'mint')
  ctx.runDispose()
}

// --- 用例 3：默认配色（开心果）应清掉 palette 属性 ---
{
  const ctx = makeCtx()
  exportsObj.apply(ctx, { palette: 'pistachio', rebrand: true })
  check('默认配色不写 palette 属性', doc.body.dataset.lpPalette, undefined)
  check('默认配色标题', doc.title, '奶油开心果与蜜瓜 · 液态玻璃')
  ctx.runDispose()
}

// --- 用例 4：中文别名 ---
{
  const ctx = makeCtx()
  exportsObj.apply(ctx, { palette: '薄荷', rebrand: true })
  check('中文别名 薄荷 -> mint', doc.body.dataset.lpPalette, 'mint')
  ctx.runDispose()
}

if (failures.length) {
  console.error('\n' + failures.length + ' 项失败：\n- ' + failures.join('\n- '))
  process.exit(1)
}
console.log('\n全部用例通过')

