# Ultralight: Fly over Pokhara — 一地四述的渲染语法系统

- 发现类别：webgl（仅用于发现与检索，不预设亮点）
- 来源：[Awwwards](https://www.awwwards.com/sites/ultralight-fly-over-pokhara) → [原站](https://ultralight.alexstreza.dev/?wp=Phewa+Lake&style=painted)
- 作者：Alex Streza ｜ 获奖信息：页面标注为 **Nominee**，未查到获奖日期（留空，不按获奖处理）
- 实际访问：2026-12-05T11:20+08:00 ｜ 路由 `/?wp=Phewa+Lake&style=painted`，视口 1440×900 与 780×437
- 规格：`schema_version: 2`；当前状态：v2 复核记录通过

## 设计判断与亮点排序

原站是一个可飞行的彩绘 3D Pokhara 盆地。第一眼容易被「手绘地图」打动，但真正难被替代的不是画风，而是**右上角四个胶囊能在同一地形上切换四套完整的制图传统**：Painted、ASCII、Retro、Brutalist。每次切换不只换颜色，而是换绘制原语（笔触色带 / 字符网格 / 低分辨率像素 / 粗野色块）、换投影与像素网格、换页面底色与字族，而山脊、湖岸、城镇仍然指认同一地点。

| 亮点 id / 排序 | 具体设计关系 | 为什么有效（解释判断） | 必要依赖 | 证据 id |
| --- | --- | --- | --- | --- |
| h1 / 1 | 同一几何被四套渲染语法重述，四套语言仍互相指认同一山脊、湖岸与街区 | 把「地点」与「表示法」解耦，产品因此能提供多种观看传统而不失去场所感；移除后只剩一张普通插画地图 | 同一份场景与取景；每套语法独立的 GLSL/uniform；像素网格与投影；字体与控件同步 | ev1–ev5 |
| h2 / 2 | 画布换装时，页面底色、墨色、字族、胶囊圆角与信息卡边框一起改变 | 让切换像进入另一种制图传统，而不是给同一张图加滤镜；界面本身成为语法的一部分 | 由 `body[data-style]` 驱动的样式变量；四种排版规则下仍保持同一信息层级 | ev1–ev4、ev6 |

排序依据：h1 的辨识度最高（移除后作品失去主张），h2 是 h1 成立的必要条件但单独看只是换肤；两者都有实测样式与截图证据，且可迁移到非旅行题材。

## 本次片段与不可丢的关系

- 选中亮点：h1
- 实现范围：**固定地图视角**下的四套渲染语法 + 界面同步换装 + 按钮/键盘切换 + 窄屏重排 + 无 JS 文字退化。
- 不实现：three.js 的 3D 相机飞行、Time of day 光照档位、地标卡片、50 余种字体选择器、加载阶段的地形色卡进度条、预订流程。
- 选择理由：语法切换是可搬运的核心关系，能在不使用原站贴图/字体/代码的前提下用 Canvas 2D 重建；3D 飞行与写实地形属于高成本周边，且与「一地四述」关系较弱。

| 不变量 id | 必须保留的关系 | 如何操作/对照验收 |
| --- | --- | --- |
| inv1 | 四种语法下湖的轮廓位置、山脊走向、城镇网格位置与相对尺度一致，可被认作同一地点 | 依次切换四模式截图，按同一世界坐标取湖心/田块像素比对；同视口对照原站四张证据 |
| inv2 | 切换语法时地形绘制方式、页面底色/墨色、排版字族三者同步改变 | 切换后读 `getComputedStyle(body)` 与选中胶囊，同时目视笔触变化 |
| inv3 | 四种语法下控件选中态与地点信息清晰可读，地名优先、坐标次之 | 桌面与 390 竖屏逐模式检查按钮、卡片与标签 |
| inv4 | 切换即时且状态可查询（`body[data-mode]`、`aria-pressed`），键盘 1–4 可用，无持续动画 | 点击与键盘切换、读状态、间隔两帧比对、禁用 JS 重载 |

## 体验路径与证据状态

体验地图（原站，1440×900）：加载页（几何色卡进度条 + 百分比）→ 单屏地图（无滚动，`scrollHeight === innerHeight`）→ 右上切换语法 / 字型 / 光照 → 底部地点卡与预订入口。**没有页脚或滚动换幕**，整站是一个固定视角的操作台。

| 证据 id | 用户动作 → 所见变化 | 结论与状态 | 路由 / 元素 / 视口 | 文件 / 是否可公开 |
| --- | --- | --- | --- | --- |
| ev1 | 点 Painted → 暖纸底、Inter、999px 圆角胶囊、柔和彩绘地形 | observed；实测 `rgb(243,238,227)` / `rgb(43,43,43)` | `/…style=painted` / body, pill / 1440×900 | `shots/private/original-site-painted-1440.png`；否 |
| ev2 | 点 ASCII → 近黑底、JetBrains Mono、直角胶囊、字符地形 | observed；`rgb(11,13,16)` / `rgb(215,221,227)` / 圆角 0 | 同上 | `shots/private/original-site-ascii-1440.png`；否 |
| ev3 | 点 Retro → 紫黑底、Departure Mono、琥珀胶囊、低清像素 + 扫描线 | observed；`rgb(24,20,37)` / 琥珀 `rgb(254,174,52)` | 同上 | `shots/private/original-site-retro-1440.png`；否 |
| ev4 | 点 Brutalist → 米白纸、Sporting Grotesque、亮黄胶囊、高饱和色块 + 粗黑边 + 斜线 | observed；`rgb(242,239,232)` / `rgb(255,212,0)` | 同上 | `shots/private/original-site-brutalist-1440.png`；否 |
| ev5 | 无直接操作：检索公开 bundle | source-supported；每套语法是独立配置对象（`snapCell:[7,12]`、`projection:"ortho"`、`gbufferScale:.34`、`uScan:.07`、各自 GLSL） | `/app.1ac13cd7.js` | 无文件；否 |
| ev6 | 连点四胶囊 → `body[data-style]` 与 `aria-pressed` 同步变化，无换装过渡 | observed；切换即时，`scrollHeight` = 视口高 | 同上 | `shots/private/original-site-ascii-1440.png`；否 |

- 原站证据均来自本机无头 Chromium 的实拍（1440×900），未公开再发布授权，放 `shots/private/`（Git 忽略），`publishable: false`。
- 源码发现只用于解释驱动方式（`source-supported`），没有当作「用户已看见」；静态截图不宣称连续动效。

## 机制与实现 / API

`src/scene.js` 只定义一份世界几何（山脊折线、湖岸、城镇街区、田块、注记、飞行标记），世界坐标 1000×620；`src/renderers.js` 的四个函数把同一份几何画成四种语言：

- **brush**：纸张渐变底、三层山脊色带（最远带雪线）、青绿湖面与波纹、赭黄田块并列线、街区底板 + 道路 + 色块建筑，衬线斜体注记。
- **glyph**：7×12 字符格逐格取地形 tone，`ATLAS = " .:-=+*#%@"` 映射明暗，山脊顶边用 `/ \ -` 画坡向，湖面固定 `~`、岸线 `+`，等宽注记加 knockout 底板。
- **crt**：先画 300×186 低分辨率缓冲（平涂层级 + 128 色式紫黑调色板），最近邻放大到取景矩形，再叠 3px 扫描线与暗角；注记与飞行标记一起被像素化。
- **block**：平涂高饱和色块、3px 黑描边、山体 22px 斜线、轴测楼块、黑底白字标签条、硬偏移卡片阴影。

界面外壳用 `body[data-mode]` 上的 CSS 变量换底色/墨色/字族/圆角/阴影（`src/styles.css`），因此画布与 UI 是同一套状态机，不会出现「图换了、UI 没换」。

```html
<canvas id="scene"></canvas>
<button data-mode="brush">Brush</button>
<button data-mode="glyph">Glyph</button>
<script src="../src/scene.js"></script>
<script src="../src/renderers.js"></script>
<script src="../src/app.js"></script>
<script>
  ATLAS.setMode('glyph');   // 或点击按钮 / 按 2
  ATLAS.mode;               // 'glyph'
</script>
```

- 调参：`--page/--ink/--card/--radius/--display/--track` 等变量按模式分组；几何在 `scene.js` 的 `ridges/lake/blocks/fields`。
- 断点：宽屏 cover 取景；`w/h < 1.25` 时改为上置明信片带（`scale = w/1000 × 1.12`），四种语法共用同一带区。注记字号按 `1/scale` 反算，窄屏仍可读。
- 无 JS：`#scene` 隐藏，`<noscript>` 提供文字记录与坐标；页面底色/标题/卡片仍在。离线可运行，无外链。无持续动画（无 rAF 循环），因此无需离屏暂停；`prefers-reduced-motion` 关闭 200ms 的颜色过渡。
- 依赖：无。字体只取系统栈，不做 webfont 下载。

## 素材替代与适用边界

| 设计角色 | 独立替代素材 / 字体 | 保留的轮廓、尺度与层级 | 来源 / 许可 / 已知损失 |
| --- | --- | --- | --- |
| 彩绘地形 | 程序化色带 + 确定性颗粒 | 三层山脊的前后遮挡、雪线只属于最远层、湖在右下的相对位置 | 原创代码；损失原站的光照体积与写实材质 |
| 字符地形 | 自制字符图集与 tone 映射 | 峰顶到谷底的明暗梯度、坡向字符、湖/岸线的专属符号 | 原创；湖形比原站更依赖标签 |
| 像素/CRT | 0.3 倍缓冲 + 最近邻 + 扫描线 | 低清块面、扫描线、暗角、被像素化的注记 | 紫黑调色为再诠释，不是原站深绿 8-bit 色板 |
| 品牌/地名 | Kestrel Air / Namla Basin（虚构） | 头部品牌 + 底部地点卡的层级 | 原创文案，不使用原站品牌与真实地名 |

适用：需要多种视觉传统并置的地图/档案/品牌系统，且能接受程序化图形替代写实素材。不适用：依赖真实材质、光追或 3D 相机运动的产品；仅想要一层滤镜的场景。
`dont_copy`：不搬运原站 GLSL、贴图、字体与配色组合；ASCII/Retro 若只做全屏滤镜会失去「重新绘制」的差异；原站为 Nominee，不宣称获奖。

## 独立操作复核与未验证项

- 复核者：独立子代理 `sa-0-72bbe464`（未参与实现），先直接打开未入库 demo，再用 Chromium 实测点击、键盘与窄屏。
- 复核环境：1440×900 与 390×844；无头 Chromium，无 console 错误；离线复核由第二个子代理完成（`demo-review-offline-1440.png`）。

| invariant_id | 实际动作 | 用户所见 | 视口 | pass / fail / unverified | demo 实拍 / 录像 |
| --- | --- | --- | --- | --- | --- |
| inv1 | 四模式各点一次并截图；抽取同坐标像素 | 山脊/湖/城镇位置与相对尺度一致，湖心同点在三种语法下颜色不同但位置相同 | 1440×900 | pass | `shots/demo-review-inv1-brush-1440.png` 等 4 张 |
| inv2 | 切换后读 body 底色/墨色/字体与胶囊样式 | 四套底色、字族与笔触同步改变，非滤镜 | 1440×900 | pass | 同上 4 张 |
| inv3 | 390 竖屏切 Glyph / CRT，检查按钮与卡片 | 按钮换行仍完整，卡片地名/坐标未裁切，标签可辨 | 390×844 | pass | `shots/demo-review-inv3-glyph-390x844.png`、`…inv3-crt-390x844.png` |
| inv4 | 点击 + 键盘 1/4；读状态；两帧比对；禁用 JS | 切换约 8ms、`aria-pressed` 同步；无持续动画；无 JS 时文字记录完整 | 1440×900 | pass | `shots/demo-review-inv4-key4-block-1440.png`、`shots/demo-review-nojs-1440.png` |

已知取舍与未验证项：
- 底部信息卡在 1440 下压住城镇右下角（四模式一致），这是固定浮层的取舍，未改布局以避免压缩地图；已在 `dont_copy` 记录。
- 窄屏为「明信片带」而非放大铺满，是响应式决策；CRT 在复核后也统一到带区（复核时曾指出取景不一致）。
- 未验证：真机触控、Safari/Firefox 的字体回退差异、极端长文案（固定文案，未做 i18n 膨胀测试）。

## 独立实现声明

依据行为与测量独立实现，不搬运原站代码、关键帧文本、图片、字体文件、视频或品牌文案；素材替换保留设计角色。本声明不自动构成法律上的 clean-room 认证。
