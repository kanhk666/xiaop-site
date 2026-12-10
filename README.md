# 关于小P · 互动自我介绍网站

纯前端（HTML + CSS + 原生 JS），无需构建、无需联网即可打开。

## 怎么打开

- **双击 `打开网站.bat`**（会自动找 Edge / Chrome 打开）。
- 或右键 `index.html` → 打开方式 → Microsoft Edge / Chrome。
- 不要用 Internet Explorer / IE 打开。
- 或本地起静态服务器（音频加载更稳）：
  ```bash
  cd xiaop-site
  python -m http.server 8080
  # 浏览器打开 http://localhost:8080
  ```

## 页面与交互

| 页面 | 文件 | 交互 |
| --- | --- | --- |
| 关于小P | `index.html` | 标题、云上的小狗/考拉/小猫/绵羊都是**原图抠出的透明贴图**，左右轻摇；右下三朵云保持原图，文字是透明贴图，**悬停时文字放大并浮起白色云光，点击缩小后跳转**（我→图三、作品集→图五、联系我→图六） |
| 我 | `me.html` | 黄色发饰可拖到头发任意处；眼睛是**原图眼睛的独立透明图层**，上眼皮从上方盖下来眨眼；鼠标不动时眼珠看向右侧，鼠标移动时**平滑跟随**；左侧猫/狗/考拉/绵羊点击有叫声并缩放；草/花/毛球/树一秒晃一次；青色画笔悬停放大，拖到画布上会逐渐显出画；蓝色耳机点击播放 10 秒《鸟之诗》；右侧蛋糕/画架/草莓/冰激凌/樱桃/音符等全部是透明贴图，轻轻晃动 |
| 作品集 | `portfolio.html` | 悬停两张卡片时，“课堂练习 / 课余摸鱼”用**原图单字透明贴图**逐字显现（约 2 秒）；点击进入图二 / 图四 |
| 课堂练习 / 课余摸鱼 | `classroom.html` / `freetime.html` | 白色云边波浪轻微浮动并依次流动；点击图片放大浏览（← → 切换、Esc 关闭） |
| 联系我 | `contact.html` | 电话听筒是透明贴图，悬停时两端像跷跷板一样上下跳动；电话线可拖到任意处，阴影跟随；插头可拖动 |

页面之间带淡入淡出，左上角可返回。

## 素材与实现

- **底图**：`assets/scenes/clean/` 是用原图修掉互动元素后的干净底图；互动元素按原位置叠回去。
- **透明贴图**：`assets/cutouts/` 全部是从参考图里抠出的 RGBA PNG，互动时不会出现白色/绿色小方块。
- **单字**：`assets/text/` 是“课堂练习 / 课余摸鱼”的原图单字透明图，位置在 `data/text-meta.js`。
- **眼睛**：`assets/cutouts/eye_L.png`、`eye_R.png` 是原图眼睛的透明层；眨眼用单独的肤色上眼皮 SVG 盖下来。
- **作品图片**：`assets/works/` 为原图精确裁切，点击可放大。
- **声音**：`assets/bird.mp3`（10 秒片段）、`assets/sfx/*.wav`（动物叫声）。
- 所有元素按舞台比例（2435×1722）用百分比 + `cqw` 定位，窗口缩放构图不散。

## 目录

```
xiaop-site/
├── index.html / me.html / portfolio.html / classroom.html / freetime.html / contact.html
├── css/            base、scene、home、me、portfolio、gallery、contact
├── js/             layout（所有百分比坐标）、core（跳转/音效/拖拽）、
│                   home、me、portfolio、gallery、contact
├── data/
│   ├── cutouts.js  所有透明贴图的路径与位置
│   └── text-meta.js / text-meta.json  单字位置
├── assets/
│   ├── scenes/clean/   干净底图
│   ├── scenes/opt/     参考原图（生成素材用）
│   ├── cutouts/        透明贴图
│   ├── text/           单字透明图
│   ├── works/          作品图
│   ├── sfx/            动物叫声
│   └── bird.mp3
└── tools/          生成/分析/截图脚本
```

## 换成自己的内容

- 作品图：替换 `assets/works/02-*.jpg`、`04-*.jpg`。
- 音频：替换 `assets/bird.mp3`。
- 联系方式：直接改 `contact.html` 里的电话号码。
- 首页 / 我 / 作品集的底图和贴图：替换 `assets/scenes/clean/` 与 `assets/cutouts/`，坐标在 `js/layout.js` 和 `data/cutouts.js`。

## 细节说明

- 眨眼：上眼皮从上方落下再抬起，约 2 秒一轮；闭眼时不会露出眼睛边缘。
- 眼珠：鼠标移动时按相对位置做限幅平移，使用指数缓动，停约 1.1 秒后回到右侧。
- 作品集文字：当前是**逐字显现**（每个字用原图透明贴图），不是重新描笔画；这样字形和原图完全一致。
- 首页浅白云和右下云保留在底图中，避免抠图产生硬边方块；右下按钮用透明文字 + 白色云光实现放大/缩小。
