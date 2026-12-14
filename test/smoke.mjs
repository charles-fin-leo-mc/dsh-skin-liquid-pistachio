// 临时冒烟测试：用最小 DOM 桩真跑一遍 lib/client.js 的 apply / 配置 / 清理路径。
// 不是视觉验证，只证明材质切换、配色切换、折射默认值、branding 与卸载清理没有运行时错误。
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

const taroFrost = PALETTES.frost.taro
const taroFrostDot0 = taroFrost.dot[0]

// --- 用例 1：rebrand 开启 + 奶油磨砂 + 奶樱芋泥 ---
{
  const ctx = makeCtx()
  exportsObj.apply(ctx, { style: 'frost', palette: 'taro', rebrand: true })
  check('开启 rebrand 后标题跟随材质与配色', doc.title, '奶樱芋泥 · 奶油毛玻璃')
  check('材质属性写入 body', doc.body.dataset.lpStyle, 'frost')
  check('配色属性写入 body', doc.body.dataset.lpPalette, 'taro')

  const link = headChildren.filter((n) => n.tagName === 'LINK').pop()
  if (!link) failures.push('favicon: 没有插入 <link rel=icon>')
  const svg = link ? decodeURIComponent(link.href) : ''
  const dotOk = svg.indexOf(taroFrostDot0) !== -1
  if (!dotOk) failures.push(`favicon: 渐变首色应为 ${taroFrostDot0}`)
  console.log(`${dotOk ? 'PASS' : 'FAIL'}  favicon 渐变首色 -> ${taroFrostDot0}`)

  ctx.runDispose()
  check('卸载后标题还原', doc.title, 'DSH 原标签页标题')
  check('卸载后 favicon 移除', link ? link.removed : false, true)
  check('卸载后材质属性清除', doc.body.dataset.lpStyle, undefined)
  check('卸载后配色属性清除', doc.body.dataset.lpPalette, undefined)
}

// --- 用例 2：cream 材质默认不挂折射 ---
{
  headChildren.length = 0
  const ctx = makeCtx()
  exportsObj.apply(ctx, { style: 'frost', palette: 'mist' })
  check('磨砂材质默认不开启折射', doc.body.dataset.lpRefract, undefined)
  check('配色仍正常切换', doc.body.dataset.lpPalette, 'mist')
  ctx.runDispose()
}

// --- 用例 3：清透水光默认挂上折射 ---
// A 方案的招牌就是边缘折光，所以 style=crystal 时 body 上必须有 data-lp-refract="on"，
// 引擎本身在非 Chromium 环境会自己降级（这里正好是 Node 桩）。
{
  const ctx = makeCtx()
  exportsObj.apply(ctx, { style: 'crystal', palette: 'pistachio' })
  check('清透水光默认开启折射', doc.body.dataset.lpRefract, 'on')
  ctx.runDispose()
  check('卸载后折射标清除', doc.body.dataset.lpRefract, undefined)
}

// --- 用例 4：refraction:true 强制给磨砂材质开折射 ---
{
  const ctx = makeCtx()
  exportsObj.apply(ctx, { style: 'frost', palette: 'pistachio', refraction: true })
  check('强制折射时磨砂材质也开', doc.body.dataset.lpRefract, 'on')
  ctx.runDispose()
}

// --- 用例 5：中文别名（材质 + 配色） ---
{
  const ctx = makeCtx()
  exportsObj.apply(ctx, { style: '清透', palette: '海盐', rebrand: true })
  check('中文别名 清透 -> crystal', doc.body.dataset.lpStyle, 'crystal')
  check('中文别名 海盐 -> mist', doc.body.dataset.lpPalette, 'mist')
  check('材质 A 的配色名跟着材质走', doc.title, '冰川海盐 · 液态玻璃')
  ctx.runDispose()
}

// --- 用例 6：非法值退回默认组合 ---
{
  const ctx = makeCtx()
  exportsObj.apply(ctx, { style: '不存在的材质', palette: '不存在的配色' })
  check('非法材质退回 crystal', doc.body.dataset.lpStyle, 'crystal')
  check('非法配色退回 pistachio', doc.body.dataset.lpPalette, 'pistachio')
  ctx.runDispose()
}

if (failures.length) {
  console.error('\n' + failures.length + ' 项失败：\n- ' + failures.join('\n- '))
  process.exit(1)
}
console.log('\n全部用例通过')
