import { useEffect } from "react";

export const siteUrl = "https://studioltl.com";

export const publicRoutes = ["/", "/branding", "/trend", "/tjanster", "/om-studio-ltl"] as const;

export type PublicRoute = (typeof publicRoutes)[number];

export interface PageSeo {
  title: string;
  description: string;
  canonical: string;
}

const canonicalFor = (route: PublicRoute) => `${siteUrl}${route === "/" ? "/" : `${route}/`}`;

export const seoByRoute: Record<PublicRoute, PageSeo> = {
  "/": {
    title: "Grafisk designer & Art Director i Skåne | Studio LTL",
    description:
      "Studio LTL erbjuder grafisk design, art direction, varumärkesdesign och visuell kommunikation för företag. Baserad i Skåne med uppdrag i hela Sverige.",
    canonical: canonicalFor("/"),
  },
  "/branding": {
    title: "Logotyp, grafisk profil & varumärkesdesign | Studio LTL",
    description:
      "Få professionell hjälp med logotyp, grafisk profil och visuell identitet. Studio LTL hjälper företag att skapa tydliga och genomtänkta varumärken.",
    canonical: canonicalFor("/branding"),
  },
  "/trend": {
    title: "Trendanalys, trendrapporter & färgtrender | Studio LTL",
    description:
      "Skandinaviska trendrapporter, färgpaletter och visuell inspiration för företag inom design, produktutveckling och kommunikation.",
    canonical: canonicalFor("/trend"),
  },
  "/tjanster": {
    title: "Grafisk design, förpackningsdesign & webbdesign | Studio LTL",
    description:
      "Kreativa och strategiska designtjänster för företag. Grafisk produktion, förpackningsdesign, webbdesign, grafiska mallar, marknadsföringsmaterial och visuell rådgivning.",
    canonical: canonicalFor("/tjanster"),
  },
  "/om-studio-ltl": {
    title: "Frilansande Art Director & Visual Designer | Studio LTL",
    description:
      "Studio LTL är en oberoende designstudio i Kävlinge, Skåne, som kombinerar kreativitet, strategiskt tänkande och lång erfarenhet av visuell kommunikation.",
    canonical: canonicalFor("/om-studio-ltl"),
  },
};

// Shared factual entities and route-specific services for static HTML and navigation.
const organizationId = `${siteUrl}/#organization`;
const personId = `${siteUrl}/#person`;
const areaServed = [
  { "@type": "AdministrativeArea", name: "Skåne" },
  { "@type": "Country", name: "Sverige" },
];

const servicesByRoute: Partial<Record<PublicRoute, readonly string[]>> = {
  "/branding": ["Varumärkesdesign", "Logotypdesign", "Grafisk profil", "Visuell identitet", "Grafiska mallar"],
  "/trend": ["Trendanalys", "Trendrapporter", "Färgtrender", "Färgpaletter", "Moodboards", "Visuell inspiration"],
  "/tjanster": ["Grafisk design", "Art direction", "Förpackningsdesign", "Webbdesign", "Grafiska mallar", "Marknadsföringsmaterial", "Visuell positionsanalys", "Visuell strategi-session"],
};

export const structuredDataFor = (route: PublicRoute) => {
  const page = seoByRoute[route];
  const services = servicesByRoute[route] ?? [];
  const serviceNodes = services.map((name, index) => ({
    "@type": "Service",
    "@id": `${page.canonical}#service-${index + 1}`,
    name,
    serviceType: name,
    url: page.canonical,
    provider: { "@id": organizationId },
    areaServed,
  }));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: "Studio LTL",
        url: `${siteUrl}/`,
        description: "Oberoende designstudio i Kävlinge kommun i Skåne med uppdrag för företag i hela Sverige.",
        email: "info@studioltl.com",
        telephone: "+46 70 208 39 15",
        founder: { "@id": personId },
        location: { "@type": "Place", name: "Kävlinge kommun, Skåne, Sverige" },
        areaServed,
        sameAs: [
          "https://www.linkedin.com/company/studioltl",
          "https://www.instagram.com/studioltl1/",
          "https://www.facebook.com/profile.php?id=61587497663060",
        ],
      },
      {
        "@type": "Person",
        "@id": personId,
        name: "Lisa Löfgren",
        url: `${siteUrl}/om-studio-ltl/`,
        jobTitle: "Designer, trendkreatör och art director",
        worksFor: { "@id": organizationId },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: "Studio LTL",
        url: `${siteUrl}/`,
        inLanguage: "sv-SE",
        publisher: { "@id": organizationId },
      },
      {
        "@type": route === "/om-studio-ltl" ? "AboutPage" : "WebPage",
        "@id": `${page.canonical}#webpage`,
        url: page.canonical,
        name: page.title,
        description: page.description,
        inLanguage: "sv-SE",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: route === "/om-studio-ltl"
          ? [{ "@id": organizationId }, { "@id": personId }]
          : [{ "@id": organizationId }],
        ...(serviceNodes.length ? { mainEntity: serviceNodes.map((service) => ({ "@id": service["@id"] })) } : {}),
      },
      ...serviceNodes,
    ],
  };
};

const updateAttribute = (selector: string, attribute: string, value: string) => {
  const element = document.querySelector(selector);
  if (element) {
    element.setAttribute(attribute, value);
  }
};

export const usePageMetadata = (route: PublicRoute) => {
  useEffect(() => {
    const page = seoByRoute[route];
    document.title = page.title;
    updateAttribute('meta[name="description"]', "content", page.description);
    updateAttribute('link[rel="canonical"]', "href", page.canonical);
    updateAttribute('meta[property="og:title"]', "content", page.title);
    updateAttribute('meta[property="og:description"]', "content", page.description);
    updateAttribute('meta[property="og:url"]', "content", page.canonical);
    updateAttribute('meta[name="twitter:title"]', "content", page.title);
    updateAttribute('meta[name="twitter:description"]', "content", page.description);
    const schema = document.getElementById("studio-ltl-schema");
    if (schema) schema.textContent = JSON.stringify(structuredDataFor(route));
  }, [route]);
};
