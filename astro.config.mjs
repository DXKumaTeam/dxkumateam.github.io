// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { satteri } from '@astrojs/markdown-satteri';

// https://astro.build/config
export default defineConfig({
    site: 'https://www.dxkuma.bot',
    // 弯引号落到 CJK 字体上是全角宽度，英文正文里会裂开。
    markdown: {
        processor: satteri({ features: { smartPunctuation: false } }),
    },
    integrations: [
        starlight({
            title: '迪拉熊Bot',
            // 404 由 docs 集合里的 404.mdx 渲染；关掉内置路由，避免 /404 双路由冲突。
            disable404Route: true,
            logo: {
                src: './public/logo-256.png',
            },
            favicon: '/favicon.ico',
            head: [
                {
                    tag: 'link',
                    attrs: { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
                },
                {
                    tag: 'link',
                    attrs: { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
                },
                {
                    tag: 'link',
                    attrs: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
                },
                { tag: 'link', attrs: { rel: 'manifest', href: '/site.webmanifest' } },
                // 搜索按钮的 aria-label 只写 “Search”，可见文字还带快捷键；补成一致的可访问名称。
                {
                    tag: 'script',
                    attrs: { 'is:inline': true },
                    content: `
                        (() => {
                            const fix = () => {
                                const search = document.querySelector('button[data-open-modal]');
                                if (!search) return;
                                const label = search.querySelector(':scope > span');
                                const kbd = search.querySelector(':scope > kbd');
                                if (label && kbd && label.nextElementSibling === kbd) label.after(document.createTextNode(' '));
                                if (kbd) {
                                    const keys = [...kbd.children];
                                    for (let i = 1; i < keys.length; i++) kbd.insertBefore(document.createTextNode(' '), keys[i]);
                                }
                                const name = [search.getAttribute('aria-label') || '', ...[...search.querySelectorAll('kbd kbd')].map(k => k.textContent.trim())].filter(Boolean).join(' ');
                                if (name) search.setAttribute('aria-label', name);
                            };
                            if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix, { once: true });
                            else fix();
                        })();
                    `,
                },
                { tag: 'meta', attrs: { property: 'og:image', content: 'https://www.dxkuma.bot/og-image.png' } },
                { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
                { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
                { tag: 'meta', attrs: { property: 'og:image:alt', content: '迪拉熊Bot' } },
                { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
                { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://www.dxkuma.bot/og-image.png' } },
                { tag: 'meta', attrs: { name: 'twitter:image:alt', content: '迪拉熊Bot' } },
            ],
            locales: {
                root: {
                    label: '简体中文',
                    lang: 'zh-CN',
                },
            },
            social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/DXKumaTeam' }],
            editLink: {
                baseUrl: 'https://github.com/DXKumaTeam/dxkumateam.github.io/edit/main/',
            },
            // 侧边栏只显示当前页面所属的一级分区；见 src/routeData.ts。
            routeMiddleware: './src/routeData.ts',
            lastUpdated: true,
            customCss: [
                '@fontsource-variable/noto-sans-sc/wght.css',
                '@fontsource-variable/noto-serif-sc/wght.css',
                '@fontsource-variable/cascadia-code/wght.css',
                './src/styles/custom.css',
            ],
            components: {
                Head: './src/components/Head.astro',
                Header: './src/components/Header.astro',
                Footer: './src/components/Footer.astro',
            },
            sidebar: [
                {
                    label: '用户指南',
                    items: [
                        {
                            label: '快速开始',
                            items: [
                                { label: '基础', link: '/user-guide/basic/' },
                                { label: '问题反馈', link: '/user-guide/issue/' },
                            ],
                        },
                        {
                            label: '功能介绍',
                            items: [
                                { label: '迪拉熊智能体', link: '/user-guide/agent/' },
                                { label: '排卡', link: '/user-guide/queue/' },
                                { label: '开字母', link: '/user-guide/wordle/' },
                                { label: '图库', link: '/user-guide/gallery/' },
                                { label: '星星', link: '/user-guide/star/' },
                            ],
                        },
                    ],
                },
                {
                    label: '指令大全',
                    items: [
                        {
                            label: '通用功能',
                            items: [{ autogenerate: { directory: 'commands/common' } }],
                        },
                        {
                            label: '特色功能',
                            items: [{ autogenerate: { directory: 'commands/interaction' } }],
                        },
                        {
                            label: '游戏相关',
                            items: [{ autogenerate: { directory: 'commands/maimai' } }],
                        },
                        {
                            label: '查分器相关',
                            items: [{ autogenerate: { directory: 'commands/prober' } }],
                        },
                    ],
                },
                {
                    label: '更新日志',
                    items: [
                        { label: 'Bot前端', link: '/changelog/dxkuma/' },
                        {
                            label: '后端服务',
                            items: [
                                { label: '绘图服务（酸橙熊熊）', link: '/changelog/limekuma/' },
                                { label: '查分器服务（柠檬熊熊）', link: '/changelog/lemonkuma/' },
                            ],
                        },
                    ],
                },
                {
                    label: '贡献指南',
                    items: [
                        {
                            label: 'Bot前端',
                            items: [
                                { label: '简介', link: '/collaborator-guide/bot-intro/' },
                                { label: 'Nonebot 2', link: '/collaborator-guide/nonebot2/' },
                                { label: '行为日志', link: '/collaborator-guide/behavior-log/' },
                            ],
                        },
                        {
                            label: '迪拉熊智能体',
                            items: [
                                { label: '简介', link: '/collaborator-guide/agent-intro/' },
                                { label: '架构', link: '/collaborator-guide/agent-architecture/' },
                                { label: '指令与运维', link: '/collaborator-guide/agent-commands/' },
                                { label: '开发与验收', link: '/collaborator-guide/agent-dev/' },
                            ],
                        },
                        {
                            label: '绘图后端',
                            items: [
                                { label: '简介', link: '/collaborator-guide/drawer-intro/' },
                                { label: 'DSL 格式', link: '/collaborator-guide/dsl-format/' },
                            ],
                        },
                        {
                            label: '查分器',
                            items: [
                                { label: '落雪', link: '/collaborator-guide/lxns/' },
                                { label: '水鱼', link: '/collaborator-guide/diving-fish/' },
                            ],
                        },
                    ],
                },
                { label: '成员名单', link: '/credits/' },
            ],
            credits: true,
        }),
    ],
});
