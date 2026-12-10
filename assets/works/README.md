# 作品图片

这里的图片是从参考图里精确裁出来的作品，文件名与页面引用保持一致：

- 课堂练习（`classroom.html`）：`02-1.jpg` … `02-10.jpg`（10 张）
- 课余摸鱼（`freetime.html`）：`04-1.jpg` … `04-5.jpg`（5 张）

替换时保持同名即可（jpg / png 都可以，png 需要同步改 `js/layout.js` 里的后缀）。  
图片在页面中的位置和大小在 `js/layout.js` 的 `classroom.gallery` / `freetime.gallery` 数组里，按舞台百分比排列；点击图片会打开浏览模式，支持 ← → 和 Esc。
