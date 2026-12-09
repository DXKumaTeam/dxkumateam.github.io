import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const DOCS = 'src/content/docs';
const CONFIG = 'astro.config.mjs';
const DIST = 'dist';
const errors: string[] = [];
const notes: string[] = [];

const contentFiles = async (dir: string): Promise<string[]> => {
    const out: string[] = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...(await contentFiles(full)));
        else if (/\.mdx?$/.test(entry.name)) out.push(full);
    }
    return out;
};

const files = await contentFiles(DOCS);
const ids = files.map((file) =>
    path
        .relative(DOCS, file)
        .replace(/\\/g, '/')
        .replace(/\.mdx?$/, ''),
);

// 1. 疑似密钥
const secretPatterns: [RegExp, string][] = [
    [/\bsk-[A-Za-z0-9_-]{20,}\b/, '疑似 API secret'],
    [/\bgh[pousr]_[A-Za-z0-9]{20,}\b/, '疑似 GitHub token'],
    [/\bgithub_pat_[A-Za-z0-9_]{20,}\b/, '疑似 GitHub fine-grained token'],
    [/\bAKIA[0-9A-Z]{16}\b/, '疑似 AWS key'],
];
const assignment = /\b[A-Z0-9_]*(?:API_KEY|AUTH_TOKEN|ACCESS_TOKEN|SECRET|PASSWORD)\s*=\s*([^\s<]+)/;

for (const file of files) {
    const text = await readFile(file, 'utf8');
    text.split('\n').forEach((line, index) => {
        for (const [pattern, label] of secretPatterns) {
            if (pattern.test(line)) errors.push(`${file}:${index + 1} ${label}`);
        }
        const match = line.match(assignment);
        if (match && match[1] && !match[1].startsWith('<')) {
            errors.push(`${file}:${index + 1} 赋值写了具体值，确认不是密钥：${match[1].slice(0, 24)}`);
        }
    });
}

// 2. 侧边栏：重复、失效、漏挂
const config = await readFile(CONFIG, 'utf8');
const links = [...config.matchAll(/link:\s*'([^']+)'/g)].map((m) => m[1]);
const seen = new Set<string>();
for (const link of links) {
    if (seen.has(link)) errors.push(`侧边栏重复链接：${link}`);
    seen.add(link);
    const id = link.replace(/^\//, '').replace(/\/$/, '');
    if (!ids.includes(id)) errors.push(`侧边栏链接没有对应页面：${link}`);
}

const autoDirs = [...config.matchAll(/directory:\s*'([^']+)'/g)].map((m) => m[1].replace(/\/$/, ''));
const covered = (id: string) =>
    seen.has(`/${id}/`) || autoDirs.some((dir) => id === dir || id.startsWith(`${dir}/`));

const hidden = new Set<string>();
for (const id of ids) {
    const text = await readFile(path.join(DOCS, `${id}.mdx`), 'utf8').catch(() =>
        readFile(path.join(DOCS, `${id}.md`), 'utf8'),
    );
    if (/^---[\s\S]*?sidebar:\s*\n\s+hidden:\s*true[\s\S]*?---/.test(text)) hidden.add(id);
}

for (const id of ids) {
    if (id === 'index' || id === '404' || id === 'credits' || hidden.has(id)) continue;
    if (!covered(id)) errors.push(`页面未挂侧边栏：${id}`);
}

// 3. 构建产物里的站内链接
const htmlFiles = async (dir: string): Promise<string[]> => {
    const out: string[] = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
        else if (entry.name.endsWith('.html')) out.push(full);
    }
    return out;
};

const exists = async (target: string) => {
    try {
        return (await stat(target)).isFile();
    } catch {
        return false;
    }
};

const resolveCandidates = (urlPath: string) => {
    const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
    const relative = clean.replace(/^\//, '');
    if (relative === '') return [path.join(DIST, 'index.html')];
    const base = path.join(DIST, relative);
    if (/\.[a-z0-9]+$/i.test(relative)) return [base];
    return [base, `${base}.html`, path.join(base, 'index.html')];
};

for (const file of await htmlFiles(DIST)) {
    const html = await readFile(file, 'utf8');
    for (const match of html.matchAll(/href="([^"]+)"/g)) {
        const href = match[1];
        if (!href.startsWith('/') || href.startsWith('//')) continue;
        const candidates = resolveCandidates(href);
        if ((await Promise.all(candidates.map(exists))).some(Boolean)) continue;
        errors.push(`${path.relative(DIST, file)} 站内链接失效：${href}`);
    }
}

notes.push(`内容页 ${ids.length} 个，侧边栏链接 ${links.length} 条，构建 HTML ${(await htmlFiles(DIST)).length} 个`);

if (errors.length) {
    console.error(`校验失败，共 ${errors.length} 项：`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
}

console.log(`校验通过：${notes.join('；')}`);
