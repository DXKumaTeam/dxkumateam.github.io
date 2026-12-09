# AGENTS.md

迪拉熊Bot 官方文档站，Astro + Starlight 构建，单语简体中文，部署到 GitHub Pages。

## 仓库地图

- `src/content/docs/` — 全部文档页。正文只放在 `user-guide/`、`commands/`、`changelog/`、`collaborator-guide/` 四个区；根下只有 `index.mdx`、`credits.mdx`、`404.mdx` 三个例外。
- `astro.config.mjs` — 站点配置与侧边栏。
- `src/components/Header.astro` — 页头三个主入口链接。
- `src/components/Head.astro` — 页面元数据、结构化数据与 Markdown alternate。
- `src/pages/` — 每页 `.md`、`llms.txt`、`llms-full.txt` 导出端点。
- `scripts/` — 图标/OG 派生与构建后校验脚本。
- `public/` — 静态资源、`robots.txt`、`site.webmanifest`、`CNAME`。
- `.github/workflows/` — PR 校验与 `main` 部署。
- `.github/ISSUE_TEMPLATE/` 与 `.github/PULL_REQUEST_TEMPLATE.md` — 中文模板。

## 构建与校验

```bash
bun install --frozen-lockfile
bun run build
bun run check
```

本地预览用 `bun run dev`。部署工作流执行同样的安装、构建和校验。

## 不变量

- 只写简体中文，不再建立 `/zh/` 镜像或英文章节。
- 页面必须属于四个内容区之一；根下只允许 `index.mdx`、`credits.mdx`、`404.mdx`。
- 侧边栏与页头链接如无特别说明都使用 `link` 指向带尾斜杠的站内路径；新增页面要同时补侧边栏。
- 移动页面时**不新增 `redirects` 配置**：在旧路径留一个 `sidebar.hidden: true` 的占位页，正文只写一句指向新地址的说明，更新所有旧链接，并在 PR 里写明迁移。
- 对外链接一律用仓库身份值：站点 `https://www.dxkuma.bot`，仓库 `https://github.com/DXKumaTeam/dxkumateam.github.io`。
- 内容许可为 CC BY-SA 4.0（`LICENSE`）；没有单独的代码许可文件。
- 不要改 `dist/`、`.astro/`、`node_modules/`。
- `main` 受保护：开分支、走 PR，合入前不强推。

## 上下文

- 发布站：<https://www.dxkuma.bot/>。
- 反馈与协作：<https://github.com/DXKumaTeam/dxkumateam.github.io>。
