import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

// Stale-module recovery lives in an early route script in src/routes/__root.tsx:
// it renders before the app entry point, so it also covers failures importing
// the entry itself, which a guard inside the bundle could never see.

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
