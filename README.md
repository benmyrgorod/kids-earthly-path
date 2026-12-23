# Kids Earthly Path

A responsive website for the illustrated book by Benjamin Myrgorod. Includes original book artwork, an introduction, story previews, a fullscreen PDF reader, an author introduction, and the copyright credit from the supplied back cover. No build dependencies need to be installed.

## Preview

Run `npm run dev`, then open <http://localhost:5173>. Node.js and Python 3 are required for the development commands. The website uses plain HTML, CSS, and JavaScript, with a bundled Mozilla PDF.js renderer loaded only when the reader opens.

## Build

Run `npm run build`. Deploy the contents of `dist/` to any static web host, or serve the root `index.html`, `styles.css`, `site.js`, `reader.js`, and `assets/` directly. No dependencies need to be installed.

Run `npm run check` after building to verify that local asset references exist and work under the GitHub Pages project path.

## Continuous deployment

The workflow in `.github/workflows/pages.yml` builds and checks pull requests to `main`. Every push to `main` builds, checks, and deploys `dist/` to GitHub Pages. You can also run it manually from the repository's Actions tab. Deployment runs only from `main`.

The Pages publishing source is **GitHub Actions** under repository **Settings → Pages**. The deployment uses the `github-pages` environment and GitHub's built-in token, with no additional secrets required. The live URL is <https://benmyrgorod.github.io/kids-earthly-path/>.

## Buttons

The Print button downloads the [illustrated printable PDF](https://drive.google.com/uc?export=download&id=1JBBg7xOMjEE4GdFKSl9TFtm-JENXhqTO). The Buy button opens a message explaining that the book is being printed and inviting readers to check back later. The message closes with either close button, the Escape key, or a click outside it.

The View button opens the illustrated book in a full-window reader and requests browser fullscreen where supported. The reader includes previous/next buttons, a page number field, zoom controls, Fit page, a fullscreen toggle, and a Close button. Left/Right arrows and Page Up/Page Down turn pages; Home/End jump to the first/last page. Escape exits browser fullscreen or closes the reader. Closing restores focus to View. Open PDF opens the reading copy directly as a fallback.

Pages 8–13 appear upright in portrait orientation in the reader. These display rotations leave the PDF downloads unchanged.

The reader uses `assets/kids-earthly-path-reading.pdf`, an optimized copy of the same 24-page illustrated PDF linked by Print. Page order, landscape orientation, and the original copyright text are preserved. The original print download remains unchanged. To regenerate the reading copy from an updated original, install Python's `pypdf` and `Pillow`, then run `python3 scripts/prepare-reading-pdf.py /path/to/original.pdf`.

Mozilla PDF.js 6.5.438 (legacy build) and its standard fonts are bundled under `assets/pdfjs/`, with their licenses. No Google Drive preview, external renderer, or CDN is needed to read the book.

Below the buttons, **Download printable PDF (verses only)** downloads a [PDF export](https://docs.google.com/document/d/1qX5rvh-Qwlx4jCWz_s4IyAXpP4jM88_voOYFTnI_uo0/export?format=pdf) of the [verses-only Google Doc](https://docs.google.com/document/d/1qX5rvh-Qwlx4jCWz_s4IyAXpP4jM88_voOYFTnI_uo0/edit), so the download reflects its latest contents.

## Artwork and copyright

The WebP images are optimized copies of `cover-front.png`, `02.png`, `06.png`, and `15.png` from the neighboring `kids-earthly-path` project. The supplied images retain their original orientation. The footer reproduces the back cover credit: **© 2027 Ovadiah Benjamin Myrgorod**.
