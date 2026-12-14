import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { assertClassSelectors, assertExpanded, expandClassSelectors } from './src/class-selectors.mjs'
import { PALETTE_MARKER, buildPaletteCss } from './src/palette-css.mjs'
import {
  DEFAULT_PALETTE,
  DEFAULT_STYLE,
  PALETTE_ORDER,
  PALETTES,
  STYLE_ORDER,
  STYLES,
} from './src/palettes.mjs'

const ROOT = dirname(fileURLToPath(import.meta.url))
const PLUGIN_ID = 'dsh-skin-liquid-pistachio'
/** Loader entry id —— 同时是设置命名空间，宿主 name 与客户端 configForms.get 必须都用它。 */
const ENTRY_ID = 'ui-skin-liquid-pistachio'
const BODY_DATASET_KEY = 'dshStyleLiquidPistachio'

const themeCssSource = readFileSync(join(ROOT, 'src', 'theme.css'), 'utf8')
const refractSrc = readFileSync(join(ROOT, 'src', 'refract.js'), 'utf8')

if (!themeCssSource.includes(PALETTE_MARKER)) {
  throw new Error('theme.css 缺少配色注入锚点：' + PALETTE_MARKER)
}

const paletteCss = buildPaletteCss(PALETTES, STYLE_ORDER)
const injectedCss = themeCssSource.replace(PALETTE_MARKER, `${paletteCss}\n\n${PALETTE_MARKER}`)

// 1.1 选择器守卫：必须在展开之前查（展开后的 [class$="_card"] 是宏的正常产物），
//     宏必须全部展开，且不允许残留手写的局部名 class*=
const selectorErrors = assertClassSelectors(injectedCss)
if (selectorErrors.length) {
  throw new Error(`选择器守卫失败：\n- ${selectorErrors.join('\n- ')}`)
}

const themeCss = expandClassSelectors(injectedCss)
const expandErrors = assertExpanded(themeCss)
if (expandErrors.length) throw new Error(expandErrors.join('\n'))

// 1. 自检 CSS 大括号配平
const openBraces = (themeCss.match(/\{/g) || []).length
const closeBraces = (themeCss.match(/\}/g) || []).length
if (openBraces !== closeBraces) {
  throw new Error(`CSS brace mismatch: { = ${openBraces}, } = ${closeBraces}`)
}

const dswTokens = new Set(themeCss.match(/--dsw-[a-z0-9-]+/g) || [])
const lpVars = new Set(themeCss.match(/--lp-[a-z0-9-]+/g) || [])

// 2. 三套色相的键集合必须完全一致（按材质分别校验），且不能与 theme.css 的派生令牌重名
const styleSets = STYLE_ORDER.map((style) => [style, PALETTES[style]])
// 只看「源」theme.css 的常驻部分：注入后的文本带色板块，且无障碍降级块本来就要
// 覆盖 --lp-glass-*（那是 @media 里的 !!important 覆写，不是色板定义）。
const themeBaseCss = themeCssSource.split('@media')[0]
const definedInCss = new Set(themeBaseCss.match(/--lp-[a-z0-9-]+(?=\s*:)/g) || [])
const paletteKeys = new Set()

for (const [style, set] of styleSets) {
  const union = new Set()
  for (const palette of Object.values(set)) {
    for (const mode of ['light', 'dark']) for (const key of Object.keys(palette[mode])) union.add(key)
  }
  for (const [id, palette] of Object.entries(set)) {
    for (const mode of ['light', 'dark']) {
      const keys = new Set(Object.keys(palette[mode]))
      const missing = [...union].filter((k) => !keys.has(k))
      if (missing.length) {
        throw new Error(`材质 ${style} 配色 ${id}.${mode} 缺少变量（会与同材质其它配色串色）：${missing.join(', ')}`)
      }
      for (const key of keys) {
        paletteKeys.add(key)
        if (definedInCss.has(key)) {
          throw new Error(`配色变量 ${key} 同时定义在 theme.css 与色板表里，会造成静默覆盖`)
        }
      }
    }
  }
}

// 2.1 每套材质必须覆盖全部色相 id，且色相顺序一致
for (const style of STYLE_ORDER) {
  const ids = Object.keys(PALETTES[style])
  const missing = PALETTE_ORDER.filter((id) => !ids.includes(id))
  if (missing.length) throw new Error(`材质 ${style} 缺少配色：${missing.join(', ')}`)
  const extra = ids.filter((id) => !PALETTE_ORDER.includes(id))
  if (extra.length) throw new Error(`材质 ${style} 出现未登记的配色 id：${extra.join(', ')}`)
}

// 2.2 引用完整性：theme.css 里 var(--lp-*) 的每个名字都必须被色板或派生令牌定义
const referenced = new Set([...themeCssSource.matchAll(/var\(\s*(--lp-[a-z0-9-]+)/g)].map((m) => m[1]))
const undefinedVars = [...referenced].filter((v) => !paletteKeys.has(v) && !definedInCss.has(v))
if (undefinedVars.length) {
  throw new Error(`theme.css 引用了未定义的变量：${undefinedVars.join(', ')}`)
}

// 2. 去掉各模块的 export 关键字，内联进 client factory
const inline = (source) => source.replace(/export\s+(const|function)\s+/g, '$1 ')

const faviconSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">' +
  '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0%" stop-color="__C1__"/><stop offset="100%" stop-color="__C2__"/>' +
  '</linearGradient></defs>' +
  '<circle cx="16" cy="16" r="13" fill="url(#g)"/>' +
  '<circle cx="16" cy="16" r="13" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2"/>' +
  '<ellipse cx="12" cy="11" rx="4.5" ry="2.6" transform="rotate(-25 12 11)" fill="#ffffff" fill-opacity="0.55"/>' +
  '</svg>'

const paletteDoc = PALETTE_ORDER.map((id) => `${id} = ${PALETTES[DEFAULT_STYLE][id].label} / ${PALETTES.frost[id].label}`).join('；')
const styleDoc = STYLE_ORDER.map((id) => `${id} = ${STYLES[id].label}`).join('；')

const hostIndexJs = `/**
 * Host loader entry for the browser-only skin plugin.
 * Config 让「材质 + 配色」出现在插件页的设置表单里，改完保存即生效。
 * 用字符串而不是 union：DSH 的表单渲染对 enum/union 的支持不稳定，
 * 纯字符串任何版本都能编辑，客户端再做别名归一，输入不易出错。
 */
import z from '@deepseek-ai/schemastery'

export const name = ${JSON.stringify(ENTRY_ID)}

export const Config = z.object({
  style: z
    .string()
    .default(${JSON.stringify(DEFAULT_STYLE)})
    .volatile()
    .description(${JSON.stringify(`材质 —— ${STYLE_ORDER.join(' / ')}。含义：${styleDoc}。也接受中文别名：清透 / 水光 / 液态玻璃 / 奶油 / 磨砂。改动即时生效，无需重载插件。`)}),
  palette: z
    .string()
    .default(${JSON.stringify(DEFAULT_PALETTE)})
    .volatile()
    .description(${JSON.stringify(`配色方案 —— ${PALETTE_ORDER.join(' / ')}。同一 id 在两种材质下是同族色相的两套取色纪律：${paletteDoc}。也接受中文别名：青瓷 / 燕麦 / 海盐 / 冰川 / 雾樱 / 芋泥。改动即时生效。`)}),
  refraction: z
    .boolean()
    .default(false)
    .volatile()
    .description(${JSON.stringify('强制开启输入卡边缘折射（默认关）。关闭时跟随材质：清透水光默认开启，奶油磨砂默认关闭（纯磨砂、无文字重影）。改成开启会强制把奶油磨砂的输入卡也退回半透晶透底并接上 Chromium 的 SVG 位移折射。改动即时生效，但需要 Chromium 环境。')}),
  rebrand: z
    .boolean()
    .default(false)
    .description(${JSON.stringify('接管浏览器标签页标题与图标（默认关闭）。关闭时不动 DSH 原有标题：同时开多个窗口仍能靠标题区分。开启后标题与图标会跟随当前材质与配色变化。改动此项需重新加载插件才生效。')}),
})

/** 客户端半负责全部视觉；宿主半只声明配置。 */
export function apply() {}
`

const clientJs = `window.__ModuleLoader__.load({
  id: ${JSON.stringify(PLUGIN_ID)},
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

    const react = require("react");
    const h = react.createElement;

    const THEME_CSS = ${JSON.stringify(themeCss)};
    const SHEET_ID = ${JSON.stringify(`${PLUGIN_ID}/theme.css`)};
    const FAVICON_TEMPLATE = ${JSON.stringify(faviconSvg)};
    const STYLE_IDS = ${JSON.stringify(STYLE_ORDER)};
    const PALETTE_IDS = ${JSON.stringify(PALETTE_ORDER)};
    const STYLE_META = ${JSON.stringify(
      STYLE_ORDER.map((id) => ({
        id,
        label: STYLES[id].label,
        labelEn: STYLES[id].labelEn,
        title: STYLES[id].titleZh,
        titleEn: STYLES[id].titleEn,
        hint: STYLES[id].hint,
        hintEn: STYLES[id].hintEn,
        dot: STYLES[id].dot,
      })),
    )};
    const PALETTE_META = ${JSON.stringify(
      Object.fromEntries(
        STYLE_ORDER.map((style) => [
          style,
          PALETTE_ORDER.map((id) => ({
            id,
            label: PALETTES[style][id].label,
            labelEn: PALETTES[style][id].labelEn,
            dot: PALETTES[style][id].dot,
          })),
        ]),
      ),
    )};
    const STYLE_ALIASES = ${JSON.stringify({
      crystal: 'crystal',
      clear: 'crystal',
      liquid: 'crystal',
      glass: 'crystal',
      清透: 'crystal',
      水光: 'crystal',
      清透水光: 'crystal',
      液态玻璃: 'crystal',
      晶透: 'crystal',
      frost: 'frost',
      macaron: 'frost',
      milk: 'frost',
      matte: 'frost',
      奶油: 'frost',
      磨砂: 'frost',
      奶油磨砂: 'frost',
      毛玻璃: 'frost',
      马卡龙: 'frost',
    })};
    const PALETTE_ALIASES = ${JSON.stringify({
      pistachio: 'pistachio',
      开心果: 'pistachio',
      奶绿: 'pistachio',
      燕麦: 'pistachio',
      燕麦开心果: 'pistachio',
      oat: 'pistachio',
      青瓷: 'pistachio',
      青瓷水光: 'pistachio',
      porcelain: 'pistachio',
      mist: 'mist',
      mint: 'mist',
      薄荷: 'mist',
      海盐: 'mist',
      雾蓝: 'mist',
      海盐雾蓝: 'mist',
      冰川: 'mist',
      冰川海盐: 'mist',
      glacier: 'mist',
      taro: 'taro',
      sakura: 'taro',
      樱花: 'taro',
      奶樱: 'taro',
      芋泥: 'taro',
      奶樱芋泥: 'taro',
      雾樱: 'taro',
      雾樱水晶: 'taro',
    })};

    ${inline(refractSrc)}

    /** 品牌接管（标题 + favicon）默认关闭：皮肤不该默认抢用户的标签页标题。 */
    let rebrandOn = false;
    /** 强制开启折射。false 时跟随材质：清透水光开、奶油磨砂关。 */
    let forcedRefract = false;
    /** 当前材质（决定折射默认值与标题后缀）。 */
    let styleNow = ${JSON.stringify(DEFAULT_STYLE)};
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
      return document.body.dataset.lpPalette || ${JSON.stringify(DEFAULT_PALETTE)};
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
      const id = normalizePalette(requested) || ${JSON.stringify(DEFAULT_PALETTE)};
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
      const id = normalizeStyle(requested) || ${JSON.stringify(DEFAULT_STYLE)};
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

      const activeStyle = normalizeStyle(snapshot.value.style) || ${JSON.stringify(DEFAULT_STYLE)};
      const activePalette = normalizePalette(snapshot.value.palette) || ${JSON.stringify(DEFAULT_PALETTE)};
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
      const scope = forms.get(${JSON.stringify(ENTRY_ID)});

      // 配置一旦就绪就把材质/配色同步到 body，并持续跟随设置文档变化
      const syncFromScope = function () {
        const snap = scope.getSnapshot();
        if (snap && snap.status === "ready" && snap.value) {
          styleNow = normalizeStyle(snap.value.style) || ${JSON.stringify(DEFAULT_STYLE)};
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
            { name: "plugins.bundle.config", key: ${JSON.stringify(PLUGIN_ID)} },
            function (props) {
              return h(ConfigSection, Object.assign({}, props, { scope: scope }));
            },
          );
        });
      };
      if (typeof forms.whileServed === "function") {
        ctx.effect(() => forms.whileServed([${JSON.stringify(ENTRY_ID)}], register), "ui-skin-liquid-pistachio: 配置区");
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
      body.dataset.${BODY_DATASET_KEY} = "";

      let styleTag = document.querySelector("style[data-plugin-css=" + JSON.stringify(SHEET_ID) + "]");
      const ownsStyle = styleTag === null;
      if (ownsStyle) {
        styleTag = document.createElement("style");
        styleTag.dataset.plugin = ${JSON.stringify(PLUGIN_ID)};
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
        delete body.dataset.${BODY_DATASET_KEY};
        if (ownsStyle && styleTag) styleTag.remove();
        if (faviconLink) {
          faviconLink.remove();
          faviconLink = null;
        }
        if (rebrandOn) document.title = originalTitle;
        rebrandOn = false;
        forcedRefract = false;
        styleNow = ${JSON.stringify(DEFAULT_STYLE)};
        localeFace = null;
      }, "ui-skin-liquid-pistachio: 液态玻璃皮肤");
    }

    exports.apply = apply;
    exports.inject = ["slots", "configForms"];
    return module.exports;
  }
});
`

// 4. 自检生成的 JS 语法（client 无 import，可直接编译校验）
new Function(clientJs)

// 5. 宿主半自检：必须声明 Config 且覆盖全部材质与配色 id
if (!hostIndexJs.includes('export const Config')) throw new Error('宿主半缺少 Config 导出')
for (const id of [...STYLE_ORDER, ...PALETTE_ORDER]) {
  if (!hostIndexJs.includes(id)) {
    throw new Error(`宿主 Config 缺少选项：${id}`)
  }
}

mkdirSync(join(ROOT, 'lib'), { recursive: true })
writeFileSync(join(ROOT, 'lib', 'index.js'), hostIndexJs, 'utf8')
writeFileSync(join(ROOT, 'lib', 'client.js'), clientJs, 'utf8')

// 6. 真正加载一次宿主半，确认 schemastery 依赖可解析、默认值能跑通
const { Config } = await import(pathToFileURL(join(ROOT, 'lib', 'index.js')).href)
const resolvedDefault = Config({})
const readHandle = (value) =>
  value && typeof value === 'object' && typeof value.get === 'function' ? value.get() : value
if (readHandle(resolvedDefault.style) !== DEFAULT_STYLE) {
  throw new Error(`Config 默认材质异常：${JSON.stringify(readHandle(resolvedDefault.style))}`)
}
if (readHandle(resolvedDefault.palette) !== DEFAULT_PALETTE) {
  throw new Error(`Config 默认配色异常：${JSON.stringify(readHandle(resolvedDefault.palette))}`)
}

// 7. 宿主展示元数据：图标 + locale（标题/描述/详情文档）
//    这几项错了不会报错，只会让插件页悄悄退回默认图标和英文包名，
//    所以必须在构建期拦下来。
const pkgJson = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const LANGS = ['en', 'zh']
const metaKeys = new Set()
const localeMeta = {}

if (!pkgJson.icon) throw new Error('package.json 缺少 icon 声明')
const iconPath = join(ROOT, pkgJson.icon)
if (!existsSync(iconPath)) throw new Error(`图标文件不存在：${pkgJson.icon}`)
const iconBytes = statSync(iconPath).size
if (iconBytes > 256 * 1024) throw new Error(`图标超过 256 KiB：${iconBytes} 字节`)
if (!/\.(png|jpe?g|webp|svg)$/i.test(pkgJson.icon)) throw new Error('图标必须是 png/jpg/jpeg/webp/svg')

for (const lang of LANGS) {
  const file = join(ROOT, 'locale', `${lang}.json`)
  if (!existsSync(file)) throw new Error(`缺少 locale/${lang}.json`)
  const data = JSON.parse(readFileSync(file, 'utf8'))
  const meta = data.meta
  if (!meta || typeof meta !== 'object') throw new Error(`locale/${lang}.json 缺少 meta`)
  for (const field of ['title', 'description']) {
    if (typeof meta[field] !== 'string' || !meta[field].trim()) {
      throw new Error(`locale/${lang}.json 的 meta.${field} 必须是非空字符串`)
    }
  }
  if (meta.detail) {
    if (!meta.detail.endsWith('.md') && !meta.detail.endsWith('.markdown')) {
      throw new Error(`locale/${lang}.json 的 meta.detail 必须是 .md`)
    }
    if (meta.detail.includes('\\') || meta.detail.startsWith('/')) {
      throw new Error(`locale/${lang}.json 的 meta.detail 必须用 / 且是包内相对路径`)
    }
    if (!meta.detail.includes('/')) {
      throw new Error('meta.detail 必须放在子目录里（根级文档不会带上旁边的图片）')
    }
    if (!existsSync(join(ROOT, meta.detail))) {
      throw new Error(`meta.detail 指向的文件不存在：${meta.detail}`)
    }
  }
  Object.keys(meta).forEach((k) => metaKeys.add(k))
  localeMeta[lang] = meta
}

// 各语言的字段必须完全对齐，否则切到另一种语言时会出现字段静默丢失
for (const lang of LANGS) {
  const a = Object.keys(localeMeta[lang]).sort().join(',')
  const b = [...metaKeys].sort().join(',')
  if (a !== b) throw new Error(`locale/${lang}.json 与其它语言字段不一致：${a} vs ${b}`)
}

// 声明的资源必须真的会被发出去，否则装到别人机器上就没了
const filesField = (pkgJson.files ?? []).join(' ')
for (const needed of ['locale', 'docs']) {
  if (!filesField.includes(needed)) throw new Error(`package.json files 缺少 ${needed}`)
}
if (!filesField.includes('icon')) throw new Error('package.json files 缺少图标路径')
if (!pkgJson.exports || !pkgJson.exports['./locale/*.json']) {
  throw new Error('package.json exports 缺少 "./locale/*.json"')
}

console.log(
  JSON.stringify(
    {
      ok: true,
      pluginId: PLUGIN_ID,
      styles: STYLE_ORDER,
      palettes: PALETTE_ORDER,
      configDefault: { style: readHandle(resolvedDefault.style), palette: readHandle(resolvedDefault.palette) },
      cssBracesBalanced: openBraces,
      dswTokensMapped: dswTokens.size,
      lpVarsDefined: lpVars.size,
      classMacros: (themeCss.match(/_card"?|:is\(\[class\$=/g) || []).length,
      clientBytes: Buffer.byteLength(clientJs, 'utf8'),
      icon: pkgJson.icon,
      iconBytes,
      localeFields: [...metaKeys].sort(),
      detail: localeMeta.en.detail ?? null,
    },
    null,
    2,
  ),
)
