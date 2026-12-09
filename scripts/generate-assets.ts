import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const SOURCE = 'public/favicon.png';
const OUT = 'public';
const PAPER = '#f4fbfc';
const INK = '#1d1863';
const INK_SOFT = '#454a73';
const TEAL_DEEP = '#006b88';

async function trimmed() {
    return sharp(await readFile(SOURCE)).ensureAlpha().trim({ threshold: 1 }).toBuffer();
}

async function icon(name: string, px: number, ratio: number, background?: string) {
    const artSide = Math.round(px * ratio);
    const art = await sharp(await trimmed()).resize(artSide, artSide, { fit: 'inside' }).png().toBuffer();
    const meta = await sharp(art).metadata();
    const left = Math.round((px - (meta.width ?? artSide)) / 2);
    const top = Math.round((px - (meta.height ?? artSide)) / 2);
    await sharp({
        create: { width: px, height: px, channels: 4, background: background ?? { r: 0, g: 0, b: 0, alpha: 0 } },
    })
        .composite([{ input: art, left, top }])
        .png()
        .toFile(`${OUT}/${name}`);
    console.log(`${name} ${px}x${px}`);
}

async function ico() {
    const sizes = [16, 32, 48];
    const pngs = await Promise.all(
        sizes.map(async (px) => {
            const art = await sharp(await trimmed())
                .resize(Math.round(px * 0.9), Math.round(px * 0.9), { fit: 'inside' })
                .png()
                .toBuffer();
            const meta = await sharp(art).metadata();
            return sharp({
                create: { width: px, height: px, channels: 4, background: PAPER },
            })
                .composite([
                    {
                        input: art,
                        left: Math.round((px - (meta.width ?? px)) / 2),
                        top: Math.round((px - (meta.height ?? px)) / 2),
                    },
                ])
                .png()
                .toBuffer();
        }),
    );

    const header = Buffer.alloc(6 + sizes.length * 16);
    header.writeUInt16LE(0, 0);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(sizes.length, 4);
    let offset = header.length;
    sizes.forEach((px, index) => {
        const entry = 6 + index * 16;
        header.writeUInt8(px, entry);
        header.writeUInt8(px, entry + 1);
        header.writeUInt8(0, entry + 2);
        header.writeUInt8(0, entry + 3);
        header.writeUInt16LE(1, entry + 4);
        header.writeUInt16LE(32, entry + 6);
        header.writeUInt32LE(pngs[index].length, entry + 8);
        header.writeUInt32LE(offset, entry + 12);
        offset += pngs[index].length;
    });

    await writeFile(`${OUT}/favicon.ico`, Buffer.concat([header, ...pngs]));
    console.log('favicon.ico 16/32/48');
}

async function logo() {
    await sharp(await trimmed()).resize(256, 256, { fit: 'inside' }).png().toFile(`${OUT}/logo-256.png`);
    console.log('logo-256.png');
}

async function og() {
    const art = await sharp(await trimmed()).resize(300, 300, { fit: 'inside' }).png().toBuffer();
    const svg = `
        <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
            <text x="452" y="288" font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-size="72" font-weight="700" fill="${INK}">迪拉熊Bot</text>
            <text x="452" y="356" font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-size="34" fill="${INK_SOFT}">来自启程区域的白色小熊</text>
            <text x="452" y="404" font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-size="28" fill="${TEAL_DEEP}">面向舞萌DX玩家的一站式文档</text>
            <rect x="0" y="590" width="1200" height="40" fill="${TEAL_DEEP}"/>
            <text x="64" y="617" font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-size="22" fill="${PAPER}">www.dxkuma.bot</text>
        </svg>`;
    await sharp({
        create: { width: 1200, height: 630, channels: 4, background: PAPER },
    })
        .composite([
            { input: art, left: 96, top: 165 },
            { input: Buffer.from(svg), left: 0, top: 0 },
        ])
        .png()
        .toFile(`${OUT}/og-image.png`);
    console.log('og-image.png 1200x630');
}

await mkdir(OUT, { recursive: true });
await Promise.all([
    icon('favicon-16x16.png', 16, 0.94, PAPER),
    icon('favicon-32x32.png', 32, 0.94, PAPER),
    icon('apple-touch-icon.png', 180, 0.82, PAPER),
    icon('icon-192.png', 192, 0.86, PAPER),
    icon('icon-512.png', 512, 0.86, PAPER),
    icon('icon-maskable-512.png', 512, 0.68, TEAL_DEEP),
    logo(),
    og(),
    ico(),
]);
