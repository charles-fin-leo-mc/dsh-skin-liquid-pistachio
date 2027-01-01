<p align="center">
  <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/icon-180.png" width="104" height="104" alt="dsh-skin-liquid-pistachio">
</p>

<h1 align="center">液态玻璃 · 双材质</h1>

<p align="center">清透水光 × 奶油磨砂，一套皮肤两种壳</p>

<p align="center">
  <a href="#两种材质">两种材质</a> ·
  <a href="#三套色相">三套色相</a> ·
  <a href="#安装">安装</a> ·
  <a href="#配置">配置</a> ·
  <a href="#兼容">兼容</a>
</p>

---

**默认是清透水光（Liquid Crystal）**：无色冰透玻璃 + 1px 镜面高光边 + 中性冷影，靠前后景深撑高级感，输入卡默认接上 Chromium 的 SVG 边缘折射。想回到温柔路线，插件页点一下「奶油磨砂」，整套材质换成莫兰迪奶白毛玻璃，折射随之关闭。

两种材质共用同一套组件骨架与同一组颜色令牌，只是材质层不同；每套材质各带三套色相，昼夜各一版。换材质、换配色都不用重启。

> Two materials, one skin: colourless crystal glass with an edge-refraction engine, or a high-milk frosted macaron finish. Three hues each, light and dark, switchable live from the plugin page.

## 预览

| 清透水光 · 青瓷水光（浅色） | 清透水光 · 雾樱水晶（深色） |
| :--: | :--: |
| ![crystal light](assets/screenshots/01-crystal-pistachio-light.png) | ![crystal dark](assets/screenshots/03-crystal-taro-dark.png) |

| 奶油磨砂 · 燕麦开心果（浅色） | 奶油磨砂 · 海盐雾蓝（深色） |
| :--: | :--: |
| ![frost light](assets/screenshots/05-frost-pistachio-light.png) | ![frost dark](assets/screenshots/08-frost-mist-dark.png) |

图里是皮肤在真实结构上的渲染（会话内容为占位示例），不是设计稿。

## 两种材质

| | 材质 | 定位 | 输入卡 | 画布 | 折射 |
| :--: | --- | --- | --- | --- | --- |
| 💎 | **清透水光**（默认） | 现代极简，男女通用、最耐看 | 无色冰透 + 1px 镜面高光边 | 对角两团邻近色微光 + 155° 单色相底色 | 默认开启 |
| 🍶 | **奶油磨砂** | 温柔治愈，包裹感强 | 高奶白磨砂 + 奶皮边 | 全屏大跨度缓渐变 + 一团超大柔光 | 默认关闭 |

## 三套色相

同一个 id 在两种材质下是同族色相的两套取色纪律：清透水光是低荧光、高纯度，奶油磨砂是低饱和莫兰迪。

| | 色相 | 清透水光 | 奶油磨砂 |
| :--: | --- | --- | --- |
| 🌿 | 开心果 | **青瓷水光**：清冽青瓷冰水，零发黄 | **燕麦开心果**：抹茶燕麦拿铁，最耐看 |
| 🌊 | 海盐 | **冰川海盐**：干净晴空玻璃，零芭比粉 | **海盐雾蓝**：莫兰迪海盐冰奶 |
| 🍡 | 樱 | **雾樱水晶**：冷调淡樱冰晶，零暖黄 | **奶樱芋泥**：灰调玫瑰奶昔配浅芋泥紫 |

## 清透水光这一版做了什么

1. **玻璃必须是无色的。** 输入卡、菜单、按钮全部去掉了彩色底膜，底色只允许白/炭，颜色交给背后的画布透上来。原先「绿底配橙胶囊」那种撞色，是最像塑料片的一笔。
2. **1px 镜面高光边，而不是一圈白框。** 卡片边框是半透明白，顶部再压一条 `inset 0 1px 0` 的锐高光；深色下这条高光收到 0.22，避免夜里亮出一圈刺眼白线。
3. **卡内小控件必须是同一族玻璃。** 「＋」、权限、模型选择原来在卡里是纯透明底，大框一变玻璃，它们就像贴在玻璃上的扁片。现在统一成次级清透胶囊——白色卡面上白上白看不出来，所以额外给一圈中性细线定形。
4. **画布只留两团光。** 左上主光 + 右下邻近光（≤30° 夹角），外加 155° 的单色相底色让整屏只有一个光照方向；三套配色里的黄色光斑全部删除。
5. **折射是这个材质的招牌，所以默认开。** 位移 26 / 折射带 22 沿用 1.3 那组手感；卡面奶白压到 `0.46`、雾化 `1.6px`，底下滚过的正文才看得清字形、并在边缘被玻璃推歪——奶白再高、雾化再厚，那层字就只剩一团灰影。深色聚焦态单独覆写：边框收成主色半透，不再亮白。

奶油磨砂那一版的设计（奶白度 0.80、18px 模糊、无重影、全屏奶雾）原样保留，只是从默认变成了可切换的第二种材质。

## 一次真正的选择器返工

DSH `0.3.x` 的 CSS Module 类名是 `an3WzG_card`（哈希前缀 + 局部名在末尾），而 `0.2.x` 是 `_card_ee5_8`（局部名在开头）。上一版皮肤里 `[class*="_card_"]` 这类写法在 0.3.x 上**一条都不会命中**——配色令牌还在生效，但所有组件级材质都是死的，界面上看不出报错，只觉得「没那么玻璃」。

这一版把类名匹配改成一个宏：

```
[class*="@card"]  →  :is([class$="_card"], [class*="_card "], [class*="_card_"])
```

构建期展开成三选一，同时覆盖两种命名、又保住整词边界（不然 `@trigger` 会顺带命中 `_triggerLabel`，输入卡里会凭空长出两个套娃方框）。构建脚本里加了守卫：源文件出现手写局部名的 `class*=` 直接报错，`test/selectors.mjs` 用真实类名把这条钉死。

## 它做了什么

**该有材质的地方才有材质。** 输入卡是视线落点，模糊最重的那一笔记在它身上；气泡、代码块、工具卡数量随会话增长，一律用半透明底色 + 内高光冒充磨砂，不做逐个 `backdrop-filter`——质感留住了，帧率也留住了。

**浮层跟材质走。** `/` 指令菜单、模型选择器、右键菜单在 DSH 的 `MenuSurface` 子层统一消费 `--dsw-menu-surface-fill` / `--dsw-menu-backdrop-filter`：底色由当前配色的 `--lp-bg-1` 派生（清透水光约七成、奶油磨砂更实一档），分组吸顶条用同色温提到 94% 挡滚动行，描边与投影挂在外壳上而不是内层滚动区。浮层按结构锚定（`@surface:has(> @material)`），不按 `role`——`/` 菜单的 `role="listbox"` 在内层滚动区、模型选择钻进二级列表后外层会变成 `role="group"`，按 role 写会两头脱靶。

**悬停信息卡也跟着主题走。** 侧栏会话悬停卡、工作区悬停卡及同族的悬停预览卡在 DSH 原生是一组固定的「深底白字」令牌，`--dsw-alias-hovercard-label-primary` 默认纯白。皮肤把卡底换成随主题的浅底玻璃后，三档文字与完成/错误两档状态色也整套换成当前配色的 `--lp-*`：浅色下是深墨字，深色下回到浅字；六套色相与昼夜共 12 套配色自动跟随，清透水光与奶油磨砂都不再出现浅底白字。

**输入卡的模糊挂在伪元素上。** 带 `backdrop-filter` / `filter` 的元素是 backdrop root，卡片里渲染的浮层就再也模糊不到卡外的正文——菜单只能靠底色硬挡，才不得不做成近白板。现在玻璃层和折射滤镜都挂 `::before`，卡片退回普通容器：菜单能透出真实背景，输入卡本身外观不变。

**工具栏胶囊不外溢。** 「＋」、权限、模型触发器只在工具栏那一行上胶囊。`/` 菜单和 @ 补全渲染在同一张卡片里，每行都是 `button`；按卡片范围铺胶囊会把它们全刷成小方块、顺手压掉菜单自己的选中高亮。模型触发器在清透水光下只留一圈发丝线，悬停才托起。

**思考区不再是一块白板。** 思考容器在 DSH 里原生透明、直接落在画布上（吸顶标题条也只铺画布色）；皮肤不再给它铺卡片底，只在左侧留一条极淡的引导竖线做区分。区内的行内代码与代码块按同一音量收：去掉绿框药丸和外投影，字色回到思考流本身的灰，代码块只留一层极淡底色。

**不碰布局。** 只换颜色与材质：圆角、字号、间距、焦点环、遮罩全部保持 DSH 原样。侧边栏与主框架绝不加 `backdrop-filter`（会创建 containing block，把 `position: fixed` 的折叠键顶歪）；`--dsw-alias-bg-layer-1` 保持不透明实体色（吸顶条与抽屉靠它挡正文）；氛围层顶部 44px 渐隐，避开 Windows 原生三键。

**能干干净净地卸载。** 跟随系统的「降低透明度」与「降低动态效果」：玻璃退回实色、氛围层停动、折射引擎拆掉。卸下时把注入样式、观察器、SVG 滤镜、图标全部清掉。

## 安装

应用内：**设置 → 插件 → 添加插件**，输入包名，装完点 **立即启用**：

```
dsh-skin-liquid-pistachio
```

国内网络会在 npm 官方源与国内镜像之间自动挑一个通得快的，不需要你手动配镜像。

也可以直接从 GitHub 装，不经过 npm：

```
github:charles-fin-leo-mc/dsh-skin-liquid-pistachio
```

命令行两种写法都认：

```bash
dsh plugin add dsh-skin-liquid-pistachio
dsh plugin add github:charles-fin-leo-mc/dsh-skin-liquid-pistachio
```

桌面端要指定 profile 的话，把 `--profile` 写在 `dsh` 后面：

```bash
dsh --profile desktop plugin add dsh-skin-liquid-pistachio
```

两条路都带着构建好的 `lib/`，不需要你本地再编译一遍。

装完**硬刷新**（Ctrl+Shift+R）或重启 dsh。只按 F5 常常不生效——这是 DSH 的资源加载机制，不是皮肤的毛病。

## 配置

插件页的「配置」区分两组卡片：材质（两张）、配色（三张），点选即生效。

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `style` | `crystal` | 材质。`crystal` 清透水光 / `frost` 奶油磨砂；也认中文：`清透` / `水光` / `液态玻璃` / `奶油` / `磨砂` |
| `palette` | `pistachio` | 色相。`pistachio` / `mist` / `taro`；中文名跟着材质走：青瓷·冰川·雾樱 或 燕麦·海盐·芋泥（旧名 `开心果` / `薄荷` / `樱花` 仍可用） |
| `refraction` | `false` | 强制开启边缘折射。关闭时跟随材质：清透水光开、奶油磨砂关；开成 `true` 后磨砂材质也会退回半透晶透底 |
| `rebrand` | `false` | 让标签页标题与图标跟着材质和配色走。默认关闭——先想清楚你是否真的希望皮肤接管标题 |

`style` / `palette` / `refraction` 都是热生效；只有 `rebrand` 需要重载插件。

## 兼容

适用于 DeepSeek Harness `>=0.2.0-rc.2`（不设版本上界；已在 0.4.1-alpha.1 上实测装载），Web 与桌面端均可。类名匹配同时兼容两种 CSS Module 命名，所以 0.2 / 0.3 / 0.4 都不用另装版本。

- 纯磨砂与纯冰透都不依赖特殊特性，Firefox、Safari 上一样成立。
- 折射依赖 Chromium 的 `feDisplacementMap`；非 Chromium 环境里只退回普通玻璃，不会坏。
- 只映射颜色令牌，不动结构令牌。即使 DSH 后续改版动了类名、让某处材质失效，配色层依旧成立——不会把界面弄坏。

## 开发

```bash
npm run build     # src/theme.css + src/palettes.mjs → lib/client.js（含配色键一致性、选择器宏守卫）
npm test          # 选择器 / 冒烟 / 语言 / 壁纸四项回归
node tools/preview/preview.mjs                                  # 2×3×昼夜 + 焦点态
node tools/preview/preview.mjs --style crystal --palette mist   # 只出一种组合
node tools/preview/preview.mjs --style frost --refract          # 磨砂材质强行开折射的对照
node tools/preview/preview.mjs --style crystal --bezel 30 --scale 30   # 试更明显的折射
```

改色只改 `src/palettes.mjs`：每套材质三套色相、每套 45 个变量（主色阶、底色、文字、边框、玻璃参数、`milk-*`、`haze-*`）。气泡、行内代码、滚动条、按钮釉面这些装饰色在 `theme.css` 里由主色 `color-mix` 派生，不要另开色相。`build.mjs` 会校验同材质三套配色的键集合完全一致，缺一个就报错；也会校验 `theme.css` 引用的每个变量都有定义。

新增组件样式时，类名一律写 `[class*="@局部名"]`，不要手写 `[class*="_局部名_"]`——构建期守卫会拦下来。

视觉改动请先用 `tools/preview` 看：它用真实 `theme.css` 与真实类名形态（`hash_local`）渲染一张 DSH 结构的仿真页，不必重启 DSH，也不必真机试色。

## 反馈

用着不顺手、配色想再调、或者发现某处没被接管——都欢迎开 [issue](https://github.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/issues) 说一声。

## 许可

MIT。拿去改，改得更好看也欢迎提回来。
