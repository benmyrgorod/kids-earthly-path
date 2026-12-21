# Kids Earthly Path

A responsive, dependency-free website for the illustrated book by Benjamin Myrgorod. Includes original book artwork, an introduction, story previews, an author introduction, and the copyright credit from the supplied back cover.

## Preview

Run `npm run dev`, then open <http://localhost:5173>. Node.js and Python 3 are required for the development commands. The website uses plain HTML, CSS, and a small JavaScript file for the Buy availability message.

## Build

Run `npm run build`. Deploy the contents of `dist/` to any static web host, or serve the root `index.html`, `styles.css`, `site.js`, and `assets/` directly. No dependencies need to be installed.

Run `npm run check` after building to verify that local asset references exist and work under the GitHub Pages project path.

## Continuous deployment

The workflow in `.github/workflows/pages.yml` builds and checks pull requests to `main`. Every push to `main` builds, checks, and deploys `dist/` to GitHub Pages. You can also run it manually from the repository's Actions tab. Deployment runs only from `main`.

The Pages publishing source is **GitHub Actions** under repository **Settings → Pages**. The deployment uses the `github-pages` environment and GitHub's built-in token, with no additional secrets required. The live URL is <https://benmyrgorod.github.io/kids-earthly-path/>.

## Buttons

The Print button downloads the [illustrated printable PDF](https://drive.google.com/uc?export=download&id=1JBBg7xOMjEE4GdFKSl9TFtm-JENXhqTO). The Read button directly downloads the [text edition PDF](https://drive.google.com/uc?export=download&id=1MnSxOHxZsKpap2alq-sBC4fjxR5nVE-Q). The Buy button opens a message explaining that the book is being printed and inviting readers to check back later. The message closes with either close button, the Escape key, or a click outside it.

Below the buttons, **Download printable PDF (verses only)** downloads the [text edition](https://drive.google.com/uc?export=download&id=1MnSxOHxZsKpap2alq-sBC4fjxR5nVE-Q).

## Artwork and copyright

The WebP images are optimized copies of `cover-front.png`, `02.png`, `06.png`, and `15.png` from the neighboring `kids-earthly-path` project. The supplied images retain their original orientation. The footer reproduces the back cover credit: **© 2027 Ovadiah Benjamin Myrgorod**.
