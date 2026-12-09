<div align="center">

# 迪拉熊Bot 官方文档网站

</div>

![Static Badge](https://img.shields.io/badge/Ver-WS26.20--A-blue)
![Static Badge](https://img.shields.io/badge/License-CC_BY--SA_4.0-orange)
![Static Badge](https://img.shields.io/badge/Astro-7.4-blue)
![Static Badge](https://img.shields.io/badge/Starlight-0.42-blue)

## 📖 项目简介

迪拉熊Bot的官方文档网站，部署于 [https://www.dxkuma.bot](https://www.dxkuma.bot)。

基于 [Astro](https://astro.build/) 框架和 [Starlight](https://starlight.astro.build/) 文档主题构建，为用户提供安装指南、功能介绍、指令大全、更新日志和贡献指南等内容。站点只提供简体中文。

## 🛠️ 技术栈

- **核心框架**：[Astro](https://astro.build/)
- **文档主题**：[@astrojs/starlight](https://starlight.astro.build/)
- **Markdown处理器**：[@astrojs/markdown-satteri](https://github.com/withastro/astro)
- **字体**：[@fontsource-variable/noto-sans-sc](https://fontsource.org/fonts/noto-sans-sc)
- **包管理**：[Bun](https://bun.sh/)
- **主题**：站点自有样式（`src/styles/custom.css`）
- **部署**：GitHub Pages（GitHub Actions，推送 `main` 触发）

## 📦 快速开始

### 1. 环境要求

- [Bun](https://bun.sh/) 包管理器

### 2. 获取源码并安装依赖

```bash
git clone https://github.com/DXKumaTeam/dxkumateam.github.io.git
cd dxkumateam.github.io
bun install
```

### 3. 本地开发

```bash
bun run dev
```

启动后访问 `http://localhost:4321` 即可预览文档。

### 4. 构建与校验

```bash
# 构建生产版本，产物输出到 dist/ 目录
bun run build

# 构建后校验链接、侧边栏与疑似密钥
bun run check

# 预览构建结果
bun run preview
```

## 📁 项目结构

```
├── src/
│   ├── content/
│   │   └── docs/              # 文档内容（MDX）
│   │       ├── user-guide/          # 用户指南
│   │       ├── commands/            # 指令大全
│   │       ├── changelog/           # 更新日志
│   │       ├── collaborator-guide/  # 贡献指南
│   │       ├── index.mdx            # 首页
│   │       └── credits.mdx          # 成员名单
│   ├── components/            # 自定义组件
│   ├── pages/                 # Markdown 与 llms 导出端点
│   └── styles/                # 自定义样式
├── scripts/                   # 资源生成与校验脚本
├── public/                    # 静态资源
├── .github/                   # Issue / PR 模板与工作流
├── astro.config.mjs           # Astro 配置（含侧边栏定义）
└── package.json
```

## 📝 编写文档

文档内容位于 `src/content/docs/` 目录下，采用 Markdown/MDX 格式编写。网站导航结构（侧边栏）在 `astro.config.mjs` 中配置。移动页面时不要新增 `redirects` 配置，而是在旧路径留一个隐藏侧边栏的占位页指向新地址。

## 🤝 贡献

欢迎为迪拉熊Bot的文档做出贡献。你可以通过以下方式参与：

1. 在 [GitHub Issues](https://github.com/DXKumaTeam/dxkumateam.github.io/issues) 提交问题，或开分支后提交 Pull Request
2. 点击任意页面右上角的“编辑此页”链接直接编辑

`main` 分支受保护，改动通过 Pull Request 合入。

## 📄 开源协议

本站内容采用 [署名—相同方式共享 4.0 协议国际版 (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/) 授权。详细信息请参阅 [LICENSE](LICENSE) 文件。
