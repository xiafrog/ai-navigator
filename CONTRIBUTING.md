# 贡献指南

感谢你愿意参与 `ai-navigator` 的建设。

## 开发环境

```bash
npm install
npm run dev
```

## 提交规范

- 新建分支：`feat/<name>`、`fix/<name>`、`chore/<name>`
- 提交信息建议使用：
  - `feat: ...`
  - `fix: ...`
  - `chore: ...`
  - `docs: ...`
- 每个提交尽量只做一件事，便于审查和回滚。

## 提交 PR 前检查

```bash
npm test
npm run build
```

- 确保功能变更附带必要测试。
- 确保没有引入敏感信息（密钥、token、账号等）。
- 若变更行为或交互，请在 PR 描述中写清楚影响范围。

## Issue 与 PR

- Bug 反馈：请使用 Bug 模板并附复现步骤。
- 新功能建议：请使用 Feature 模板，说明场景和收益。
- PR 描述建议包含：
  - 变更内容
  - 验证方式
  - 风险与回滚方案（如有）
