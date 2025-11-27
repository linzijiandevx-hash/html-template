**目标**

* 在 `#fieldMetaOutput` 中对 JSON 输出做 Markdown→HTML→语法高亮，并根据浅色/深色模式自动切换高亮主题。

**方案**

* 引入两套主题：

  * 浅色：`highlight.js/styles/github.css`

  * 深色：`highlight.js/styles/github-dark.css`

* 在样式中通过 `@media (prefers-color-scheme: dark)` 自动切换至深色主题；默认使用浅色主题。

* 保留已实现的 JSON 渲染流程：`marked` 生成 \`\`\`json 代码块→`highlight.js` 执行 `highlightElement`。

* 输出容器保持高对比度代码背景与等宽字体，增加 LM/DM 的背景变量。

**改动文件**

* `src/index.scss`

  * 替换现有仅导入深色主题的方式，改为：

    * 直接导入浅色主题（默认）

    * `@media (prefers-color-scheme: dark)` 内导入深色主题

* 不改动 `src/index.ts` 的渲染逻辑（已按 JSON → Markdown → HTML → 高亮执行）。

**验证**

* 本地构建与预览，分别在浅色与深色系统模式检查高亮样式切换是否正常。

* 验证输出 JSON 在两种主题下文字对比度与可读性。

**后续可选（如需要）**

* 增加手动主题切换控件：设置 `body[data-theme]` 并运行时切换样式表；此为扩展项，当前先实现自动切换。

