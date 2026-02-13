# AI Navigator

在 ChatGPT 与 Gemini 对话页面提供“提问目录导航”，可以快速跳转到历史提问位置，无需手动上下滚动查找。

## 功能

- 支持站点：`chatgpt.com`、`chat.openai.com`、`gemini.google.com`
- 右侧悬浮按钮 + 面板目录（默认收起）
- 目录条目仅展示“用户提问”，按旧到新排序（最新在最下面）
- 点击目录条目平滑跳转到目标提问并短暂高亮
- 快捷键：
  - `Alt+N`：开关导航面板
  - `Alt+J`：跳到较新的提问
  - `Alt+K`：跳到较旧的提问
- DOM 识别失败时显示“未识别到提问”，可点击“刷新重扫”

## 本地开发

```bash
npm install
npm run build
```

开发监听：

```bash
npm run dev
```

运行测试：

```bash
npm test
```

## 安装到 Chrome/Edge（本地加载）

1. 打开扩展管理页面：
   - Chrome：`chrome://extensions`
   - Edge：`edge://extensions`
2. 打开“开发者模式”
3. 点击“加载已解压的扩展程序”
4. 选择项目根目录（本仓库克隆后的本地路径）
5. 打开 ChatGPT 或 Gemini 对话页验证功能

## 目录结构

```text
.
├─ manifest.json
├─ scripts/
│  └─ build.mjs
├─ src/
│  └─ content/
│     ├─ adapters/
│     ├─ core/
│     ├─ ui/
│     └─ main.ts
└─ README.md
```

## 已知限制

- 当前版本未做跨会话状态持久化，每次页面刷新后面板默认收起
- 站点 DOM 大改版时可能导致提问识别率下降，可先使用“刷新重扫”，再更新适配器规则

## 开源协作

- 贡献方式见：`CONTRIBUTING.md`
- 社区行为规范见：`CODE_OF_CONDUCT.md`
- 安全问题反馈见：`SECURITY.md`

## 许可证

本项目采用 `MIT` 许可证，详见 `LICENSE`。
