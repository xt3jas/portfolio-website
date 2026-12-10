import type MiniSearch from 'minisearch';
import type { SearchDocument } from '@/pages/search-index.json';

export interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  keywords?: string;
  href?: string;
  external?: boolean;
  onSelect?: () => void | Promise<void>;
}

export interface PaletteOptions {
  getActions?: (helpers: {
    close: () => void;
    notify: (message: string) => void;
  }) => PaletteItem[];
}

export function initCommandPalette(options: PaletteOptions = {}): void {
  const dialog = document.getElementById('cmdk-dialog') as HTMLDialogElement | null;
  const input = document.getElementById('cmdk-input') as HTMLInputElement | null;
  const list = document.getElementById('cmdk-list') as HTMLDivElement | null;
  const statusEl = document.getElementById('cmdk-status') as HTMLSpanElement | null;

  if (!dialog || !input || !list || !statusEl) return;
  if (dialog.dataset.initialized === 'true') return;
  dialog.dataset.initialized = 'true';

  let loaded = false;
  let loading = false;
  let searchDocs: SearchDocument[] = [];
  let miniSearch: MiniSearch<SearchDocument> | null = null;
  let renderedItems: PaletteItem[] = [];
  let activeIndex = 0;
  let notifyTimer: number | undefined;

  const notify = (message: string) => {
    statusEl.textContent = message;
    if (notifyTimer) window.clearTimeout(notifyTimer);
    notifyTimer = window.setTimeout(() => {
      statusEl.textContent = '↑↓ navigate · ↵ select · esc close';
    }, 2000);
  };

  const close = () => {
    if (dialog.open) dialog.close();
  };

  const getQuickActions = (): PaletteItem[] =>
    options.getActions ? options.getActions({ close, notify }) : [];

  async function ensureIndexLoaded(): Promise<void> {
    if (loaded || loading) return;
    loading = true;
    statusEl!.textContent = 'Loading index…';

    try {
      const [msModule, resp] = await Promise.all([
        import('minisearch'),
        fetch('/search-index.json'),
      ]);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const docs = (await resp.json()) as SearchDocument[];
      const MiniSearchCtor = msModule.default;
      const engine = new MiniSearchCtor<SearchDocument>({
        fields: ['title', 'subtitle', 'body', 'group'],
        storeFields: ['id', 'group', 'title', 'subtitle', 'href', 'external'],
        searchOptions: {
          boost: { title: 3, subtitle: 1.5, group: 1.2 },
          prefix: true,
          fuzzy: 0.2,
        },
      });
      engine.addAll(docs);
      searchDocs = docs;
      miniSearch = engine;
      loaded = true;
      statusEl!.textContent = '↑↓ navigate · ↵ select · esc close';
    } catch {
      statusEl!.textContent = 'Search index unavailable';
    } finally {
      loading = false;
      renderResults(input!.value);
    }
  }

  function docToItem(doc: SearchDocument): PaletteItem {
    return {
      id: doc.id,
      group: doc.group,
      title: doc.title,
      subtitle: doc.subtitle,
      href: doc.href,
      external: doc.external,
    };
  }

  function filterActions(query: string): PaletteItem[] {
    const actions = getQuickActions();
    if (!query) return actions;
    const q = query.toLowerCase();
    return actions.filter((a) =>
      `${a.title} ${a.subtitle} ${a.keywords ?? ''}`.toLowerCase().includes(q),
    );
  }

  function computeItems(rawQuery: string): PaletteItem[] {
    const query = rawQuery.trim();
    const matchedActions = filterActions(query);

    if (!query) {
      const defaults = searchDocs
        .filter((d) => d.group === 'Writing' || d.group === 'Projects')
        .slice(0, 6)
        .map(docToItem);
      return [...defaults, ...matchedActions];
    }

    const searchMatches: PaletteItem[] = miniSearch
      ? miniSearch
          .search(query)
          .slice(0, 10)
          .map((hit) => ({
            id: String(hit.id),
            group: String(hit.group),
            title: String(hit.title),
            subtitle: String(hit.subtitle),
            href: String(hit.href),
            external: Boolean(hit.external),
          }))
      : [];

    return [...searchMatches, ...matchedActions];
  }

  function executeItem(item: PaletteItem): void {
    if (item.onSelect) {
      void item.onSelect();
      return;
    }
    if (item.href) {
      close();
      if (item.external) {
        window.open(item.href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = item.href;
      }
    }
  }

  function updateActiveHighlight(): void {
    const optionEls = list!.querySelectorAll<HTMLButtonElement>('[data-cmdk-option]');
    optionEls.forEach((el, idx) => {
      const isActive = idx === activeIndex;
      el.setAttribute('aria-selected', String(isActive));
      el.classList.toggle('is-active', isActive);
      if (isActive) {
        input!.setAttribute('aria-activedescendant', el.id);
        el.scrollIntoView({ block: 'nearest' });
      }
    });
    if (optionEls.length === 0) {
      input!.removeAttribute('aria-activedescendant');
    }
  }

  function renderResults(rawQuery: string): void {
    renderedItems = computeItems(rawQuery);
    activeIndex = 0;
    list!.replaceChildren();

    if (renderedItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'px-4 py-8 text-center font-mono text-xs text-[var(--text-muted)]';
      empty.textContent = loading ? 'Loading search index…' : 'No matching entries.';
      list!.appendChild(empty);
      input!.removeAttribute('aria-activedescendant');
      return;
    }

    const grouped = new Map<string, Array<{ item: PaletteItem; flatIndex: number }>>();
    renderedItems.forEach((item, flatIndex) => {
      const bucket = grouped.get(item.group) ?? [];
      bucket.push({ item, flatIndex });
      grouped.set(item.group, bucket);
    });

    for (const [groupName, entries] of grouped.entries()) {
      const heading = document.createElement('div');
      heading.className =
        'px-3.5 pt-2.5 pb-1 font-mono text-[0.7rem] uppercase tracking-[0.05em] text-[var(--text-muted)]';
      heading.textContent = groupName;
      list!.appendChild(heading);

      for (const { item, flatIndex } of entries) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = `cmdk-opt-${flatIndex}`;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(flatIndex === activeIndex));
        btn.dataset.cmdkOption = String(flatIndex);
        btn.className =
          'cmdk-option w-full text-left px-3.5 py-2 flex items-baseline justify-between gap-3 cursor-pointer border-0 bg-transparent transition-colors';

        const left = document.createElement('div');
        left.className = 'min-w-0 flex-1';

        const titleEl = document.createElement('div');
        titleEl.className = 'text-[0.88rem] font-medium text-[var(--text)] truncate';
        titleEl.textContent = item.title;

        const subEl = document.createElement('div');
        subEl.className = 'text-xs text-[var(--text-muted)] truncate mt-0.5';
        subEl.textContent = item.subtitle;

        left.appendChild(titleEl);
        left.appendChild(subEl);

        const hint = document.createElement('span');
        hint.className = 'font-mono text-[0.7rem] text-[var(--text-muted)] shrink-0';
        hint.textContent = item.external ? '↗' : item.onSelect ? 'action' : '↵';

        btn.appendChild(left);
        btn.appendChild(hint);

        btn.addEventListener('mouseenter', () => {
          activeIndex = flatIndex;
          updateActiveHighlight();
        });
        btn.addEventListener('click', () => executeItem(item));

        list!.appendChild(btn);
      }
    }

    updateActiveHighlight();
  }

  function openPalette(): void {
    if (!dialog!.open) {
      dialog!.showModal();
    }
    input!.value = '';
    renderResults('');
    input!.focus();
    void ensureIndexLoaded();
  }

  // Global keyboard shortcut: ⌘K / Ctrl+K
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog.open) {
        close();
      } else {
        openPalette();
      }
    }
  });

  // Wire header/footer triggers
  document.querySelectorAll<HTMLElement>('[data-cmdk-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => openPalette());
  });

  // Backdrop click closes native dialog
  dialog.addEventListener('click', (e: MouseEvent) => {
    if (e.target === dialog) close();
  });

  input.addEventListener('input', () => renderResults(input.value));

  input.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (renderedItems.length > 0) {
        activeIndex = (activeIndex + 1) % renderedItems.length;
        updateActiveHighlight();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (renderedItems.length > 0) {
        activeIndex = (activeIndex - 1 + renderedItems.length) % renderedItems.length;
        updateActiveHighlight();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = renderedItems[activeIndex];
      if (target) executeItem(target);
    }
  });
}
