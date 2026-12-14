import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";

const routes = ["/", "/branding/", "/trend/", "/tjanster/", "/om-studio-ltl/"];
const pagePath = (route) => new URL(`../docs${route}index.html`, import.meta.url);
const graphFor = async (route) => {
  const html = await readFile(pagePath(route), "utf8");
  const json = html.match(/<script id="studio-ltl-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(json, `${route} has no structured data`);
  return JSON.parse(json)["@graph"];
};

for (const route of routes) {
  test(`${route} uses its production canonical URL`, async () => {
    const html = await readFile(pagePath(route), "utf8");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(canonical, `https://studioltl.com${route}`);
    const graph = await graphFor(route);
    const page = graph.find((entity) => ["WebPage", "AboutPage"].includes(entity["@type"]));
    assert.equal(page.url, canonical);
    const ids = new Set(graph.map((entity) => entity["@id"]));
    for (const service of page.mainEntity ?? []) assert.ok(ids.has(service["@id"]));
  });
}

test("business identity uses Kävlinge, Skåne and Sweden without an invented street address", async () => {
  const graph = await graphFor("/");
  const organization = graph.find((entity) => entity["@type"] === "Organization");
  assert.equal(organization.location.name, "Kävlinge kommun, Skåne, Sverige");
  assert.deepEqual(organization.areaServed.map((area) => area.name), ["Skåne", "Sverige"]);
  assert.equal(organization.address, undefined);
  assert.ok(graph.some((entity) => entity["@type"] === "Person" && entity["@id"] === organization.founder["@id"]));
});

test("public internal links match trailing-slash sitemap paths", async () => {
  for (const route of routes) {
    const html = await readFile(pagePath(route), "utf8");
    for (const [, href] of html.matchAll(/<a\b[^>]*href="(\/[^"?#]*)"/g)) {
      assert.ok(routes.includes(href), `${route} links to noncanonical ${href}`);
    }
  }
});

test("GitHub Pages deployment retains crawler access without a 404 fallback", async () => {
  const robots = await readFile(new URL("../docs/robots.txt", import.meta.url), "utf8");
  for (const agent of ["Googlebot", "OAI-SearchBot"]) {
    assert.ok(robots.includes(`User-agent: ${agent}\nAllow: /`));
  }
  assert.equal((await readFile(new URL("../docs/CNAME", import.meta.url), "utf8")).trim(), "studioltl.com");
  await access(new URL("../docs/.nojekyll", import.meta.url));
  await assert.rejects(access(new URL("../docs/404.html", import.meta.url)), { code: "ENOENT" });
});