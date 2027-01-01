# cellml.org website

The CellML website, built with [Hugo](https://gohugo.io/) and published with
GitHub Pages. It was migrated from the earlier Plone site in December 2026.

## Layout of this repository

| Path | Contents |
|---|---|
| `content/` | Pages. Folders are sections; each section's page is its `_index.html` |
| `static/` | Files and images, served at the same paths as on the old site |
| `data/redirects.json` | Old addresses and where they now lead |
| `data/software_links.json` | Links to old software downloads (see below) |
| `themes/cellml/` | The look of the site: templates, styles, logo |
| `hugo.toml` | Site settings |
| `.github/workflows/pages.yml` | Builds and publishes the site |

Content and design are kept apart. Pages contain only text and their own
images. Everything about how the site looks is in `themes/cellml/`, and its
colours, fonts and spacing are set at the top of
`themes/cellml/assets/css/main.css`.

The site has a light and a dark mode. It follows the visitor's system setting
until they use the switch in the header, which their browser remembers. Each
colour in `main.css` is written `light-dark(<light>, <dark>)`, so both modes
are set in the same place. The logo always keeps its own colours, as the rules
at `/about/cellmllogos/` ask; in dark mode it sits on a white plate.

## Working on the site

Install Hugo (the version is pinned in `.github/workflows/pages.yml`), then
run:

```sh
hugo server
```

and open the address it prints. Changes appear as you save.

To build the site into `public/`:

```sh
hugo
```

### Search

[Pagefind](https://pagefind.app/) makes the search index from the built pages,
so `hugo server` alone shows the search page without results. To try search,
with Node.js installed, build the site, then index and serve it:

```sh
hugo
npx pagefind@1.6.0 --site public --serve
```

The publishing workflow does the indexing with the Pagefind version pinned in
`.github/workflows/pages.yml`. Pages in archives and members' folders rank
lower in the results: the theme marks them in `layouts/partials/page-body.html`
and `assets/js/search.js` lowers their scores.

### Pages from the old site

Pages migrated from the old site are HTML files with a front matter header.
New pages can be written in Markdown (`.md`). Each migrated page sets its own
`url`, which keeps its address from the old site; new pages do not need one.

Front matter fields used by the theme:

| Field | Meaning |
|---|---|
| `title`, `description` | Heading and summary |
| `date`, `lastmod` | Publication and last-change dates |
| `weight` | Order within its section |
| `navExclude` | Leave out of the section navigation |
| `menus` | Shown in the main navigation (`main`) or the page footer (`footer`) |
| `items`, `view` | Listing shown by folders without their own text |
| `image`, `imageCaption` | Picture shown above a news item |
| `math` | Load MathJax for this page |
| `ploneType`, `plonePath`, `defaultPage` | Where the page came from on the old site |

### Links

Links inside pages are relative. Links in the theme start from `baseURL`, which
the publishing workflow sets to wherever the site is published. So the site
works as a github.io project site while it is being prepared, and on cellml.org
later. Do not start links in pages with `/`: they would break on a project site.

### Problem reports

The flag in the page header and a link in the footer open a new issue in the
repository set in `hugo.toml` (`params.repository`), with the page's address
filled in. The form is `.github/ISSUE_TEMPLATE/page-problem.yml`.

### Redirects

GitHub Pages cannot send real redirects. Instead, the theme writes a small
forwarding page for every entry in `data/redirects.json`. To redirect an old
address, add an entry there:

```json
{"from": "/old/address", "to": "/new/address/", "why": "moved"}
```

### Old software downloads

The old site's software downloads were not migrated. Links to them lead to
`/software-unavailable/`. `data/software_links.json` lists every such link and
its original address, so they can be pointed to a permanent archive later.
Entries with `"replaced": false` still link to their original address.

## Where the content came from

The content was converted from an export of the old Plone site, using the
scripts in the separate `cellml-export` project. Only public items were
copied: private and draft items, and the old Software Center, were left out.
