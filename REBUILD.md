# REBUILD.md

按 `Cavepony 项目重建规格` 生成本项目。项目无构建步骤、运行时依赖或状态文件。

## 验收

```bash
node --test tests/*.test.js
git diff --check
node -e "for (const f of ['.claude-plugin/plugin.json','.claude-plugin/marketplace.json','.codex-plugin/plugin.json','hooks/hooks.json']) JSON.parse(require('fs').readFileSync(f, 'utf8')); console.log('JSON OK')"
```
