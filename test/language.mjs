// 语言回归测试：DSH 静态页固定 <html lang="en">，真正的界面语言由 locale 服务稍后改写。
// 插件若在模块初始化时算一次语言，中文界面也会永久显示英文（v1.3.x 的真实 bug）。
// 这里用极简 React + DOM 桩真跑一次配置区渲染，锁住三条路径：
//   1. locale 服务 active=zh，即使 <html lang> 还是 en，也必须渲染中文
//   2. 没有 locale 服务时，<html lang> 改写成 zh-CN 后要跟着变中文
//   3. locale 服务 active=en 时渲染英文（不能反向把英文用户锁成中文）

const failures = []
function check(name, actual, expected) {
  const ok = actual === expected
  if (!ok) failures.push(`${name}: 期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`)
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} -> ${JSON.stringify(actual)}`)
}
function checkIncludes(name, haystack, needle) {
  const ok = haystack.indexOf(needle) !== -1
  if (!ok) failures.push(`${name}: 期望包含 ${JSON.stringify(needle)}，实际 ${JSON.stringify(haystack)}`)
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} -> ${ok ? '包含 ' + needle : JSON.stringify(haystack)}`)
}

/** 最小 React：useState 用模块级槽位保存，useEffect 在渲染后统一执行。 */
function makeReact() {
  const states = []
  const effects = []
  let cursor = 0
  const react = {
    createElement(type, props) {
      const children = Array.prototype.slice.call(arguments, 2)
      return { type, props: props || {}, children }
    },
    useState(initial) {
      const index = cursor
      cursor += 1
      if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial
      return [
        states[index],
        function set(next) {
          states[index] = typeof next === 'function' ? next(states[index]) : next
        },
      ]
    },
    useEffect(fn) {
      effects.push(fn)
    },
  }
  return {
    react,
    begin() {
      cursor = 0
      effects.length = 0
    },
    flush() {
      const pending = effects.splice(0)
      pending.forEach((fn) => fn && fn())
    },
  }
}

function makeDocument(lang) {
  const headChildren = []
  const doc = {
    title: 'DSH',
    documentElement: { lang },
    body: { dataset: {}, appendChild: (n) => n, append: (n) => n },
    head: { appendChild: (n) => (headChildren.push(n), n), append: (n) => (headChildren.push(n), n) },
    createElement(tag) {
      return { tagName: tag.toUpperCase(), dataset: {}, style: {}, textContent: '', remove() {} }
    },
    querySelector: () => null,
    querySelectorAll: () => [],
  }
  return { doc, headChildren }
}

const observers = []
class MutationObserverStub {
  constructor(cb) {
    this.cb = cb
    observers.push(this)
  }
  observe() {}
  disconnect() {}
}

let moduleSeq = 0

/** 装一遍插件，返回渲染组件与当前文本的工具。 */
async function boot(options) {
  const htmlLang = options.htmlLang
  const localeActive = options.localeActive
  const { doc } = makeDocument(htmlLang)
  const listeners = {}
  let capturedDef = null
  let capturedComponent = null
  let capturedScope = null

  globalThis.document = doc
  globalThis.HTMLElement = class HTMLElementStub {}
  globalThis.MutationObserver = MutationObserverStub
  globalThis.window = {
    __ModuleLoader__: {
      load(def) {
        capturedDef = def
      },
    },
    addEventListener(type, fn) {
      listeners[type] = fn
    },
    removeEventListener(type) {
      delete listeners[type]
    },
  }
  Object.defineProperty(globalThis, 'navigator', {
    value: { language: 'zh-CN', userAgent: 'node-test' },
    configurable: true,
    writable: true,
  })
  observers.length = 0

  moduleSeq += 1
  await import('../lib/client.js?case=' + moduleSeq)
  if (!capturedDef) throw new Error('客户端没有注册到 __ModuleLoader__')

  const harness = makeReact()
  const scope = {
    getSnapshot: () => ({ status: 'ready', value: { style: 'crystal', palette: 'pistachio' }, revision: 0 }),
    subscribe: () => () => {},
    mutate: () => Promise.resolve(),
    set: () => Promise.resolve(),
  }
  capturedScope = scope
  const exportsObj = capturedDef.factory((id) => {
    if (id !== 'react') throw new Error('未预期的 require: ' + id)
    return harness.react
  })

  const ctx = {
    locale: localeActive
      ? { getLocale: () => ({ active: localeActive }), subscribe: () => () => {} }
      : undefined,
    effect(fn) {
      fn()
    },
    configForms: {
      get: () => scope,
      whileServed: (ids, register) => register(),
    },
    slots: {
      inject: (name, register) => register(),
      register: (spec, component) => {
        capturedComponent = component
        return () => {}
      },
    },
  }

  exportsObj.apply(ctx, { style: 'crystal', palette: 'pistachio', rebrand: false })
  if (!capturedComponent) throw new Error('配置区组件没有注册')

  function collectText(node, acc) {
    if (node == null || node === false) return acc
    if (typeof node === 'string' || typeof node === 'number') {
      acc.push(String(node))
      return acc
    }
    if (Array.isArray(node)) {
      node.forEach((child) => collectText(child, acc))
      return acc
    }
    if (typeof node.type === 'function') {
      collectText(node.type(node.props), acc)
      return acc
    }
    node.children.forEach((child) => collectText(child, acc))
    return acc
  }

  function render() {
    harness.begin()
    const text = collectText(capturedComponent({}), [])
    harness.flush()
    return text.join(' | ')
  }

  return {
    doc,
    scope: capturedScope,
    render,
    setHtmlLang(next) {
      doc.documentElement.lang = next
      observers.forEach((o) => o.cb([]))
      if (listeners.languagechange) listeners.languagechange()
    },
  }
}

// --- 用例 1：locale 服务说中文，静态页仍写着 en（线上真实时序）---
{
  const app = await boot({ htmlLang: 'en', localeActive: 'zh' })
  const text = app.render()
  checkIncludes('locale=zh 时材质标题中文', text, '材质')
  checkIncludes('locale=zh 时配色标题中文', text, '配色')
  checkIncludes('locale=zh 时材质名中文', text, '清透水光')
  checkIncludes('locale=zh 时青瓷水光文案中文', text, '青瓷水光')
  checkIncludes('locale=zh 时雾樱水晶文案中文', text, '雾樱水晶')
  check('locale=zh 时不出英文名', text.indexOf('Porcelain Mint'), -1)
}

// --- 用例 2：没有 locale 服务（老版本 DSH），<html lang> 稍后才被改写成 zh-CN ---
{
  const app = await boot({ htmlLang: 'en', localeActive: undefined })
  const first = app.render()
  checkIncludes('改写前先按文档语言渲染英文', first, 'Material')
  app.setHtmlLang('zh-CN')
  const after = app.render()
  checkIncludes('lang 改变后重渲染成中文', after, '配色')
  checkIncludes('lang 改变后配色名也中文', after, '冰川海盐')
}

// --- 用例 3：英文界面必须保持英文 ---
{
  const app = await boot({ htmlLang: 'en', localeActive: 'en' })
  const text = app.render()
  checkIncludes('locale=en 时标题英文', text, 'Material')
  checkIncludes('locale=en 时配色名英文', text, 'Porcelain Mint')
  check('locale=en 时不给中文名', text.indexOf('青瓷水光'), -1)
}

if (failures.length) {
  console.error('\n' + failures.length + ' 项失败：\n- ' + failures.join('\n- '))
  process.exit(1)
}
console.log('\n语言用例全部通过')
