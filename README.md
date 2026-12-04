# Jong-Hyuk Im’s Portfolio

[Jong-Hyuk Im’s website](https://imjonghyuk.github.io/)

## Local development

Use the Ruby and Node.js versions in `.ruby-version` and `.node-version`, the Bundler version in `Gemfile.lock`, and ImageMagick with WebP support.

```sh
bundle install
npm ci
npm run serve
```

Open [the local preview](http://127.0.0.1:4000/). For a container preview, use `docker compose up --build`.

## Build and verify

```sh
npm exec -- playwright install chromium
npm run build
npm test
```

The build copies pinned browser assets into the site, generates `_site/`, removes unused site CSS, and checks internal paths, sitemap entries, and the feed. Chromium tests use that build with external requests blocked.

## Publish

Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** once when migrating from branch-based publishing. Keep the existing published branch available during the transition.

The workflow builds and validates pull requests. A push to the default branch, or a manual run on that branch, publishes the exact artifact that passed the checks. The `github-pages` environment contains the resulting deployment record.

During the first cutover, you can restore the previous deployment by selecting **Deploy from a branch** and choosing the root of `gh-pages`.

## Source files

- Home and navigation pages are in `_pages/`.
- CV data is in `_data/resume.json`.
- Publications and patents are in `_bibliography/papers.bib`.
- Published notes are in `_posts/`.
