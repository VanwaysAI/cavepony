# cavepony

`cavepony` 是一个无依赖、无构建的极简规则插件，为 Claude Code 与 Codex 注入固定质量约束。

## 五行原则

目标是以最小正确变更交付结果；先读代码并遵循 YAGNI；保留需求、正确性、安全与数据边界；使用用户语言并简洁沟通；以与风险相称的证据验证结果。

## 生命周期

- `SessionStart`
- `SubagentStart`
- `UserPromptSubmit`

## 安装

将 `<your-ssh-repository-url>` 替换为你自己的 GitHub 或 GitLab SSH 仓库地址：

```text
/plugin marketplace add <your-ssh-repository-url>
/plugin install cavepony@cavepony
codex plugin marketplace add <your-ssh-repository-url>
codex plugin add cavepony@cavepony
```

安装后，请信任三个生命周期 hook，再启动新会话。

## 验证

```bash
node --test tests/*.test.js
```
