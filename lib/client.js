window.__ModuleLoader__.load({
  id: "dsh-skin-liquid-pistachio",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const react = require("react");
    const h = react.createElement;

    const THEME_CSS = "/* ============================================================================\n * 液态玻璃 · 双材质皮肤\n * 材质 A 清透水光（Liquid Crystal，默认） × 材质 B 奶油磨砂（Soft Macaron Frost）\n * A：青瓷水光 / 冰川海盐 / 雾樱水晶    B：燕麦开心果 / 海盐雾蓝 / 奶樱芋泥\n * ----------------------------------------------------------------------------\n * 结构：\n *   1. 画布基座 + 派生令牌（浅色）          2. 深色差异\n *   3. 材质 B 覆盖层                        4. DSH 原生颜色令牌全表映射\n *   5. 氛围画布                             6. 玻璃组件族\n *   7. 正文伴生（气泡/代码/行内代码/引用/滚动条）\n *   8. 插件页配置区                         9. 悬浮提示与品牌\n *   10. 无障碍降级（配色块注入锚点在此之上）\n *\n * 两条硬纪律（改之前先读）：\n *   a) 选择器：CSS Module 类名一律走 `:is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"])` 宏，由\n *      src/class-selectors.mjs 展开成整词三选一。DSH 0.3.x 的类名是\n *      `an3WzG_card`（局部名在末尾），0.2.x 是 `_card_ee5_8`（局部名在开头），\n *      手写 `[class*=\"_card_\"]` 在新版上一条都不命中。\n *   b) 材质只改「材质层」变量（--lp-mat-*）：组件规则只消费这一层，\n *      两套材质共用同一套骨架，不各自复制一遍规则。\n *\n * 布局红线：\n *   - 绝不给侧边栏 / 主框架 / 对话 .header 这类祖先加 backdrop-filter：\n *     会产生 containing block，把侧栏折叠键之类 position: fixed 的按钮钉歪；\n *     而且这些壳子下面本来就只铺 --dsw-alias-bg-base，模糊出来是一层假的雾。\n *   - --dsw-alias-bg-layer-1 保持不透明实体色：sticky 吸顶条与抽屉靠它挡正文。\n *   - 不动结构令牌（圆角/字号/字重/间距/焦点环/遮罩）。\n *   - 氛围层 z-index:1，顶部 44px 用 mask 渐隐，避开 Windows Electron 原生三键。\n * ============================================================================ */\n\n/* --- 1. 画布基座 + 派生令牌（浅色） --- */\nbody[data-dsh-style-liquid-pistachio] {\n  color: var(--lp-text-primary);\n  background-color: var(--lp-bg-base);\n\n  /* 由主色派生的装饰令牌：三套色相只换 --lp-primary，这一组自动跟随。 */\n  --lp-primary-soft: color-mix(in srgb, var(--lp-primary) 12%, #ffffff);\n  --lp-primary-soft-hover: color-mix(in srgb, var(--lp-primary) 19%, #ffffff);\n  --lp-primary-border: color-mix(in srgb, var(--lp-primary) 44%, #ffffff);\n  --lp-bg-hover: color-mix(in srgb, var(--lp-primary) 8%, transparent);\n  --lp-bg-active: color-mix(in srgb, var(--lp-primary) 13%, transparent);\n  --lp-bg-hover-danger: color-mix(in srgb, var(--lp-danger) 10%, transparent);\n  --lp-card-stroke: color-mix(in srgb, var(--lp-primary) 14%, transparent);\n  --lp-scroll-thumb: color-mix(in srgb, var(--lp-primary) 26%, transparent);\n  --lp-scroll-thumb-hover: color-mix(in srgb, var(--lp-primary) 44%, transparent);\n  --lp-diff-add-bg: color-mix(in srgb, var(--lp-success) 12%, transparent);\n  --lp-diff-del-bg: color-mix(in srgb, var(--lp-danger) 11%, transparent);\n\n  /* 用户气泡：比画布深半阶的单色块，不做双色斜向渐变 */\n  --lp-bubble-bg: color-mix(in srgb, var(--lp-primary) 8%, var(--lp-bg-1));\n  --lp-bubble-highlight: color-mix(in srgb, var(--lp-primary) 13%, var(--lp-bg-1));\n\n  /* 主操作按钮：窄色相跨度的柔釉渐变 + 弱内高光 */\n  --lp-btn-grad-a: color-mix(in srgb, var(--lp-primary) 78%, #ffffff);\n  --lp-btn-grad-b: var(--lp-primary);\n  --lp-btn-grad-c: color-mix(in srgb, var(--lp-primary) 88%, #ffffff);\n  /* 主钮字色：浅色下白字压深釉；深色下主色是粉彩/奶绿，白字会发飘，改压深炭。 */\n  --lp-btn-label: #ffffff;\n\n  /* 正文伴生 */\n  --lp-code-banner: color-mix(in srgb, var(--lp-primary) 5%, transparent);\n  --lp-inline-code-bg: color-mix(in srgb, var(--lp-primary) 8%, #ffffff);\n  --lp-inline-code-border: color-mix(in srgb, var(--lp-primary) 16%, transparent);\n  --lp-inline-code-text: color-mix(in srgb, var(--lp-primary) 58%, var(--lp-text-primary));\n\n  /* 折射档位用的滤镜（url 由 refract.js 动态生成） */\n  /* 折射档位：位移幅度与折射带沿用 1.3 的 26 / 22（见 refract.js），这里只把奶白和雾化调薄。\n     对照组实测：奶白 0.68 + 4px 时底下文字只剩一团灰影；0.46 + 1.6px 才看得清\n     「字被玻璃掰歪」这件事本身，同时输入文字仍然压在它上面、不被抢读。 */\n  --lp-glass-refract-filter: url(#dsh-liquid-pistachio-refract) blur(1.6px) saturate(132%);\n\n  /* --- 材质层 A：清透水光（默认） ---\n     无色冰透：底色只允许白/炭，颜色交给背后的画布透上来。\n     锐利 1px 镜面高光边（rim light）+ 中性冷影，靠景深而不是靠上色撑高级感。 */\n  --lp-mat-filter: var(--lp-glass-filter);\n  --lp-mat-filter-strong: var(--lp-glass-filter-strong);\n  --lp-mat-card-fill: var(--lp-glass-surface);\n  --lp-mat-card-sheen: linear-gradient(\n    180deg,\n    rgba(255, 255, 255, 0.16) 0%,\n    rgba(255, 255, 255, 0.03) 38%,\n    transparent 64%\n  );\n  --lp-mat-card-edge: rgba(255, 255, 255, 0.72);\n  --lp-mat-card-rim: rgba(255, 255, 255, 0.96);\n  --lp-mat-card-inner: transparent;\n  --lp-mat-shadow-ambient: 0 18px 40px rgba(17, 30, 36, 0.12);\n  --lp-mat-shadow-near: 0 1px 3px rgba(17, 30, 36, 0.10);\n  --lp-mat-focus-edge: color-mix(in srgb, var(--lp-primary) 34%, #ffffff);\n  --lp-mat-focus-rim: rgba(255, 255, 255, 0.96);\n  --lp-mat-focus-halo: color-mix(in srgb, var(--lp-primary) 10%, transparent);\n  /* 焦点光晕的环宽：浅色比深色多 1px，让「柔光扩张」先于「描边」被看见。 */\n  --lp-mat-focus-ring: 5px;\n\n  --lp-mat-chip-fill: var(--lp-milk-chip);\n  --lp-mat-chip-hover: var(--lp-milk-chip-hover);\n  /* 卡内控件在白色卡面上是「白上白」，光靠 fill 看不出来，必须给一圈中性细线定形；\n     这也是 A 方案里「大框是玻璃、小钮也必须是玻璃件」的关键一笔。 */\n  --lp-mat-chip-ring: rgba(17, 30, 36, 0.10);\n  --lp-mat-chip-sheen: rgba(255, 255, 255, 0.92);\n\n  /* 主操作按钮的「柔釉」参数：A 方案不做果冻镜面，内高光压到 0.20，\n     落影收成中性冷影，饱和感只留给主色本身。 */\n  --lp-mat-btn-inner: rgba(255, 255, 255, 0.20);\n  --lp-mat-btn-edge: rgba(255, 255, 255, 0.36);\n  --lp-mat-btn-shadow: 0 4px 12px rgba(17, 30, 36, 0.16);\n\n  --lp-mat-panel-edge: var(--lp-glass-hairline);\n  --lp-mat-panel-rim: rgba(255, 255, 255, 0.66);\n  /* 浮层菜单底：由当前配色的 bg-1 派生，不是冷白。\n     不复用 --lp-glass-overlay——那是 250~255 的近白，压在带色相的画布上就是一块白板。\n     这层能压到 70% 靠的是 6.2 的改动：输入卡的模糊/折射挪去了 ::before，卡片不再是\n     backdrop root，菜单 .material 才真的模糊得到卡外的正文。 */\n  --lp-mat-menu-fill: color-mix(in srgb, var(--lp-bg-1) 70%, transparent);\n\n  --lp-mat-code-bg: linear-gradient(180deg, rgba(255, 255, 255, 0.74) 0%, rgba(250, 253, 253, 0.52) 100%);\n  --lp-mat-code-edge: color-mix(in srgb, var(--lp-primary) 12%, transparent);\n\n  --lp-mat-bubble-edge: color-mix(in srgb, var(--lp-primary) 14%, transparent);\n  --lp-mat-bubble-sheen: rgba(255, 255, 255, 0.86);\n\n  --lp-mat-bar-bg: linear-gradient(\n    to bottom,\n    color-mix(in srgb, var(--lp-bg-base) 90%, transparent) 0%,\n    color-mix(in srgb, var(--lp-bg-base) 64%, transparent) 74%,\n    transparent 100%\n  );\n  --lp-mat-bar-line: color-mix(in srgb, var(--lp-primary) 9%, transparent);\n\n  --lp-mat-to-bottom-bg: rgba(255, 255, 255, 0.60);\n  --lp-mat-to-bottom-edge: rgba(255, 255, 255, 0.88);\n  --lp-mat-to-bottom-shadow: 0 10px 24px rgba(17, 30, 36, 0.16);\n\n  /* 画布：左上主光 + 右下邻近光两团（≤30° 夹角），外加一层 155deg 单色相底色，\n     让整屏只有一个光照方向；右上/左下留白呼吸。 */\n  --lp-mat-canvas:\n    radial-gradient(60% 48% at 8% 16%, var(--lp-haze-a) 0%, transparent 62%),\n    radial-gradient(48% 38% at 100% 106%, var(--lp-haze-b) 0%, transparent 58%),\n    linear-gradient(\n      155deg,\n      color-mix(in srgb, var(--lp-primary) 2.5%, transparent) 0%,\n      transparent 46%,\n      color-mix(in srgb, var(--lp-accent) 2%, transparent) 100%\n    );\n}\n\n/* --- 2. 深色差异（丝绒炭 + 几乎隐形的冷光 + 1px 银白玻璃描边） --- */\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme] {\n  color: var(--lp-text-primary);\n  background-color: var(--lp-bg-base);\n\n  --lp-primary-soft: color-mix(in srgb, var(--lp-primary) 18%, transparent);\n  --lp-primary-soft-hover: color-mix(in srgb, var(--lp-primary) 26%, transparent);\n  --lp-primary-border: color-mix(in srgb, var(--lp-primary) 40%, transparent);\n  --lp-bg-hover: color-mix(in srgb, var(--lp-primary) 12%, transparent);\n  --lp-bg-active: color-mix(in srgb, var(--lp-primary) 20%, transparent);\n  --lp-bg-hover-danger: color-mix(in srgb, var(--lp-danger) 16%, transparent);\n  --lp-card-stroke: color-mix(in srgb, var(--lp-primary) 20%, transparent);\n  --lp-scroll-thumb: color-mix(in srgb, var(--lp-primary) 26%, transparent);\n  --lp-scroll-thumb-hover: color-mix(in srgb, var(--lp-primary) 44%, transparent);\n  --lp-diff-add-bg: color-mix(in srgb, var(--lp-success) 15%, transparent);\n  --lp-diff-del-bg: color-mix(in srgb, var(--lp-danger) 16%, transparent);\n\n  --lp-bubble-bg: color-mix(in srgb, var(--lp-primary) 14%, var(--lp-bg-2));\n  --lp-bubble-highlight: color-mix(in srgb, var(--lp-primary) 20%, var(--lp-bg-2));\n\n  --lp-btn-grad-a: color-mix(in srgb, var(--lp-primary) 76%, #101815);\n  --lp-btn-grad-b: var(--lp-primary);\n  --lp-btn-grad-c: color-mix(in srgb, var(--lp-primary) 88%, #ffffff);\n  --lp-btn-label: var(--lp-bg-base);\n\n  --lp-code-banner: color-mix(in srgb, var(--lp-primary) 7%, transparent);\n  --lp-inline-code-bg: color-mix(in srgb, var(--lp-primary) 18%, transparent);\n  --lp-inline-code-border: color-mix(in srgb, var(--lp-primary) 28%, transparent);\n  --lp-inline-code-text: color-mix(in srgb, var(--lp-primary) 52%, var(--lp-text-primary));\n\n  --lp-glass-refract-filter: url(#dsh-liquid-pistachio-refract) blur(2px) saturate(125%);\n\n  /* 材质 A 深色：炭底冰透，描边几乎只剩一圈银白 */\n  --lp-mat-card-fill: var(--lp-glass-surface);\n  --lp-mat-card-sheen: linear-gradient(\n    180deg,\n    rgba(255, 255, 255, 0.05) 0%,\n    rgba(255, 255, 255, 0.02) 40%,\n    transparent 66%\n  );\n  --lp-mat-card-edge: rgba(255, 255, 255, 0.16);\n  --lp-mat-card-rim: rgba(255, 255, 255, 0.22);\n  --lp-mat-card-inner: transparent;\n  --lp-mat-shadow-ambient: 0 20px 44px rgba(0, 0, 0, 0.55);\n  --lp-mat-shadow-near: 0 2px 8px rgba(0, 0, 0, 0.40);\n  --lp-mat-focus-edge: rgba(var(--lp-primary-rgb), 0.48);\n  --lp-mat-focus-rim: rgba(255, 255, 255, 0.24);\n  --lp-mat-focus-halo: rgba(var(--lp-primary-rgb), 0.12);\n  --lp-mat-focus-ring: 4px;\n\n  --lp-mat-chip-fill: var(--lp-milk-chip);\n  --lp-mat-chip-hover: var(--lp-milk-chip-hover);\n  --lp-mat-chip-ring: rgba(255, 255, 255, 0.13);\n  --lp-mat-chip-sheen: rgba(255, 255, 255, 0.08);\n\n  --lp-mat-btn-inner: rgba(255, 255, 255, 0.16);\n  --lp-mat-btn-edge: rgba(255, 255, 255, 0.20);\n  --lp-mat-btn-shadow: 0 4px 14px rgba(0, 0, 0, 0.38);\n\n  --lp-mat-panel-edge: rgba(255, 255, 255, 0.08);\n  --lp-mat-panel-rim: rgba(255, 255, 255, 0.10);\n  /* 深色浮层：同样是 bg-1 派生，比浅色再多一点实体感，免得底下的行透上来 */\n  --lp-mat-menu-fill: color-mix(in srgb, var(--lp-bg-1) 74%, transparent);\n\n  /* 代码块与悬浮圆钮的深色底必须跟着色板走：写死冷青灰会在暖梅紫那套里串色温。 */\n  --lp-mat-code-bg: linear-gradient(\n    180deg,\n    color-mix(in srgb, var(--lp-bg-2) 78%, transparent) 0%,\n    color-mix(in srgb, var(--lp-bg-1) 66%, transparent) 100%\n  );\n  --lp-mat-code-edge: rgba(255, 255, 255, 0.08);\n\n  --lp-mat-bubble-edge: rgba(255, 255, 255, 0.08);\n  --lp-mat-bubble-sheen: rgba(255, 255, 255, 0.07);\n\n  --lp-mat-bar-bg: linear-gradient(\n    to bottom,\n    color-mix(in srgb, var(--lp-bg-base) 92%, transparent) 0%,\n    color-mix(in srgb, var(--lp-bg-base) 68%, transparent) 74%,\n    transparent 100%\n  );\n  --lp-mat-bar-line: rgba(255, 255, 255, 0.06);\n\n  --lp-mat-to-bottom-bg: color-mix(in srgb, var(--lp-bg-2) 72%, transparent);\n  --lp-mat-to-bottom-edge: rgba(255, 255, 255, 0.16);\n  --lp-mat-to-bottom-shadow: 0 12px 26px rgba(0, 0, 0, 0.50);\n\n  --lp-mat-canvas:\n    radial-gradient(60% 48% at 8% 16%, var(--lp-haze-a) 0%, transparent 62%),\n    radial-gradient(48% 38% at 100% 106%, var(--lp-haze-b) 0%, transparent 58%),\n    linear-gradient(\n      155deg,\n      color-mix(in srgb, var(--lp-primary) 3%, transparent) 0%,\n      transparent 46%,\n      color-mix(in srgb, var(--lp-accent) 2%, transparent) 100%\n    );\n}\n\n/* --- 3. 材质 B：奶油磨砂覆盖层（data-lp-style=\"frost\"） ---\n   只换材质层变量，组件骨架一条不动。奶白度够高、模糊够大，\n   底下的正文只剩柔雾轮廓，不产生文字重影。 */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"] {\n  --lp-mat-filter: var(--lp-glass-filter);\n  --lp-mat-filter-strong: var(--lp-glass-filter-strong);\n  --lp-mat-card-fill: var(--lp-milk-fill);\n  --lp-mat-card-sheen: linear-gradient(\n    180deg,\n    rgba(255, 255, 255, 0.42) 0%,\n    transparent 46%\n  );\n  --lp-mat-card-edge: var(--lp-milk-edge);\n  --lp-mat-card-rim: rgba(255, 255, 255, 0.88);\n  --lp-mat-card-inner: color-mix(in srgb, var(--lp-primary) 8%, transparent);\n  --lp-mat-shadow-ambient: 0 14px 30px rgba(52, 60, 48, 0.13);\n  --lp-mat-shadow-near: 0 2px 6px rgba(52, 60, 48, 0.08);\n  --lp-mat-focus-edge: color-mix(in srgb, var(--lp-primary) 26%, var(--lp-milk-edge));\n  --lp-mat-focus-rim: rgba(255, 255, 255, 0.88);\n  --lp-mat-focus-halo: color-mix(in srgb, var(--lp-primary) 9%, transparent);\n\n  --lp-mat-chip-fill: var(--lp-milk-chip);\n  --lp-mat-chip-hover: var(--lp-milk-chip-hover);\n  --lp-mat-chip-ring: color-mix(in srgb, var(--lp-primary) 10%, transparent);\n  --lp-mat-chip-sheen: rgba(255, 255, 255, 0.88);\n\n  --lp-mat-btn-inner: rgba(255, 255, 255, 0.35);\n  --lp-mat-btn-edge: color-mix(in srgb, var(--lp-primary) 30%, #ffffff);\n  --lp-mat-btn-shadow: 0 6px 16px color-mix(in srgb, var(--lp-primary) 22%, transparent);\n\n  --lp-mat-panel-edge: var(--lp-glass-hairline);\n  --lp-mat-panel-rim: rgba(255, 255, 255, 0.55);\n  /* 奶油磨砂的菜单要「柔和不透字」：比清透水光实一档，但仍是当前配色的奶绿/雾蓝/奶樱，\n     不是冷白板。 */\n  --lp-mat-menu-fill: color-mix(in srgb, var(--lp-bg-1) 84%, transparent);\n\n  --lp-mat-code-bg: linear-gradient(\n    180deg,\n    color-mix(in srgb, var(--lp-primary) 3%, #ffffff) 0%,\n    var(--lp-card-tile-fill) 100%\n  );\n  --lp-mat-code-edge: color-mix(in srgb, var(--lp-primary) 14%, transparent);\n\n  --lp-mat-bubble-edge: color-mix(in srgb, var(--lp-primary) 10%, transparent);\n  --lp-mat-bubble-sheen: rgba(255, 255, 255, 0.86);\n\n  --lp-mat-bar-bg: linear-gradient(\n    to bottom,\n    color-mix(in srgb, var(--lp-bg-base) 96%, transparent) 0%,\n    color-mix(in srgb, var(--lp-bg-base) 78%, transparent) 58%,\n    transparent 100%\n  );\n  --lp-mat-bar-line: transparent;\n\n  --lp-mat-to-bottom-bg: var(--lp-milk-fill);\n  --lp-mat-to-bottom-edge: var(--lp-milk-chip-edge);\n  --lp-mat-to-bottom-shadow: 0 8px 20px rgba(56, 64, 52, 0.14);\n\n  /* 奶油画布：全屏大跨度缓渐变 + 一团超大半径柔光，像浸在一杯温奶里 */\n  --lp-mat-canvas:\n    radial-gradient(ellipse 128% 104% at 4% -16%, var(--lp-haze-a) 0%, transparent 62%),\n    linear-gradient(\n      157deg,\n      color-mix(in srgb, var(--lp-primary) 6.5%, transparent) 0%,\n      transparent 46%,\n      var(--lp-haze-b) 100%\n    );\n}\n\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-ds-dark-theme] {\n  --lp-mat-card-sheen: linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, transparent 48%);\n  --lp-mat-card-edge: var(--lp-milk-edge);\n  --lp-mat-card-rim: rgba(255, 255, 255, 0.06);\n  --lp-mat-card-inner: transparent;\n  --lp-mat-chip-ring: rgba(255, 255, 255, 0.10);\n  --lp-mat-btn-inner: rgba(255, 255, 255, 0.18);\n  --lp-mat-btn-edge: rgba(255, 255, 255, 0.16);\n  --lp-mat-btn-shadow: 0 6px 16px rgba(0, 0, 0, 0.36);\n  --lp-mat-shadow-ambient: 0 16px 36px rgba(0, 0, 0, 0.55);\n  --lp-mat-shadow-near: 0 2px 8px rgba(0, 0, 0, 0.38);\n  --lp-mat-focus-edge: color-mix(in srgb, var(--lp-primary) 32%, transparent);\n  --lp-mat-focus-rim: rgba(255, 255, 255, 0.10);\n  --lp-mat-focus-halo: color-mix(in srgb, var(--lp-primary) 11%, transparent);\n  --lp-mat-code-bg: linear-gradient(180deg, var(--lp-card-fill) 0%, var(--lp-card-tile-fill) 100%);\n  --lp-mat-code-edge: color-mix(in srgb, var(--lp-primary) 20%, transparent);\n  --lp-mat-bar-line: transparent;\n  --lp-mat-to-bottom-bg: var(--lp-milk-fill);\n  --lp-mat-to-bottom-shadow: 0 10px 24px rgba(0, 0, 0, 0.48);\n  --lp-mat-menu-fill: color-mix(in srgb, var(--lp-bg-1) 82%, transparent);\n}\n\n/* --- 4. DSH 原生颜色令牌全表映射（只映射颜色角色，不碰结构令牌） --- */\nbody[data-dsh-style-liquid-pistachio] {\n  /* 文字与悬浮卡文字 */\n  --dsw-alias-label-primary: var(--lp-text-primary) !important;\n  --dsw-alias-label-secondary: var(--lp-text-secondary) !important;\n  --dsw-alias-label-tertiary: var(--lp-text-tertiary) !important;\n  --dsw-alias-label-caption: var(--lp-text-muted) !important;\n  --dsw-alias-label-dimmed: var(--lp-text-muted) !important;\n  --dsw-alias-label-primary-dimmed: var(--lp-text-muted) !important;\n  --dsw-alias-label-on-color: var(--lp-text-white) !important;\n  --dsw-alias-label-primary-inverted: var(--lp-text-white) !important;\n  --dsw-alias-label-primary-foreground: var(--lp-text-white) !important;\n  --dsw-alias-label-primary-bluish: var(--lp-primary) !important;\n  --dsw-alias-tooltip-bg: var(--lp-tooltip-bg) !important;\n  --dsw-alias-tooltip-key-bg: var(--lp-tooltip-key-bg) !important;\n  --dsw-alias-tooltip-label: var(--lp-tooltip-label) !important;\n  /* 悬停预览卡（DSH 0.3.x HoverCard）：原生是一组「深底白字」的固定色，\n     label-primary 默认纯白。皮肤把卡底 --dsw-alias-hovercard-bg 换成了随主题的\n     浅底玻璃，三档文字与两档状态色就必须整套换成当前配色，否则浅底上白字消失。\n     只引用 --lp-*：清透/磨砂 × 三色相 × 昼夜共 12 套自动跟随。 */\n  --dsw-alias-hovercard-label-primary: var(--lp-text-primary) !important;\n  --dsw-alias-hovercard-label-secondary: var(--lp-text-secondary) !important;\n  --dsw-alias-hovercard-label-tertiary: var(--lp-text-tertiary) !important;\n  --dsw-alias-hovercard-state-done: var(--lp-success) !important;\n  --dsw-alias-hovercard-state-error: var(--lp-danger) !important;\n  --dsw-alias-link: var(--lp-primary-hover) !important;\n  --dsw-alias-menu-icon: var(--lp-text-secondary) !important;\n\n  /* 表面与层级（bg-layer-1 保持不透明实体色：sticky 吸顶条与抽屉靠它挡正文） */\n  --dsw-alias-bg-base: var(--lp-bg-base) !important;\n  --dsw-alias-bg-layer-1: var(--lp-bg-1) !important;\n  --dsw-alias-bg-layer-2: var(--lp-bg-2) !important;\n  --dsw-alias-bg-layer-3: var(--lp-bg-3) !important;\n  --dsw-alias-bg-overlay: var(--lp-glass-overlay) !important;\n  --dsw-alias-bg-module-platform: var(--lp-bg-2) !important;\n  --dsw-alias-bg-document-preview: var(--lp-bg-1) !important;\n  --dsw-alias-bg-skeleton: var(--lp-bg-skeleton) !important;\n  --dsw-alias-markdown-code-block: var(--lp-bg-1) !important;\n  --dsw-alias-markdown-code-block-banner: var(--lp-code-banner) !important;\n  --dsw-alias-turn-trigger-bg: var(--lp-glass-surface) !important;\n\n  /* 卡片与设置页卡片 */\n  --dsw-alias-card-fill: var(--lp-card-fill) !important;\n  --dsw-alias-card-fill-hover: var(--lp-card-fill-hover) !important;\n  --dsw-alias-card-tile-fill: var(--lp-card-tile-fill) !important;\n  --dsw-alias-settings-card-fill: var(--lp-card-fill) !important;\n  --dsw-alias-settings-card-stroke: var(--lp-card-stroke) !important;\n\n  /* 边框 */\n  --dsw-alias-border-l1: var(--lp-border-1) !important;\n  --dsw-alias-border-l2: var(--lp-border-2) !important;\n  --dsw-alias-border-l2-darkmode-thin: var(--lp-border-1) !important;\n  --dsw-alias-border-l3: var(--lp-border-3) !important;\n  --dsw-alias-border-l4: var(--lp-border-special) !important;\n\n  /* 交互态与滚动条 */\n  --dsw-alias-interactive-bg-hover: var(--lp-bg-hover) !important;\n  --dsw-alias-interactive-bg-hover-solid: var(--lp-bg-2) !important;\n  --dsw-alias-interactive-bg-hover-danger: var(--lp-bg-hover-danger) !important;\n  --dsw-alias-interactive-bg-active: var(--lp-bg-active) !important;\n  --dsw-alias-scrollbar-bg-l1: var(--lp-scroll-thumb) !important;\n  --dsw-alias-scrollbar-bg-l2: var(--lp-scroll-thumb) !important;\n  --dsw-alias-scrollbar-hover-l2: var(--lp-scroll-thumb-hover) !important;\n\n  /* 品牌、状态与 Diff（不覆盖 state-warn-tertiary 等 color-mix 派生色） */\n  --dsw-alias-brand-primary: var(--lp-primary) !important;\n  --dsw-alias-brand-primary-new-colorprimary-new-color: var(--lp-primary) !important;\n  --dsw-alias-state-business-primary: var(--lp-primary) !important;\n  --dsw-alias-state-success-primary: var(--lp-success) !important;\n  --dsw-alias-state-done-primary: var(--lp-success) !important;\n  --dsw-alias-state-warn-primary: var(--lp-warning) !important;\n  --dsw-alias-state-warn-label: var(--lp-warning) !important;\n  --dsw-alias-state-error-primary: var(--lp-danger) !important;\n  --dsw-alias-state-idle-primary: var(--lp-text-tertiary) !important;\n  --dsw-alias-file-diff-added-bg: var(--lp-diff-add-bg) !important;\n  --dsw-alias-file-diff-deleted-bg: var(--lp-diff-del-bg) !important;\n\n  /* 按钮与控件 */\n  --dsw-alias-button-primary-fill: var(--lp-primary) !important;\n  --dsw-alias-button-primary-hover: var(--lp-primary-hover) !important;\n  --dsw-alias-button-primary-dimmed: var(--lp-primary-soft) !important;\n  --dsw-alias-button-info-fill: var(--lp-primary) !important;\n  --dsw-alias-button-info-hover: var(--lp-primary-hover) !important;\n  --dsw-alias-button-contrast-fill: var(--lp-primary-hover) !important;\n  --dsw-alias-button-ghost-active-fill: var(--lp-primary-soft) !important;\n  --dsw-alias-button-ghost-active-hover: var(--lp-primary-soft-hover) !important;\n  --dsw-alias-button-ghost-active-border: var(--lp-primary-border) !important;\n  --dsw-alias-button-elevated-fill: var(--lp-glass-surface-strong) !important;\n  --dsw-alias-button-floating-fill: var(--lp-milk-fill) !important;\n  --dsw-alias-button-floating-hover: var(--lp-milk-chip-hover) !important;\n  --dsw-alias-button-tool-bar-fill-invisible: rgba(var(--lp-primary-rgb), 0.28) !important;\n  --dsw-alias-button-tool-bar-fill: rgba(var(--lp-primary-rgb), 0.44) !important;\n  --dsw-alias-button-tool-bar-hover: rgba(var(--lp-primary-rgb), 0.58) !important;\n\n  /* 专属区域 */\n  --dsw-specific-sidebar-fill: var(--lp-glass-sidebar) !important;\n  --dsw-specific-sidebar-nav-item-active: var(--lp-primary-soft) !important;\n  --dsw-specific-sidebar-nav-item-hover: var(--lp-bg-hover) !important;\n  --dsw-specific-sidebar-nav-item-active-accent: var(--lp-primary) !important;\n  --dsw-specific-bubble: var(--lp-bubble-bg) !important;\n  --dsw-specific-bubble-highlight: var(--lp-bubble-highlight) !important;\n  --dsw-specific-input-major: var(--lp-milk-fill) !important;\n  --dsw-specific-login-input: var(--lp-glass-surface-strong) !important;\n  --dsw-specific-menu: var(--lp-mat-menu-fill) !important;\n  --dsw-specific-selector: var(--lp-milk-chip) !important;\n\n  /* 浮层表面（0.3.x MenuSurface）：`/` 菜单、模型选择、右键菜单、二级子菜单\n     都统一在 `.material` 子层消费这一对变量。漏映射时它们吃的是原生冷灰\n     rgba(252,253,254,0.7) / blur(40px)，跟六套色相和两种材质完全脱节。 */\n  --dsw-menu-surface-fill: var(--lp-mat-menu-fill) !important;\n  --dsw-menu-backdrop-filter: var(--lp-mat-filter) !important;\n  /* 吸顶分组标题要挡得住底下滚上来的行：同色温，只把不透明度提到 94%，\n     不能再拿面板色去混——那会把 70% 的透明底和实体色混成一档半透明，照样透字。 */\n  --dsw-alias-menu-group-header-fill: color-mix(in srgb, var(--lp-bg-1) 94%, transparent) !important;\n  /* 悬停预览卡没有 .material 子层、也不吃 blur，只能靠不透明度挡字。 */\n  --dsw-alias-hovercard-bg: color-mix(in srgb, var(--lp-bg-1) 94%, transparent) !important;\n  --dsw-alias-toast-bg: var(--lp-tooltip-bg) !important;\n  --dsw-alias-toast-label: var(--lp-tooltip-label) !important;\n}\n\n/* --- 5. 氛围画布：fixed + z-index:1，压在主框架实色壳之上、吸顶条与弹层之下。\n   静态绘制，不做无限动画、不用 mix-blend-mode（全屏混合每帧重算，是这套皮肤里\n   最贵的常驻开销）。mask 让顶部 44px 平滑渐隐，避开原生三键。 --- */\nbody[data-dsh-style-liquid-pistachio]::before {\n  content: \"\";\n  position: fixed;\n  inset: -4%;\n  pointer-events: none;\n  z-index: 1;\n  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, transparent 44px, black 160px);\n  mask-image: linear-gradient(to bottom, transparent 0%, transparent 44px, black 160px);\n  background-image: var(--lp-mat-canvas);\n}\n\n/* 呼吸动画：仅 transform（合成层变换，不触发重绘）。默认关闭。 */\nbody[data-dsh-style-liquid-pistachio][data-lp-motion=\"on\"]::before {\n  animation: lp-haze-drift 26s ease-in-out infinite alternate;\n  will-change: transform;\n}\n\n@keyframes lp-haze-drift {\n  0% {\n    transform: translate3d(0, 0, 0) scale(1);\n  }\n  50% {\n    transform: translate3d(1.4%, -1.0%, 0) scale(1.02);\n  }\n  100% {\n    transform: translate3d(-1.2%, 1.2%, 0) scale(1.01);\n  }\n}\n\n/* --- 6. 玻璃组件族 ---\n   安全红线：绝不给侧边栏/主框架/对话 .header 等祖先加 backdrop-filter。 */\n\n/* 6.1 弹窗 / 气泡卡：整层玻璃 + 1px 高光边（这些没有子层 material，模糊只能挂自己） */\nbody[data-dsh-style-liquid-pistachio] [role=\"dialog\"],\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_dialog\"], [class*=\"_dialog \"], [class*=\"_dialog_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_moreMenu\"], [class*=\"_moreMenu \"], [class*=\"_moreMenu_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_viewsMoreMenu\"], [class*=\"_viewsMoreMenu \"], [class*=\"_viewsMoreMenu_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_addMenu\"], [class*=\"_addMenu \"], [class*=\"_addMenu_\"]) {\n  -webkit-backdrop-filter: var(--lp-mat-filter);\n  backdrop-filter: var(--lp-mat-filter);\n  box-shadow:\n    inset 0 1px 0 var(--lp-mat-panel-rim),\n    inset 0 0 0 1px var(--lp-mat-panel-edge),\n    var(--lp-glass-shadow);\n}\n\n/* 6.1b MenuSurface 系（`/` 菜单、斜杠指令、模型选择、右键菜单、二级子菜单）：\n   只补描边与影，模糊留给 .material。\n   为什么不按 role 锚定（0.3.x 源码实测）：\n     - `/` 菜单（MenuView）与斜杠指令（PopupSelectView）的 role=\"listbox\" 挂在内层\n       滚动区 .viewport 上，外层 MenuSurface 自身没有 role → 旧写法把内框画在滚动区里，\n       外层还在吃原生灰边；\n     - 模型选择（ModelSelect）钻进模型/推理档位后，外层 role 从 \"menu\" 变成 \"group\"，\n       role 选择器直接脱靶；而它内部的 .groups 又带 role=\"menu\"，于是内层多一圈框。\n   所以改成按结构锚定：MenuSurface 的外壳一定带 .surface，且一定直接包含 .material。\n   模糊不能挂外层：那会造出 backdrop root，子菜单的 position: fixed 与嵌套模糊一起失效。\n   描边画在 .material 上而不是外壳：.material 是 z-index:-1 的独立子层，绘制在母元素\n   背景之上；画在外壳的 inset 影会被这层 70%~84% 的底片压掉大半。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_surface\"], [class*=\"_surface \"], [class*=\"_surface_\"]):has(> :is([class$=\"_material\"], [class*=\"_material \"], [class*=\"_material_\"])) {\n  --dsw-elevation-stroke-color: transparent;\n  box-shadow: var(--lp-glass-shadow);\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_surface\"], [class*=\"_surface \"], [class*=\"_surface_\"]):has(> :is([class$=\"_material\"], [class*=\"_material \"], [class*=\"_material_\"])) > :is([class$=\"_material\"], [class*=\"_material \"], [class*=\"_material_\"]) {\n  box-shadow:\n    inset 0 1px 0 var(--lp-mat-panel-rim),\n    inset 0 0 0 1px var(--lp-mat-panel-edge);\n}\n\n/* 6.2 焦点输入卡：两种材质共用一条规则，靠 --lp-mat-* 切材质。\n   同时覆盖对话态 @composerSeat 与新会话态 @composerHero——\n   漏写后者会在点「新会话」时退回默认样式。\n   行内底 / 内高光边 / 中性冷影三者一起给，才有「一块浮起来的玻璃」的体积感。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]),\nbody[data-dsh-style-liquid-pistachio] [data-dsh-liquid-glass=\"composer\"] {\n  background: var(--lp-mat-card-sheen), var(--lp-mat-card-fill) !important;\n  border: 1px solid var(--lp-mat-card-edge) !important;\n  box-shadow:\n    inset 0 1px 0 var(--lp-mat-card-rim),\n    inset 0 0 0 1px var(--lp-mat-card-inner),\n    var(--lp-mat-shadow-ambient),\n    var(--lp-mat-shadow-near) !important;\n  transition: box-shadow 0.25s ease, border-color 0.25s ease, background 0.25s ease;\n  position: relative;\n}\n\n/* 玻璃层挂在 ::before 上，卡片本身不再承担 backdrop-filter。\n   为什么必须挪：带 filter / backdrop-filter 的元素就是 backdrop root，卡里的浮层\n   （`/` 指令、模型选择、@ 补全，都渲染在卡内的 overlayAnchor 里）从此只看得到卡内\n   那层空气，模糊不到卡外的正文——菜单只能靠底色硬挡，这才不得不做成近白板。\n   挪走后卡片退回普通容器，菜单的 .material 重新能看见背后的正文，中等透明度的\n   玻璃底才成立。宿主 InputBar.module.css 的 .card 没有 ::before，这一层是空的。\n   不写 z-index: -1 之外的 stacking context：伪元素要落在卡面之下、祖先背景之上。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"])::before,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"])::before,\nbody[data-dsh-style-liquid-pistachio] [data-dsh-liquid-glass=\"composer\"]::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  border-radius: inherit;\n  -webkit-backdrop-filter: var(--lp-mat-filter);\n  backdrop-filter: var(--lp-mat-filter);\n  pointer-events: none;\n}\n\n/* 焦点态：只做同色系柔光扩张，不出现硬白框。深色单独把边框收成主色半透，\n   否则会亮出一圈刺眼的白线（深色模式下最扎眼的一处返工）。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]):focus-within,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]):focus-within,\nbody[data-dsh-style-liquid-pistachio] [data-dsh-liquid-glass=\"composer\"]:focus-within {\n  border-color: var(--lp-mat-focus-edge) !important;\n  box-shadow:\n    inset 0 1px 0 var(--lp-mat-focus-rim),\n    0 0 0 var(--lp-mat-focus-ring) var(--lp-mat-focus-halo),\n    var(--lp-mat-shadow-ambient) !important;\n}\n\n/* 6.3 输入卡工具栏小控件 / 对话顶栏控件 / 侧栏「新会话」：同族次级胶囊。\n   为什么必须写：宿主里「＋」用 --dsw-specific-selector 铺一层，其余下拉是透明底，\n   输入卡一旦变成玻璃，这些透明小钮就像直接贴在玻璃上的扁片。\n   作用域三层收窄，缺一层就出事：\n     1) 卡片里面（@composerSeat/@composerHero → @card）——座位里还挂着任务队列条，\n        它整行标题就是个 button，按座位范围上胶囊会多出一圈内嵌方框；\n     2) 只到工具栏行（@row）——`/` 菜单、@ 补全、模型选择弹层都渲染在卡片里的\n        @overlayAnchor 内，每一行都是 <button class=\"..._item\">；按卡片范围铺胶囊\n        会把菜单项全部刷成小方块，还压掉菜单自己的 .active 高亮；\n     3) 菜单面的描边/底色归 6.1b 与 --dsw-menu-surface-* 管，这里一概不碰。\n    注意：下拉框自带箭头 background-image，只能改 background-color；\n    描边走 inset box-shadow 而不是 border——这几个控件只有 28px 高，加边框会顶歪基线。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) button:not(:is([class$=\"_primary\"], [class*=\"_primary \"], [class*=\"_primary_\"])):not(:is([class$=\"_primaryButton\"], [class*=\"_primaryButton \"], [class*=\"_primaryButton_\"])):not(:disabled),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) button:not(:is([class$=\"_primary\"], [class*=\"_primary \"], [class*=\"_primary_\"])):not(:is([class$=\"_primaryButton\"], [class*=\"_primaryButton \"], [class*=\"_primaryButton_\"])):not(:disabled),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_select\"], [class*=\"_select \"], [class*=\"_select_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_select\"], [class*=\"_select \"], [class*=\"_select_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_pill\"], [class*=\"_pill \"], [class*=\"_pill_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_pill\"], [class*=\"_pill \"], [class*=\"_pill_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_trigger\"], [class*=\"_trigger \"], [class*=\"_trigger_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_trigger\"], [class*=\"_trigger \"], [class*=\"_trigger_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_newSessionRow\"], [class*=\"_newSessionRow \"], [class*=\"_newSessionRow_\"]) button,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_headerActions\"], [class*=\"_headerActions \"], [class*=\"_headerActions_\"]) :is([class$=\"_trigger\"], [class*=\"_trigger \"], [class*=\"_trigger_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_headerActions\"], [class*=\"_headerActions \"], [class*=\"_headerActions_\"]) :is([class$=\"_select\"], [class*=\"_select \"], [class*=\"_select_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_headerUtilities\"], [class*=\"_headerUtilities \"], [class*=\"_headerUtilities_\"]) > button {\n  background-color: var(--lp-mat-chip-fill) !important;\n  box-shadow:\n    inset 0 0 0 1px var(--lp-mat-chip-ring),\n    inset 0 1px 0 var(--lp-mat-chip-sheen) !important;\n  color: var(--lp-text-secondary) !important;\n  transition: background-color 0.16s ease, color 0.16s ease;\n}\n\n/* 模型触发器：同一排里它最宽，铺满底色时最像一块贴片。\n   清透水光下只留一圈发丝线，悬停再由上面的 hover 规则把胶囊托起来。 */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"crystal\"] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_trigger\"], [class*=\"_trigger \"], [class*=\"_trigger_\"]),\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"crystal\"] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_trigger\"], [class*=\"_trigger \"], [class*=\"_trigger_\"]) {\n  background-color: transparent !important;\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--lp-mat-chip-ring) 72%, transparent) !important;\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) button:not(:is([class$=\"_primary\"], [class*=\"_primary \"], [class*=\"_primary_\"])):not(:is([class$=\"_primaryButton\"], [class*=\"_primaryButton \"], [class*=\"_primaryButton_\"])):not(:disabled):hover,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) button:not(:is([class$=\"_primary\"], [class*=\"_primary \"], [class*=\"_primary_\"])):not(:is([class$=\"_primaryButton\"], [class*=\"_primaryButton \"], [class*=\"_primaryButton_\"])):not(:disabled):hover,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_select\"], [class*=\"_select \"], [class*=\"_select_\"]):hover:not(:disabled),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_select\"], [class*=\"_select \"], [class*=\"_select_\"]):hover:not(:disabled),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_pill\"], [class*=\"_pill \"], [class*=\"_pill_\"]):hover,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_pill\"], [class*=\"_pill \"], [class*=\"_pill_\"]):hover,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_trigger\"], [class*=\"_trigger \"], [class*=\"_trigger_\"]):hover,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]) :is([class$=\"_row\"], [class*=\"_row \"], [class*=\"_row_\"]) :is([class$=\"_trigger\"], [class*=\"_trigger \"], [class*=\"_trigger_\"]):hover,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_newSessionRow\"], [class*=\"_newSessionRow \"], [class*=\"_newSessionRow_\"]) button:hover,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_headerActions\"], [class*=\"_headerActions \"], [class*=\"_headerActions_\"]) :is([class$=\"_trigger\"], [class*=\"_trigger \"], [class*=\"_trigger_\"]):hover,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_headerActions\"], [class*=\"_headerActions \"], [class*=\"_headerActions_\"]) :is([class$=\"_select\"], [class*=\"_select \"], [class*=\"_select_\"]):hover,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_headerUtilities\"], [class*=\"_headerUtilities \"], [class*=\"_headerUtilities_\"]) > button:hover {\n  background-color: var(--lp-mat-chip-hover) !important;\n  color: var(--lp-text-primary) !important;\n}\n\n/* 6.4 吸顶标题条（插件页）：把宿主画的实色封面换成玻璃条。\n   宿主给标题条画了实色底板并抬到 z-index:2，氛围层照不进去；底板本身要挡滚动内容，\n   所以走「上实下渐隐」+ 常驻模糊，压缩态整条保持更实一档。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_pageBar\"], [class*=\"_pageBar \"], [class*=\"_pageBar_\"])[data-natural]::before {\n  background: var(--lp-mat-bar-bg) !important;\n  -webkit-backdrop-filter: var(--lp-mat-filter-strong);\n  backdrop-filter: var(--lp-mat-filter-strong);\n  box-shadow: inset 0 -1px 0 var(--lp-mat-bar-line);\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_pageBar\"], [class*=\"_pageBar \"], [class*=\"_pageBar_\"])[data-natural][data-compact]::before {\n  background: color-mix(in srgb, var(--lp-bg-base) 88%, transparent) !important;\n}\n\n/* 6.5 「回到底部」悬浮圆钮：水滴玻璃钮（顶部弧面高光 + 中性冷影）。\n   宿主底色取 --dsw-alias-button-floating-fill、描边靠 --dsw-elevation-stroke-color，\n   这里换成材质层，并把描边令牌清成透明，免得奶白上再压一圈灰线。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_toBottom\"], [class*=\"_toBottom \"], [class*=\"_toBottom_\"]) {\n  background: var(--lp-mat-to-bottom-bg) !important;\n  -webkit-backdrop-filter: blur(14px) saturate(150%);\n  backdrop-filter: blur(14px) saturate(150%);\n  --dsw-elevation-stroke-color: transparent;\n  color: var(--lp-text-secondary) !important;\n  box-shadow:\n    inset 0 1px 0 var(--lp-mat-chip-sheen),\n    inset 0 0 0 1px var(--lp-mat-to-bottom-edge),\n    var(--lp-mat-to-bottom-shadow) !important;\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_toBottom\"], [class*=\"_toBottom \"], [class*=\"_toBottom_\"]):hover {\n  color: var(--lp-text-primary) !important;\n  background: var(--lp-mat-chip-hover) !important;\n}\n\n/* 6.6 可选折射档位（材质 B 默认关闭）。\n   折射的原罪是「位移会掰弯底下的字」，在高奶白度下会变成鬼影；\n   所以 B 把它做成开关，开了才让输入卡退回半透晶透底。材质 A 本来就冰透，\n   这里不覆盖，保持 --lp-mat-card-fill 原样。 */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-lp-refract=\"on\"] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]),\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-lp-refract=\"on\"] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]),\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-lp-refract=\"on\"] [data-dsh-liquid-glass=\"composer\"] {\n  background:\n    linear-gradient(180deg, rgba(255, 255, 255, 0.32) 0%, transparent 52%),\n    var(--lp-glass-surface) !important;\n}\n\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-ds-dark-theme][data-lp-refract=\"on\"] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]),\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-ds-dark-theme][data-lp-refract=\"on\"] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"]),\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-ds-dark-theme][data-lp-refract=\"on\"] [data-dsh-liquid-glass=\"composer\"] {\n  background:\n    linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, transparent 52%),\n    var(--lp-glass-surface) !important;\n}\n\n/* Chromium 真实 SVG 边缘折射增强层（refract.js 生成 SDF 位移贴图后置位）。\n   跟玻璃层一起落在 ::before 上：卡片本体一旦挂 filter 就又是 backdrop root，\n   卡里的浮层会重新失去背景。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerSeat\"], [class*=\"_composerSeat \"], [class*=\"_composerSeat_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"])[data-dsh-liquid-refract=\"on\"]::before,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_composerHero\"], [class*=\"_composerHero \"], [class*=\"_composerHero_\"]) :is([class$=\"_card\"], [class*=\"_card \"], [class*=\"_card_\"])[data-dsh-liquid-refract=\"on\"]::before,\nbody[data-dsh-style-liquid-pistachio] [data-dsh-liquid-glass=\"composer\"][data-dsh-liquid-refract=\"on\"]::before {\n  -webkit-backdrop-filter: var(--lp-glass-refract-filter) !important;\n  backdrop-filter: var(--lp-glass-refract-filter) !important;\n}\n\n/* 6.7 侧边栏选中入口：柔和奶雾胶囊（单色，不用双色渐变） */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_panelEntryActive\"], [class*=\"_panelEntryActive \"], [class*=\"_panelEntryActive_\"]) {\n  background: var(--lp-primary-soft) !important;\n  box-shadow:\n    inset 0 1px 0 var(--lp-mat-chip-sheen),\n    0 1px 6px var(--lp-bg-active);\n}\n\n/* 6.8 主操作按钮：柔釉渐变（窄色相跨度 + 弱内高光，不刺眼） */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_primaryButton\"], [class*=\"_primaryButton \"], [class*=\"_primaryButton_\"]):not(:disabled),\nbody[data-dsh-style-liquid-pistachio] button[class*=\"primary\"]:not(:disabled) {\n  background: linear-gradient(\n    135deg,\n    var(--lp-btn-grad-a) 0%,\n    var(--lp-btn-grad-b) 55%,\n    var(--lp-btn-grad-c) 100%\n  ) !important;\n  color: var(--lp-btn-label) !important;\n  border: 1px solid var(--lp-mat-btn-edge) !important;\n  box-shadow:\n    var(--lp-mat-btn-shadow),\n    inset 0 1px 0 var(--lp-mat-btn-inner);\n  transition: transform 0.18s ease, box-shadow 0.22s ease, filter 0.2s ease;\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_primaryButton\"], [class*=\"_primaryButton \"], [class*=\"_primaryButton_\"]):not(:disabled):hover,\nbody[data-dsh-style-liquid-pistachio] button[class*=\"primary\"]:not(:disabled):hover {\n  filter: brightness(1.04);\n  transform: translateY(-1px);\n  box-shadow:\n    0 8px 20px color-mix(in srgb, var(--lp-primary) 24%, transparent),\n    inset 0 1px 0 var(--lp-mat-btn-inner);\n}\n\n/* --- 7. 正文伴生 --- */\n\n/* 7.1 用户消息气泡：单色系极浅玻璃块 + 1px 内边。\n   性能取舍：气泡数量随会话增长，逐个 backdrop-filter 会让每帧多 N 次背读+模糊，\n   属于数量级相乘的开销；这里用不透明底色 + 内高光模拟，成本为零。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_bubble\"], [class*=\"_bubble \"], [class*=\"_bubble_\"]) {\n  background: var(--lp-bubble-bg) !important;\n  color: var(--lp-text-primary) !important;\n  border: 1px solid var(--lp-mat-bubble-edge);\n  box-shadow:\n    inset 0 1px 0 var(--lp-mat-bubble-sheen),\n    0 2px 8px rgba(16, 30, 34, 0.05);\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_bubble\"], [class*=\"_bubble \"], [class*=\"_bubble_\"]) a {\n  color: var(--lp-primary-hover) !important;\n}\n\n/* 7.2 工具输入输出卡 / 文件卡。\n   思考区不在这里：0.3.x 的思考容器（.reasoning）原生完全透明、直接落在画布上，\n   给它铺一块 --lp-card-fill 等于在主题底色上糊一整块白板，吸顶的「∧ 思考」标题\n   下面还会切出一道色差接缝；而且 `:is([class$=\"_reasoning\"], [class*=\"_reasoning \"], [class*=\"_reasoning_\"])` 同时命中用量弹窗里那个\n   同名的 .reasoning 标签（stat-dialog 的 span），把一行灰字刷成白药丸。\n   思考区只保留 7.2b 的一条引导线。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_ioCard\"], [class*=\"_ioCard \"], [class*=\"_ioCard_\"]),\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_fileCard\"], [class*=\"_fileCard \"], [class*=\"_fileCard_\"]) {\n  background: var(--lp-card-fill);\n  box-shadow:\n    inset 0 1px 0 var(--lp-mat-chip-sheen),\n    0 2px 8px rgba(16, 30, 34, 0.05);\n}\n\n/* 7.2b 思考区引导线：一根极淡的竖线，做「这是过程、不是正文」的区分。\n   结构：AssistantMarkdown 的 .body 里，每个思考块外面套一层 .reasoning。\n   为什么用 ::before 而不是 border + padding：\n     宿主给 .reasoning 写了折叠态定高（24px）和 contain: size layout，改 padding\n     会让折叠行高度跟着跳；细线画在留白里则完全不动盒模型。\n   为什么要 z-index：展开后标题条是 position: sticky + z-index: 1 + 画布色底板，\n     线不抬上去就会被标题条切断。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_body\"], [class*=\"_body \"], [class*=\"_body_\"]) > :is([class$=\"_reasoning\"], [class*=\"_reasoning \"], [class*=\"_reasoning_\"]) {\n  position: relative;\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_body\"], [class*=\"_body \"], [class*=\"_body_\"]) > :is([class$=\"_reasoning\"], [class*=\"_reasoning \"], [class*=\"_reasoning_\"])::before {\n  content: \"\";\n  position: absolute;\n  z-index: 2;\n  left: 0;\n  top: 2px;\n  bottom: 2px;\n  width: 1px;\n  border-radius: 1px;\n  background: color-mix(in srgb, var(--lp-primary) 22%, transparent);\n  pointer-events: none;\n}\n\n/* 7.3 代码块：整块一张卡片（描边落在容器上，不落在 pre 上）。\n   原生结构：div.md-code-block → [data-code-block-banner] → [data-code-block-content]\n   → pre。挂在 pre 上只包住下半截，顶栏与正文之间还会裂出断边。 */\nbody[data-dsh-style-liquid-pistachio] .md-code-block {\n  background: var(--lp-mat-code-bg) !important;\n  border: 1px solid var(--lp-mat-code-edge) !important;\n  border-radius: var(--dsl-code-block-border-radius, 12px) !important;\n  box-shadow:\n    inset 0 1px 0 var(--lp-mat-card-rim),\n    0 2px 8px rgba(16, 30, 34, 0.05);\n}\n\n/* 顶栏的底色容器原本铺整页底色，会顶在卡片圆角里露出异色 */\nbody[data-dsh-style-liquid-pistachio] .md-code-block > div:has(> [data-code-block-banner]) {\n  background-color: transparent !important;\n}\n\n/* 顶栏与正文之间只留一条极淡发丝线做分层 */\nbody[data-dsh-style-liquid-pistachio] .md-code-block [data-code-block-banner] {\n  border-bottom: 1px solid var(--lp-mat-code-edge);\n}\n\n/* 内层 pre 退回纯内容 */\nbody[data-dsh-style-liquid-pistachio] .md-code-block pre,\nbody[data-dsh-style-liquid-pistachio] .md-code-block pre code {\n  background: transparent !important;\n  border: none !important;\n  border-radius: 0 !important;\n  box-shadow: none !important;\n  color: var(--lp-text-primary) !important;\n}\n\n/* 7.4 行内代码：极低饱和同色系小奶块，不抢正文视线 */\nbody[data-dsh-style-liquid-pistachio] :not(pre) > code,\nbody[data-dsh-style-liquid-pistachio] .markdown-body :not(pre) > code {\n  background: var(--lp-inline-code-bg);\n  color: var(--lp-inline-code-text);\n  border: 1px solid var(--lp-inline-code-border);\n  border-radius: 6px;\n  padding: 1px 6px;\n}\n\n/* 7.5 链接 / 引用 / 选中 */\n/* 7.4b 思考过程（.compact）：宿主已把这层降成 13px 灰字，并显式写了\n   `.compact :not(pre) > code { font: inherit; 无底无边 }` 与 `pre :is(code,span)\n   { color: inherit !important }`。皮肤的 7.3/7.4 是全局的、且带 !important，\n   特异性又刚好压过它，于是思考里一出现反引号变量就变成一片绿框药丸、\n   代码块也被钉成正文色——整段思考被顶得比正文还抢眼。这里按同一音量收回。 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_compact\"], [class*=\"_compact \"], [class*=\"_compact_\"]) :not(pre) > code {\n  background: color-mix(in srgb, currentColor 7%, transparent);\n  border-color: transparent;\n  border-radius: 4px;\n  padding: 0 4px;\n  color: inherit;\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_compact\"], [class*=\"_compact \"], [class*=\"_compact_\"]) .md-code-block {\n  background: color-mix(in srgb, currentColor 4%, transparent) !important;\n  border-color: color-mix(in srgb, currentColor 9%, transparent) !important;\n  box-shadow: none !important;\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_compact\"], [class*=\"_compact \"], [class*=\"_compact_\"]) .md-code-block pre,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_compact\"], [class*=\"_compact \"], [class*=\"_compact_\"]) .md-code-block pre code,\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_compact\"], [class*=\"_compact \"], [class*=\"_compact_\"]) .md-code-block pre :is(span, code) {\n  color: inherit !important;\n  background: transparent !important;\n}\n\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_compact\"], [class*=\"_compact \"], [class*=\"_compact_\"]) .md-code-block [data-code-block-banner] {\n  border-bottom-color: transparent;\n  background: transparent !important;\n  color: var(--lp-text-muted);\n}\n\n/* 宿主给思考区代码块留了 4px 上下距，皮肤不再叠投影，只留这块极淡底色 */\nbody[data-dsh-style-liquid-pistachio] :is([class$=\"_compact\"], [class*=\"_compact \"], [class*=\"_compact_\"]) .md-code-block > div:has(> [data-code-block-banner]) {\n  background-color: transparent !important;\n}\n\n/* 7.5 链接 / 引用 / 选中 */\nbody[data-dsh-style-liquid-pistachio] a {\n  color: var(--lp-primary-hover);\n}\n\nbody[data-dsh-style-liquid-pistachio] blockquote {\n  border-left: 3px solid var(--lp-primary-border);\n  background: color-mix(in srgb, var(--lp-primary) 4%, transparent);\n  color: var(--lp-text-secondary);\n}\n\nbody[data-dsh-style-liquid-pistachio] ::selection {\n  background: color-mix(in srgb, var(--lp-primary) 20%, transparent);\n  color: var(--lp-text-primary);\n}\n\n/* 7.6 滚动条：单色柔条 */\nbody[data-dsh-style-liquid-pistachio] ::-webkit-scrollbar {\n  width: 9px;\n  height: 9px;\n}\n\nbody[data-dsh-style-liquid-pistachio] ::-webkit-scrollbar-thumb {\n  background: var(--lp-scroll-thumb);\n  border-radius: 999px;\n  border: 2px solid transparent;\n  background-clip: padding-box;\n}\n\nbody[data-dsh-style-liquid-pistachio] ::-webkit-scrollbar-thumb:hover {\n  background: var(--lp-scroll-thumb-hover);\n  border: 2px solid transparent;\n  background-clip: padding-box;\n}\n\nbody[data-dsh-style-liquid-pistachio] ::-webkit-scrollbar-track {\n  background: transparent;\n}\n\n/* --- 8. 插件页配置区（材质 + 配色选择卡片，由 client.js 渲染） --- */\nbody[data-dsh-style-liquid-pistachio] .lp-cfg {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  max-width: 680px;\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-group {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-title {\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--lp-text-primary);\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-hint {\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--lp-text-tertiary);\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  padding: 7px 12px;\n  border-radius: 12px;\n  cursor: pointer;\n  font-size: 12.5px;\n  line-height: 1.2;\n  color: var(--lp-text-secondary);\n  background: var(--lp-mat-chip-fill);\n  border: 1px solid var(--lp-mat-chip-ring);\n  transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-chip:hover {\n  border-color: var(--lp-primary-border);\n  background: var(--lp-mat-chip-hover);\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-chip.is-active {\n  border-color: var(--lp-primary);\n  color: var(--lp-text-primary);\n  background: var(--lp-primary-soft);\n  box-shadow: 0 0 0 2px color-mix(in srgb, var(--lp-primary) 14%, transparent);\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-chip:disabled {\n  opacity: 0.6;\n  cursor: default;\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-dot {\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  flex: none;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75);\n}\n\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-note {\n  font-size: 12px;\n  color: var(--lp-primary-hover);\n}\n\n/* --- 9. 悬浮提示气泡与快捷键键帽 ---\n   ShortcutKeys（variant=\"tooltip\"）根节点同时带 color: label-tertiary，\n   两条单类规则谁后生成谁生效，最终 Ctrl+B 这类键帽落在灰底上变成灰绿字。\n   这里把气泡与其中的文字显式钉死，键帽只改颜色不碰尺寸与圆角。 */\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] {\n  background: var(--lp-tooltip-bg) !important;\n  color: var(--lp-tooltip-label) !important;\n}\n\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] :is([class$=\"_label\"], [class*=\"_label \"], [class*=\"_label_\"]),\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] :is([class$=\"_keys\"], [class*=\"_keys \"], [class*=\"_keys_\"]),\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] :is([class$=\"_key\"], [class*=\"_key \"], [class*=\"_key_\"]),\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] :is([class$=\"_separator\"], [class*=\"_separator \"], [class*=\"_separator_\"]),\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] :is([class$=\"_joined\"], [class*=\"_joined \"], [class*=\"_joined_\"]) {\n  color: var(--lp-tooltip-label) !important;\n}\n\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] :is([class$=\"_key\"], [class*=\"_key \"], [class*=\"_key_\"]),\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] :is([class$=\"_joined\"], [class*=\"_joined \"], [class*=\"_joined_\"]) {\n  background: var(--lp-tooltip-key-bg) !important;\n}\n\n/* 组合键整块共用一张键帽，里面的单个按键保持透明 */\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] :is([class$=\"_joined\"], [class*=\"_joined \"], [class*=\"_joined_\"]) :is([class$=\"_key\"], [class*=\"_key \"], [class*=\"_key_\"]) {\n  background: transparent !important;\n}\n\n/* --- 9.2 品牌徽标：深色下补全「反相」 ---\n   结构：<rect fill=\"currentColor\"> 底板 + <path fill=\"var(--dsw-alias-label-primary-inverted)\"> 字母。\n   label-primary-inverted 被统一映射成白色（按钮文字要用），深色下 currentColor 变近白，\n   白底白字字就没了。不改全局令牌，只在徽标内把明暗对调。 */\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme] [class*='brandName'] svg rect[fill='currentColor'] {\n  fill: var(--lp-text-primary) !important;\n}\n\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme] [class*='brandName'] svg [fill='var(--dsw-alias-label-primary-inverted)'] {\n  fill: var(--lp-bg-base) !important;\n}\n\n/* 材质 crystal · 配色 青瓷水光（浅色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"crystal\"][data-lp-palette=\"pistachio\"] {\n  color: #16211d;\n  background-color: #f6faf8;\n  --lp-primary: #289675;\n  --lp-primary-hover: #1f8567;\n  --lp-primary-active: #186f56;\n  --lp-primary-rgb: 40, 150, 117;\n  --lp-bg-base: #f6faf8;\n  --lp-bg-1: #eef6f2;\n  --lp-bg-2: #e6f1ec;\n  --lp-bg-3: #d9e9e2;\n  --lp-bg-skeleton: #eaf4f0;\n  --lp-text-primary: #16211d;\n  --lp-text-secondary: #3f544c;\n  --lp-text-tertiary: #6b8078;\n  --lp-text-muted: #93a7a0;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #e0ece7;\n  --lp-border-2: #cfe1da;\n  --lp-border-3: #b7d2c8;\n  --lp-border-special: #82c3b0;\n  --lp-success: #2f9a76;\n  --lp-warning: #a97a3d;\n  --lp-danger: #c15f76;\n  --lp-info: #4a8fa8;\n  --lp-card-fill: rgba(255, 255, 255, 0.66);\n  --lp-card-fill-hover: rgba(255, 255, 255, 0.84);\n  --lp-card-tile-fill: rgba(240, 249, 245, 0.72);\n  --lp-glass-surface: rgba(255, 255, 255, 0.46);\n  --lp-glass-surface-strong: rgba(255, 255, 255, 0.82);\n  --lp-glass-sidebar: #eef5f2;\n  --lp-glass-overlay: rgba(250, 254, 252, 0.90);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.96);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.60);\n  --lp-glass-shadow: 0 18px 44px rgba(20, 44, 36, 0.10), 0 2px 8px rgba(20, 44, 36, 0.06);\n  --lp-glass-filter: blur(18px) saturate(160%);\n  --lp-glass-filter-strong: blur(22px) saturate(150%);\n  --lp-tooltip-bg: #17302a;\n  --lp-tooltip-label: #eaf7f2;\n  --lp-tooltip-key-bg: #2c4d45;\n  --lp-accent: #b3edf0;\n  --lp-milk-fill: rgba(255, 255, 255, 0.72);\n  --lp-milk-edge: rgba(255, 255, 255, 0.92);\n  --lp-milk-chip: rgba(255, 255, 255, 0.55);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.74);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.82);\n  --lp-haze-a: rgba(156, 232, 207, 0.15);\n  --lp-haze-b: rgba(179, 237, 240, 0.10);\n}\n\n/* 材质 crystal · 配色 青瓷水光（深色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"crystal\"][data-lp-palette=\"pistachio\"][data-ds-dark-theme] {\n  color: #e4f0ec;\n  background-color: #0b1210;\n  --lp-primary: #4cd4a8;\n  --lp-primary-hover: #6ee0bc;\n  --lp-primary-active: #34b98f;\n  --lp-primary-rgb: 76, 212, 168;\n  --lp-bg-base: #0b1210;\n  --lp-bg-1: #0f1715;\n  --lp-bg-2: #131d1a;\n  --lp-bg-3: #1a2723;\n  --lp-bg-skeleton: #101917;\n  --lp-text-primary: #e4f0ec;\n  --lp-text-secondary: #a6b8b1;\n  --lp-text-tertiary: #778a83;\n  --lp-text-muted: #53645e;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #1a2723;\n  --lp-border-2: #24342f;\n  --lp-border-3: #33473f;\n  --lp-border-special: #47705f;\n  --lp-success: #4cd4a8;\n  --lp-warning: #d1a061;\n  --lp-danger: #dd8f9c;\n  --lp-info: #6fb3c0;\n  --lp-card-fill: rgba(14, 22, 19, 0.62);\n  --lp-card-fill-hover: rgba(22, 32, 28, 0.78);\n  --lp-card-tile-fill: rgba(18, 27, 24, 0.70);\n  --lp-glass-surface: rgba(16, 22, 26, 0.50);\n  --lp-glass-surface-strong: rgba(22, 30, 28, 0.76);\n  --lp-glass-sidebar: #080d0b;\n  --lp-glass-overlay: rgba(14, 20, 18, 0.88);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.22);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.08);\n  --lp-glass-shadow: 0 20px 48px rgba(0, 0, 0, 0.55), 0 2px 10px rgba(0, 0, 0, 0.38);\n  --lp-glass-filter: blur(18px) saturate(150%);\n  --lp-glass-filter-strong: blur(22px) saturate(140%);\n  --lp-tooltip-bg: #060b09;\n  --lp-tooltip-label: #e4f0ec;\n  --lp-tooltip-key-bg: #233a33;\n  --lp-accent: #86d9d2;\n  --lp-milk-fill: rgba(16, 24, 21, 0.66);\n  --lp-milk-edge: rgba(255, 255, 255, 0.16);\n  --lp-milk-chip: rgba(255, 255, 255, 0.06);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.11);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.12);\n  --lp-haze-a: rgba(76, 212, 168, 0.13);\n  --lp-haze-b: rgba(134, 217, 210, 0.09);\n}\n\n/* 材质 crystal · 配色 冰川海盐（浅色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"crystal\"][data-lp-palette=\"mist\"] {\n  color: #141c26;\n  background-color: #f6f9fd;\n  --lp-primary: #347fd1;\n  --lp-primary-hover: #2a6cb8;\n  --lp-primary-active: #235a99;\n  --lp-primary-rgb: 52, 127, 209;\n  --lp-bg-base: #f6f9fd;\n  --lp-bg-1: #eef4fb;\n  --lp-bg-2: #e6eef9;\n  --lp-bg-3: #d9e6f5;\n  --lp-bg-skeleton: #eaf1fa;\n  --lp-text-primary: #141c26;\n  --lp-text-secondary: #40505f;\n  --lp-text-tertiary: #6b7a8a;\n  --lp-text-muted: #93a1b0;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #dfe9f5;\n  --lp-border-2: #cddcec;\n  --lp-border-3: #b6cbe0;\n  --lp-border-special: #8db8e2;\n  --lp-success: #35937a;\n  --lp-warning: #a97a3d;\n  --lp-danger: #c25f76;\n  --lp-info: #347fd1;\n  --lp-card-fill: rgba(255, 255, 255, 0.66);\n  --lp-card-fill-hover: rgba(255, 255, 255, 0.84);\n  --lp-card-tile-fill: rgba(242, 247, 253, 0.72);\n  --lp-glass-surface: rgba(255, 255, 255, 0.46);\n  --lp-glass-surface-strong: rgba(255, 255, 255, 0.82);\n  --lp-glass-sidebar: #edf3fb;\n  --lp-glass-overlay: rgba(250, 253, 255, 0.90);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.96);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.60);\n  --lp-glass-shadow: 0 18px 44px rgba(20, 34, 52, 0.10), 0 2px 8px rgba(20, 34, 52, 0.06);\n  --lp-glass-filter: blur(18px) saturate(160%);\n  --lp-glass-filter-strong: blur(22px) saturate(150%);\n  --lp-tooltip-bg: #16283c;\n  --lp-tooltip-label: #eaf3fc;\n  --lp-tooltip-key-bg: #2a3f57;\n  --lp-accent: #b4ebf5;\n  --lp-milk-fill: rgba(255, 255, 255, 0.72);\n  --lp-milk-edge: rgba(255, 255, 255, 0.92);\n  --lp-milk-chip: rgba(255, 255, 255, 0.55);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.74);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.82);\n  --lp-haze-a: rgba(164, 211, 255, 0.15);\n  --lp-haze-b: rgba(180, 235, 245, 0.10);\n}\n\n/* 材质 crystal · 配色 冰川海盐（深色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"crystal\"][data-lp-palette=\"mist\"][data-ds-dark-theme] {\n  color: #e6eef7;\n  background-color: #0a1018;\n  --lp-primary: #62a8ff;\n  --lp-primary-hover: #84bbff;\n  --lp-primary-active: #4a8ee0;\n  --lp-primary-rgb: 98, 168, 255;\n  --lp-bg-base: #0a1018;\n  --lp-bg-1: #0d141d;\n  --lp-bg-2: #111a24;\n  --lp-bg-3: #18232f;\n  --lp-bg-skeleton: #0e161f;\n  --lp-text-primary: #e6eef7;\n  --lp-text-secondary: #a6b6c8;\n  --lp-text-tertiary: #77889a;\n  --lp-text-muted: #536273;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #1a2430;\n  --lp-border-2: #24313f;\n  --lp-border-3: #334454;\n  --lp-border-special: #47708f;\n  --lp-success: #5fc9b0;\n  --lp-warning: #d1a061;\n  --lp-danger: #dd8f9c;\n  --lp-info: #62a8ff;\n  --lp-card-fill: rgba(12, 18, 26, 0.62);\n  --lp-card-fill-hover: rgba(19, 27, 37, 0.78);\n  --lp-card-tile-fill: rgba(15, 22, 31, 0.70);\n  --lp-glass-surface: rgba(12, 18, 26, 0.50);\n  --lp-glass-surface-strong: rgba(19, 27, 37, 0.76);\n  --lp-glass-sidebar: #070c12;\n  --lp-glass-overlay: rgba(13, 19, 27, 0.88);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.22);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.08);\n  --lp-glass-shadow: 0 20px 48px rgba(0, 0, 0, 0.55), 0 2px 10px rgba(0, 0, 0, 0.38);\n  --lp-glass-filter: blur(18px) saturate(150%);\n  --lp-glass-filter-strong: blur(22px) saturate(140%);\n  --lp-tooltip-bg: #050a11;\n  --lp-tooltip-label: #e6eef7;\n  --lp-tooltip-key-bg: #1f3145;\n  --lp-accent: #79d6e6;\n  --lp-milk-fill: rgba(12, 18, 26, 0.66);\n  --lp-milk-edge: rgba(255, 255, 255, 0.16);\n  --lp-milk-chip: rgba(255, 255, 255, 0.06);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.11);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.12);\n  --lp-haze-a: rgba(98, 168, 255, 0.13);\n  --lp-haze-b: rgba(121, 214, 230, 0.09);\n}\n\n/* 材质 crystal · 配色 雾樱水晶（浅色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"crystal\"][data-lp-palette=\"taro\"] {\n  color: #241820;\n  background-color: #fbf7fa;\n  --lp-primary: #cc628f;\n  --lp-primary-hover: #b8537e;\n  --lp-primary-active: #9e456b;\n  --lp-primary-rgb: 204, 98, 143;\n  --lp-bg-base: #fbf7fa;\n  --lp-bg-1: #f7eff4;\n  --lp-bg-2: #f2e7ee;\n  --lp-bg-3: #ead8e3;\n  --lp-bg-skeleton: #f5ecf2;\n  --lp-text-primary: #241820;\n  --lp-text-secondary: #55404b;\n  --lp-text-tertiary: #7d6672;\n  --lp-text-muted: #a2909a;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #f0e2ea;\n  --lp-border-2: #e4d0dc;\n  --lp-border-3: #d4b9c9;\n  --lp-border-special: #e3a1bd;\n  --lp-success: #2f9a76;\n  --lp-warning: #a97a3d;\n  --lp-danger: #c15f76;\n  --lp-info: #4a8fa8;\n  --lp-card-fill: rgba(255, 255, 255, 0.66);\n  --lp-card-fill-hover: rgba(255, 255, 255, 0.84);\n  --lp-card-tile-fill: rgba(252, 245, 249, 0.72);\n  --lp-glass-surface: rgba(255, 255, 255, 0.46);\n  --lp-glass-surface-strong: rgba(255, 255, 255, 0.82);\n  --lp-glass-sidebar: #f8f1f5;\n  --lp-glass-overlay: rgba(255, 251, 253, 0.90);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.96);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.60);\n  --lp-glass-shadow: 0 18px 44px rgba(48, 26, 38, 0.10), 0 2px 8px rgba(48, 26, 38, 0.06);\n  --lp-glass-filter: blur(18px) saturate(160%);\n  --lp-glass-filter-strong: blur(22px) saturate(150%);\n  --lp-tooltip-bg: #2f1b25;\n  --lp-tooltip-label: #fbeef4;\n  --lp-tooltip-key-bg: #4c2f3d;\n  --lp-accent: #d8caf8;\n  --lp-milk-fill: rgba(255, 255, 255, 0.72);\n  --lp-milk-edge: rgba(255, 255, 255, 0.92);\n  --lp-milk-chip: rgba(255, 255, 255, 0.55);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.74);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.82);\n  --lp-haze-a: rgba(248, 198, 220, 0.15);\n  --lp-haze-b: rgba(216, 202, 248, 0.10);\n}\n\n/* 材质 crystal · 配色 雾樱水晶（深色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"crystal\"][data-lp-palette=\"taro\"][data-ds-dark-theme] {\n  color: #f2e8ee;\n  background-color: #130d12;\n  --lp-primary: #ee8ab5;\n  --lp-primary-hover: #f4a5c7;\n  --lp-primary-active: #d9769f;\n  --lp-primary-rgb: 238, 138, 181;\n  --lp-bg-base: #130d12;\n  --lp-bg-1: #171117;\n  --lp-bg-2: #1d151c;\n  --lp-bg-3: #261c24;\n  --lp-bg-skeleton: #191219;\n  --lp-text-primary: #f2e8ee;\n  --lp-text-secondary: #c6b3bc;\n  --lp-text-tertiary: #98828d;\n  --lp-text-muted: #6e5b66;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #261a21;\n  --lp-border-2: #33242e;\n  --lp-border-3: #43303c;\n  --lp-border-special: #6b4a5b;\n  --lp-success: #5fc9a6;\n  --lp-warning: #d1a061;\n  --lp-danger: #dd8f9c;\n  --lp-info: #a2b6cc;\n  --lp-card-fill: rgba(22, 15, 20, 0.62);\n  --lp-card-fill-hover: rgba(32, 23, 29, 0.78);\n  --lp-card-tile-fill: rgba(26, 18, 24, 0.70);\n  --lp-glass-surface: rgba(19, 13, 18, 0.50);\n  --lp-glass-surface-strong: rgba(28, 20, 26, 0.76);\n  --lp-glass-sidebar: #0c070a;\n  --lp-glass-overlay: rgba(23, 16, 21, 0.88);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.22);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.08);\n  --lp-glass-shadow: 0 20px 48px rgba(0, 0, 0, 0.55), 0 2px 10px rgba(0, 0, 0, 0.38);\n  --lp-glass-filter: blur(18px) saturate(150%);\n  --lp-glass-filter-strong: blur(22px) saturate(140%);\n  --lp-tooltip-bg: #0a0508;\n  --lp-tooltip-label: #f2e8ee;\n  --lp-tooltip-key-bg: #3a2530;\n  --lp-accent: #bfa9e6;\n  --lp-milk-fill: rgba(19, 13, 18, 0.66);\n  --lp-milk-edge: rgba(255, 255, 255, 0.16);\n  --lp-milk-chip: rgba(255, 255, 255, 0.06);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.11);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.12);\n  --lp-haze-a: rgba(238, 138, 181, 0.12);\n  --lp-haze-b: rgba(191, 169, 230, 0.08);\n}\n\n/* 材质 frost · 配色 燕麦开心果（浅色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-lp-palette=\"pistachio\"] {\n  color: #2a2e28;\n  background-color: #f7f8f4;\n  --lp-primary: #4c9678;\n  --lp-primary-hover: #3f8468;\n  --lp-primary-active: #356f57;\n  --lp-primary-rgb: 76, 150, 120;\n  --lp-bg-base: #f7f8f4;\n  --lp-bg-1: #eff5f0;\n  --lp-bg-2: #e9efe6;\n  --lp-bg-3: #dee7d9;\n  --lp-bg-skeleton: #eaf0e4;\n  --lp-text-primary: #2a2e28;\n  --lp-text-secondary: #4f584d;\n  --lp-text-tertiary: #777f72;\n  --lp-text-muted: #9ba394;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #e3e8dc;\n  --lp-border-2: #d3dccb;\n  --lp-border-3: #bfcbb7;\n  --lp-border-special: #93bfa8;\n  --lp-success: #4c9678;\n  --lp-warning: #b07d3c;\n  --lp-danger: #c2667a;\n  --lp-info: #5d8fa0;\n  --lp-card-fill: rgba(255, 255, 255, 0.78);\n  --lp-card-fill-hover: rgba(252, 254, 249, 0.92);\n  --lp-card-tile-fill: rgba(244, 248, 239, 0.82);\n  --lp-glass-surface: rgba(255, 255, 255, 0.80);\n  --lp-glass-surface-strong: rgba(255, 255, 255, 0.90);\n  --lp-glass-sidebar: #f1f4ed;\n  --lp-glass-overlay: rgba(252, 254, 249, 0.94);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.95);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.70);\n  --lp-glass-shadow: 0 12px 32px rgba(56, 64, 52, 0.07), 0 2px 8px rgba(56, 64, 52, 0.04);\n  --lp-glass-filter: blur(18px) saturate(135%);\n  --lp-glass-filter-strong: blur(22px) saturate(118%);\n  --lp-tooltip-bg: #303830;\n  --lp-tooltip-label: #f1f5ee;\n  --lp-tooltip-key-bg: #4a564a;\n  --lp-accent: #dfb899;\n  --lp-milk-fill: rgba(252, 254, 250, 0.82);\n  --lp-milk-edge: rgba(255, 255, 255, 0.92);\n  --lp-milk-chip: rgba(232, 239, 233, 0.62);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.78);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.86);\n  --lp-haze-a: rgba(120, 168, 138, 0.16);\n  --lp-haze-b: rgba(223, 184, 153, 0.10);\n}\n\n/* 材质 frost · 配色 燕麦开心果（深色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-lp-palette=\"pistachio\"][data-ds-dark-theme] {\n  color: #e6ebe3;\n  background-color: #131816;\n  --lp-primary: #7dc4a6;\n  --lp-primary-hover: #96d3ba;\n  --lp-primary-active: #62ab8d;\n  --lp-primary-rgb: 125, 196, 166;\n  --lp-bg-base: #131816;\n  --lp-bg-1: #171d1a;\n  --lp-bg-2: #1d2420;\n  --lp-bg-3: #252d28;\n  --lp-bg-skeleton: #1b211e;\n  --lp-text-primary: #e6ebe3;\n  --lp-text-secondary: #a8b2a4;\n  --lp-text-tertiary: #7e887b;\n  --lp-text-muted: #5d675c;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #212823;\n  --lp-border-2: #2b342d;\n  --lp-border-3: #394438;\n  --lp-border-special: #4e6359;\n  --lp-success: #7dc4a6;\n  --lp-warning: #d1a061;\n  --lp-danger: #dd8f9c;\n  --lp-info: #7fb0bd;\n  --lp-card-fill: rgba(24, 31, 27, 0.74);\n  --lp-card-fill-hover: rgba(31, 39, 34, 0.88);\n  --lp-card-tile-fill: rgba(28, 36, 31, 0.78);\n  --lp-glass-surface: rgba(24, 31, 27, 0.80);\n  --lp-glass-surface-strong: rgba(30, 38, 33, 0.88);\n  --lp-glass-sidebar: #0f1412;\n  --lp-glass-overlay: rgba(26, 33, 29, 0.92);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.10);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.07);\n  --lp-glass-shadow: 0 16px 38px rgba(0, 0, 0, 0.50), 0 2px 10px rgba(0, 0, 0, 0.34);\n  --lp-glass-filter: blur(18px) saturate(125%) brightness(1.02);\n  --lp-glass-filter-strong: blur(22px) saturate(115%);\n  --lp-tooltip-bg: #0f1512;\n  --lp-tooltip-label: #e6ebe3;\n  --lp-tooltip-key-bg: #2b3a33;\n  --lp-accent: #c9a27f;\n  --lp-milk-fill: rgba(24, 31, 27, 0.80);\n  --lp-milk-edge: rgba(255, 255, 255, 0.12);\n  --lp-milk-chip: rgba(255, 255, 255, 0.055);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.10);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.09);\n  --lp-haze-a: rgba(125, 196, 166, 0.10);\n  --lp-haze-b: rgba(201, 162, 127, 0.08);\n}\n\n/* 材质 frost · 配色 海盐雾蓝（浅色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-lp-palette=\"mist\"] {\n  color: #232b36;\n  background-color: #f6f8fb;\n  --lp-primary: #5285b5;\n  --lp-primary-hover: #45739c;\n  --lp-primary-active: #3a6386;\n  --lp-primary-rgb: 82, 133, 181;\n  --lp-bg-base: #f6f8fb;\n  --lp-bg-1: #edf3f9;\n  --lp-bg-2: #eaf0f8;\n  --lp-bg-3: #dfe7f2;\n  --lp-bg-skeleton: #edf2f9;\n  --lp-text-primary: #232b36;\n  --lp-text-secondary: #4c5866;\n  --lp-text-tertiary: #737f8d;\n  --lp-text-muted: #98a2af;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #e2e8f1;\n  --lp-border-2: #d2dbe8;\n  --lp-border-3: #bccada;\n  --lp-border-special: #92b4d2;\n  --lp-success: #4c9678;\n  --lp-warning: #b07d3c;\n  --lp-danger: #c2667a;\n  --lp-info: #5285b5;\n  --lp-card-fill: rgba(255, 255, 255, 0.78);\n  --lp-card-fill-hover: rgba(250, 252, 255, 0.92);\n  --lp-card-tile-fill: rgba(242, 246, 252, 0.82);\n  --lp-glass-surface: rgba(255, 255, 255, 0.80);\n  --lp-glass-surface-strong: rgba(255, 255, 255, 0.90);\n  --lp-glass-sidebar: #f1f5fa;\n  --lp-glass-overlay: rgba(251, 253, 255, 0.94);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.95);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.70);\n  --lp-glass-shadow: 0 12px 32px rgba(48, 60, 76, 0.07), 0 2px 8px rgba(48, 60, 76, 0.04);\n  --lp-glass-filter: blur(18px) saturate(135%);\n  --lp-glass-filter-strong: blur(22px) saturate(118%);\n  --lp-tooltip-bg: #2a323d;\n  --lp-tooltip-label: #eef3f8;\n  --lp-tooltip-key-bg: #414d5d;\n  --lp-accent: #99c5c9;\n  --lp-milk-fill: rgba(252, 253, 255, 0.80);\n  --lp-milk-edge: rgba(255, 255, 255, 0.92);\n  --lp-milk-chip: rgba(233, 238, 245, 0.62);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.78);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.86);\n  --lp-haze-a: rgba(130, 168, 208, 0.16);\n  --lp-haze-b: rgba(153, 197, 201, 0.10);\n}\n\n/* 材质 frost · 配色 海盐雾蓝（深色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-lp-palette=\"mist\"][data-ds-dark-theme] {\n  color: #e7edf4;\n  background-color: #10151c;\n  --lp-primary: #82b3e0;\n  --lp-primary-hover: #9cc7ee;\n  --lp-primary-active: #6699c7;\n  --lp-primary-rgb: 130, 179, 224;\n  --lp-bg-base: #10151c;\n  --lp-bg-1: #141b23;\n  --lp-bg-2: #1a222c;\n  --lp-bg-3: #212b37;\n  --lp-bg-skeleton: #182029;\n  --lp-text-primary: #e7edf4;\n  --lp-text-secondary: #a7b3c1;\n  --lp-text-tertiary: #7c8896;\n  --lp-text-muted: #5d6874;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #1f2731;\n  --lp-border-2: #29323e;\n  --lp-border-3: #384453;\n  --lp-border-special: #4d6a85;\n  --lp-success: #7dc4a6;\n  --lp-warning: #d1a061;\n  --lp-danger: #dd8f9c;\n  --lp-info: #82b3e0;\n  --lp-card-fill: rgba(20, 27, 35, 0.74);\n  --lp-card-fill-hover: rgba(27, 35, 45, 0.88);\n  --lp-card-tile-fill: rgba(23, 31, 40, 0.78);\n  --lp-glass-surface: rgba(20, 27, 35, 0.80);\n  --lp-glass-surface-strong: rgba(26, 34, 44, 0.88);\n  --lp-glass-sidebar: #0c1117;\n  --lp-glass-overlay: rgba(23, 31, 40, 0.92);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.10);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.07);\n  --lp-glass-shadow: 0 16px 38px rgba(0, 0, 0, 0.50), 0 2px 10px rgba(0, 0, 0, 0.34);\n  --lp-glass-filter: blur(18px) saturate(125%) brightness(1.02);\n  --lp-glass-filter-strong: blur(22px) saturate(115%);\n  --lp-tooltip-bg: #0d1319;\n  --lp-tooltip-label: #e6edf4;\n  --lp-tooltip-key-bg: #29394a;\n  --lp-accent: #8fb6b9;\n  --lp-milk-fill: rgba(21, 28, 37, 0.80);\n  --lp-milk-edge: rgba(255, 255, 255, 0.12);\n  --lp-milk-chip: rgba(255, 255, 255, 0.055);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.10);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.09);\n  --lp-haze-a: rgba(130, 179, 224, 0.10);\n  --lp-haze-b: rgba(143, 182, 185, 0.08);\n}\n\n/* 材质 frost · 配色 奶樱芋泥（浅色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-lp-palette=\"taro\"] {\n  color: #2e2429;\n  background-color: #faf6f8;\n  --lp-primary: #c47694;\n  --lp-primary-hover: #ab6480;\n  --lp-primary-active: #92546d;\n  --lp-primary-rgb: 196, 118, 148;\n  --lp-bg-base: #faf6f8;\n  --lp-bg-1: #f5edf2;\n  --lp-bg-2: #f0e6ed;\n  --lp-bg-3: #e7d9e3;\n  --lp-bg-skeleton: #f5ecf1;\n  --lp-text-primary: #2e2429;\n  --lp-text-secondary: #584a51;\n  --lp-text-tertiary: #827079;\n  --lp-text-muted: #a6959d;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #eee0e8;\n  --lp-border-2: #e3d0da;\n  --lp-border-3: #d3bdcc;\n  --lp-border-special: #dba5bd;\n  --lp-success: #4c9678;\n  --lp-warning: #b07d3c;\n  --lp-danger: #c2667a;\n  --lp-info: #6f8fa8;\n  --lp-card-fill: rgba(255, 255, 255, 0.78);\n  --lp-card-fill-hover: rgba(255, 251, 253, 0.92);\n  --lp-card-tile-fill: rgba(252, 244, 249, 0.82);\n  --lp-glass-surface: rgba(255, 255, 255, 0.80);\n  --lp-glass-surface-strong: rgba(255, 255, 255, 0.90);\n  --lp-glass-sidebar: #f7f0f4;\n  --lp-glass-overlay: rgba(255, 252, 253, 0.94);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.95);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.70);\n  --lp-glass-shadow: 0 12px 32px rgba(74, 52, 62, 0.07), 0 2px 8px rgba(74, 52, 62, 0.04);\n  --lp-glass-filter: blur(18px) saturate(135%);\n  --lp-glass-filter-strong: blur(22px) saturate(118%);\n  --lp-tooltip-bg: #33262e;\n  --lp-tooltip-label: #fbf0f5;\n  --lp-tooltip-key-bg: #553c48;\n  --lp-accent: #b5a2d6;\n  --lp-milk-fill: rgba(255, 251, 250, 0.80);\n  --lp-milk-edge: rgba(255, 255, 255, 0.92);\n  --lp-milk-chip: rgba(243, 233, 238, 0.62);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.78);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.86);\n  --lp-haze-a: rgba(214, 160, 184, 0.16);\n  --lp-haze-b: rgba(181, 162, 214, 0.10);\n}\n\n/* 材质 frost · 配色 奶樱芋泥（深色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-style=\"frost\"][data-lp-palette=\"taro\"][data-ds-dark-theme] {\n  color: #f2e9ee;\n  background-color: #181318;\n  --lp-primary: #e09ab5;\n  --lp-primary-hover: #eeb2c7;\n  --lp-primary-active: #c9809c;\n  --lp-primary-rgb: 224, 154, 181;\n  --lp-bg-base: #181318;\n  --lp-bg-1: #1c161b;\n  --lp-bg-2: #241d23;\n  --lp-bg-3: #2d242b;\n  --lp-bg-skeleton: #211a20;\n  --lp-text-primary: #f2e9ee;\n  --lp-text-secondary: #c0aeb7;\n  --lp-text-tertiary: #95818c;\n  --lp-text-muted: #6d5c66;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #2a2026;\n  --lp-border-2: #382b33;\n  --lp-border-3: #483845;\n  --lp-border-special: #6b4a5b;\n  --lp-success: #7dc4a6;\n  --lp-warning: #d1a061;\n  --lp-danger: #dd8f9c;\n  --lp-info: #a2b6cc;\n  --lp-card-fill: rgba(29, 23, 28, 0.74);\n  --lp-card-fill-hover: rgba(38, 30, 36, 0.88);\n  --lp-card-tile-fill: rgba(33, 26, 31, 0.78);\n  --lp-glass-surface: rgba(29, 23, 28, 0.80);\n  --lp-glass-surface-strong: rgba(36, 28, 34, 0.88);\n  --lp-glass-sidebar: #140f13;\n  --lp-glass-overlay: rgba(33, 26, 31, 0.92);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.10);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.07);\n  --lp-glass-shadow: 0 16px 38px rgba(0, 0, 0, 0.50), 0 2px 10px rgba(0, 0, 0, 0.34);\n  --lp-glass-filter: blur(18px) saturate(125%) brightness(1.02);\n  --lp-glass-filter-strong: blur(22px) saturate(115%);\n  --lp-tooltip-bg: #150f13;\n  --lp-tooltip-label: #f7eaf0;\n  --lp-tooltip-key-bg: #4a3340;\n  --lp-accent: #c2aadf;\n  --lp-milk-fill: rgba(31, 24, 30, 0.80);\n  --lp-milk-edge: rgba(255, 255, 255, 0.12);\n  --lp-milk-chip: rgba(255, 255, 255, 0.055);\n  --lp-milk-chip-hover: rgba(255, 255, 255, 0.10);\n  --lp-milk-chip-edge: rgba(255, 255, 255, 0.09);\n  --lp-haze-a: rgba(224, 154, 181, 0.10);\n  --lp-haze-b: rgba(181, 162, 214, 0.08);\n}\n\n/* --- 10. 无障碍与降低透明度降级 ---\n   系统开启「降低透明度」时，把玻璃换成不透明等效底色并关掉 blur 与折射。\n   两个坑：1) 不写死任何配色色值，引用 --lp-bg-1 / --lp-bg-base，深浅两档与六套\n   配色都自动成立；2) 本块选择器只有一个属性选择器，而配色覆盖块是三个\n   （body[...][data-lp-style][data-lp-palette]），不加 !important 会完全不生效。 */\n@media (prefers-reduced-transparency: reduce) {\n  body[data-dsh-style-liquid-pistachio] {\n    --lp-mat-card-fill: var(--lp-bg-1) !important;\n    --lp-mat-card-sheen: none !important;\n    --lp-mat-card-edge: var(--lp-border-2) !important;\n    --lp-mat-card-rim: transparent !important;\n    --lp-mat-card-inner: transparent !important;\n    --lp-mat-chip-fill: var(--lp-bg-1) !important;\n    --lp-mat-chip-hover: var(--lp-bg-2) !important;\n    --lp-mat-to-bottom-bg: var(--lp-bg-1) !important;\n    --lp-mat-bar-bg: var(--lp-bg-base) !important;\n    --lp-mat-code-bg: var(--lp-bg-1) !important;\n    --lp-mat-menu-fill: var(--lp-bg-1) !important;\n    /* 悬停卡不吃 blur，平时靠 94% 卡底挡字；降到实色时才真正不透字。 */\n    --dsw-alias-hovercard-bg: var(--lp-bg-1) !important;\n    --lp-mat-filter: none !important;\n    --lp-mat-filter-strong: none !important;\n    --lp-glass-refract-filter: none !important;\n    --lp-glass-surface: var(--lp-bg-1) !important;\n    --lp-glass-surface-strong: var(--lp-bg-1) !important;\n    --lp-glass-sidebar: var(--lp-bg-1) !important;\n    --lp-glass-overlay: var(--lp-bg-1) !important;\n    --lp-milk-fill: var(--lp-bg-1) !important;\n    --lp-milk-chip: var(--lp-bg-1) !important;\n    --lp-milk-chip-hover: var(--lp-bg-2) !important;\n  }\n\n  /* 压缩态标题条特异性更高（多一个 [data-compact]），两个选择器都要列 */\n  body[data-dsh-style-liquid-pistachio] :is([class$=\"_pageBar\"], [class*=\"_pageBar \"], [class*=\"_pageBar_\"])[data-natural]::before,\n  body[data-dsh-style-liquid-pistachio] :is([class$=\"_pageBar\"], [class*=\"_pageBar \"], [class*=\"_pageBar_\"])[data-natural][data-compact]::before {\n    background: var(--lp-bg-base) !important;\n  }\n\n  body[data-dsh-style-liquid-pistachio] :is([class$=\"_toBottom\"], [class*=\"_toBottom \"], [class*=\"_toBottom_\"]) {\n    -webkit-backdrop-filter: none !important;\n    backdrop-filter: none !important;\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  body[data-dsh-style-liquid-pistachio]::before {\n    animation: none;\n  }\n}\n";
    const SHEET_ID = "dsh-skin-liquid-pistachio/theme.css";
    const FAVICON_TEMPLATE = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"32\" height=\"32\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"__C1__\"/><stop offset=\"100%\" stop-color=\"__C2__\"/></linearGradient></defs><circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"url(#g)\"/><circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\"0.7\" stroke-width=\"2\"/><ellipse cx=\"12\" cy=\"11\" rx=\"4.5\" ry=\"2.6\" transform=\"rotate(-25 12 11)\" fill=\"#ffffff\" fill-opacity=\"0.55\"/></svg>";
    const STYLE_IDS = ["crystal","frost"];
    const PALETTE_IDS = ["pistachio","mist","taro"];
    const STYLE_META = [{"id":"crystal","label":"清透水光","labelEn":"Liquid Crystal","title":"液态玻璃","titleEn":"Liquid Glass","hint":"无色冰透玻璃 + 1px 镜面高光边，靠前后景深撑高级感；默认开启边缘折射。","hintEn":"Colourless crystal glass with a 1px mirror rim, depth over tint. Edge refraction is on by default.","dot":["#f6faf8","#289675"]},{"id":"frost","label":"奶油磨砂","labelEn":"Soft Macaron Frost","title":"奶油毛玻璃","titleEn":"Soft Macaron Frost","hint":"高奶白磨砂 + 全屏奶雾，温柔包裹；默认纯磨砂无重影，折射可选。","hintEn":"High-milk frosted glass over a milk-foam canvas; no text ghosting, refraction optional.","dot":["#f7f8f4","#dfb899"]}];
    const PALETTE_META = {"crystal":[{"id":"pistachio","label":"青瓷水光","labelEn":"Porcelain Mint","dot":["#289675","#9ce8cf"]},{"id":"mist","label":"冰川海盐","labelEn":"Glacier Salt","dot":["#347fd1","#a4d3ff"]},{"id":"taro","label":"雾樱水晶","labelEn":"Frost Sakura","dot":["#cc628f","#f8c6dc"]}],"frost":[{"id":"pistachio","label":"燕麦开心果","labelEn":"Oat Pistachio","dot":["#4c9678","#dfb899"]},{"id":"mist","label":"海盐雾蓝","labelEn":"Sea Salt Mist","dot":["#5285b5","#99c5c9"]},{"id":"taro","label":"奶樱芋泥","labelEn":"Milk Sakura Taro","dot":["#c47694","#b5a2d6"]}]};
    const STYLE_ALIASES = {"crystal":"crystal","clear":"crystal","liquid":"crystal","glass":"crystal","清透":"crystal","水光":"crystal","清透水光":"crystal","液态玻璃":"crystal","晶透":"crystal","frost":"frost","macaron":"frost","milk":"frost","matte":"frost","奶油":"frost","磨砂":"frost","奶油磨砂":"frost","毛玻璃":"frost","马卡龙":"frost"};
    const PALETTE_ALIASES = {"pistachio":"pistachio","开心果":"pistachio","奶绿":"pistachio","燕麦":"pistachio","燕麦开心果":"pistachio","oat":"pistachio","青瓷":"pistachio","青瓷水光":"pistachio","porcelain":"pistachio","mist":"mist","mint":"mist","薄荷":"mist","海盐":"mist","雾蓝":"mist","海盐雾蓝":"mist","冰川":"mist","冰川海盐":"mist","glacier":"mist","taro":"taro","sakura":"taro","樱花":"taro","奶樱":"taro","芋泥":"taro","奶樱芋泥":"taro","雾樱":"taro","雾樱水晶":"taro"};

    /**
 * Liquid Glass SVG Refraction Engine (Chromium feDisplacementMap)
 * ----------------------------------------------------------------------------
 * 精准定位整个圆角输入框胶囊卡片（同时兼容 textarea 与 contenteditable 富文本编辑器）：
 * - 从页面中的主输入区向上查找真正的圆角卡片容器（绝不误伤外层全宽 dock）
 * - 用圆角矩形 SDF 生成边缘法线位移贴图（中心 0 位移，保证输入文字 100% 锐利）
 * - 严格声明 color-interpolation-filters="sRGB"
 * - 仅在 Chromium 环境启用，非 Chromium 自动回退到纯 CSS 液态玻璃
 */

const SVG_FILTER_ID = 'dsh-liquid-pistachio-refract'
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
function mountLiquidRefraction() {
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


    /** 品牌接管（标题 + favicon）默认关闭：皮肤不该默认抢用户的标签页标题。 */
    let rebrandOn = false;
    /** 强制开启折射。false 时跟随材质：清透水光开、奶油磨砂关。 */
    let forcedRefract = false;
    /** 当前材质（决定折射默认值与标题后缀）。 */
    let styleNow = "crystal";
    /** 折射引擎的清理函数；null 表示当前没挂。 */
    let disposeRefract = null;
    let faviconLink = null;

    function normalizeStyle(value) {
      if (typeof value !== "string") return null;
      const key = value.trim();
      const lower = key.toLowerCase();
      return STYLE_ALIASES[lower] || STYLE_ALIASES[key] || (STYLE_IDS.indexOf(lower) >= 0 ? lower : null);
    }

    function normalizePalette(value) {
      if (typeof value !== "string") return null;
      const key = value.trim();
      const lower = key.toLowerCase();
      return PALETTE_ALIASES[lower] || PALETTE_ALIASES[key] || (PALETTE_IDS.indexOf(lower) >= 0 ? lower : null);
    }

    function currentStyleId() {
      return document.body.dataset.lpStyle || STYLE_IDS[0];
    }

    function currentPaletteId() {
      return document.body.dataset.lpPalette || "pistachio";
    }

    function styleMeta(id) {
      for (let i = 0; i < STYLE_META.length; i += 1) {
        if (STYLE_META[i].id === id) return STYLE_META[i];
      }
      return STYLE_META[0];
    }

    function paletteMeta(styleId, paletteId) {
      const list = PALETTE_META[styleId] || PALETTE_META[STYLE_IDS[0]];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i].id === paletteId) return list[i];
      }
      return list[0];
    }

    /** 标题与 favicon 跟着「材质 + 配色」走。 */
    function applyBranding() {
      const style = styleNow;
      const meta = paletteMeta(style, currentPaletteId());
      const suffix = detectLang() === "en" ? styleMeta(style).titleEn : styleMeta(style).title;
      document.title = meta.label + " · " + suffix;
      if (faviconLink) {
        const svg = FAVICON_TEMPLATE.split("__C1__").join(meta.dot[0]).split("__C2__").join(meta.dot[1]);
        faviconLink.href = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
      }
    }

    function applyPalette(requested) {
      const id = normalizePalette(requested) || "pistachio";
      document.body.dataset.lpPalette = id;
      if (rebrandOn) applyBranding();
    }

    /** 折射：强制开关为真、或材质是清透水光时才挂引擎。 */
    function wantsRefraction() {
      return forcedRefract === true || styleNow === "crystal";
    }

    /**
     * 挂载/卸载折射引擎。幂等：重复调用不会叠第二套 SVG 滤镜。
     * 顺序要点：先给 body 打 data-lp-refract="on"（奶油磨砂要靠它切半透底），
     * 再挂引擎——反过来的话引擎算完贴图，卡片还是奶白底，折光看不出来。
     */
    function syncRefraction() {
      var want = wantsRefraction();
      if (want && disposeRefract === null) {
        document.body.dataset.lpRefract = "on";
        try {
          disposeRefract = mountLiquidRefraction() || function () {};
        } catch (error) {
          disposeRefract = function () {};
        }
      } else if (!want && disposeRefract !== null) {
        try {
          disposeRefract();
        } catch (error) {}
        disposeRefract = null;
        delete document.body.dataset.lpRefract;
      }
    }

    function applyStyle(requested) {
      const id = normalizeStyle(requested) || "crystal";
      styleNow = id;
      document.body.dataset.lpStyle = id;
      syncRefraction();
      if (rebrandOn) applyBranding();
    }

    /** DSH locale 服务句柄：拿得到时它才是权威语言来源，<html lang> 只是它的影子。 */
    let localeFace = null;

    /** 界面语言：优先 DSH locale 服务，其次文档 lang，最后浏览器语言；只有明确 zh* 才走中文。 */
    function detectLang() {
      var active = null;
      if (localeFace && typeof localeFace.getLocale === "function") {
        try {
          var snapshot = localeFace.getLocale();
          if (snapshot && typeof snapshot.active === "string") active = snapshot.active;
        } catch (error) {
          active = null;
        }
      }
      if (!active && document.documentElement) active = document.documentElement.lang;
      if (!active && typeof navigator !== "undefined") active = navigator.language;
      return String(active || "zh").toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
    }

    /**
     * 语言必须跟着界面走，不能算一次就钉死：
     * DSH 静态页写死 <html lang="en">，真正的语言由 locale 服务稍后改写，
     * 插件模块初始化早于这次改写。所以这里渲染期读取，并同时监听两路变化。
     */
    function useLang() {
      var pair = react.useState(detectLang);
      var setLang = pair[1];
      react.useEffect(function () {
        var update = function () {
          setLang(detectLang());
        };
        var offLocale = null;
        if (localeFace && typeof localeFace.subscribe === "function") {
          try {
            offLocale = localeFace.subscribe(update);
          } catch (error) {
            offLocale = null;
          }
        }
        var observer = null;
        if (typeof MutationObserver === "function") {
          observer = new MutationObserver(update);
          observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["lang"],
          });
        }
        window.addEventListener("languagechange", update);
        update();
        return function () {
          if (typeof offLocale === "function") offLocale();
          if (observer) observer.disconnect();
          window.removeEventListener("languagechange", update);
        };
      }, []);
      return pair[0];
    }

    const STRINGS = {
      zh: {
        material: "材质",
        materialHint: "点选即切换材质层与折射默认值；也可以直接在下面的原始配置里改 style 字段。",
        palette: "配色",
        paletteHint: "同一色相在两种材质下各有一套取色：清透水光是低荧光纯度，奶油磨砂是低饱和莫兰迪。",
        unavailable: "配置命名空间不可用，请重新装载插件后再试。",
        loading: "读取中…",
        saved: "已保存",
        failed: "保存失败，请重试",
      },
      en: {
        material: "Material",
        materialHint: "Pick a material to swap the glass layer and the refraction default. You can also edit the style field in the raw config below.",
        palette: "Palette",
        paletteHint: "Each hue carries two colour disciplines: pure low-fluorescence for Crystal, muted Morandi for Frost.",
        unavailable: "Config namespace unavailable. Reload the plugin and try again.",
        loading: "Loading…",
        saved: "Saved",
        failed: "Save failed, please retry",
      },
    };

    function t(key, lang) {
      var pack = STRINGS[lang || detectLang()] || STRINGS.zh;
      return pack[key] || STRINGS.zh[key];
    }

    /** 插件页「配置」区：材质 + 配色两组卡片，写入即生效。 */
    function ConfigSection(props) {
      const scope = props.scope;
      const [snapshot, setSnapshot] = react.useState(function () {
        return scope.getSnapshot();
      });
      const [busy, setBusy] = react.useState(false);
      const [note, setNote] = react.useState(null);
      const lang = useLang();

      react.useEffect(function () {
        let alive = true;
        const sync = function () {
          if (alive) setSnapshot(scope.getSnapshot());
        };
        const un = typeof scope.subscribe === "function" ? scope.subscribe(sync) : null;
        return function () {
          alive = false;
          if (un) un();
        };
      }, [scope]);

      if (snapshot.status === "unavailable") {
        return h("p", { className: "lp-cfg-hint" }, t("unavailable", lang));
      }
      const ready = snapshot.status === "ready" && snapshot.value !== undefined;
      if (!ready) return h("p", { className: "lp-cfg-hint" }, t("loading", lang));

      const activeStyle = normalizeStyle(snapshot.value.style) || "crystal";
      const activePalette = normalizePalette(snapshot.value.palette) || "pistachio";
      const styles = STYLE_META;
      const palettes = PALETTE_META[activeStyle] || PALETTE_META[STYLE_IDS[0]];
      const activeStyleMeta = styleMeta(activeStyle);

      function choose(field, id) {
        if (busy) return;
        setBusy(true);
        setNote(null);
        if (field === "style") applyStyle(id);
        else applyPalette(id);
        const revision = snapshot.revision;
        const write =
          typeof scope.mutate === "function"
            ? scope.mutate([{ op: "set", path: [field], value: id }], revision)
            : scope.set(field, id);
        Promise.resolve(write).then(
          function () {
            setBusy(false);
            setSnapshot(scope.getSnapshot());
            setNote(t("saved", lang));
          },
          function () {
            setBusy(false);
            setSnapshot(scope.getSnapshot());
            const snap = scope.getSnapshot();
            if (snap && snap.status === "ready" && snap.value) {
              applyStyle(snap.value.style);
              applyPalette(snap.value.palette);
            }
            setNote(t("failed", lang));
          },
        );
      }

      function chip(id, label, dot, active, onClick) {
        return h(
          "button",
          {
            key: id,
            type: "button",
            disabled: busy,
            className: "lp-cfg-chip" + (active ? " is-active" : ""),
            onClick: onClick,
          },
          h("span", {
            className: "lp-cfg-dot",
            style: { background: "linear-gradient(135deg, " + dot[0] + " 0%, " + dot[1] + " 100%)" },
          }),
          h("span", null, label),
        );
      }

      return h(
        "div",
        { className: "lp-cfg" },
        h(
          "div",
          { className: "lp-cfg-group" },
          h("div", { className: "lp-cfg-title" }, t("material", lang)),
          h("div", { className: "lp-cfg-hint" }, t("materialHint", lang)),
          h(
            "div",
            { className: "lp-cfg-row" },
            styles.map(function (item) {
              return chip(
                item.id,
                lang === "en" ? item.labelEn : item.label,
                item.dot,
                activeStyle === item.id,
                function () {
                  choose("style", item.id);
                },
              );
            }),
          ),
          h("div", { className: "lp-cfg-hint" }, lang === "en" ? activeStyleMeta.hintEn : activeStyleMeta.hint),
        ),
        h(
          "div",
          { className: "lp-cfg-group" },
          h("div", { className: "lp-cfg-title" }, t("palette", lang)),
          h("div", { className: "lp-cfg-hint" }, t("paletteHint", lang)),
          h(
            "div",
            { className: "lp-cfg-row" },
            palettes.map(function (item) {
              return chip(
                item.id,
                lang === "en" ? item.labelEn : item.label,
                item.dot,
                activePalette === item.id,
                function () {
                  choose("palette", item.id);
                },
              );
            }),
          ),
        ),
        note ? h("div", { className: "lp-cfg-note" }, note) : null,
      );
    }

    function mountConfigSection(ctx) {
      let forms;
      try {
        forms = ctx.configForms;
      } catch (error) {
        return;
      }
      if (!forms || typeof forms.get !== "function") return;
      const scope = forms.get("ui-skin-liquid-pistachio");

      // 配置一旦就绪就把材质/配色同步到 body，并持续跟随设置文档变化
      const syncFromScope = function () {
        const snap = scope.getSnapshot();
        if (snap && snap.status === "ready" && snap.value) {
          styleNow = normalizeStyle(snap.value.style) || "crystal";
          applyStyle(styleNow);
          applyPalette(snap.value.palette);
        }
      };
      syncFromScope();
      if (typeof scope.subscribe === "function") {
        const off = scope.subscribe(syncFromScope);
        ctx.effect(() => () => {
          if (typeof off === "function") off();
        }, "ui-skin-liquid-pistachio: 配置订阅");
      }

      // whileServed：命名空间在设置文档就绪前不注册，避免渲染出「不可用」占位
      const register = function () {
        return ctx.slots.inject("plugins.bundle.config", function () {
          return ctx.slots.register(
            { name: "plugins.bundle.config", key: "dsh-skin-liquid-pistachio" },
            function (props) {
              return h(ConfigSection, Object.assign({}, props, { scope: scope }));
            },
          );
        });
      };
      if (typeof forms.whileServed === "function") {
        ctx.effect(() => forms.whileServed(["ui-skin-liquid-pistachio"], register), "ui-skin-liquid-pistachio: 配置区");
      } else {
        register();
      }
    }

    function apply(ctx, config) {
      const body = document.body;
      // locale 服务是 DSH 的权威语言来源；拿不到就退回 <html lang>，两条路都不能让插件挂掉
      try {
        localeFace = ctx && ctx.locale ? ctx.locale : null;
      } catch (error) {
        localeFace = null;
      }
      const originalTitle = document.title;
      body.dataset.dshStyleLiquidPistachio = "";

      let styleTag = document.querySelector("style[data-plugin-css=" + JSON.stringify(SHEET_ID) + "]");
      const ownsStyle = styleTag === null;
      if (ownsStyle) {
        styleTag = document.createElement("style");
        styleTag.dataset.plugin = "dsh-skin-liquid-pistachio";
        styleTag.dataset.pluginCss = SHEET_ID;
        styleTag.textContent = THEME_CSS;
        document.head.appendChild(styleTag);
      }

      // volatile 字段在运行时是句柄，普通字段是值：两种都兼容
      function readField(name) {
        var raw = config ? config[name] : undefined;
        if (raw && typeof raw === "object" && typeof raw.get === "function") return raw.get();
        return raw;
      }

      rebrandOn = readField("rebrand") === true;
      forcedRefract = readField("refraction") === true;
      applyStyle(readField("style"));
      applyPalette(readField("palette"));
      mountConfigSection(ctx);

      if (rebrandOn) {
        faviconLink = document.createElement("link");
        faviconLink.rel = "icon";
        document.head.append(faviconLink);
        applyBranding();
      }

      ctx.effect(() => () => {
        if (disposeRefract) {
          try {
            disposeRefract();
          } catch (error) {}
          disposeRefract = null;
        }
        delete body.dataset.lpStyle;
        delete body.dataset.lpPalette;
        delete body.dataset.lpRefract;
        delete body.dataset.dshStyleLiquidPistachio;
        if (ownsStyle && styleTag) styleTag.remove();
        if (faviconLink) {
          faviconLink.remove();
          faviconLink = null;
        }
        if (rebrandOn) document.title = originalTitle;
        rebrandOn = false;
        forcedRefract = false;
        styleNow = "crystal";
        localeFace = null;
      }, "ui-skin-liquid-pistachio: 液态玻璃皮肤");
    }

    exports.apply = apply;
    exports.inject = ["slots", "configForms"];
    return module.exports;
  }
});
