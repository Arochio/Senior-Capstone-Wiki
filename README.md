# PadSwipe Senior Project Wiki

The wiki for PadSwipe, a swipe-based real estate app by Cooper Graves and Jose Vargas Figueroa. It is plain HTML, CSS and JavaScript, with no build step, so GitHub Pages serves the files exactly as they are in the repository.

## Publishing with GitHub Pages (one time)

1. In the repository, go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Pick the **main** branch and the **/ (root)** folder, then click **Save**.

The site appears at `https://arochio.github.io/Senior-Project-Wiki/` a minute or two later, and updates on every push to `main`. The empty `.nojekyll` file tells GitHub Pages to skip Jekyll and serve the files as-is.

## Layout

| Path | What it holds |
|:--|:--|
| `index.html` | Home page |
| `proposal/`, `tech-stack/`, `schedule/`, `documents/` | Top-level pages, each an `index.html` in its own folder |
| `design/` | Use cases, wireframes, database (ERD), activity diagram, class diagram, heuristic evaluation |
| `status-reports/` | An overview plus one folder per week |
| `presentations/` | Midterm and final presentations |
| `assets/style.css` | The look of every page |
| `assets/nav.js` | The list of pages. The sidebar, breadcrumbs and search are built from it. |
| `assets/app.js` | Sidebar, breadcrumbs, "On this page" contents, search and the mobile menu |
| `Docs/` | The original project files. Pages show the diagrams from here and link to them for download. |

## Adding or updating a page

1. Copy a similar page's folder, for example `status-reports/week-9/` to `status-reports/week-10/`.
2. Edit the text inside `<main id="content">`. Leave the rest of the file alone.
3. Change the `<title>` and the `window.PAGE_PATH` value near the top to the new page's folder, for example `status-reports/week-10`.
4. Add the page to `assets/nav.js` so it shows in the sidebar and search.
5. Put any new source file in `Docs/` and link to it, for example `../../Docs/StatusReports/Pad%20Swipe%20Status%20Report%20Week%2010.docx` (spaces become `%20`).

To fill in a "Coming soon" page (heuristic evaluation or final presentation), replace the `<div class="callout">` block with the content.

Useful pieces to copy:
- **Table:** `<div class="table-wrap"><table>…</table></div>`
- **Diagram:** `<p class="figure"><a href="…/Docs/File.png"><img src="…/Docs/File.png" alt="Description"></a></p>`
- **Note box:** `<div class="callout"><p>Text</p></div>`
- **Contents box:** put `<nav class="toc"></nav>` where you want it. It lists the page's headings automatically.

## Previewing locally

Open `index.html` in a browser. Every link points straight at an `index.html` file, so the pages work when opened from disk as well as on GitHub Pages. When linking to another page, do the same, for example `../schedule/index.html` rather than `../schedule/`.

Opened from disk, search only matches page titles, because browsers block pages from reading other local files. For full-text search locally, run a small web server from the repository folder:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
