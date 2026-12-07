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
    title: "Visuell design, branding och trendinsikter | Studio LTL",
    description:
      "Studio LTL är en designstudio som hjälper företag att skapa tydliga visuella uttryck genom branding, färg och trendinsikter.",
    canonical: canonicalFor("/"),
  },
  "/branding": {
    title: "Branding Bas | Visuell identitet för företag",
    description:
      "Branding Bas är ett komplett grundpaket för företag som vill bygga en professionell och hållbar visuell identitet.",
    canonical: canonicalFor("/branding"),
  },
  "/trend": {
    title: "Trend & Inspiration Light | Trendrapporter för företag",
    description:
      "Trend & Inspiration Light är koncentrerade trendrapporter i PDF-format med färgpaletter, moodboards och visuella riktningar för företag.",
    canonical: canonicalFor("/trend"),
  },
  "/tjanster": {
    title: "Tjänster | Studio LTL",
    description:
      "Studio LTL hjälper företag att förstå vad deras visuella uttryck signalerar idag och vilka beslut som behöver prioriteras framåt.",
    canonical: canonicalFor("/tjanster"),
  },
  "/om-studio-ltl": {
    title: "Om Studio LTL | Branding, färg och trendinsikter",
    description:
      "Studio LTL drivs av Lisa Löfgren och erbjuder strategisk branding, färg- och trendarbete för företag som vill växa hållbart.",
    canonical: canonicalFor("/om-studio-ltl"),
  },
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
  }, [route]);
};
