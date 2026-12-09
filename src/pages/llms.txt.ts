import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const sections = [
    { prefix: 'user-guide', label: '用户指南' },
    { prefix: 'commands', label: '指令大全' },
    { prefix: 'collaborator-guide', label: '贡献指南' },
];

export const GET: APIRoute = async ({ site }) => {
    const base = site ?? new URL('https://www.dxkuma.bot');
    const entries = await getCollection('docs', ({ id, data }) => {
        return id !== 'index' && id !== '404' && id !== 'credits' && !id.startsWith('changelog/') && !data.draft;
    });

    const bySection = (prefix: string) =>
        entries
            .filter(({ id }) => id === prefix || id.startsWith(`${prefix}/`))
            .sort((a, b) => (a.id === prefix ? -1 : b.id === prefix ? 1 : a.id.localeCompare(b.id)));

    const line = (id: string, title: string, description?: string) =>
        `- [${title}](${new URL(`/${id}/`, base).href})${description ? `: ${description}` : ''}`;

    const body = [
        '# 迪拉熊Bot',
        '',
        '> 来自启程区域的白色小熊，面向舞萌DX玩家提供一站式服务。',
        '',
        ...sections.flatMap(({ prefix, label }) => [
            `## ${label}`,
            '',
            ...bySection(prefix).map(({ id, data }) => line(id, data.title, data.description)),
            '',
        ]),
        '## 完整内容',
        '',
        `- [llms-full.txt](${new URL('/llms-full.txt', base).href}): 用户指南、指令大全与贡献指南的全部正文，合并为一个文件。`,
        '',
        '## 说明',
        '',
        '更新日志、首页、404 与成员名单不在本索引内；逐页 Markdown 可在任意页面地址后加 `.md` 获取。',
        '',
    ];

    return new Response(body.join('\n'), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
};
