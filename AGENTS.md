# Architecture

- Run production builds through `scripts/build.mjs`: it creates the Vite client bundle and prerenders every public route into `docs/`, because GitHub Pages needs physical HTML files for direct route access and crawler-readable content.
- After verifying `docs/`, mirror it to `dist/` in the same build script because Lovable requires that artifact; keep GitHub Pages output, canonical URLs and deployment files unchanged.
- Keep public routes and their SEO metadata centralized in `src/seo.ts`; the build uses this source for canonical URLs and sitemap generation.
- Keep deployment files in `public/` or generate them in the build script so every build preserves the custom domain and crawler access.

- Keep factual JSON-LD in `src/seo.ts` and use it both during prerendering and client navigation, so route-specific entities and metadata stay consistent without changing the established build pipeline.
- Use trailing slashes for internal public-page links to match the GitHub Pages canonical URLs and sitemap without changing redirect handling.
