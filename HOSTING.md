# Hosting the replay

[Before It Acts](https://aurabiru.github.io/before-it-acts/) runs from a single file, [docs/index.html](docs/index.html). It includes the fonts, replay logic, and evidence it needs. It also works offline.

GitHub Pages serves the `/docs` folder on `main` using **Deploy from a branch**. Keep `docs/.nojekyll` alongside the page.

## Updating the page

Edit the source in `src/`. From the repository root, run

```sh
python3 build.py
python3 build.py --check
node tests/check.cjs
```

Open the rebuilt page and try the [three steps in the README](README.md#try-the-same-edit-under-two-instructions). Check the evidence dialogue and the link to the specifications. Commit the rebuilt file alongside the source changes. Changes to `docs/` on `main` are public.

[GitHub Pages publishing sources and visibility](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
