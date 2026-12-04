import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { DEFAULT_PALETTE, PALETTES } from './src/palettes.mjs'

const ROOT = dirname(fileURLToPath(import.meta.url))
const PLUGIN_ID = 'dsh-skin-liquid-pistachio'
/** Loader entry id —— 同时是设置命名空间，宿主 name 与客户端 configForms.get 必须都用它。 */
const ENTRY_ID = 'ui-skin-liquid-pistachio'
const BODY_DATASET_KEY = 'dshStyleLiquidPistachio'
const PALETTE_MARKER = '/* --- 8. 无障碍与降低透明度降级 --- */'

/** 把一套扁平变量表渲染成 CSS 声明串。 */
function declarations(vars) {
  return Object.entries(vars)
    .map(([key, value]) => `${key}: ${value};`)
    .join('\n  ')
}

/** 生成 mint / sakura 的浅色 + 深色覆盖块（pistachio 默认写在 theme.css 里）。 */
function buildPaletteCss() {
  const blocks = []
  for (const [id, palette] of Object.entries(PALETTES)) {
    if (id === DEFAULT_PALETTE) continue
    const base = `body[data-dsh-style-liquid-pistachio][data-lp-palette="${id}"]`
    blocks.push(
      `/* 配色：${palette.label}（浅色） */\n${base} {\n  color: ${palette.light['--lp-text-primary']};\n  background-color: ${palette.light['--lp-bg-base']};\n  ${declarations(palette.light)}\n}`,
    )
    blocks.push(
      `/* 配色：${palette.label}（深色） */\n${base}[data-ds-dark-theme] {\n  color: ${palette.dark['--lp-text-primary']};\n  background-color: ${palette.dark['--lp-bg-base']};\n  ${declarations(palette.dark)}\n}`,
    )
  }
  return blocks.join('\n\n')
}

const themeCssSource = readFileSync(join(ROOT, 'src', 'theme.css'), 'utf8')
const refractSrc = readFileSync(join(ROOT, 'src', 'refract.js'), 'utf8')

if (!themeCssSource.includes(PALETTE_MARKER)) {
  throw new Error('theme.css 缺少配色注入锚点：' + PALETTE_MARKER)
}

const paletteCss = buildPaletteCss()
const themeCss = themeCssSource.replace(PALETTE_MARKER, `${paletteCss}\n\n${PALETTE_MARKER}`)

// 1. 自检 CSS 大括号配平
const openBraces = (themeCss.match(/\{/g) || []).length
const closeBraces = (themeCss.match(/\}/g) || []).length
if (openBraces !== closeBraces) {
  throw new Error(`CSS brace mismatch: { = ${openBraces}, } = ${closeBraces}`)
}

const dswTokens = new Set(themeCss.match(/--dsw-[a-z0-9-]+/g) || [])
const lpVars = new Set(themeCss.match(/--lp-[a-z0-9-]+/g) || [])

// 2. 去掉各模块的 export 关键字，内联进 client factory
const inline = (source) => source.replace(/export\s+(const|function)\s+/g, '$1 ')

// 3. 校验：三套配色的变量键集合必须完全一致，且都能在 theme.css 里找到定义
const baseVars = new Set(themeCss.match(/--lp-[a-z0-9-]+(?=\s*:)/g) || [])
const unionKeys = new Set()
for (const palette of Object.values(PALETTES)) {
  for (const mode of ['light', 'dark']) {
    for (const key of Object.keys(palette[mode])) unionKeys.add(key)
  }
}
for (const [id, palette] of Object.entries(PALETTES)) {
  for (const mode of ['light', 'dark']) {
    const keys = new Set(Object.keys(palette[mode]))
    const missing = [...unionKeys].filter((k) => !keys.has(k))
    if (missing.length) {
      throw new Error(`配色 ${id}.${mode} 缺少变量（会与默认色板串色）：${missing.join(', ')}`)
    }
    const unknown = [...keys].filter((k) => !baseVars.has(k))
    if (unknown.length) {
      throw new Error(`配色 ${id}.${mode} 定义了 theme.css 中不存在的变量：${unknown.join(', ')}`)
    }
  }
}
const unwritten = [...unionKeys].filter((k) => !baseVars.has(k))
if (unwritten.length) {
  throw new Error(`theme.css 默认色板缺少这些变量：${unwritten.join(', ')}`)
}

const faviconSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">' +
  '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0%" stop-color="__C1__"/><stop offset="100%" stop-color="__C2__"/>' +
  '</linearGradient></defs>' +
  '<circle cx="16" cy="16" r="13" fill="url(#g)"/>' +
  '<circle cx="16" cy="16" r="13" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2"/>' +
  '<ellipse cx="12" cy="11" rx="4.5" ry="2.6" transform="rotate(-25 12 11)" fill="#ffffff" fill-opacity="0.55"/>' +
  '</svg>'

const paletteIds = [DEFAULT_PALETTE, ...Object.keys(PALETTES)]
const paletteDoc = [
  'pistachio = 奶油开心果与蜜瓜',
  ...Object.entries(PALETTES).map(([id, p]) => `${id} = ${p.label}`),
].join('；')

const hostIndexJs = `/**
 * Host loader entry for the browser-only skin plugin.
 * Config 让配色出现在插件页的设置表单里，改完保存即生效。
 * 用字符串而不是 union：DSH 的表单渲染对 enum/union 的支持不稳定，
 * 纯字符串任何版本都能编辑，客户端再做别名归一，输入不易出错。
 */
import z from '@deepseek-ai/schemastery'

export const name = ${JSON.stringify(ENTRY_ID)}

export const Config = z.object({
  palette: z
    .string()
    .default(${JSON.stringify(DEFAULT_PALETTE)})
    .volatile()
    .description(${JSON.stringify(`配色方案 —— ${paletteIds.join(' / ')}。含义：${paletteDoc}。也接受中文别名：开心果 / 薄荷 / 樱花。`)}),
  rebrand: z
    .boolean()
    .default(false)
    .description(${JSON.stringify('接管浏览器标签页标题与图标（默认关闭）。关闭时不动 DSH 原有标题：同时开多个窗口仍能靠标题区分。开启后标题与图标会跟随当前配色变化。改动此项需重新加载插件才生效。')}),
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
    const PALETTE_IDS = ${JSON.stringify(paletteIds)};
    const PALETTE_ALIASES = ${JSON.stringify({
      pistachio: 'pistachio',
      开心果: 'pistachio',
      奶绿: 'pistachio',
      mint: 'mint',
      薄荷: 'mint',
      薄荷桃桃: 'mint',
      sakura: 'sakura',
      樱花: 'sakura',
      樱花海盐苏打: 'sakura',
    })};

    ${inline(refractSrc)}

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

    const PALETTE_LABEL_EN = ${JSON.stringify({ pistachio: 'Pistachio & Cantaloupe', mint: 'Mint Peach', sakura: 'Sakura Sea Salt' })};

    const PALETTE_META = ${JSON.stringify([
      { id: DEFAULT_PALETTE, label: '奶油开心果与蜜瓜', dot: ['#10b981', '#ff9f68'] },
      ...Object.entries(PALETTES).map(([id, p]) => ({ id, label: p.label, dot: p.dot })),
    ])}.map(function (item) {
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
      const scope = forms.get(${JSON.stringify(ENTRY_ID)});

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
            { name: "plugins.bundle.config", key: ${JSON.stringify(PLUGIN_ID)} },
            function (props) {
              return h(PaletteSection, Object.assign({}, props, { scope: scope }));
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
        delete body.dataset.${BODY_DATASET_KEY};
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
`

// 4. 自检生成的 JS 语法（client 无 import，可直接编译校验）
new Function(clientJs)

// 5. 宿主半自检：必须声明 Config 且覆盖全部配色 id
if (!hostIndexJs.includes('export const Config')) throw new Error('宿主半缺少 Config 导出')
for (const id of paletteIds) {
  if (!hostIndexJs.includes(id)) {
    throw new Error(`宿主 Config 缺少配色选项：${id}`)
  }
}

mkdirSync(join(ROOT, 'lib'), { recursive: true })
writeFileSync(join(ROOT, 'lib', 'index.js'), hostIndexJs, 'utf8')
writeFileSync(join(ROOT, 'lib', 'client.js'), clientJs, 'utf8')

// 6. 真正加载一次宿主半，确认 schemastery 依赖可解析、默认值能跑通
const { Config } = await import(pathToFileURL(join(ROOT, 'lib', 'index.js')).href)
const resolvedDefault = Config({})
// volatile 字段解析出来是句柄，按句柄取值再比对默认值
const resolvedPalette =
  resolvedDefault.palette && typeof resolvedDefault.palette.get === 'function'
    ? resolvedDefault.palette.get()
    : resolvedDefault.palette
if (resolvedPalette !== DEFAULT_PALETTE) {
  throw new Error(`Config 默认值异常：${JSON.stringify(resolvedPalette)}`)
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
      palettes: [DEFAULT_PALETTE + ' (默认)', ...Object.keys(PALETTES)],
      configDefault: resolvedDefault.palette,
      cssBracesBalanced: openBraces,
      dswTokensMapped: dswTokens.size,
      paletteVarsDefined: lpVars.size,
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

