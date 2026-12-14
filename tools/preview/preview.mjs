/**
 * 本地视觉预览（不进 npm 包，只给改皮的人用）
 * ----------------------------------------------------------------------------
 * 皮肤的外观问题（脏、散、发灰）在代码里看不出来，只有渲染出来才知道。
 * 这里用真实的 src/theme.css + src/palettes.mjs 拼一张 DSH 结构的最小仿真页，
 * 再把 src/refract.js 原样内联进去跑一遍（和线上同一份折射引擎），
 * 最后用 Edge/Chrome 无头截图，一次拿全「材质 × 配色 × 昼夜」的对照图。
 *
 * 用法：
 *   node tools/preview/preview.mjs                       # 2×3×昼夜 十二张，默认输出到 _verify/skin-preview
 *   node tools/preview/preview.mjs --out E:/tmp/x        # 指定输出目录
 *   node tools/preview/preview.mjs --style crystal       # 只出一种材质
 *   node tools/preview/preview.mjs --style frost --palette mist
 *   node tools/preview/preview.mjs --style crystal --no-refract
 *   node tools/preview/preview.mjs --style crystal --bezel 30 --scale 30   # 临时试折射参数
 *
 * 注意：
 *   1. 这是材质与配色对照夹具，不是像素级还原 DSH 布局。
 *   2. 夹具类名必须用 DSH 0.3.x 的真实形态 `hash_local`（如 an3WzG_composerSeat），
 *      裸写 _composerSeat_xxx 会让宏边界对不上，等于没验。
 *   3. 关键结构（_composerSeat / _card / _bubble / _pageBar ...）变了要同步这里。
 */

import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import { expandClassSelectors } from '../../src/class-selectors.mjs'
import { PALETTE_MARKER, buildPaletteCss } from '../../src/palette-css.mjs'
import { DEFAULT_PALETTE, DEFAULT_STYLE, PALETTE_ORDER, PALETTES, STYLE_ORDER } from '../../src/palettes.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const OUT = resolve(argValue('--out') || join(ROOT, '..', '_verify', 'skin-preview'))
const ONLY_STYLE = (argValue('--style') || '').toLowerCase()
const ONLY_PALETTE = (argValue('--palette') || '').toLowerCase()
const REFRACT_FORCED = process.argv.includes('--refract')
const REFRACT_OFF = process.argv.includes('--no-refract')
/** 默认把那层「/ 指令菜单」画出来——它是「工具栏胶囊误伤菜单行」的唯一现场；
   出仓库截图时用 --no-menu 关掉，免得每张图都顶着一个展开的菜单。 */
const MENU_ON = !process.argv.includes('--no-menu')

function argValue(flag) {
  const i = process.argv.indexOf(flag)
  return i !== -1 ? process.argv[i + 1] : null
}

function findBrowser() {
  const candidates = [
    process.env.LP_PREVIEW_BROWSER,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  ].filter(Boolean)
  for (const path of candidates) if (existsSync(path)) return path
  throw new Error('找不到 Edge/Chrome，可用 LP_PREVIEW_BROWSER 指定')
}

const themeSource = readFileSync(join(ROOT, 'src', 'theme.css'), 'utf8')
if (!themeSource.includes(PALETTE_MARKER)) {
  throw new Error('theme.css 缺少配色注入锚点：' + PALETTE_MARKER)
}

/** 调参旋钮：只影响预览，用来比较「模糊 vs 位移」哪个档位既看得出折光又不脏。 */
const REFRACT_BLUR = argValue('--blur')
const REFRACT_SCALE = argValue('--scale')
const REFRACT_BEZEL = argValue('--bezel')

let themeCss = expandClassSelectors(
  themeSource.replace(PALETTE_MARKER, `${buildPaletteCss(PALETTES, STYLE_ORDER)}\n\n${PALETTE_MARKER}`),
)
if (REFRACT_BLUR) {
  themeCss = themeCss.replace(/(--lp-glass-refract-filter:\s*[^;]*?blur\()[\d.]+px/g, `$1${REFRACT_BLUR}px`)
}

/** 折射引擎与 build.mjs 同一份：去掉 export 关键字后内联成普通脚本。 */
let refractScript = readFileSync(join(ROOT, 'src', 'refract.js'), 'utf8').replace(
  /export\s+(const|function)\s+/g,
  '$1 ',
)
if (REFRACT_SCALE) {
  refractScript = refractScript.replace(/setAttribute\('scale', '[^']*'\)/, `setAttribute('scale', '${REFRACT_SCALE}')`)
}
if (REFRACT_BEZEL) {
  refractScript = refractScript.replace(/makeDisplacementMap\(w, h, br, \d+\)/, `makeDisplacementMap(w, h, br, ${REFRACT_BEZEL})`)
}

/** 夹具自身的布局样式：只用宿主令牌，保证换配色时布局不变、颜色跟着走。 */
const LAYOUT_CSS = `
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; }
body {
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 14px;
  overflow: hidden;
}
.app { position: relative; z-index: 0; display: flex; height: 100%; }
.sidebar {
  width: 252px; flex: none; padding: 10px 10px 16px;
  background: var(--dsw-specific-sidebar-fill);
  border-right: 1px solid var(--dsw-alias-border-l1);
  display: flex; flex-direction: column; gap: 4px;
}
.brand { display: flex; align-items: center; gap: 8px; padding: 8px 8px 14px; font-weight: 700; color: var(--dsw-alias-label-primary); }
.brand i { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(135deg, var(--lp-primary), var(--lp-primary-border)); display: block; }
.brand-tag { font-size: 10px; border: 1px solid currentColor; border-radius: 4px; padding: 1px 4px; }
.newchat {
  margin: 0 0 10px; padding: 9px 12px; border-radius: 10px; text-align: center;
  border: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-card-fill);
}
.nav { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: 9px; color: var(--dsw-alias-label-secondary); }
.nav.active { color: var(--dsw-alias-label-primary); }
.nav .dot { width: 14px; height: 14px; border-radius: 4px; border: 1px solid currentColor; opacity: .8; }
.side-label { margin: 16px 10px 6px; font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.session { padding: 7px 10px; border-radius: 8px; font-size: 13px; color: var(--dsw-alias-label-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.session.sel { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.main { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; background: transparent; }
.pagebar {
  position: sticky; top: 0; z-index: 2; padding: 0 26px; height: 48px; display: flex; align-items: center; gap: 10px;
  color: var(--dsw-alias-label-secondary); font-size: 13px;
}
.pagebar[data-natural]::before { content: ""; position: absolute; inset: 0; z-index: -1; }
.header {
  flex: none; display: flex; align-items: center; gap: 10px; height: 44px;
  padding: 0 26px; color: var(--dsw-alias-label-secondary); font-size: 13px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3);
}
.header .grow { flex: 1; }
.header-trigger { height: 28px; padding: 0 8px; border-radius: 8px; border: 0; background: transparent; color: inherit; font: inherit; }
.scroll { flex: 1; overflow: hidden; padding: 0 26px 24px; }
.chat { max-width: 860px; margin: 0 auto; }
/* 真实界面里正文是从输入框底下滚过去的，不铺这段，折射就没东西可掰 */
.behind {
  position: absolute; left: 0; right: 0; bottom: 0; z-index: 1;
  padding: 0 26px 0; pointer-events: none;
}
.behind-inner { max-width: 860px; margin: 0 auto; color: var(--dsw-alias-label-primary); line-height: 1.9; font-size: 14px; }
.behind-inner .mono { font-family: Consolas, "Cascadia Mono", monospace; font-size: 12.5px; line-height: 1.7; }
.behind-inner .rule { height: 1px; background: var(--dsw-alias-border-l2); margin: 10px 0; }
.meta { font-size: 12px; color: var(--dsw-alias-label-tertiary); margin: 4px 0 14px; }
.bubble { margin: 4px 0 18px auto; width: fit-content; max-width: 74%; padding: 9px 13px; border-radius: 14px; line-height: 1.6; }
.md { line-height: 1.75; color: var(--dsw-alias-label-primary); }
.md h2 { font-size: 19px; margin: 22px 0 10px; }
.md p { margin: 10px 0; }
.md a { text-decoration: none; border-bottom: 1px solid color-mix(in srgb, currentColor 35%, transparent); }
.md table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13.5px; }
.md th, .md td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.md th { color: var(--dsw-alias-label-secondary); font-weight: 600; }
.md blockquote { margin: 14px 0; padding: 8px 14px; border-radius: 0 8px 8px 0; }
.md .md-code-block, .lp-compact .md-code-block { margin: 14px 0; overflow: hidden; }
.md .banner, .lp-compact .banner { display: flex; justify-content: space-between; padding: 7px 12px; font-size: 12px; color: var(--dsw-alias-label-tertiary); background: var(--dsw-alias-markdown-code-block-banner); }
.md pre, .lp-compact pre { margin: 0; padding: 12px 14px; font-family: Consolas, "Cascadia Mono", monospace; font-size: 12.5px; line-height: 1.6; overflow: hidden; }
/* composer 栈：任务队列条（QueueDock）在上、输入座位在下。
   任务条是 _composerSeat 的兄弟，不是卡片里的东西——夹具必须保留这层拓扑，
   否则「按座位范围给所有 button 上胶囊」这类越界会看不出来。 */
.composer-stack-x { position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; padding: 10px 26px 22px; }
.composer-seat-x { position: relative; }
.dock-x { max-width: 860px; margin: 0 auto -6px; padding: 0 6px; }
.dock-panel {
  position: relative; isolation: isolate; overflow: hidden;
  border-radius: 12px 12px 0 0; padding: 2px 0;
}
.dock-panel::before {
  content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit;
  background: var(--dsw-specific-menu);
  backdrop-filter: var(--lp-glass-filter);
}
.dock-panel::after {
  content: ""; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
  border: 0.5px solid var(--dsw-alias-border-l1); border-bottom: none;
}
.dock-header {
  box-sizing: border-box; width: 100%; height: 36px; padding: 4px 12px;
  display: flex; align-items: center; gap: 10px;
  border: none; border-radius: 12px; background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-primary); text-align: left; font: inherit;
}
.dock-header .lead { color: var(--dsw-alias-label-tertiary); flex: none; display: grid; place-items: center; }
.dock-header .count { flex: auto; font-size: 13px; font-weight: 500; line-height: 24px; }
.dock-header .chev { color: var(--dsw-alias-label-tertiary); }
.composer-card-x { max-width: 860px; margin: 0 auto; border-radius: 22px; padding: 14px 16px 10px; }
.composer-card-x { position: relative; }
.composer-card-x .ph { color: var(--dsw-alias-label-tertiary); font-size: 14px; padding: 2px 2px 16px; }
.ph-input {
  display: block; width: 100%; margin: 0 0 16px; padding: 2px; border: 0; outline: 0; resize: none;
  background: transparent; color: var(--dsw-alias-label-primary);
  font: inherit; line-height: 1.6; min-height: 44px;
}
.ph-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.composer-row { display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: var(--dsw-alias-label-secondary); }
.grow { flex: 1; }
.send { width: 30px; height: 30px; border-radius: 50%; border: none; font-size: 15px; }
/* 输入卡内小控件的真实形态（对齐 InputBar.module.css）：
   ._add 是 32px 圆形图标钮，._select 是 28px 高、带箭头底图的下拉，
   ._trigger 是模型选择触发器。三者都是按钮，皮肤靠 [class*="@composerSeat"] button 接管。 */
.rowbtn {
  display: inline-flex; align-items: center; gap: 5px; border: 0; cursor: pointer;
  font: inherit; color: inherit; background: transparent;
}
.rowbtn.add { width: 32px; height: 32px; border-radius: 999px; justify-content: center; }
.rowbtn.select {
  height: 28px; padding: 0 20px 0 8px; border-radius: 6px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M3 4.5L6 7.5L9 4.5' stroke='%2381858C' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 4px center;
}
.rowbtn.trigger { height: 28px; padding: 0 4px 0 8px; border-radius: 6px; gap: 4px; max-width: 360px; }
/* 触发器内部的真实结构（ModelSelect.module.css）：标签 + 推理档位 + 箭头，
   三个都是无底无边的纯文本块。夹具里必须保留这层嵌套，否则选择器「少写一个
   下划线」这类误伤（[class*="@trigger"] 顺带命中 _triggerLabel）在预览里看不出来。 */
.trigger-label, .trigger-effort { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.trigger-effort { flex-shrink: 1000; color: var(--dsw-alias-label-caption); }
.chev { flex: none; color: var(--dsw-alias-label-caption); font-size: 11px; }
/* 「回到底部」悬浮圆钮（ChatView .toBottom）：34px，压在输入卡上方 16px。 */
.to-bottom-x {
  position: absolute; right: 26px; bottom: 150px; z-index: 3;
  width: 34px; height: 34px; border: 0; border-radius: 999px; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  color: var(--dsw-alias-label-primary);
}

/* —— 浮层：拓扑照 MenuSurface ——
   外壳带 .surface（定位 + 原生 elevation 描边变量），直接子层 .material 吃
   --dsw-menu-surface-fill / --dsw-menu-backdrop-filter，行是 button.item。
   两个变体分别对应 0.3.x 里皮肤按 role 抓会脱靶的两种真实形态：
     「/」指令（MenuView）：外壳没有 role，role="listbox" 在内层 .viewport 上；
     模型选择（ModelSelect）：钻进模型/档位列表后外壳 role="group"，内层 .groups 才是 role="menu"。 */
.lp-overlay-anchor { position: absolute; inset: 0; pointer-events: none; }
.lp-menu {
  position: absolute; left: 0; bottom: calc(100% + 4px); z-index: 100;
  width: 276px; padding: 4px; display: flex; flex-direction: column;
  border-radius: 14px; isolation: isolate; pointer-events: auto;
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: 0 12px 32px rgba(16, 30, 34, 0.18);
}
.lp-menu.right { left: auto; right: 0; width: 248px; }
.lp-menu-material {
  position: absolute; inset: 0; z-index: -1; border-radius: inherit;
  /* 兜底值就是 DSH 原生值，改前基线才不会因为变量缺失而「变透明」 */
  background: var(--dsw-menu-surface-fill, rgba(252, 253, 254, 0.7));
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(40px) saturate(150%));
}
.lp-menu-viewport,
.lp-menu-groups { display: flex; flex-direction: column; min-height: 0; }
.lp-menu-item {
  display: flex; align-items: center; gap: 8px; width: 100%;
  min-height: 34px; padding: 6px 8px; border: none; border-radius: 8px;
  background: transparent; cursor: pointer; font: inherit; font-size: 13px;
  line-height: 20px; color: var(--dsw-alias-label-primary); text-align: left;
}
.lp-menu-item.active { background: var(--dsw-alias-interactive-bg-hover); }
.lp-menu-item .alias { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.lp-menu-heading {
  padding: 4px 7px 2px; color: var(--dsw-alias-label-tertiary);
  font-size: 11px; line-height: 16px; font-weight: 500;
}

/* 分组吸顶条：只有吸住时才有底（宿主 .heading[data-stuck]） */
.lp-group-heading {
  position: sticky; top: 0; z-index: 1; padding: 4px 7px 2px;
  color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; font-weight: 500;
}
.lp-group-heading[data-stuck] { background: var(--dsw-alias-menu-group-header-fill); }

/* —— 思考过程：宿主结构是 AssistantMarkdown 的 .body > .reasoning ——
   容器原生完全透明、直接落在画布上；折叠时定高 24px，展开后标题条吸顶且自己铺画布色。 */
.lp-msg-body { display: flex; flex-direction: column; gap: 16px; }
.lp-reasoning { display: flex; flex-direction: column; }
.lp-reasoning-head {
  position: sticky; top: 0; z-index: 1; height: 24px;
  display: flex; align-items: center; gap: 6px;
  background: var(--dsw-alias-bg-base);
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 20px; color: var(--dsw-alias-label-secondary);
}
.lp-reasoning-head .sep {
  width: 2px; height: 2px; margin: 0 8px; border-radius: 1px;
  background: var(--dsw-alias-label-caption);
}
.lp-think-body { padding: 4px 0 4px 22px; min-width: 0; }

/* —— 用量条：TurnUsagePanel 里那个同名的 .reasoning 标签（xXe6ja_reasoning）—— */
.lp-usage { display: flex; align-items: center; gap: 14px; margin: 0 0 12px; font-size: 12px; color: var(--dsw-alias-label-tertiary); }

/* —— 思考正文（.compact）：宿主自己会把它降成 13px 灰字、pre 继承字色 —— */
.lp-compact { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-tertiary); }
.lp-compact :not(pre) > code {
  background: transparent; border: 0; padding: 0 3px; border-radius: 4px;
  font-family: Consolas, "Cascadia Mono", monospace;
}
.lp-compact pre,
.lp-compact pre :is(code, span) { color: inherit !important; }
`

/** DSH 0.3.x 的真实类名形态：hash_local（局部名在末尾）。 */
const CLS = {
  seat: 'an3WzG_composerSeat',
  card: 'eYAgfq_card',
  row: '8CMxZG_row',
  add: 'q1w2er_add',
  select: 'hH8x2_select',
  trigger: 'BI5uFG_trigger',
  triggerLabel: 'BI5uFG_triggerLabel',
  triggerEffort: 'BI5uFG_triggerEffort',
  primary: 'GRgSLq_primary',
  bubble: 'rhSLKq_bubble',
  pageBar: 'V7pFBG_pageBar',
  panelEntry: 'wtg9ga_panelEntryActive',
  toBottom: 'V4vHZW_toBottom',
  overlayAnchor: 'pQ7mK_overlayAnchor',
  compact: 'Mk9cZa_compact',
  surface: 'Sb7fQa_surface',
  material: 'Sb7fQa_material',
  body: 'xMeOpW_body',
  reasoning: 'xMeOpW_reasoning',
  usageReasoning: 'xXe6ja_reasoning',
  headerActions: 'an3WzG_headerActions',
  headerUtilities: 'an3WzG_headerUtilities',
  dock: 'F07MqG_dock',
  dockPanel: 'F07MqG_panel',
  dockHeader: 'F07MqG_header',
}

const shots = []
for (const style of ONLY_STYLE ? [ONLY_STYLE] : STYLE_ORDER) {
  if (!PALETTES[style]) throw new Error(`--style 没有匹配到材质：${ONLY_STYLE}`)
  for (const paletteId of ONLY_PALETTE ? [ONLY_PALETTE] : PALETTE_ORDER) {
    if (!PALETTES[style][paletteId]) throw new Error(`--palette 没有匹配到配色：${ONLY_PALETTE}`)
    for (const dark of [false, true]) shots.push({ style, paletteId, dark, focus: false })
    shots.push({ style, paletteId, dark: false, focus: true })
    shots.push({ style, paletteId, dark: true, focus: true })
  }
}

function refractOn(style) {
  if (REFRACT_OFF) return false
  if (REFRACT_FORCED) return true
  return style === DEFAULT_STYLE
}

function markup({ dark, style, paletteId, focus }) {
  const refract = refractOn(style)
  const attrs = [
    'data-dsh-style-liquid-pistachio',
    `data-lp-style="${style}"`,
    `data-lp-palette="${paletteId}"`,
    dark ? 'data-ds-dark-theme' : '',
    refract ? 'data-lp-refract="on"' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>preview</title>
<style>${LAYOUT_CSS}</style>
<style>${themeCss}</style>
</head>
<body ${attrs}>
<div class="app">
  <aside class="sidebar">
    <div class="brand"><i></i><span>deepseek</span><span class="brand-tag">HARNESS</span></div>
    <div class="newchat">＋ 新会话</div>
    <div class="nav"><span class="dot"></span>插件</div>
    <div class="nav"><span class="dot"></span>自动化任务</div>
    <div class="nav active ${CLS.panelEntry}"><span class="dot"></span>技能</div>
    <div class="nav"><span class="dot"></span>知识库</div>
    <div class="side-label">工作区</div>
    <div class="session sel">创建文件并输出 Markdown …</div>
    <div class="session">新建文件读写与格式输出</div>
    <div class="session">液态玻璃皮肤插件发布审查</div>
    <div class="session">dsh 插件社区在哪里</div>
  </aside>
  <div class="main">
    <div class="pagebar ${CLS.pageBar}" data-natural><span>技能</span><span style="opacity:.6">·</span><span>3 个会话</span></div>
    <div class="header">
      <span>液态玻璃皮肤插件发布审查</span>
      <span class="grow"></span>
      <span class="${CLS.headerActions}"><button class="header-trigger ${CLS.trigger}">DeepSeek V4.1 Flash</button></span>
      <span class="${CLS.headerUtilities}"><button class="header-trigger">⋯</button></span>
    </div>
    <div class="scroll"><div class="chat">
      <div class="meta">已完成，用时 20 秒 ⌄</div>
      <div class="lp-usage"><span>21 tok/s</span><span>上下文 38%</span><span class="${CLS.usageReasoning}">推理 1.2k</span></div>
      <div class="lp-msg-body ${CLS.body}">
        <p class="md">已完成。在 <code>demo-a.txt</code> 里写入三行并读回，内容与写入结果完全一致；随后用 <a href="#">Get-ChildItem</a> 列目录，当前目录下只有这一个文件。</p>
        <div class="lp-reasoning ${CLS.reasoning}" data-expanded>
          <div class="lp-reasoning-head"><span>∧</span><span>思考</span><span class="sep"></span><span>已思考 12 秒</span></div>
          <div class="lp-think-body lp-compact ${CLS.compact}">
            <p>先把 <code>P_gen</code> 与 <code>N</code> 卡对齐，再核对 <code>S_neck</code> 的量级是否合理。</p>
            <div class="md-code-block"><div><div class="banner" data-code-block-banner><span>代码块</span><span>⧉</span></div></div><div data-code-block-content><pre><code>gen = pool["P_gen*"]
assert gen is not None</code></pre></div></div>
          </div>
        </div>
        <div class="md">
          <h2>写入后读回的内容</h2>
          <table><thead><tr><th>行号</th><th>内容</th><th>字节</th></tr></thead>
          <tbody><tr><td>1</td><td>第一行：这是 demo-a.txt 的第一行。</td><td>117（全文件）</td></tr>
          <tr><td>2</td><td>第二行：测试写入与读回是否一致。</td><td>—</td></tr></tbody></table>
          <div class="md-code-block"><div><div class="banner" data-code-block-banner><span>代码块</span><span>⧉</span></div></div><div data-code-block-content><pre><code>Mode   LastWriteTime        Length Name
----   -------------        ------ ----
-a---  2026/12/3 11:09:37    117 demo-a.txt</code></pre></div></div>
          <blockquote>写入与读回各走一次文件系统，三行文本、总长 117 字节，没有 BOM 差异。</blockquote>
        </div>
      </div>
      <div class="bubble ${CLS.bubble}" data-bubble>把刚才那段脚本再精简一点，别用 -Force。</div>
    </div></div>
    <div class="behind"><div class="behind-inner">
      <p>写入完成后我又核了一遍目录，确认只有这一个文件，没有多出来的临时件。</p>
      <div class="mono">Mode&nbsp;&nbsp; LastWriteTime&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Length Name<br>-a---&nbsp;&nbsp; 2026/12/3 11:09:37&nbsp;&nbsp; 117 demo-a.txt<br>-a---&nbsp;&nbsp; 2026/12/3 11:10:02&nbsp;&nbsp;&nbsp; 88 demo-b.txt</div>
      <div class="rule"></div>
      <p>如果输入框的玻璃是真的，这段字在它边缘应该被掰弯、并且化开：<code>demo-a.txt</code> 与 <a href="#">Get-ChildItem</a> 的颜色也该透上来。</p>
    </div></div>
    <button class="to-bottom-x ${CLS.toBottom}" aria-label="回到底部">↓</button>
    <div class="composer-stack-x">
      <div class="dock-x ${CLS.dock}">
        <div class="dock-panel ${CLS.dockPanel}">
          <button class="dock-header ${CLS.dockHeader}">
            <span class="lead">▤</span>
            <span class="count">任务　1 进行中 · 8 待处理</span>
            <span class="chev">⌃</span>
          </button>
        </div>
      </div>
      <div class="composer-seat-x ${CLS.seat}" data-composer-seat>
        <div class="composer-card-x ${CLS.card}" data-composer-card>
        ${MENU_ON ? `<div class="lp-overlay-anchor ${CLS.overlayAnchor}" data-composer-overlay>
          <div class="lp-menu ${CLS.surface}">
            <div class="lp-menu-material ${CLS.material}"></div>
            <div class="lp-menu-viewport" role="listbox">
              <div class="lp-menu-heading">指令</div>
              <button class="lp-menu-item active" type="button"><span>◈</span><span>新建文件</span><span class="alias">/new</span></button>
              <button class="lp-menu-item" type="button"><span>◈</span><span>读取文件</span><span class="alias">/read</span></button>
              <button class="lp-menu-item" type="button"><span>◈</span><span>运行命令</span><span class="alias">/run</span></button>
            </div>
          </div>
          <div class="lp-menu right ${CLS.surface}" role="group">
            <div class="lp-menu-material ${CLS.material}"></div>
            <div class="lp-menu-groups" role="menu">
              <div class="lp-menu-heading">模型</div>
              <button class="lp-menu-item active" role="menuitemradio" aria-checked="true" type="button"><span>◈</span><span>DeepSeek V4.1 Flash</span></button>
              <button class="lp-menu-item" role="menuitemradio" aria-checked="false" type="button"><span>◈</span><span>DeepSeek V4.1</span></button>
              <div class="lp-group-heading" data-stuck>推理档位</div>
              <button class="lp-menu-item" role="menuitemradio" aria-checked="false" type="button"><span>◈</span><span>High</span><span class="alias">默认</span></button>
            </div>
          </div>
        </div>` : ''}
        ${
          focus
            ? '<textarea class="ph-input" autofocus placeholder="发消息或创建任务，/ 调用指令，@ 文件或对话"></textarea>'
            : '<div class="ph">发消息或创建任务，/ 调用指令，@ 文件或对话</div>'
        }
          <div class="composer-row ${CLS.row}"><button class="rowbtn add ${CLS.add}">＋</button><button class="rowbtn select ${CLS.select}">⊙ 完全权限</button><span class="grow"></span><button class="rowbtn trigger ${CLS.trigger}"><span class="trigger-label ${CLS.triggerLabel}">DeepSeek V4.1 Flash</span><span class="trigger-effort ${CLS.triggerEffort}">High</span><span class="chev">⌄</span></button><button class="send ${CLS.primary}">↑</button></div>
        </div>
      </div>
    </div>
  </div>
</div>
<script>${refractScript}
${
  refract
    ? 'document.body.dataset.lpRefract = "on";\nmountLiquidRefraction();'
    : '/* 当前材质默认不挂折射引擎 */'
}
</script>
</body></html>`
}

mkdirSync(OUT, { recursive: true })
const browser = findBrowser()
const results = []

/**
 * Windows 上 msedge.exe 会立刻返回、把实际渲染交给浏览器进程，
 * 所以不能等退出码，只能等截图文件落盘（并且尺寸稳定下来）。
 */
async function shoot(htmlPath, pngPath, profile) {
  if (existsSync(pngPath)) rmSync(pngPath, { force: true })
  const child = spawn(
    browser,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--force-device-scale-factor=1',
      '--window-size=1600,1000',
      '--virtual-time-budget=2500',
      `--user-data-dir=${profile}`,
      `--screenshot=${pngPath}`,
      'file:///' + htmlPath.replace(/\\/g, '/'),
    ],
    { stdio: 'ignore', windowsHide: true },
  )

  const deadline = Date.now() + 25_000
  let lastSize = -1
  let stable = 0
  while (Date.now() < deadline) {
    if (existsSync(pngPath)) {
      const size = statSync(pngPath).size
      stable = size === lastSize && size > 0 ? stable + 1 : 0
      lastSize = size
      if (stable >= 2) break
    }
    await delay(150)
  }
  child.kill()
  return existsSync(pngPath)
}

for (const shot of shots) {
  const name = `${shot.style}-${shot.paletteId}-${shot.dark ? 'dark' : 'light'}${shot.focus ? '-focus' : ''}`
  const file = join(OUT, `${name}.html`)
  const png = join(OUT, `${name}.png`)
  const profile = join(OUT, `.profile-${name}`)
  writeFileSync(file, markup(shot), 'utf8')
  const ok = await shoot(file, png, profile)
  results.push({ name, png: ok ? png : null })
}

for (const r of results) console.log(`${r.png ? 'OK  ' : 'FAIL'}  ${r.name}  ${r.png || ''}`)
if (results.some((r) => !r.png)) process.exit(1)
