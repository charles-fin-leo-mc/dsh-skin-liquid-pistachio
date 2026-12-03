# dsh-skin-liquid-pistachio

> Liquid-glass macaron skin for the DeepSeek Harness Web GUI — three switchable palettes, dual light/dark, CSS-only Fresnel highlights plus a real Chromium SVG edge-refraction pass. No structural tokens touched, no `backdrop-filter` on ancestors.

液态玻璃马卡龙主题，给 DeepSeek Harness（dsh）的 Web GUI 换一身通透外壳。三套配色随时切换、昼夜双模式各自成篇；玻璃高光是 CSS 画的，边缘折射是 Chromium 原生 `feDisplacementMap` 算的。

## 三套配色

| id | 名称 | 主色 | 点缀 |
| --- | --- | --- | --- |
| `pistachio` | 奶油开心果与蜜瓜（默认） | 清透翡翠开心果 `#10b981` | 蜜瓜马卡龙 `#ff9f68` |
| `mint` | 晴空薄荷桃桃 | 晴空蓝 `#2b9af3` | 桃桃粉 `#ff7eb3` |
| `sakura` | 樱花海盐苏打 | 樱花粉 | 海盐青 |

配色也接受中文别名：`开心果` / `薄荷` / `樱花`。

市场图标见 [`assets/icon-180.png`](assets/icon-180.png)（180×180 位图，与皮肤 favicon 同款：渐变圆 + 白环 + 高光）。

> 截图待补：三套配色 × 昼夜共六张，拍摄后放进仓库并在 `screenshots.json` 里声明相对路径即可（1–8 张，市场会按声明顺序展示）。没声明时市场会从 README 自动抽图。

## 特性

- **82 个 `--dsw-*` 语义令牌重映射**，覆盖文字 / 表面 / 边框 / 卡片 / 设置页 / 链接 / 状态 / 按钮 / Diff；**不碰结构令牌**（圆角、字号、字体、焦点环、遮罩），所以布局与交互几何保持 DSH 原样。
- **液态玻璃材质**：焦点胶囊双层菲涅尔高光 + 真实 SVG 边缘折射；悬浮菜单、弹层、思考卡、工具卡、文件卡各有材质档位。
- **用户气泡零模糊开销**：气泡数量随会话线性增长，逐个 `backdrop-filter` 是「数量级相乘」的帧开销，这里改用不透明渐变 + 内高光模拟玻璃。
- **布局安全红线**：绝不给侧栏 / 主框架等祖先加 `backdrop-filter`，避免创建 containing block 把 `position: fixed` 的侧栏折叠键挤错位。
- **无障碍降级**：跟随系统的 `prefers-reduced-transparency` 与 `prefers-reduced-motion`。
- **无状态残留**：卸载时清理 `dataset`、`<style>`、favicon、`MutationObserver`、`ResizeObserver` 与内联 `<svg>`。

## 安装

应用内：**设置 → 插件 → 添加插件**，搜索或粘贴包名。

命令行，Web profile：

```bash
dsh plugin --profile web add dsh-skin-liquid-pistachio
```

桌面端把 `--profile web` 换成 `--profile desktop`；直接装 GitHub 源码：

```bash
dsh plugin --profile web add github:<owner>/<repo>
```

装完**硬刷新**页面（或重启 dsh）。只按 F5 常常不生效——bundle 换了要重新加载。

## 配置

插件页「配置」区有三选一的配色卡片，点选即写入并立即生效，不必重启。

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `palette` | `pistachio` | 配色方案，见上表；也接受中文别名 |
| `rebrand` | `false` | 接管浏览器标签页标题与图标。**默认关闭**：不动 DSH 原有标题，同时开多个窗口仍能靠标题区分。开启后标题与图标跟随当前配色变化；改动此项需重新加载插件 |

`rebrand` 关掉时，这个皮肤不会碰 `document.title`，也不会插入自己的 favicon——它只改颜色。

## 兼容性

`engines.dsh`: `>=0.2.0-rc.2 <0.3.0-0 || >=0.2.2-rc.0 <0.3.0-0`

第二个分支是为预发布版本专门加的：node-semver 只在范围里**某个比较符与该版本 `major.minor.patch` 元组完全一致、且自身带预发布标签**时才放行预发布版，所以 `>=0.2.0-rc.2 <0.3.0` 这种看起来够宽的范围，实际匹配不到 `0.2.2-rc.5`，用户会撞 `ERESOLVE`。宿主升到 `0.2.3-*` 这类新预发布线之后，需要再补一个同形分支。

`@deepseek-ai/schemastery` 声明为 `peerDependencies`（宿主提供实例，避免重复加载），范围 `>=3.0.0 <4.0.0`。

## 构建

```bash
node build.mjs   # 生成 lib/，四道自检不过就退出非零
node test/smoke.mjs   # 用最小 DOM 桩真跑一遍客户端半
```

`lib/` 是构建产物，但**随仓库提交**——从 GitHub 源码安装时 `main` 直接指向它，不必在装的时候跑一次构建。改完 `src/` 记得重跑并一起提交。

`build.mjs` 自带四道自检：

1. CSS 大括号配平；
2. 三套配色的变量键集合完全一致，且每个键都能在 `theme.css` 里找到定义（防串色）；
3. 生成的客户端 JS 语法可编译；
4. 真实加载一次宿主半，确认 `schemastery` 可解析、`Config({})` 默认值正确。

`test/smoke.mjs` 不进 npm 包（`files` 未包含 `test/`），只用来在提交前证明「标题跟随配色 / 关闭时不抢标题 / 卸载还原」这几条路径真的跑得通——不需要打开浏览器。

## 已知边界

- SVG 边缘折射依赖 Chromium 的 `feDisplacementMap`；Firefox / Safari 上自动退化为 CSS 高光，观感略平，功能不受影响。
- 皮肤只重映射颜色令牌，不改任何结构令牌；若 DSH 后续改版动了类名，材质层可能失效，但颜色层不受影响。

## License

MIT
