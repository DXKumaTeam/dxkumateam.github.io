import mermaid from 'mermaid';

const MERMAID_SELECTOR = 'pre[data-language="mermaid"]';

let diagramId = 0;

function currentTheme(): 'dark' | 'default' {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default';
}

/** Expressive Code splits each source line into its own element with no separating
 * newline in the DOM, so `textContent` alone collapses every line onto one. Walk the
 * line elements and rejoin them with real newlines. */
function extractSource(pre: HTMLElement): string {
    const lineEls = pre.querySelectorAll(':scope > code > .ec-line > .code');
    if (lineEls.length === 0) return pre.textContent ?? '';
    return Array.from(lineEls)
        .map((el) => (el.textContent === '\n' ? '' : (el.textContent ?? '')))
        .join('\n');
}

/** Expressive Code wraps `<pre>` in a `<figure class="frame">` with its own chrome
 * (header/copy button); hide and anchor the diagram off that wrapper when present. */
function getFrame(pre: HTMLElement): HTMLElement {
    return pre.closest('figure') ?? pre;
}

function getOrCreateDiagramContainer(frame: HTMLElement): HTMLElement {
    const next = frame.nextElementSibling;
    if (next instanceof HTMLElement && next.classList.contains('mermaid-diagram')) {
        return next;
    }
    const container = document.createElement('div');
    container.className = 'mermaid-diagram';
    frame.insertAdjacentElement('afterend', container);
    return container;
}

async function renderDiagrams(): Promise<void> {
    const blocks = document.querySelectorAll<HTMLElement>(MERMAID_SELECTOR);
    if (blocks.length === 0) return;

    const dark = currentTheme() === 'dark';
    mermaid.initialize({
        startOnLoad: false,
        theme: currentTheme(),
        themeVariables: dark
            ? {
                  background: '#131a2b',
                  mainBkg: '#1d2a40',
                  nodeBorder: '#3d7f96',
                  nodeTextColor: '#e6f4f5',
                  textColor: '#e6f4f5',
                  titleColor: '#e6f4f5',
                  clusterBkg: '#182133',
                  clusterBorder: '#2c4860',
                  defaultLinkColor: '#6fdde6',
                  arrowheadColor: '#6fdde6',
                  primaryColor: '#1d2a40',
                  primaryTextColor: '#e6f4f5',
                  primaryBorderColor: '#3d7f96',
                  secondaryColor: '#1f2f4d',
                  tertiaryColor: '#1a2233',
                  lineColor: '#6fdde6',
                  edgeLabelBackground: '#131a2b',
                  fontFamily: "'Noto Sans SC Variable', 'Noto Sans SC', sans-serif",
              }
            : {
                  background: '#f7fcfd',
                  mainBkg: '#e6f7f8',
                  nodeBorder: '#00becf',
                  nodeTextColor: '#213096',
                  textColor: '#213096',
                  titleColor: '#213096',
                  clusterBkg: '#f0fafa',
                  clusterBorder: '#b6eaeb',
                  defaultLinkColor: '#00669a',
                  arrowheadColor: '#00669a',
                  primaryColor: '#e6f7f8',
                  primaryTextColor: '#213096',
                  primaryBorderColor: '#00becf',
                  secondaryColor: '#eef3ff',
                  tertiaryColor: '#f2fafa',
                  lineColor: '#00669a',
                  edgeLabelBackground: '#f7fcfd',
                  fontFamily: "'Noto Sans SC Variable', 'Noto Sans SC', sans-serif",
              },
    });

    for (const pre of blocks) {
        const source = extractSource(pre).trim();
        if (!source) continue;

        const frame = getFrame(pre);
        const container = getOrCreateDiagramContainer(frame);
        try {
            const { svg } = await mermaid.render(`mermaid-diagram-${diagramId++}`, source);
            container.innerHTML = svg;
            frame.style.display = 'none';
        } catch (error) {
            console.error('[mermaid] failed to render diagram:', error);
            container.remove();
            frame.style.removeProperty('display');
        }
    }
}

document.addEventListener('astro:page-load', () => {
    void renderDiagrams();
});

new MutationObserver(() => void renderDiagrams()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
});
