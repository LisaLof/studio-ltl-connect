import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppProviders, AppRoutes } from "./App";
import { publicRoutes, seoByRoute, structuredDataFor } from "./seo";

export { publicRoutes, seoByRoute, structuredDataFor };

export const render = (url: string) =>
  renderToString(
    <AppProviders>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </AppProviders>,
  );
