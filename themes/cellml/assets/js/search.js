// The search page. Pagefind does the searching; this shows the results.
const PAGE_SIZE = 10;
// Archives and members' pages count for this much against current pages
const OLD_PAGE_SCORE = 0.3;
// The link around the logo leads to the top of the site, wherever it is hosted
const root = new URL(document.querySelector(".brand").href);

const form = document.querySelector(".search-form");
const input = form.elements.q;
const section = form.elements.section;
const status = document.querySelector(".search-status");
const list = document.querySelector(".search-results");
const more = document.querySelector(".search-more");

let pagefind;
let results = [];
let shown = 0;
let latest = 0; // Number of the newest search, so slower older ones are ignored

function resultItem(data) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.className = "listing-title";
  link.href = data.url;
  link.textContent = data.meta.title || data.url;
  const meta = document.createElement("span");
  meta.className = "listing-date";
  meta.textContent = [data.meta.section, data.meta.updated && "Last updated " + data.meta.updated]
    .filter(Boolean).join(" · ");
  const excerpt = document.createElement("p");
  excerpt.innerHTML = data.excerpt; // Pagefind escapes the text and adds <mark>
  item.append(link, meta, excerpt);
  return item;
}

async function showMore(search) {
  const next = results.slice(shown, shown + PAGE_SIZE);
  const items = (await Promise.all(next.map((r) => r.data()))).map(resultItem);
  if (search !== latest) return null;
  list.append(...items);
  shown += next.length;
  more.hidden = shown >= results.length;
  return items[0];
}

async function find(query) {
  const filters = section.value ? { section: section.value } : {};
  const [all, old] = await Promise.all([
    pagefind.search(query, { filters }),
    pagefind.search(query, { filters: { ...filters, age: "old" } }),
  ]);
  const oldIds = new Set(old.results.map((r) => r.id));
  const score = (r) => r.score * (oldIds.has(r.id) ? OLD_PAGE_SCORE : 1);
  return all.results.sort((a, b) => score(b) - score(a));
}

async function run() {
  const search = ++latest;
  const query = input.value.trim();
  const address = new URL(location.href);
  address.search = "";
  if (query) address.searchParams.set("q", query);
  if (section.value) address.searchParams.set("section", section.value);
  history.replaceState(null, "", address);

  let found = [];
  if (query) {
    found = await find(query);
    if (search !== latest) return;
  }
  results = found;
  shown = 0;
  list.replaceChildren();
  more.hidden = true;
  status.textContent = !query ? ""
    : !found.length ? `No results for “${query}”.`
    : `${found.length} ${found.length === 1 ? "result" : "results"} for “${query}”`;
  await showMore(search);
}

function fail(error) {
  console.error(error);
  status.textContent = "Sorry, search is not available right now.";
}
const update = () => run().catch(fail);

async function start() {
  const params = new URLSearchParams(location.search);
  input.value = params.get("q") || "";
  section.value = params.get("section") || "";
  if (section.selectedIndex < 0) section.value = "";
  input.focus();
  pagefind = await import(new URL("pagefind/pagefind.js", root));
  await pagefind.options({ baseUrl: root.pathname });

  let timer;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(update, 200);
  });
  section.addEventListener("change", update);
  more.addEventListener("click", async () => {
    try {
      const first = await showMore(latest);
      if (first) first.querySelector("a").focus();
    } catch (error) { fail(error); }
  });
  await run();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (pagefind) update();
});
start().catch(fail);
