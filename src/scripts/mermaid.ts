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

    mermaid.initialize({ startOnLoad: false, theme: currentTheme() });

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
