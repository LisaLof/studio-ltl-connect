# Architecture

- Run production builds through `scripts/build.mjs`: it creates the Vite client bundle and prerenders every public route into `docs/`, because GitHub Pages needs physical HTML files for direct route access and crawler-readable content.
- Keep public routes and their SEO metadata centralized in `src/seo.ts`; the build uses this source for canonical URLs and sitemap generation.
- Keep deployment files in `public/` or generate them in the build script so every build preserves the custom domain and crawler access.
