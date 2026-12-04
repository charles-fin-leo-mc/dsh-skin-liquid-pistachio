window.__ModuleLoader__.load({
  id: "dsh-skin-liquid-pistachio",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const react = require("react");
    const h = react.createElement;

    const THEME_CSS = "/* ============================================================================\r\n * 奶油开心果与蜜瓜 · 液态玻璃主题 (Pistachio & Cantaloupe Liquid Glass)\r\n * ----------------------------------------------------------------------------\r\n * 基于对本机 DSH app.asar 内 269 个前端 UI 文件的真实令牌与 CSS Module 扫描：\r\n *   1. 色板层：浅色挂 body[data-dsh-style-liquid-pistachio]，深色差异项挂\r\n *      body[data-dsh-style-liquid-pistachio][data-ds-dark-theme]\r\n *   2. 令牌映射层：覆盖高频 --dsw-alias-* / --dsw-specific-* 颜色令牌\r\n *      （文字 / 表面 / 边框 / 卡片 / 设置页 / 滚动条 / 链接 / 状态 / 按钮 / Diff），\r\n *      不改动结构令牌（圆角/字号/字体/焦点环/遮罩）与 color-mix 派生状态底色。\r\n *   3. 液态玻璃材质层：\r\n *      - 焦点胶囊（[class*=\"_composerSeat\"] [class*=\"_card\"]）：菲涅尔双层高光 +\r\n *        Chromium 原生 SVG feDisplacementMap 真实边缘折射\r\n *      - 悬浮菜单/弹层（_dialog / _moreMenu / _viewsMoreMenu / _addMenu / [role=\"menu\"]）\r\n *      - 用户气泡（_bubble）：浅开心果→浅蜜瓜渐变玻璃 + 深松墨绿字\r\n *      - 思考/工具/文件卡片（_reasoning / _ioCard / _fileCard）：轻透奶油玻璃\r\n *      - 浅色清新玻璃代码块（pre / pre code 显式双设字色，行内 code 浅蜜瓜胶囊）\r\n *   4. 布局安全红线：绝不给侧边栏/主框架等祖先加 backdrop-filter，\r\n *      避免创建 containing block 导致 position: fixed 按钮（如侧栏折叠键）错位。\r\n * ============================================================================ */\r\n\r\n/* --- 1. 浅色色板（奶油开心果 × 蜜瓜马卡龙） --- */\r\nbody[data-dsh-style-liquid-pistachio] {\r\n  color: #1b2e26;\r\n  background-color: #f5fbf7;\r\n\r\n  /* 主强调色：清透翡翠开心果 */\r\n  --lp-primary: #10b981;\r\n  --lp-primary-hover: #059669;\r\n  --lp-primary-active: #047857;\r\n  --lp-primary-soft: #dcfce7;\r\n  --lp-primary-soft-hover: #c5f5d8;\r\n  --lp-primary-border: #86e6be;\r\n  --lp-primary-rgb: 16, 185, 129;\r\n\r\n  /* 辅点缀色：蜜瓜马卡龙 */\r\n  --lp-melon: #ff9f68;\r\n  --lp-melon-soft: #ffedd5;\r\n  --lp-melon-rgb: 255, 159, 104;\r\n\r\n  /* 弥散光斑色（清新明丽四色） */\r\n  --lp-orb-pistachio: #8ef0b8;\r\n  --lp-orb-melon: #ffc494;\r\n  --lp-orb-butter: #ffef9f;\r\n  --lp-orb-mint: #96ebf5;\r\n\r\n  /* 表面色阶（通透奶绿云白） */\r\n  --lp-bg-base: #f5fbf7;\r\n  --lp-bg-1: #eef8f2;\r\n  --lp-bg-2: #e4f3ea;\r\n  --lp-bg-3: #d7ecdf;\r\n  --lp-bg-hover: rgba(16, 185, 129, 0.08);\r\n  --lp-bg-active: rgba(16, 185, 129, 0.14);\r\n  --lp-bg-hover-danger: rgba(226, 85, 111, 0.10);\r\n  --lp-bg-skeleton: #e2f2e9;\r\n\r\n  /* 卡片表面（设置页 / 插件页 / 工具卡片） */\r\n  --lp-card-fill: rgba(255, 255, 255, 0.72);\r\n  --lp-card-fill-hover: rgba(240, 252, 245, 0.88);\r\n  --lp-card-tile-fill: rgba(238, 249, 243, 0.76);\r\n  --lp-card-stroke: rgba(16, 185, 129, 0.18);\r\n\r\n  /* 文字色阶（深松墨绿，高对比护眼） */\r\n  --lp-text-primary: #1b2e26;\r\n  --lp-text-secondary: #466256;\r\n  --lp-text-tertiary: #6d897c;\r\n  --lp-text-muted: #93aba0;\r\n  --lp-text-white: #ffffff;\r\n\r\n  /* 边框色阶 */\r\n  --lp-border-1: #d4e8dc;\r\n  --lp-border-2: #c2dfd0;\r\n  --lp-border-3: #aad0bc;\r\n  --lp-border-special: #7adbb5;\r\n\r\n  /* 状态色（马卡龙清新调） */\r\n  --lp-success: #10b981;\r\n  --lp-warning: #e0862b;\r\n  --lp-danger: #e2556f;\r\n  --lp-info: #229ec4;\r\n  --lp-diff-add-bg: rgba(16, 185, 129, 0.12);\r\n  --lp-diff-del-bg: rgba(226, 85, 111, 0.11);\r\n\r\n  /* 滚动条令牌 */\r\n  --lp-scroll-thumb: rgba(16, 185, 129, 0.34);\r\n  --lp-scroll-thumb-hover: rgba(16, 185, 129, 0.58);\r\n\r\n  /* 液态玻璃材质参数（浅色） */\r\n  --lp-glass-surface: rgba(255, 255, 255, 0.58);\r\n  --lp-glass-surface-strong: rgba(255, 255, 255, 0.76);\r\n  --lp-glass-wash-a: rgba(224, 251, 237, 0.62);\r\n  --lp-glass-wash-b: rgba(255, 240, 224, 0.56);\r\n  --lp-glass-glow: rgba(255, 196, 148, 0.30);\r\n  --lp-btn-grad-a: #0fa874;\r\n  --lp-btn-grad-b: #10b981;\r\n  --lp-btn-grad-c: #34d399;\r\n  --lp-glass-sidebar: rgba(244, 252, 247, 0.70);\r\n  --lp-glass-overlay: rgba(252, 255, 253, 0.82);\r\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.96);\r\n  --lp-glass-edge-bottom: rgba(255, 159, 104, 0.22);\r\n  --lp-glass-hairline: rgba(255, 255, 255, 0.78);\r\n  --lp-glass-shadow:\r\n    0 10px 30px rgba(var(--lp-primary-rgb), 0.09),\r\n    0 2px 8px rgba(var(--lp-primary-rgb), 0.04);\r\n\r\n  /* 焦点胶囊的常驻外投影：用中性冷灰，不用主色。\r\n     饱和主色做环境光，在白底上是一圈绿雾——这是「果冻糖果感」的主要来源，\r\n     真实玻璃的落影是中性暗，不是物体本色。两个变量就是这层材质的松紧旋钮：\r\n     嫌太飘就加大 alpha，嫌太满就收 blur 与 alpha。\r\n     旧值（想换回更「果冻」的一版）：0 12px 34px primary@0.14 + 0 3px 12px melon@0.12。 */\r\n  --lp-capsule-shadow-ambient: 0 10px 28px rgba(24, 40, 35, 0.11);\r\n  --lp-capsule-shadow-near: 0 3px 10px rgba(24, 40, 35, 0.075);\r\n  --lp-glass-filter: blur(10px) saturate(185%) brightness(1.04);\r\n  --lp-glass-refract-filter: url(#dsh-liquid-pistachio-refract) blur(1.5px) saturate(190%) brightness(1.04);\r\n  /* 吸顶标题条专用的一档更厚的玻璃：它下面会滚过列表文字，模糊要压得住，\r\n     所以比卡片那档更重。单独成变量，三套配色深浅两档各自可调，不写死在规则里。 */\r\n  --lp-glass-filter-strong: blur(18px) saturate(160%);\r\n\r\n  /* 用户气泡（浅底深字，避免行内代码/链接冲突） */\r\n  --lp-bubble-bg: #dff6e9;\r\n  --lp-bubble-grad: linear-gradient(135deg, rgba(214, 249, 229, 0.82) 0%, rgba(255, 237, 216, 0.76) 100%);\r\n  --lp-bubble-highlight: #c2f0d7;\r\n\r\n  /* 浅色清新玻璃代码块 */\r\n  --lp-code-block-bg: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(240, 251, 245, 0.72) 100%);\r\n  --lp-code-block-border: rgba(16, 185, 129, 0.22);\r\n  --lp-code-block-text: #1c332a;\r\n  --lp-inline-code-bg: rgba(255, 184, 128, 0.22);\r\n  --lp-inline-code-border: rgba(255, 159, 104, 0.36);\r\n  --lp-inline-code-text: #0f684e;\r\n\r\n  /* 悬浮提示：深开心果墨绿底 + 薄荷白字。DSH 默认从 neutral-bluish 灰阶推导，\r\n     皮肤没有接管那一档，于是气泡是灰黑色，跟开心果配色完全不搭；键帽再混 18% 白\r\n     反而更浅。这里改用自有色板，键帽取「比底色亮一档」的深绿。 */\r\n  --lp-tooltip-bg: #1f3b31;\r\n  --lp-tooltip-label: #eafaf2;\r\n  --lp-tooltip-key-bg: #3a6152;\r\n}\r\n\r\n/* --- 2. 深色色板差异项（夜间薄荷蜜瓜果冻玻璃） --- */\r\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme] {\r\n  color: #eaf6f0;\r\n  background-color: #0d1714;\r\n\r\n  --lp-primary: #34d399;\r\n  --lp-primary-hover: #6ee7b7;\r\n  --lp-primary-active: #10b981;\r\n  --lp-primary-soft: rgba(52, 211, 153, 0.16);\r\n  --lp-primary-soft-hover: rgba(52, 211, 153, 0.24);\r\n  --lp-primary-border: rgba(52, 211, 153, 0.42);\r\n  --lp-primary-rgb: 52, 211, 153;\r\n\r\n  --lp-melon: #fb9e67;\r\n  --lp-melon-soft: rgba(251, 158, 103, 0.16);\r\n  --lp-melon-rgb: 251, 158, 103;\r\n\r\n  --lp-orb-pistachio: #34d399;\r\n  --lp-orb-melon: #fb923c;\r\n  --lp-orb-butter: #fde047;\r\n  --lp-orb-mint: #38bdf8;\r\n\r\n  --lp-bg-base: #0d1714;\r\n  --lp-bg-1: #13221e;\r\n  --lp-bg-2: #1a2d27;\r\n  --lp-bg-3: #223932;\r\n  --lp-bg-hover: rgba(52, 211, 153, 0.10);\r\n  --lp-bg-active: rgba(52, 211, 153, 0.18);\r\n  --lp-bg-hover-danger: rgba(251, 113, 133, 0.14);\r\n  --lp-bg-skeleton: #1b2f29;\r\n\r\n  --lp-card-fill: rgba(21, 38, 33, 0.72);\r\n  --lp-card-fill-hover: rgba(28, 49, 43, 0.86);\r\n  --lp-card-tile-fill: rgba(25, 44, 38, 0.76);\r\n  --lp-card-stroke: rgba(52, 211, 153, 0.22);\r\n\r\n  --lp-text-primary: #eaf6f0;\r\n  --lp-text-secondary: #a8c4b8;\r\n  --lp-text-tertiary: #799a8d;\r\n  --lp-text-muted: #567367;\r\n  --lp-text-white: #ffffff;\r\n\r\n  --lp-border-1: #233b33;\r\n  --lp-border-2: #2d4b41;\r\n  --lp-border-3: #3b6054;\r\n  --lp-border-special: rgba(52, 211, 153, 0.45);\r\n\r\n  --lp-success: #4ade80;\r\n  --lp-warning: #fbbf24;\r\n  --lp-danger: #fb7185;\r\n  --lp-info: #38bdf8;\r\n  --lp-diff-add-bg: rgba(74, 222, 128, 0.14);\r\n  --lp-diff-del-bg: rgba(251, 113, 133, 0.15);\r\n\r\n  --lp-scroll-thumb: rgba(52, 211, 153, 0.30);\r\n  --lp-scroll-thumb-hover: rgba(52, 211, 153, 0.52);\r\n\r\n  --lp-glass-surface: rgba(20, 36, 31, 0.58);\r\n  --lp-glass-surface-strong: rgba(24, 43, 37, 0.74);\r\n  --lp-glass-wash-a: rgba(24, 48, 40, 0.62);\r\n  --lp-glass-wash-b: rgba(44, 34, 28, 0.56);\r\n  --lp-glass-glow: rgba(251, 158, 103, 0.16);\r\n  --lp-btn-grad-a: #0fa874;\r\n  --lp-btn-grad-b: #10b981;\r\n  --lp-btn-grad-c: #34d399;\r\n  --lp-glass-sidebar: rgba(16, 29, 25, 0.72);\r\n  --lp-glass-overlay: rgba(20, 36, 31, 0.86);\r\n  --lp-glass-edge-top: rgba(186, 245, 220, 0.30);\r\n  --lp-glass-edge-bottom: rgba(251, 158, 103, 0.16);\r\n  --lp-glass-hairline: rgba(167, 243, 208, 0.20);\r\n  --lp-glass-shadow:\r\n    0 12px 34px rgba(2, 10, 8, 0.52),\r\n    0 2px 10px rgba(2, 10, 8, 0.36);\r\n  --lp-glass-filter: blur(12px) saturate(175%) brightness(1.06);\r\n  --lp-glass-refract-filter: url(#dsh-liquid-pistachio-refract) blur(2px) saturate(180%) brightness(1.06);\r\n  --lp-glass-filter-strong: blur(18px) saturate(160%);\r\n\r\n  --lp-bubble-bg: #1f3c33;\r\n  --lp-bubble-grad: linear-gradient(135deg, rgba(36, 74, 61, 0.76) 0%, rgba(62, 50, 42, 0.62) 100%);\r\n  --lp-bubble-highlight: #2a4f43;\r\n\r\n  --lp-code-block-bg: linear-gradient(180deg, rgba(14, 26, 23, 0.84) 0%, rgba(10, 20, 17, 0.88) 100%);\r\n  --lp-code-block-border: rgba(52, 211, 153, 0.28);\r\n  --lp-code-block-text: #e2f5ec;\r\n  --lp-inline-code-bg: rgba(52, 211, 153, 0.14);\r\n  --lp-inline-code-border: rgba(52, 211, 153, 0.30);\r\n  --lp-inline-code-text: #a7f3d0;\r\n\r\n  --lp-tooltip-bg: #0f1d19;\r\n  --lp-tooltip-label: #e8f7f0;\r\n  --lp-tooltip-key-bg: #2b5044;\r\n}\r\n\r\n/* --- 3. DSH 原生颜色令牌全表映射（覆盖 app.asar 实扫高频令牌，不碰结构令牌） --- */\r\nbody[data-dsh-style-liquid-pistachio] {\r\n  /* 文字与悬浮卡文字 */\r\n  --dsw-alias-label-primary: var(--lp-text-primary, #1b2e26) !important;\r\n  --dsw-alias-label-secondary: var(--lp-text-secondary, #466256) !important;\r\n  --dsw-alias-label-tertiary: var(--lp-text-tertiary, #6d897c) !important;\r\n  --dsw-alias-label-caption: var(--lp-text-muted, #93aba0) !important;\r\n  --dsw-alias-label-dimmed: var(--lp-text-muted, #93aba0) !important;\r\n  --dsw-alias-label-primary-dimmed: var(--lp-text-muted, #93aba0) !important;\r\n  --dsw-alias-label-on-color: var(--lp-text-white, #ffffff) !important;\r\n  --dsw-alias-label-primary-inverted: var(--lp-text-white, #ffffff) !important;\r\n  --dsw-alias-label-primary-foreground: var(--lp-text-white, #ffffff) !important;\r\n  --dsw-alias-label-primary-bluish: var(--lp-primary, #10b981) !important;\r\n  --dsw-alias-tooltip-bg: var(--lp-tooltip-bg, #1f3b31) !important;\r\n  --dsw-alias-tooltip-key-bg: var(--lp-tooltip-key-bg, #3a6152) !important;\r\n  --dsw-alias-tooltip-label: var(--lp-tooltip-label, #eafaf2) !important;\r\n  --dsw-alias-hovercard-label-secondary: var(--lp-text-secondary, #466256) !important;\r\n  --dsw-alias-hovercard-label-tertiary: var(--lp-text-tertiary, #6d897c) !important;\r\n  --dsw-alias-link: var(--lp-primary-hover, #059669) !important;\r\n  --dsw-alias-menu-icon: var(--lp-text-secondary, #466256) !important;\r\n\r\n  /* 表面与层级（bg-layer-1 保持不透明，防止 128 处 sticky 吸顶条和抽屉透出底下滚动文字） */\r\n  --dsw-alias-bg-base: var(--lp-bg-base, #f5fbf7) !important;\r\n  --dsw-alias-bg-layer-1: var(--lp-bg-1, #eef8f2) !important;\r\n  --dsw-alias-bg-layer-2: var(--lp-bg-2, #e4f3ea) !important;\r\n  --dsw-alias-bg-layer-3: var(--lp-bg-3, #d7ecdf) !important;\r\n  --dsw-alias-bg-overlay: var(--lp-glass-overlay, #fcfffd) !important;\r\n  --dsw-alias-bg-module-platform: var(--lp-bg-2, #e4f3ea) !important;\r\n  --dsw-alias-bg-document-preview: var(--lp-bg-1, #eef8f2) !important;\r\n  --dsw-alias-bg-skeleton: var(--lp-bg-skeleton, #e2f2e9) !important;\r\n  --dsw-alias-markdown-code-block: var(--lp-bg-1, #eef8f2) !important;\r\n  /* 代码块顶栏的色阶：不映射的话它会退回宿主的中性灰，跟三套配色都不同相，\r\n     于是出现「顶栏灰粉、正文白」的表单感。 */\r\n  --dsw-alias-markdown-code-block-banner: rgba(var(--lp-primary-rgb), 0.055) !important;\r\n  --dsw-alias-turn-trigger-bg: var(--lp-glass-surface, #eef8f2) !important;\r\n\r\n  /* 卡片与设置页卡片 */\r\n  --dsw-alias-card-fill: var(--lp-card-fill, #ffffff) !important;\r\n  --dsw-alias-card-fill-hover: var(--lp-card-fill-hover, #f0fcf5) !important;\r\n  --dsw-alias-card-tile-fill: var(--lp-card-tile-fill, #eef9f3) !important;\r\n  --dsw-alias-settings-card-fill: var(--lp-card-fill, #ffffff) !important;\r\n  --dsw-alias-settings-card-stroke: var(--lp-card-stroke, #d4e8dc) !important;\r\n\r\n  /* 边框 */\r\n  --dsw-alias-border-l1: var(--lp-border-1, #d4e8dc) !important;\r\n  --dsw-alias-border-l2: var(--lp-border-2, #c2dfd0) !important;\r\n  --dsw-alias-border-l2-darkmode-thin: var(--lp-border-1, #d4e8dc) !important;\r\n  --dsw-alias-border-l3: var(--lp-border-3, #aad0bc) !important;\r\n  --dsw-alias-border-l4: var(--lp-border-special, #7adbb5) !important;\r\n\r\n  /* 交互态与滚动条 */\r\n  --dsw-alias-interactive-bg-hover: var(--lp-bg-hover, rgba(16, 185, 129, 0.08)) !important;\r\n  --dsw-alias-interactive-bg-hover-solid: var(--lp-bg-2, #e4f3ea) !important;\r\n  --dsw-alias-interactive-bg-hover-danger: var(--lp-bg-hover-danger, rgba(226, 85, 111, 0.10)) !important;\r\n  --dsw-alias-interactive-bg-active: var(--lp-bg-active, rgba(16, 185, 129, 0.14)) !important;\r\n  --dsw-alias-scrollbar-bg-l1: var(--lp-scroll-thumb, rgba(16, 185, 129, 0.34)) !important;\r\n  --dsw-alias-scrollbar-bg-l2: var(--lp-scroll-thumb, rgba(16, 185, 129, 0.34)) !important;\r\n  --dsw-alias-scrollbar-hover-l2: var(--lp-scroll-thumb-hover, rgba(16, 185, 129, 0.58)) !important;\r\n\r\n  /* 品牌、状态与 Diff（不覆盖 state-warn-tertiary 等 color-mix 派生色） */\r\n  --dsw-alias-brand-primary: var(--lp-primary, #10b981) !important;\r\n  --dsw-alias-brand-primary-new-colorprimary-new-color: var(--lp-primary, #10b981) !important;\r\n  --dsw-alias-state-business-primary: var(--lp-primary, #10b981) !important;\r\n  --dsw-alias-state-success-primary: var(--lp-success, #10b981) !important;\r\n  --dsw-alias-state-done-primary: var(--lp-success, #10b981) !important;\r\n  --dsw-alias-state-warn-primary: var(--lp-warning, #e0862b) !important;\r\n  --dsw-alias-state-warn-label: var(--lp-warning, #e0862b) !important;\r\n  --dsw-alias-state-error-primary: var(--lp-danger, #e2556f) !important;\r\n  --dsw-alias-state-idle-primary: var(--lp-text-tertiary, #6d897c) !important;\r\n  --dsw-alias-file-diff-added-bg: var(--lp-diff-add-bg, rgba(16, 185, 129, 0.12)) !important;\r\n  --dsw-alias-file-diff-deleted-bg: var(--lp-diff-del-bg, rgba(226, 85, 111, 0.11)) !important;\r\n\r\n  /* 按钮与控件 */\r\n  --dsw-alias-button-primary-fill: var(--lp-primary, #10b981) !important;\r\n  --dsw-alias-button-primary-hover: var(--lp-primary-hover, #059669) !important;\r\n  --dsw-alias-button-primary-dimmed: var(--lp-primary-soft, #dcfce7) !important;\r\n  --dsw-alias-button-info-fill: var(--lp-primary, #10b981) !important;\r\n  --dsw-alias-button-info-hover: var(--lp-primary-hover, #059669) !important;\r\n  --dsw-alias-button-contrast-fill: var(--lp-primary-hover, #059669) !important;\r\n  --dsw-alias-button-ghost-active-fill: var(--lp-primary-soft, #dcfce7) !important;\r\n  --dsw-alias-button-ghost-active-hover: var(--lp-primary-soft-hover, #c5f5d8) !important;\r\n  --dsw-alias-button-ghost-active-border: var(--lp-primary-border, #86e6be) !important;\r\n  --dsw-alias-button-elevated-fill: var(--lp-glass-surface-strong, #eef8f2) !important;\r\n  --dsw-alias-button-floating-fill: var(--lp-glass-surface-strong, #eef8f2) !important;\r\n  --dsw-alias-button-floating-hover: var(--lp-bg-2, #e4f3ea) !important;\r\n  --dsw-alias-button-tool-bar-fill-invisible: rgba(var(--lp-primary-rgb), 0.28) !important;\r\n  --dsw-alias-button-tool-bar-fill: rgba(var(--lp-primary-rgb), 0.44) !important;\r\n  --dsw-alias-button-tool-bar-hover: rgba(var(--lp-primary-rgb), 0.58) !important;\r\n\r\n  /* 专属区域 */\r\n  --dsw-specific-sidebar-fill: var(--lp-glass-sidebar, #eef8f2) !important;\r\n  --dsw-specific-sidebar-nav-item-active: var(--lp-primary-soft, #dcfce7) !important;\r\n  --dsw-specific-sidebar-nav-item-hover: var(--lp-bg-hover, rgba(16, 185, 129, 0.08)) !important;\r\n  --dsw-specific-sidebar-nav-item-active-accent: var(--lp-primary, #10b981) !important;\r\n  --dsw-specific-bubble: var(--lp-bubble-bg, #dff6e9) !important;\r\n  --dsw-specific-bubble-highlight: var(--lp-bubble-highlight, #c2f0d7) !important;\r\n  --dsw-specific-input-major: var(--lp-glass-surface, #ffffff) !important;\r\n  --dsw-specific-login-input: var(--lp-glass-surface-strong, #ffffff) !important;\r\n  --dsw-specific-menu: var(--lp-glass-overlay, #fcfffd) !important;\r\n  --dsw-specific-selector: var(--lp-glass-surface, #eef8f2) !important;\r\n}\r\n\r\n/* --- 4. 弥散马卡龙柔光画布（让液态玻璃“有色可透、有光可折”） --- */\r\nbody[data-dsh-style-liquid-pistachio] {\r\n  background-color: var(--lp-bg-base) !important;\r\n}\r\n\r\n/* 柔和四角马卡龙光晕：\r\n   - 静态绘制，不做无限动画、不用 mix-blend-mode：\r\n     全屏 mix-blend-mode + 持续动画会让合成器每帧重算整屏混合，是这套皮肤里最贵的常驻开销；\r\n     换成普通 alpha 叠加后视觉几乎一致，但合成层完全静止，空闲时 GPU 零负担。\r\n   - mask-image 让顶部 44px 标题栏平滑渐隐，避开 Windows Electron 原生 titleBarOverlay（右上角三键）\r\n   - z-index: 1 低于 sticky header(z>=2) 与弹层，避免盖住吸顶栏或产生断层线 */\r\nbody[data-dsh-style-liquid-pistachio]::before {\r\n  content: \"\";\r\n  position: fixed;\r\n  inset: -4%;\r\n  pointer-events: none;\r\n  z-index: 1;\r\n  opacity: 0.34;\r\n  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, transparent 44px, black 140px);\r\n  mask-image: linear-gradient(to bottom, transparent 0%, transparent 44px, black 140px);\r\n  background-image:\r\n    radial-gradient(ellipse 38% 34% at 6% 18%, var(--lp-orb-pistachio) 0%, transparent 72%),\r\n    radial-gradient(ellipse 36% 32% at 94% 24%, var(--lp-orb-melon) 0%, transparent 72%),\r\n    radial-gradient(ellipse 40% 34% at 88% 92%, var(--lp-orb-butter) 0%, transparent 72%),\r\n    radial-gradient(ellipse 34% 30% at 10% 90%, var(--lp-orb-mint) 0%, transparent 72%);\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme]::before {\r\n  opacity: 0.22;\r\n}\r\n\r\n/* 主光晕保留的缓慢呼吸动画：仅靠 transform（合成层变换，不触发重绘）。\r\n   默认关闭；需要氛围感时给 body 加 data-lp-motion=\"on\" 才启用。 */\r\nbody[data-dsh-style-liquid-pistachio][data-lp-motion=\"on\"]::before {\r\n  animation: lp-aurora-drift 22s ease-in-out infinite alternate;\r\n  will-change: transform;\r\n}\r\n\r\n@keyframes lp-aurora-drift {\r\n  0% {\r\n    transform: translate3d(0, 0, 0) scale(1);\r\n  }\r\n  50% {\r\n    transform: translate3d(1.6%, -1.2%, 0) scale(1.03);\r\n  }\r\n  100% {\r\n    transform: translate3d(-1.4%, 1.4%, 0) scale(1.01);\r\n  }\r\n}\r\n\r\n/* --- 5. 液态玻璃材质层（全部基于 app.asar 实扫真实类名） --- */\r\n/* 安全红线：绝不给侧边栏/布局祖先加 backdrop-filter，以免破坏 position: fixed 折叠键 */\r\n\r\n/* 5.1 悬浮菜单 / 弹窗 / 下拉框：高通透液态玻璃 */\r\nbody[data-dsh-style-liquid-pistachio] [role=\"menu\"],\r\nbody[data-dsh-style-liquid-pistachio] [role=\"listbox\"],\r\nbody[data-dsh-style-liquid-pistachio] [role=\"dialog\"],\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_dialog\"],\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_moreMenu\"],\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_viewsMoreMenu\"],\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_addMenu\"] {\r\n  -webkit-backdrop-filter: var(--lp-glass-filter);\r\n  backdrop-filter: var(--lp-glass-filter);\r\n  box-shadow:\r\n    inset 0 1px 0 var(--lp-glass-edge-top),\r\n    inset 0 -1px 0 var(--lp-glass-edge-bottom),\r\n    inset 0 0 0 1px var(--lp-glass-hairline),\r\n    var(--lp-glass-shadow);\r\n}\r\n\r\n/* 5.2 核心焦点胶囊：整个圆角输入框卡片（同时覆盖对话态 _composerSeat 与新会话态 _composerHero） */\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_composerSeat\"] [class*=\"_card\"],\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_composerHero\"] [class*=\"_card\"],\r\nbody[data-dsh-style-liquid-pistachio] [data-dsh-liquid-glass=\"composer\"] {\r\n  background:\r\n    radial-gradient(120% 90% at 12% 0%, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0) 56%),\r\n    radial-gradient(90% 80% at 92% 100%, var(--lp-glass-glow) 0%, transparent 62%),\r\n    linear-gradient(135deg, var(--lp-glass-wash-a) 0%, rgba(255, 255, 255, 0.48) 48%, var(--lp-glass-wash-b) 100%) !important;\r\n  -webkit-backdrop-filter: var(--lp-glass-filter);\r\n  backdrop-filter: var(--lp-glass-filter);\r\n  border: 1.5px solid rgba(255, 255, 255, 0.88) !important;\r\n  /* 常驻态刻意比焦点态克制：保留顶部菲涅尔白边 + 底部一条折射色，去掉左右两条内阴影\r\n     （胶囊高度约 84–100px，2px 侧向内阴影大半被圆角圆弧吃掉，只剩合成开销），\r\n     外投影走中性冷灰的两个旋钮。 */\r\n  box-shadow:\r\n    inset 0 2px 1px rgba(255, 255, 255, 0.98),\r\n    inset 0 -2px 5px rgba(var(--lp-primary-rgb), 0.12),\r\n    var(--lp-capsule-shadow-ambient),\r\n    var(--lp-capsule-shadow-near),\r\n    0 0 0 1px rgba(var(--lp-primary-rgb), 0.14) !important;\r\n  transition: box-shadow 0.25s ease, border-color 0.25s ease, background 0.25s ease;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme] [class*=\"_composerSeat\"] [class*=\"_card\"],\r\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme] [class*=\"_composerHero\"] [class*=\"_card\"],\r\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme] [data-dsh-liquid-glass=\"composer\"] {\r\n  background:\r\n    radial-gradient(120% 90% at 12% 0%, rgba(var(--lp-primary-rgb), 0.20) 0%, transparent 56%),\r\n    radial-gradient(90% 80% at 92% 100%, var(--lp-glass-glow) 0%, transparent 62%),\r\n    linear-gradient(135deg, var(--lp-glass-wash-a) 0%, var(--lp-glass-surface) 52%, var(--lp-glass-wash-b) 100%) !important;\r\n  border: 1.5px solid rgba(var(--lp-primary-rgb), 0.32) !important;\r\n  box-shadow:\r\n    inset 0 1.5px 1px rgba(var(--lp-primary-rgb), 0.30),\r\n    inset 0 -2px 5px rgba(var(--lp-melon-rgb), 0.20),\r\n    0 14px 36px rgba(2, 10, 8, 0.56),\r\n    0 0 0 1px rgba(var(--lp-primary-rgb), 0.24) !important;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_composerSeat\"] [class*=\"_card\"]:focus-within,\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_composerHero\"] [class*=\"_card\"]:focus-within,\r\nbody[data-dsh-style-liquid-pistachio] [data-dsh-liquid-glass=\"composer\"]:focus-within {\r\n  border-color: rgba(255, 255, 255, 0.96) !important;\r\n  /* 焦点态保留主色——它是瞬时反馈，且这条规则明暗共用，换成中性灰会让深色下的焦点光消失。\r\n     只做两件事：删掉第三层（蜜瓜色 4px/14px）避免与下面两层叠成「发光」，\r\n     并把主投影从 16/40@0.18 收到 13/32@0.15。 */\r\n  box-shadow:\r\n    inset 0 2px 1px rgba(255, 255, 255, 1),\r\n    inset 0 -2px 6px rgba(var(--lp-melon-rgb), 0.26),\r\n    inset 2px 0 5px rgba(var(--lp-primary-rgb), 0.28),\r\n    0 0 0 3px rgba(var(--lp-primary-rgb), 0.13),\r\n    0 13px 32px rgba(var(--lp-primary-rgb), 0.15) !important;\r\n}\r\n\r\n/* 5.3 Chromium 真实 SVG 边缘折射增强层（由 refract.js 动态生成 SDF 位移贴图后开启） */\r\nbody[data-dsh-style-liquid-pistachio] [data-dsh-liquid-refract=\"on\"] {\r\n  -webkit-backdrop-filter: var(--lp-glass-refract-filter) !important;\r\n  backdrop-filter: var(--lp-glass-refract-filter) !important;\r\n}\r\n\r\n/* 5.4 用户消息气泡：浅开心果蜜瓜渐变玻璃 + 深松墨绿文字（浅底深字）\r\n   性能取舍：气泡数量随会话增长（N 个），逐个 backdrop-filter 会让每一帧多 N 次背读+模糊，\r\n   属于典型的「数量级相乘」开销。这里改用不透明渐变 + 内高光模拟玻璃质感，视觉接近而成本为零。 */\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_bubble\"] {\r\n  background: var(--lp-bubble-grad) !important;\r\n  color: var(--lp-text-primary) !important;\r\n  border: 1px solid var(--lp-glass-hairline);\r\n  box-shadow:\r\n    inset 0 1px 0 var(--lp-glass-edge-top),\r\n    inset 0 -1px 0 rgba(var(--lp-melon-rgb), 0.16);\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_bubble\"] a {\r\n  color: var(--lp-primary-hover) !important;\r\n}\r\n\r\n/* 深色链接色只由 --lp-primary-hover 一处决定：它自带深浅两档，三套配色（开心果/薄荷/樱花）\r\n   各自覆盖。这里原先写死 #6ee7b7，切到薄荷或樱花时会串成开心果绿，故删去单独规则。 */\r\n\r\n/* 5.5 思考过程、工具输入输出卡、文件卡：轻透奶油玻璃 */\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_reasoning\"],\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_ioCard\"],\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_fileCard\"] {\r\n  background: var(--lp-card-fill);\r\n  box-shadow:\r\n    inset 0 1px 0 var(--lp-glass-edge-top),\r\n    0 3px 12px rgba(var(--lp-primary-rgb), 0.05);\r\n}\r\n\r\n/* 5.6 侧边栏选中入口：水润玻璃胶囊感 */\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_panelEntryActive\"] {\r\n  background: linear-gradient(\r\n    120deg,\r\n    rgba(var(--lp-primary-rgb), 0.18),\r\n    rgba(var(--lp-melon-rgb), 0.14)\r\n  ) !important;\r\n  box-shadow:\r\n    inset 0 1px 0 var(--lp-glass-edge-top),\r\n    0 2px 10px rgba(var(--lp-primary-rgb), 0.12);\r\n}\r\n\r\n/* 5.7 主操作按钮：果冻镜面高光（精准匹配 DSH 的 _primaryButton 与常规 primary 按钮） */\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_primaryButton\"]:not(:disabled),\r\nbody[data-dsh-style-liquid-pistachio] button[class*=\"primary\"]:not(:disabled) {\r\n  background: linear-gradient(\r\n    135deg,\r\n    var(--lp-btn-grad-a) 0%,\r\n    var(--lp-btn-grad-b) 55%,\r\n    var(--lp-btn-grad-c) 100%\r\n  ) !important;\r\n  color: #ffffff !important;\r\n  border: 1px solid rgba(255, 255, 255, 0.45) !important;\r\n  box-shadow:\r\n    0 6px 18px rgba(var(--lp-primary-rgb), 0.26),\r\n    inset 0 1px 0 rgba(255, 255, 255, 0.58);\r\n  transition: transform 0.18s ease, box-shadow 0.22s ease, filter 0.2s ease;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_primaryButton\"]:not(:disabled):hover,\r\nbody[data-dsh-style-liquid-pistachio] button[class*=\"primary\"]:not(:disabled):hover {\r\n  filter: brightness(1.05);\r\n  transform: translateY(-1px);\r\n  box-shadow:\r\n    0 8px 22px rgba(var(--lp-primary-rgb), 0.34),\r\n    inset 0 1px 0 rgba(255, 255, 255, 0.72);\r\n}\r\n\r\n/* 5.8 插件页吸顶标题条：把宿主的实色封面换成玻璃\r\n   宿主（dsh-client-ui-plugin-manager 内联样式）给标题条画了一张实色底板，并把它抬到 z-index:2，\r\n   皮肤的柔光层是 z-index:1，照不进去，于是标题区永远是一块 --dsw-alias-bg-base 平色：\r\n     .…_pageBar[data-natural]::before{background:var(--dsw-alias-bg-base);height:var(--plugin-header-paint-height)}\r\n     .…_pageBody>.…_pageBar[data-natural]{position:sticky;z-index:2}\r\n   底板本来是为了盖住滚动上来的列表，不能直接透掉：静止态走「上实下渐隐」，压缩态整条保持半透，\r\n   两层都用 backdrop-filter 把底下的内容化成模糊底色，标题条与正文之间的硬接缝随之消失。\r\n   压缩态底板高度只剩 --plugin-header-compact-height，模糊必须常驻，否则列表文字会从标题底下穿出来。 */\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_pageBar\"][data-natural]::before {\r\n  background: linear-gradient(\r\n    to bottom,\r\n    color-mix(in srgb, var(--lp-bg-base) 94%, transparent) 0%,\r\n    color-mix(in srgb, var(--lp-bg-base) 70%, transparent) 58%,\r\n    transparent 100%\r\n  ) !important;\r\n  -webkit-backdrop-filter: var(--lp-glass-filter-strong, blur(18px) saturate(160%));\r\n  backdrop-filter: var(--lp-glass-filter-strong, blur(18px) saturate(160%));\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] [class*=\"_pageBar\"][data-natural][data-compact]::before {\r\n  background: color-mix(in srgb, var(--lp-bg-base) 84%, transparent) !important;\r\n}\r\n\r\n/* --- 6. 代码块：整块一张玻璃卡片（描边落在容器上，不落在 pre 上） ---\r\n   DSH 原生结构（app.asar 实扫 dsh-web-frontend/dist 得到）：\r\n     div.md-code-block               ← 外框：自带 background + border-radius，无描边\r\n       └ div[data-code-block-banner]     ← 顶栏，色阶取 --dsw-alias-markdown-code-block-banner\r\n       └ div[data-code-block-content]    ← display:contents，不产生盒子\r\n           └ pre\r\n   所以描边、玻璃底、外投影都必须挂在 .md-code-block 上；挂在 pre 上只会包住下半截，\r\n   顶栏与正文之间还会裂出一条接不上的硬边。\r\n   性能取舍同前：代码块每屏 N 个，不做 backdrop-filter，用半透渐变本体冒充玻璃。 */\r\nbody[data-dsh-style-liquid-pistachio] .md-code-block {\r\n  background: var(--lp-code-block-bg) !important;\r\n  border: 1px solid var(--lp-code-block-border) !important;\r\n  border-radius: var(--dsl-code-block-border-radius, 12px) !important;\r\n  box-shadow:\r\n    inset 0 1px 0 var(--lp-glass-edge-top),\r\n    0 3px 12px rgba(var(--lp-primary-rgb), 0.05);\r\n}\r\n\r\n/* 顶栏的底色容器原本铺整页底色（--dsw-alias-bg-base），会顶在卡片圆角里露出异色；\r\n   让它透出卡片自身的渐变，四个角才连成一整块玻璃。 */\r\nbody[data-dsh-style-liquid-pistachio] .md-code-block > div:has(> [data-code-block-banner]) {\r\n  background-color: transparent !important;\r\n}\r\n\r\n/* 顶栏与正文之间只留一条极淡的主色发丝线做分层，不用硬分隔 */\r\nbody[data-dsh-style-liquid-pistachio] .md-code-block [data-code-block-banner] {\r\n  border-bottom: 1px solid rgba(var(--lp-primary-rgb), 0.1);\r\n}\r\n\r\n/* 内层 pre 退回纯内容：底色、描边、圆角、投影全部交还给外层容器 */\r\nbody[data-dsh-style-liquid-pistachio] .md-code-block pre,\r\nbody[data-dsh-style-liquid-pistachio] .md-code-block pre code {\r\n  background: transparent !important;\r\n  border: none !important;\r\n  border-radius: 0 !important;\r\n  box-shadow: none !important;\r\n  color: var(--lp-code-block-text) !important;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] :not(pre) > code,\r\nbody[data-dsh-style-liquid-pistachio] .markdown-body :not(pre) > code {\r\n  background: var(--lp-inline-code-bg);\r\n  color: var(--lp-inline-code-text);\r\n  border: 1px solid var(--lp-inline-code-border);\r\n  border-radius: 6px;\r\n  padding: 1px 6px;\r\n}\r\n\r\n/* 同上：正文链接色随 --lp-primary-hover 走，深色档由色板变量自身切换，不再写死色值。 */\r\nbody[data-dsh-style-liquid-pistachio] a {\r\n  color: var(--lp-primary-hover);\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] blockquote {\r\n  border-left: 3px solid var(--lp-melon);\r\n  background: var(--lp-glass-surface);\r\n  color: var(--lp-text-secondary);\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] ::selection {\r\n  background: rgba(var(--lp-primary-rgb), 0.24);\r\n  color: var(--lp-text-primary);\r\n}\r\n\r\n/* 滚动条：开心果到蜜瓜柔渐变 */\r\nbody[data-dsh-style-liquid-pistachio] ::-webkit-scrollbar {\r\n  width: 9px;\r\n  height: 9px;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] ::-webkit-scrollbar-thumb {\r\n  background: linear-gradient(\r\n    180deg,\r\n    rgba(var(--lp-primary-rgb), 0.48),\r\n    rgba(var(--lp-melon-rgb), 0.48)\r\n  );\r\n  border-radius: 999px;\r\n  border: 2px solid transparent;\r\n  background-clip: padding-box;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] ::-webkit-scrollbar-thumb:hover {\r\n  background: linear-gradient(\r\n    180deg,\r\n    rgba(var(--lp-primary-rgb), 0.75),\r\n    rgba(var(--lp-melon-rgb), 0.75)\r\n  );\r\n  border: 2px solid transparent;\r\n  background-clip: padding-box;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] ::-webkit-scrollbar-track {\r\n  background: transparent;\r\n}\r\n\r\n/* --- 7. 插件页配置区（配色选择卡片，由 client.js 的 PaletteSection 渲染） --- */\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg {\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 8px;\r\n  max-width: 640px;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-title {\r\n  font-size: 13px;\r\n  font-weight: 600;\r\n  color: var(--lp-text-primary);\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-hint {\r\n  font-size: 12px;\r\n  line-height: 1.5;\r\n  color: var(--lp-text-tertiary);\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-row {\r\n  display: flex;\r\n  flex-wrap: wrap;\r\n  gap: 8px;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-chip {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 7px;\r\n  padding: 7px 12px;\r\n  border-radius: 12px;\r\n  cursor: pointer;\r\n  font-size: 12.5px;\r\n  line-height: 1.2;\r\n  color: var(--lp-text-secondary);\r\n  background: var(--lp-card-fill);\r\n  border: 1px solid var(--lp-border-1);\r\n  transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-chip:hover {\r\n  border-color: var(--lp-primary-border);\r\n  background: var(--lp-card-fill-hover);\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-chip.is-active {\r\n  border-color: var(--lp-primary);\r\n  color: var(--lp-text-primary);\r\n  background: var(--lp-primary-soft);\r\n  box-shadow: 0 0 0 2px rgba(var(--lp-primary-rgb), 0.14);\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-chip:disabled {\r\n  opacity: 0.6;\r\n  cursor: default;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-dot {\r\n  width: 14px;\r\n  height: 14px;\r\n  border-radius: 50%;\r\n  flex: none;\r\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75);\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] .lp-cfg-note {\r\n  font-size: 12px;\r\n  color: var(--lp-primary-hover);\r\n}\r\n\r\n/* 无障碍降级说明：系统开启「降低透明度」时，把半透明玻璃面板换成不透明等效底色，并关掉 blur 与折射。\r\n   这里有两个坑：\r\n   1) 原先写死 #eef8f2 / #13221e 等开心果色，切到薄荷或樱花时降级态会串色 —— 改为引用色板\r\n      自己的 --lp-bg-1，深浅两档与三套配色都自动成立，不再需要单独的深色分支。\r\n   2) 本块选择器只有 1 个属性选择器，而 build.mjs 注入的配色覆盖块是 2 个\r\n      （body[...][data-lp-palette=\"mint\"]），特异性更高；不加 !important 的话，\r\n      非默认配色下这套降级根本不生效，玻璃仍是半透明。 */\r\n/* 配色：晴空薄荷桃桃（浅色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-palette=\"mint\"] {\n  color: #1e2a3a;\n  background-color: #f7fbff;\n  --lp-primary: #2b9af3;\n  --lp-primary-hover: #1c82d8;\n  --lp-primary-active: #1668b3;\n  --lp-primary-soft: #dcefff;\n  --lp-primary-soft-hover: #c8e5ff;\n  --lp-primary-border: #9ed2fa;\n  --lp-primary-rgb: 43, 154, 243;\n  --lp-melon: #ff7eb3;\n  --lp-melon-soft: #ffe1ed;\n  --lp-melon-rgb: 255, 126, 179;\n  --lp-orb-pistachio: #7cf0d6;\n  --lp-orb-melon: #ffb3d1;\n  --lp-orb-butter: #ffe89e;\n  --lp-orb-mint: #8fd3ff;\n  --lp-bg-base: #f7fbff;\n  --lp-bg-1: #eff8ff;\n  --lp-bg-2: #e3f2fe;\n  --lp-bg-3: #d3ebfd;\n  --lp-bg-hover: rgba(43, 154, 243, 0.08);\n  --lp-bg-active: rgba(43, 154, 243, 0.14);\n  --lp-bg-hover-danger: rgba(242, 85, 115, 0.10);\n  --lp-bg-skeleton: #dceefc;\n  --lp-card-fill: rgba(255, 255, 255, 0.72);\n  --lp-card-fill-hover: rgba(244, 251, 255, 0.88);\n  --lp-card-tile-fill: rgba(238, 248, 255, 0.76);\n  --lp-card-stroke: rgba(43, 154, 243, 0.18);\n  --lp-text-primary: #1e2a3a;\n  --lp-text-secondary: #4a5c72;\n  --lp-text-tertiary: #6f8199;\n  --lp-text-muted: #95a6bb;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #d3e8f7;\n  --lp-border-2: #bcdcf3;\n  --lp-border-3: #a3cdea;\n  --lp-border-special: #7ec9f2;\n  --lp-success: #16b88a;\n  --lp-warning: #f59e0b;\n  --lp-danger: #f25573;\n  --lp-info: #229ec4;\n  --lp-diff-add-bg: rgba(22, 184, 138, 0.12);\n  --lp-diff-del-bg: rgba(242, 85, 115, 0.11);\n  --lp-scroll-thumb: rgba(43, 154, 243, 0.34);\n  --lp-scroll-thumb-hover: rgba(43, 154, 243, 0.58);\n  --lp-glass-surface: rgba(255, 255, 255, 0.58);\n  --lp-glass-surface-strong: rgba(255, 255, 255, 0.76);\n  --lp-glass-wash-a: rgba(214, 238, 255, 0.62);\n  --lp-glass-wash-b: rgba(255, 232, 243, 0.56);\n  --lp-glass-glow: rgba(150, 220, 255, 0.30);\n  --lp-btn-grad-a: #1c82d8;\n  --lp-btn-grad-b: #2b9af3;\n  --lp-btn-grad-c: #6ec2ff;\n  --lp-glass-sidebar: rgba(244, 251, 255, 0.70);\n  --lp-glass-overlay: rgba(250, 253, 255, 0.82);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.96);\n  --lp-glass-edge-bottom: rgba(255, 126, 179, 0.22);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.78);\n  --lp-glass-shadow: 0 10px 30px rgba(18, 74, 120, 0.09), 0 2px 8px rgba(18, 74, 120, 0.04);\n  --lp-glass-filter: blur(10px) saturate(185%) brightness(1.04);\n  --lp-glass-filter-strong: blur(18px) saturate(160%);\n  --lp-glass-refract-filter: url(#dsh-liquid-pistachio-refract) blur(1.5px) saturate(190%) brightness(1.04);\n  --lp-bubble-bg: #ddf0ff;\n  --lp-bubble-grad: linear-gradient(135deg, rgba(220, 241, 255, 0.82) 0%, rgba(255, 225, 237, 0.76) 100%);\n  --lp-bubble-highlight: #c8e5ff;\n  --lp-code-block-bg: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(238, 249, 255, 0.72) 100%);\n  --lp-code-block-border: rgba(43, 154, 243, 0.22);\n  --lp-code-block-text: #17293b;\n  --lp-inline-code-bg: rgba(255, 126, 179, 0.20);\n  --lp-inline-code-border: rgba(255, 126, 179, 0.36);\n  --lp-inline-code-text: #0e5f9e;\n  --lp-tooltip-bg: #10283f;\n  --lp-tooltip-label: #eaf4ff;\n  --lp-tooltip-key-bg: #23486b;\n}\n\n/* 配色：晴空薄荷桃桃（深色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-palette=\"mint\"][data-ds-dark-theme] {\n  color: #eaf3fc;\n  background-color: #0a1420;\n  --lp-primary: #4fb3ff;\n  --lp-primary-hover: #7ccbff;\n  --lp-primary-active: #2b9af3;\n  --lp-primary-soft: rgba(79, 179, 255, 0.16);\n  --lp-primary-soft-hover: rgba(79, 179, 255, 0.24);\n  --lp-primary-border: rgba(79, 179, 255, 0.42);\n  --lp-primary-rgb: 79, 179, 255;\n  --lp-melon: #fb7185;\n  --lp-melon-soft: rgba(251, 113, 133, 0.16);\n  --lp-melon-rgb: 251, 113, 133;\n  --lp-orb-pistachio: #2dd4bf;\n  --lp-orb-melon: #fb7185;\n  --lp-orb-butter: #38bdf8;\n  --lp-orb-mint: #fde047;\n  --lp-bg-base: #0a1420;\n  --lp-bg-1: #0f1d2d;\n  --lp-bg-2: #14283c;\n  --lp-bg-3: #1b344b;\n  --lp-bg-hover: rgba(79, 179, 255, 0.10);\n  --lp-bg-active: rgba(79, 179, 255, 0.18);\n  --lp-bg-hover-danger: rgba(251, 113, 133, 0.14);\n  --lp-bg-skeleton: #16314a;\n  --lp-card-fill: rgba(15, 29, 45, 0.72);\n  --lp-card-fill-hover: rgba(20, 40, 60, 0.86);\n  --lp-card-tile-fill: rgba(18, 37, 56, 0.76);\n  --lp-card-stroke: rgba(79, 179, 255, 0.22);\n  --lp-text-primary: #eaf3fc;\n  --lp-text-secondary: #a9bccd;\n  --lp-text-tertiary: #7d93a8;\n  --lp-text-muted: #5b7085;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #1e3550;\n  --lp-border-2: #274563;\n  --lp-border-3: #34567a;\n  --lp-border-special: rgba(79, 179, 255, 0.45);\n  --lp-success: #4ade80;\n  --lp-warning: #fbbf24;\n  --lp-danger: #fb7185;\n  --lp-info: #38bdf8;\n  --lp-diff-add-bg: rgba(74, 222, 128, 0.14);\n  --lp-diff-del-bg: rgba(251, 113, 133, 0.15);\n  --lp-scroll-thumb: rgba(79, 179, 255, 0.30);\n  --lp-scroll-thumb-hover: rgba(79, 179, 255, 0.52);\n  --lp-glass-surface: rgba(14, 28, 44, 0.58);\n  --lp-glass-surface-strong: rgba(17, 34, 52, 0.74);\n  --lp-glass-wash-a: rgba(22, 40, 58, 0.62);\n  --lp-glass-wash-b: rgba(46, 32, 42, 0.56);\n  --lp-glass-glow: rgba(79, 179, 255, 0.16);\n  --lp-btn-grad-a: #2b9af3;\n  --lp-btn-grad-b: #4fb3ff;\n  --lp-btn-grad-c: #7ccbff;\n  --lp-glass-sidebar: rgba(10, 22, 35, 0.72);\n  --lp-glass-overlay: rgba(14, 28, 44, 0.86);\n  --lp-glass-edge-top: rgba(186, 225, 255, 0.30);\n  --lp-glass-edge-bottom: rgba(251, 113, 133, 0.16);\n  --lp-glass-hairline: rgba(167, 209, 255, 0.20);\n  --lp-glass-shadow: 0 12px 34px rgba(2, 8, 18, 0.52), 0 2px 10px rgba(2, 8, 18, 0.36);\n  --lp-glass-filter: blur(12px) saturate(175%) brightness(1.06);\n  --lp-glass-filter-strong: blur(18px) saturate(160%);\n  --lp-glass-refract-filter: url(#dsh-liquid-pistachio-refract) blur(2px) saturate(180%) brightness(1.06);\n  --lp-bubble-bg: #14304a;\n  --lp-bubble-grad: linear-gradient(135deg, rgba(26, 72, 110, 0.76) 0%, rgba(60, 44, 60, 0.62) 100%);\n  --lp-bubble-highlight: #1d4463;\n  --lp-code-block-bg: linear-gradient(180deg, rgba(10, 22, 35, 0.84) 0%, rgba(7, 16, 27, 0.88) 100%);\n  --lp-code-block-border: rgba(79, 179, 255, 0.28);\n  --lp-code-block-text: #dcebf8;\n  --lp-inline-code-bg: rgba(79, 179, 255, 0.14);\n  --lp-inline-code-border: rgba(79, 179, 255, 0.30);\n  --lp-inline-code-text: #a8d8ff;\n  --lp-tooltip-bg: #0b1c2c;\n  --lp-tooltip-label: #e6f2ff;\n  --lp-tooltip-key-bg: #1b3a55;\n}\n\n/* 配色：樱花海盐苏打（浅色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-palette=\"sakura\"] {\n  color: #2a2135;\n  background-color: #fdf8fb;\n  --lp-primary: #e05297;\n  --lp-primary-hover: #c93f83;\n  --lp-primary-active: #ad3170;\n  --lp-primary-soft: #ffe4f1;\n  --lp-primary-soft-hover: #ffd3e9;\n  --lp-primary-border: #f5a8cf;\n  --lp-primary-rgb: 224, 82, 151;\n  --lp-melon: #6b7bff;\n  --lp-melon-soft: #e6e8ff;\n  --lp-melon-rgb: 107, 123, 255;\n  --lp-orb-pistachio: #ffb8d9;\n  --lp-orb-melon: #a6dcff;\n  --lp-orb-butter: #d5b8ff;\n  --lp-orb-mint: #ffe3a3;\n  --lp-bg-base: #fdf8fb;\n  --lp-bg-1: #fbf1f7;\n  --lp-bg-2: #f6e7f1;\n  --lp-bg-3: #efd9e8;\n  --lp-bg-hover: rgba(224, 82, 151, 0.08);\n  --lp-bg-active: rgba(224, 82, 151, 0.14);\n  --lp-bg-hover-danger: rgba(214, 67, 86, 0.10);\n  --lp-bg-skeleton: #f7e4ef;\n  --lp-card-fill: rgba(255, 255, 255, 0.72);\n  --lp-card-fill-hover: rgba(255, 246, 252, 0.88);\n  --lp-card-tile-fill: rgba(254, 240, 249, 0.76);\n  --lp-card-stroke: rgba(224, 82, 151, 0.18);\n  --lp-text-primary: #2a2135;\n  --lp-text-secondary: #574a63;\n  --lp-text-tertiary: #7c6c8a;\n  --lp-text-muted: #a294b0;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #f0dcea;\n  --lp-border-2: #e6c9dd;\n  --lp-border-3: #d9aec9;\n  --lp-border-special: #e89cc4;\n  --lp-success: #1f9d63;\n  --lp-warning: #e0862b;\n  --lp-danger: #d64356;\n  --lp-info: #6b7bff;\n  --lp-diff-add-bg: rgba(31, 157, 99, 0.12);\n  --lp-diff-del-bg: rgba(214, 67, 86, 0.11);\n  --lp-scroll-thumb: rgba(224, 82, 151, 0.32);\n  --lp-scroll-thumb-hover: rgba(224, 82, 151, 0.55);\n  --lp-glass-surface: rgba(255, 255, 255, 0.58);\n  --lp-glass-surface-strong: rgba(255, 255, 255, 0.76);\n  --lp-glass-wash-a: rgba(255, 231, 243, 0.64);\n  --lp-glass-wash-b: rgba(230, 232, 255, 0.56);\n  --lp-glass-glow: rgba(214, 180, 255, 0.28);\n  --lp-btn-grad-a: #c93f83;\n  --lp-btn-grad-b: #e05297;\n  --lp-btn-grad-c: #f47cb3;\n  --lp-glass-sidebar: rgba(253, 246, 252, 0.70);\n  --lp-glass-overlay: rgba(255, 251, 254, 0.82);\n  --lp-glass-edge-top: rgba(255, 255, 255, 0.96);\n  --lp-glass-edge-bottom: rgba(107, 123, 255, 0.20);\n  --lp-glass-hairline: rgba(255, 255, 255, 0.78);\n  --lp-glass-shadow: 0 10px 30px rgba(122, 32, 84, 0.09), 0 2px 8px rgba(122, 32, 84, 0.04);\n  --lp-glass-filter: blur(10px) saturate(185%) brightness(1.04);\n  --lp-glass-filter-strong: blur(18px) saturate(160%);\n  --lp-glass-refract-filter: url(#dsh-liquid-pistachio-refract) blur(1.5px) saturate(190%) brightness(1.04);\n  --lp-bubble-bg: #fde6f2;\n  --lp-bubble-grad: linear-gradient(135deg, rgba(255, 226, 242, 0.84) 0%, rgba(230, 232, 255, 0.76) 100%);\n  --lp-bubble-highlight: #f9c8e1;\n  --lp-code-block-bg: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(253, 243, 250, 0.72) 100%);\n  --lp-code-block-border: rgba(224, 82, 151, 0.22);\n  --lp-code-block-text: #35283f;\n  --lp-inline-code-bg: rgba(107, 123, 255, 0.18);\n  --lp-inline-code-border: rgba(107, 123, 255, 0.34);\n  --lp-inline-code-text: #a5336d;\n  --lp-tooltip-bg: #3a1f33;\n  --lp-tooltip-label: #fdeef7;\n  --lp-tooltip-key-bg: #5c3150;\n}\n\n/* 配色：樱花海盐苏打（深色） */\nbody[data-dsh-style-liquid-pistachio][data-lp-palette=\"sakura\"][data-ds-dark-theme] {\n  color: #f6eef8;\n  background-color: #140e18;\n  --lp-primary: #f472b6;\n  --lp-primary-hover: #f9a8d4;\n  --lp-primary-active: #e05297;\n  --lp-primary-soft: rgba(244, 114, 182, 0.16);\n  --lp-primary-soft-hover: rgba(244, 114, 182, 0.24);\n  --lp-primary-border: rgba(244, 114, 182, 0.42);\n  --lp-primary-rgb: 244, 114, 182;\n  --lp-melon: #818cf8;\n  --lp-melon-soft: rgba(129, 140, 248, 0.16);\n  --lp-melon-rgb: 129, 140, 248;\n  --lp-orb-pistachio: #f472b6;\n  --lp-orb-melon: #7dd3fc;\n  --lp-orb-butter: #c4b5fd;\n  --lp-orb-mint: #fde68a;\n  --lp-bg-base: #140e18;\n  --lp-bg-1: #1c1421;\n  --lp-bg-2: #251a2c;\n  --lp-bg-3: #2f2238;\n  --lp-bg-hover: rgba(244, 114, 182, 0.10);\n  --lp-bg-active: rgba(244, 114, 182, 0.18);\n  --lp-bg-hover-danger: rgba(251, 113, 133, 0.14);\n  --lp-bg-skeleton: #2a1c33;\n  --lp-card-fill: rgba(28, 20, 33, 0.72);\n  --lp-card-fill-hover: rgba(38, 27, 45, 0.86);\n  --lp-card-tile-fill: rgba(33, 23, 39, 0.76);\n  --lp-card-stroke: rgba(244, 114, 182, 0.22);\n  --lp-text-primary: #f6eef8;\n  --lp-text-secondary: #c2b0cc;\n  --lp-text-tertiary: #9583a3;\n  --lp-text-muted: #6e5d7c;\n  --lp-text-white: #ffffff;\n  --lp-border-1: #33243c;\n  --lp-border-2: #3f2d4a;\n  --lp-border-3: #4e3859;\n  --lp-border-special: rgba(244, 114, 182, 0.45);\n  --lp-success: #4ade80;\n  --lp-warning: #fbbf24;\n  --lp-danger: #fb7185;\n  --lp-info: #818cf8;\n  --lp-diff-add-bg: rgba(74, 222, 128, 0.14);\n  --lp-diff-del-bg: rgba(251, 113, 133, 0.15);\n  --lp-scroll-thumb: rgba(244, 114, 182, 0.30);\n  --lp-scroll-thumb-hover: rgba(244, 114, 182, 0.52);\n  --lp-glass-surface: rgba(28, 20, 33, 0.58);\n  --lp-glass-surface-strong: rgba(36, 25, 42, 0.74);\n  --lp-glass-wash-a: rgba(46, 26, 38, 0.62);\n  --lp-glass-wash-b: rgba(32, 32, 58, 0.56);\n  --lp-glass-glow: rgba(244, 114, 182, 0.16);\n  --lp-btn-grad-a: #c93f83;\n  --lp-btn-grad-b: #e05297;\n  --lp-btn-grad-c: #f47cb3;\n  --lp-glass-sidebar: rgba(22, 16, 27, 0.72);\n  --lp-glass-overlay: rgba(28, 20, 33, 0.86);\n  --lp-glass-edge-top: rgba(255, 214, 235, 0.30);\n  --lp-glass-edge-bottom: rgba(129, 140, 248, 0.18);\n  --lp-glass-hairline: rgba(255, 190, 225, 0.20);\n  --lp-glass-shadow: 0 12px 34px rgba(10, 4, 14, 0.52), 0 2px 10px rgba(10, 4, 14, 0.36);\n  --lp-glass-filter: blur(12px) saturate(175%) brightness(1.06);\n  --lp-glass-filter-strong: blur(18px) saturate(160%);\n  --lp-glass-refract-filter: url(#dsh-liquid-pistachio-refract) blur(2px) saturate(180%) brightness(1.06);\n  --lp-bubble-bg: #331f2c;\n  --lp-bubble-grad: linear-gradient(135deg, rgba(70, 32, 56, 0.76) 0%, rgba(40, 40, 72, 0.62) 100%);\n  --lp-bubble-highlight: #42263a;\n  --lp-code-block-bg: linear-gradient(180deg, rgba(24, 16, 29, 0.84) 0%, rgba(17, 11, 21, 0.88) 100%);\n  --lp-code-block-border: rgba(244, 114, 182, 0.28);\n  --lp-code-block-text: #f4e6f0;\n  --lp-inline-code-bg: rgba(244, 114, 182, 0.14);\n  --lp-inline-code-border: rgba(244, 114, 182, 0.30);\n  --lp-inline-code-text: #f9a8d4;\n  --lp-tooltip-bg: #241428;\n  --lp-tooltip-label: #f9eaf5;\n  --lp-tooltip-key-bg: #43263f;\n}\n\n/* --- 8. 无障碍与降低透明度降级 --- */\r\n@media (prefers-reduced-transparency: reduce) {\r\n  body[data-dsh-style-liquid-pistachio] {\r\n    --lp-glass-surface: var(--lp-bg-1) !important;\r\n    --lp-glass-surface-strong: var(--lp-bg-1) !important;\r\n    --lp-glass-sidebar: var(--lp-bg-1) !important;\r\n    --lp-glass-overlay: var(--lp-bg-1) !important;\r\n    --lp-glass-filter: none !important;\r\n    --lp-glass-filter-strong: none !important;\r\n    --lp-glass-refract-filter: none !important;\r\n  }\r\n\r\n  /* 5.8 的吸顶标题条还给 `::before` 的底色要退回实色：降透明度时不能是半透渐变，\r\n     否则列表文字会从标题条底下透出来。模糊已由上面的 --lp-glass-filter-strong 关掉，\r\n     压缩态那条特异性更高（多一个 [data-compact]），所以两个选择器都要列出来。 */\r\n  body[data-dsh-style-liquid-pistachio] [class*='_pageBar'][data-natural]::before,\r\n  body[data-dsh-style-liquid-pistachio] [class*='_pageBar'][data-natural][data-compact]::before {\r\n    background: var(--lp-bg-base) !important;\r\n  }\r\n}\r\n\r\n@media (prefers-reduced-motion: reduce) {\r\n  body[data-dsh-style-liquid-pistachio]::before {\r\n    animation: none;\r\n  }\r\n}\r\n\r\n/* --- 9. 悬浮提示气泡与快捷键键帽 ---\r\n   气泡底色与文字已在上面的令牌表里接管，但 DSH 的 ShortcutKeys（variant=\"tooltip\"）\r\n   根节点同时还带 `color: var(--dsw-alias-label-tertiary)`，两条单类规则谁后生成谁生效，\r\n   最终 `Ctrl+B` 这类键帽落在灰底上变成灰绿字——侧边栏折叠按钮上最明显。\r\n   这里把气泡以及其中的快捷键文字显式钉死，键帽只改颜色不碰尺寸与圆角。 */\r\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] {\r\n  background: var(--lp-tooltip-bg, #1f3b31) !important;\r\n  color: var(--lp-tooltip-label, #eafaf2) !important;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] [class*='_label_'],\r\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] [class*='_keys_'],\r\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] [class*='_key_'],\r\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] [class*='_separator_'],\r\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] [class*='_joined_'] {\r\n  color: var(--lp-tooltip-label, #eafaf2) !important;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] [class*='_key_'],\r\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] [class*='_joined_'] {\r\n  background: var(--lp-tooltip-key-bg, #3a6152) !important;\r\n}\r\n\r\n/* 组合键整块共用一张键帽，里面的单个按键保持透明，别叠第二层底色 */\r\nbody[data-dsh-style-liquid-pistachio] [role='tooltip'] [class*='_joined_'] [class*='_key_'] {\r\n  background: transparent !important;\r\n}\r\n\r\n/* --- 10. 品牌徽标：深色下补全「反相」 ---\r\n   结构（实扫 .wtg9ga_brandName 内联 SVG）：\r\n     <rect ... fill=\"currentColor\">                          ← HARNESS 底板\r\n     <path ... fill=\"var(--dsw-alias-label-primary-inverted)\"> ← HARNESS 字母\r\n   我们把 label-primary-inverted 统一映射成白色（按钮上的字要用它），于是深色下\r\n   currentColor 变成近白、底板跟着变白，白底白字，字就消失了。\r\n   这里不改那个全局令牌（会连累所有按钮文字），只在品牌徽标内把两者的明暗对调：\r\n   深色下给浅底板 + 深字母，正好和亮色下的深底白字互为反相。 */\r\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme] [class*='brandName'] svg rect[fill='currentColor'] {\r\n  fill: var(--lp-text-primary) !important;\r\n}\r\n\r\nbody[data-dsh-style-liquid-pistachio][data-ds-dark-theme] [class*='brandName'] svg [fill='var(--dsw-alias-label-primary-inverted)'] {\r\n  fill: var(--lp-bg-base) !important;\r\n}\r\n";
    const SHEET_ID = "dsh-skin-liquid-pistachio/theme.css";
    const FAVICON_TEMPLATE = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"32\" height=\"32\" viewBox=\"0 0 32 32\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"__C1__\"/><stop offset=\"100%\" stop-color=\"__C2__\"/></linearGradient></defs><circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"url(#g)\"/><circle cx=\"16\" cy=\"16\" r=\"13\" fill=\"none\" stroke=\"#ffffff\" stroke-opacity=\"0.7\" stroke-width=\"2\"/><ellipse cx=\"12\" cy=\"11\" rx=\"4.5\" ry=\"2.6\" transform=\"rotate(-25 12 11)\" fill=\"#ffffff\" fill-opacity=\"0.55\"/></svg>";
    const PALETTE_IDS = ["pistachio","mint","sakura"];
    const PALETTE_ALIASES = {"pistachio":"pistachio","开心果":"pistachio","奶绿":"pistachio","mint":"mint","薄荷":"mint","薄荷桃桃":"mint","sakura":"sakura","樱花":"sakura","樱花海盐苏打":"sakura"};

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
  const direct = document.querySelector(
    '[class*="_composerSeat"] [class*="_card"], [class*="_composerHero"] [class*="_card"]',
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
  if (typeof document === 'undefined') return () => {}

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
    let faviconLink = null;

    function normalizePalette(value) {
      if (typeof value !== "string") return null;
      const key = value.trim().toLowerCase();
      if (PALETTE_ALIASES[key]) return PALETTE_ALIASES[key];
      const zh = PALETTE_ALIASES[value.trim()];
      if (zh) return zh;
      return PALETTE_IDS.includes(key) ? key : null;
    }

    function currentPaletteId() {
      return document.body.dataset.lpPalette || PALETTE_IDS[0];
    }

    function paletteMeta(id) {
      for (let i = 0; i < PALETTE_META.length; i += 1) {
        if (PALETTE_META[i].id === id) return PALETTE_META[i];
      }
      return PALETTE_META[0];
    }

    /** 标题与 favicon 都跟着当前配色走，切薄荷/樱花时不会还挂着开心果的名字与配色。 */
    function applyBranding() {
      const meta = paletteMeta(currentPaletteId());
      document.title =
        detectLang() === "en" ? meta.labelEn + " · Liquid Glass" : meta.label + " · 液态玻璃";
      if (faviconLink) {
        const svg = FAVICON_TEMPLATE.split("__C1__").join(meta.dot[0]).split("__C2__").join(meta.dot[1]);
        faviconLink.href = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
      }
    }

    function applyPalette(requested) {
      const id = normalizePalette(requested);
      if (!id || id === PALETTE_IDS[0]) {
        delete document.body.dataset.lpPalette;
      } else {
        document.body.dataset.lpPalette = id;
      }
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
     * DSH 的静态页面写死 <html lang="en">，真正的语言由 locale 服务稍后改写成 zh-CN，
     * 而插件模块初始化早于这次改写。在模块作用域取一次，中文界面也会永久显示英文。
     * 所以这里改成渲染期读取，并同时监听 locale 订阅、lang 属性与浏览器语言变化。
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
        title: "配色方案",
        hint: "点选即写入插件配置并立即应用到界面；也可在下面的原始配置里直接改 palette 字段。",
        unavailable: "配置命名空间不可用，请重新装载插件后再试。",
        loading: "读取中…",
        saved: "已保存",
        failed: "保存失败，请重试",
      },
      en: {
        title: "Palette",
        hint: "Click to write the plugin config and apply it right away. You can also edit the palette field in the raw config below.",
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

    const PALETTE_LABEL_EN = {"pistachio":"Pistachio & Cantaloupe","mint":"Mint Peach","sakura":"Sakura Sea Salt"};

    const PALETTE_META = [{"id":"pistachio","label":"奶油开心果与蜜瓜","dot":["#10b981","#ff9f68"]},{"id":"mint","label":"晴空薄荷桃桃","dot":["#2b9af3","#7cf0d6"]},{"id":"sakura","label":"樱花海盐苏打","dot":["#e05297","#6b7bff"]}].map(function (item) {
      return Object.assign({}, item, { labelEn: PALETTE_LABEL_EN[item.id] || item.label });
    });

    /** 插件页「配置」区：三选一的配色卡片，写入即生效。 */
    function PaletteSection(props) {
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

      const active = normalizePalette(snapshot.value.palette) || PALETTE_IDS[0];

      function choose(id) {
        if (busy) return;
        setBusy(true);
        setNote(null);
        const revision = snapshot.revision;
        const write =
          typeof scope.mutate === "function"
            ? scope.mutate([{ op: "set", path: ["palette"], value: id }], revision)
            : scope.set("palette", id);
        Promise.resolve(write).then(
          function () {
            setBusy(false);
            setSnapshot(scope.getSnapshot());
            applyPalette(id);
            setNote(t("saved", lang));
          },
          function () {
            setBusy(false);
            setSnapshot(scope.getSnapshot());
            setNote(t("failed", lang));
          },
        );
      }

      return h(
        "div",
        { className: "lp-cfg" },
        h("div", { className: "lp-cfg-title" }, t("title", lang)),
        h("div", { className: "lp-cfg-hint" }, t("hint", lang)),
        h(
          "div",
          { className: "lp-cfg-row" },
          PALETTE_META.map(function (item) {
            return h(
              "button",
              {
                key: item.id,
                type: "button",
                disabled: busy,
                className: "lp-cfg-chip" + (active === item.id ? " is-active" : ""),
                onClick: function () {
                  choose(item.id);
                },
              },
              h("span", {
                className: "lp-cfg-dot",
                style: {
                  background:
                    "linear-gradient(135deg, " + item.dot[0] + " 0%, " + item.dot[1] + " 100%)",
                },
              }),
              h("span", null, lang === "en" ? item.labelEn : item.label),
            );
          }),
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

      // 配置一旦就绪就把配色同步到 body，并持续跟随设置文档变化（volatile 字段原地生效，不重启插件）
      const syncFromScope = function () {
        const snap = scope.getSnapshot();
        if (snap && snap.status === "ready" && snap.value) applyPalette(snap.value.palette);
      };
      syncFromScope();
      if (typeof scope.subscribe === "function") {
        const off = scope.subscribe(syncFromScope);
        ctx.effect(() => () => {
          if (typeof off === "function") off();
        }, "ui-skin-liquid-pistachio: 配色订阅");
      }

      // whileServed：命名空间在设置文档就绪前不注册，避免渲染出「不可用」占位
      const register = function () {
        return ctx.slots.inject("plugins.bundle.config", function () {
          return ctx.slots.register(
            { name: "plugins.bundle.config", key: "dsh-skin-liquid-pistachio" },
            function (props) {
              return h(PaletteSection, Object.assign({}, props, { scope: scope }));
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
      let rawPalette = config ? config.palette : undefined;
      if (rawPalette && typeof rawPalette === "object" && typeof rawPalette.get === "function") {
        rawPalette = rawPalette.get();
      }
      rebrandOn = !!(config && config.rebrand === true);
      applyPalette(rawPalette);
      mountConfigSection(ctx);

      if (rebrandOn) {
        faviconLink = document.createElement("link");
        faviconLink.rel = "icon";
        document.head.append(faviconLink);
        applyBranding();
      }

      const disposeRefract = mountLiquidRefraction();

      ctx.effect(() => () => {
        disposeRefract();
        delete body.dataset.lpPalette;
        delete body.dataset.dshStyleLiquidPistachio;
        if (ownsStyle && styleTag) styleTag.remove();
        if (faviconLink) {
          faviconLink.remove();
          faviconLink = null;
        }
        if (rebrandOn) document.title = originalTitle;
        rebrandOn = false;
        localeFace = null;
      }, "ui-skin-liquid-pistachio: 奶油开心果液态玻璃皮肤");
    }

    exports.apply = apply;
    exports.inject = ["slots", "configForms"];
    return module.exports;
  }
});
