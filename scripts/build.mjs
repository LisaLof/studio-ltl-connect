import assert from "node:assert/strict";
import { access, cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const outputDirectory = path.join(root, "docs");
const serverBuildDirectory = path.join(root, ".prerender");
const modeArgument = process.argv.find((argument) => argument.startsWith("--mode="));
const mode = modeArgument?.split("=")[1] ?? "production";

const escapeText = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const escapeAttribute = (value) => escapeText(value).replaceAll('"', "&quot;");

const replaceRequired = (html, pattern, replacement, label) => {
  assert.match(html, pattern, `The HTML template is missing ${label}`);
  return html.replace(pattern, typeof replacement === "function" ? replacement : () => replacement);
};

const addMetadata = (template, page, structuredData) => {
  let html = template;
  html = replaceRequired(html, /<title>.*?<\/title>/s, `<title>${escapeText(page.title)}</title>`, "the title");
  html = replaceRequired(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeAttribute(page.description)}" />`,
    "the meta description",
  );
  html = replaceRequired(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapeAttribute(page.canonical)}" />`,
    "the canonical URL",
  );
  html = replaceRequired(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeAttribute(page.title)}" />`,
    "the Open Graph title",
  );
  html = replaceRequired(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeAttribute(page.description)}" />`,
    "the Open Graph description",
  );

  const ogUrl = `<meta property="og:url" content="${escapeAttribute(page.canonical)}" />`;
  if (/<meta\s+property="og:url"/.test(html)) {
    html = replaceRequired(
      html,
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      ogUrl,
      "the Open Graph URL",
    );
  } else {
    html = replaceRequired(
      html,
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
      (match) => `${match}\n    ${ogUrl}`,
      "the Open Graph type",
    );
  }

  for (const name of ["title", "description"]) {
    html = replaceRequired(
      html,
      new RegExp(`<meta\\s+name="twitter:${name}"\\s+content="[^"]*"\\s*\\/>`),
      `<meta name="twitter:${name}" content="${escapeAttribute(page[name])}" />`,
      `the Twitter ${name}`,
    );
  }
  html = replaceRequired(
    html,
    /<script id="studio-ltl-schema" type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script id="studio-ltl-schema" type="application/ld+json">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>`,
    "the structured data",
  );
  return html;
};

const createSitemap = (routes, pages) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((route) => `  <url><loc>${pages[route].canonical}</loc></url>`).join("\n")}
</urlset>
`;

const verifyBuild = async (routes, pages) => {
  const titles = new Set();
  const descriptions = new Set();
  const canonicals = new Set();

  for (const route of routes) {
    const page = pages[route];
    const html = await readFile(
      path.join(outputDirectory, route === "/" ? "index.html" : `${route.slice(1)}/index.html`),
      "utf8",
    );

    assert.equal((html.match(/<title>/g) ?? []).length, 1, `${route} must have one title`);
    assert.equal(
      (html.match(/<meta\s+name="description"/g) ?? []).length,
      1,
      `${route} must have one meta description`,
    );
    assert.equal(
      (html.match(/<link\s+rel="canonical"/g) ?? []).length,
      1,
      `${route} must have one canonical URL`,
    );
    assert.ok(html.includes(`<title>${escapeText(page.title)}</title>`), `${route} has the wrong title`);
    assert.ok(html.includes(`href="${page.canonical}"`), `${route} has the wrong canonical URL`);
    assert.ok(/<div id="root"><div/.test(html), `${route} must contain prerendered page content`);
    assert.ok(/<h1[^>]*>[\s\S]*?<\/h1>/.test(html), `${route} must contain its visible H1`);
    assert.ok(!html.includes('src="/src/'), `${route} contains a development-only asset path`);

    for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
      await access(path.join(outputDirectory, match[1]));
    }

    titles.add(page.title);
    descriptions.add(page.description);
    canonicals.add(page.canonical);
  }

  assert.equal(titles.size, routes.length, "Every public route needs a unique title");
  assert.equal(descriptions.size, routes.length, "Every public route needs a unique description");
  assert.equal(canonicals.size, routes.length, "Every public route needs a unique canonical URL");
  assert.equal((await readFile(path.join(outputDirectory, "CNAME"), "utf8")).trim(), "studioltl.com");
  await access(path.join(outputDirectory, ".nojekyll"));

  const robots = await readFile(path.join(outputDirectory, "robots.txt"), "utf8");
  assert.match(robots, /User-agent: Googlebot/);
  assert.match(robots, /User-agent: OAI-SearchBot/);
  assert.match(robots, /Sitemap: https:\/\/studioltl\.com\/sitemap\.xml/);

  const sitemap = await readFile(path.join(outputDirectory, "sitemap.xml"), "utf8");
  for (const route of routes) {
    assert.ok(sitemap.includes(`<loc>${pages[route].canonical}</loc>`), `${route} is missing from sitemap.xml`);
  }
};

try {
  await build({ mode, build: { outDir: "docs" } });
  await build({
    mode,
    build: {
      ssr: "src/entry-server.tsx",
      outDir: ".prerender",
      emptyOutDir: true,
      ssrEmitAssets: true,
      rollupOptions: { output: { entryFileNames: "entry-server.js" } },
    },
  });

  const serverEntry = await import(
    `${pathToFileURL(path.join(serverBuildDirectory, "entry-server.js")).href}?built=${Date.now()}`
  );
  const { render, publicRoutes, seoByRoute, structuredDataFor } = serverEntry;
  const template = await readFile(path.join(outputDirectory, "index.html"), "utf8");

  for (const route of publicRoutes) {
    const markup = render(route);
    const html = addMetadata(template.replace('<div id="root"></div>', `<div id="root">${markup}</div>`), seoByRoute[route], structuredDataFor(route));
    const routeDirectory = route === "/" ? outputDirectory : path.join(outputDirectory, route.slice(1));
    await mkdir(routeDirectory, { recursive: true });
    await writeFile(path.join(routeDirectory, "index.html"), html);
  }

  await writeFile(path.join(outputDirectory, "CNAME"), "studioltl.com\n");
  await writeFile(path.join(outputDirectory, ".nojekyll"), "");
  await writeFile(path.join(outputDirectory, "sitemap.xml"), createSitemap(publicRoutes, seoByRoute));
  await rm(path.join(outputDirectory, "404.html"), { force: true });
  await verifyBuild(publicRoutes, seoByRoute);

  // Keep GitHub Pages output intact and supply Lovable's required artifact.
  const lovableOutputDirectory = path.join(root, "dist");
  await rm(lovableOutputDirectory, { recursive: true, force: true });
  await cp(outputDirectory, lovableOutputDirectory, { recursive: true });
  await access(path.join(lovableOutputDirectory, "index.html"));

  console.log(`Prerendered and verified ${publicRoutes.length} routes in docs/.`);
} finally {
  await rm(serverBuildDirectory, { recursive: true, force: true });
}
