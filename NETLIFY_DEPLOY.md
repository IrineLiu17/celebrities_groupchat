# Netlify 部署配置

在 Netlify 项目的 `Site configuration -> Environment variables` 里添加：

```bash
DEEPSEEK_API_KEY=你的 DeepSeek API Key
DEEPSEEK_MODEL=deepseek-chat
```

不要把真实 `DEEPSEEK_API_KEY` 写进 `netlify.toml`、GitHub 仓库或任何会被提交的文件。

Netlify 构建配置已经写在 `netlify.toml`：

```bash
Build command: npm run install:all && npm run build
Publish directory: frontend/dist
Functions directory: netlify/functions
```

`/api/chat` 会被转发到 `/.netlify/functions/chat`。
