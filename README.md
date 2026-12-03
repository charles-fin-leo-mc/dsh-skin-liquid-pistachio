<p align="center">
  <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/icon-180.png" width="104" height="104" alt="dsh-skin-liquid-pistachio">
</p>

<h1 align="center">液态玻璃 · 马卡龙</h1>

<p align="center">给 DeepSeek Harness 换一身通透的壳</p>

<p align="center">
  <a href="#三套配色">三套配色</a> ·
  <a href="#安装">安装</a> ·
  <a href="#配置">配置</a> ·
  <a href="#兼容">兼容</a>
</p>

---

三套马卡龙配色，昼夜双模式各自成篇。玻璃高光是 CSS 画的，边缘折射是 Chromium 亲自算的——输入框圆角那道边，会把背后的颜色掰弯一点点，一直如此，聚焦时高光再亮一档。

> A liquid-glass macaron skin for DeepSeek Harness. Three switchable palettes, dual light and dark, CSS Fresnel highlights plus a real SVG edge-refraction pass.

<p align="center">
  <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/screenshots/01-overview-pistachio.png" alt="液态玻璃 · 马卡龙（奶油开心果与蜜瓜）" width="920">
</p>

## 三套配色

| | 配色 | 观感 |
| :--: | --- | --- |
| 🍈 | **奶油开心果与蜜瓜**（默认） | 清透翡翠压在蜜瓜奶白上，像一杯刚打好的果昔 |
| 🌤 | **晴空薄荷桃桃** | 晴空蓝配桃粉，白天用最提神 |
| 🌸 | **樱花海盐苏打** | 樱粉配海盐青，深色模式下最好看 |

点一下换掉，不用重启，也不用来回装卸。

## 它做了什么

**整屏都是玻璃，但只在该玻璃的地方玻璃。** 气泡、卡片、代码块各有自己的材质档位；输入框是视线落点，折射最重的那一笔记在它身上。长对话里代码块和气泡成千上百个，那些地方一律用不透明渐变冒充玻璃——质感留住了，帧率也留住了。

**不抢你的标签页。** 默认不改浏览器标题和图标。同时开几个窗口，你还能靠标题分清哪个是哪个；想要皮肤接管，配置里开一下就行。

**不碰布局。** 只换颜色与材质，圆角、字号、间距一律保持 DSH 原样。装上去你会觉得「这就是 DSH 换了身衣服」，而不是「这是另一个软件」。

**能干干净净地卸载。** 跟随系统的「降低透明度」与「降低动态效果」；卸下时把注入的样式、观察器、图标全部清掉，不留痕迹。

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

插件页的「配置」区有三张配色卡片，点选即生效。

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `palette` | `pistachio` | 三套配色任选，也认中文：`开心果` / `薄荷` / `樱花` |
| `rebrand` | `false` | 让标签页标题与图标跟着配色走。默认关闭——先想清楚你是否真的希望皮肤接管标题 |

## 兼容

适用于 DeepSeek Harness `0.2.0-rc.2` 起的 0.2.x 线，Web 与桌面端均可。

- 完整的边缘折射依赖 Chromium 的 `feDisplacementMap`。Firefox、Safari 上自动退化为纯 CSS 高光，观感略平，功能不受影响。
- 只映射颜色令牌，不动结构令牌。即使 DSH 后续改版动了类名、让某处材质失效，配色层依旧成立——不会把界面弄坏。

## 三套配色，一眼看全

| 奶油开心果与蜜瓜 | 晴空薄荷桃桃 | 樱花海盐苏打 |
| :--: | :--: | :--: |
| <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/screenshots/01-overview-pistachio.png" width="272"> | <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/screenshots/02-overview-mint.png" width="272"> | <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/screenshots/03-overview-sakura.png" width="272"> |
| <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/screenshots/05-dark-pistachio.png" width="272"> | <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/screenshots/06-dark-mint.png" width="272"> | <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/screenshots/07-dark-sakura.png" width="272"> |

上排白天，下排夜里。深色不是把亮色调暗，是三套各自重新配的一片夜——底色沉下去，玻璃反而更透，高光更亮。

新会话首屏：欢迎页、输入框焦点与边缘折射。

<p align="center">
  <img src="https://raw.githubusercontent.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/main/assets/screenshots/04-empty-sakura.png" alt="新会话首屏" width="820">
</p>

## 反馈

用着不顺手、配色想再调、或者发现某处没被接管——都欢迎开 [issue](https://github.com/charles-fin-leo-mc/dsh-skin-liquid-pistachio/issues) 说一声。

## 许可

MIT。拿去改，改得更好看也欢迎提回来。
