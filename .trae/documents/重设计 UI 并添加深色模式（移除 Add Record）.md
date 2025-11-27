**目标**
- 删除“Add Record”按钮与相关逻辑。
- 依据《Base 开放设计规范》重设侧边栏 UI：标题栏统一、上下布局、4N 间距规则、按钮样式与状态。
- 增加深色模式并确保文字对比度充足，遵循 LM/DM 适配与中性色/功能色规范。

**文件改动**
- `index.html`
  - 移除 `#addRecord` 按钮与所在容器。
  - 页面结构调整为上下布局：
    - 区块1：`Select Table`（保持）
    - 区块2：`选择字段`（下拉选择器，与选表一致样式）
    - 区块3：操作区（主按钮“查询字段信息”）
    - 区块4：输出区（卡片容器+可选骨架/空状态）
  - 顶部保留“Development guide”和“API”链接区块，但优化为更轻量的副信息样式，避免抢主内容。
- `src/index.ts`
  - 删除 `#addRecord` 点击事件与相关 `table.addRecord` 调用。
  - 保留并整理：表选择加载、字段下拉加载、查询字段元信息流程。
  - 增加加载与错误提示：
    - 查询按钮触发后显示局部 `Spin`（按钮 Loading 态），完成后恢复。
    - 异常时显示轻量 `Toast`（信息型），文案不超过 20 个中文字符。
  - 输出区：当无选择或无结果时显示空状态；有结果时以 JSON 文本呈现。
- `src/index.scss`
  - 新增主题 CSS 变量：
    - 背景 `--bg`, 文本 `--text-primary`, 次文本 `--text-secondary`, 描边 `--border`, 高亮 `--accent`。
  - Light/Dark 主题：
    - `:root` 定义 LM 变量（N900/N600/N50/N100/N300 对应）
    - `@media (prefers-color-scheme: dark)` 或 `body[data-theme="dark"]` 覆盖为 DM 变量（文本用 `N00`、背景加深、描边适配）。
  - 组件规则：
    - 间距按 4N（如 8/12/16/24px），按钮圆角 4px，卡片描边 N300。
    - 输出区 `pre` 采用更高对比度文本色与足够内边距，保证可读性。

**交互与适配**
- 表切换：刷新字段列表；默认选中第一个字段（若存在）。
- 查询：
  - 通过 `table.getField<IAttachmentField>(idOrName)` 获取字段对象与 `id`，
  - `table.getFieldMetaById(id)` 输出元信息。
- 加载态：按钮 Loading；字段列表初次加载使用骨架屏（简单占位）。
- 深色模式：
  - 默认跟随系统 `prefers-color-scheme`；
  - 预留 `data-theme` 手动覆盖能力（未来可加切换控件）。
- 可读性：主文本 N900（LM）/N00（DM），对比度充足；副文本 N600（LM）/适配 DM 中性色。

**验证**
- 本地构建与预览；检查 LM/DM 两种模式下：
  - 文本对比度、按钮状态、描边与分割线清晰。
  - 表选择更换、字段选择与查询流程正常。
  - 错误与空状态提示符合规范。

**交付**
- 代码更新：`index.html`、`src/index.ts`、`src/index.scss`。
- 无新增依赖；保持现有 Bootstrap 与 Sass 用法。

请确认后我将开始实施上述改动，并进行构建与预览验证。