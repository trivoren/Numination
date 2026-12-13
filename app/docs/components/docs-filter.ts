export interface DocsFilterState {
  category: string | null;
  query: string;
}

const EMPTY_STATE: DocsFilterState = { category: null, query: "" };

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function readFromLocation(): DocsFilterState {
  if (typeof window === "undefined") {
    return EMPTY_STATE;
  }

  const params = new URLSearchParams(window.location.search);
  const category = params.get("categoria");

  return {
    category: category && category !== "all" ? category : null,
    query: params.get("q") ?? "",
  };
}

export function ensureFilterState(): DocsFilterState {
  return readFromLocation();
}

export function getFilterState(): DocsFilterState {
  return readFromLocation();
}

function syncUrl(state: DocsFilterState): void {
  if (typeof window === "undefined") {
    return;
  }

  const url = new URL(window.location.href);
  if (state.category) {
    url.searchParams.set("categoria", state.category);
  } else {
    url.searchParams.delete("categoria");
  }

  const query = state.query.trim();
  if (query) {
    url.searchParams.set("q", query);
  } else {
    url.searchParams.delete("q");
  }

  window.history.replaceState(
    null,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}

export function applyDocsFilter(): void {
  if (typeof document === "undefined") {
    return;
  }

  const current = readFromLocation();
  const grid = document.querySelector<HTMLElement>("[data-docs-grid]");
  if (!grid) {
    return;
  }

  const cards = Array.from(
    grid.querySelectorAll<HTMLElement>("[data-doc-card]"),
  );
  const tokens = normalize(current.query).split(/\s+/).filter(Boolean);
  const total = Number(grid.dataset.docsTotal ?? cards.length);

  let visible = 0;

  for (const card of cards) {
    const categoryMatches =
      current.category === null ||
      card.dataset.docCategory === current.category;
    const haystack = normalize(card.dataset.docSearch ?? "");
    const queryMatches = tokens.every((token) => haystack.includes(token));
    const show = categoryMatches && queryMatches;

    card.hidden = !show;
    if (show) {
      visible += 1;
    }
  }

  const count = document.querySelector<HTMLElement>("[data-docs-count]");
  if (count) {
    const filtering = current.category !== null || tokens.length > 0;
    count.textContent = filtering
      ? `${visible} de ${total} documentos`
      : `${total} documentos`;
  }

  const empty = document.querySelector<HTMLElement>("[data-docs-empty]");
  if (empty) {
    empty.hidden = visible !== 0;
  }
}

export function setCategoryFilter(category: string | null): void {
  const next = { ...readFromLocation(), category };
  syncUrl(next);
  applyDocsFilter();
}

export function setQueryFilter(query: string): void {
  const next = { ...readFromLocation(), query };
  syncUrl(next);
  applyDocsFilter();
}
