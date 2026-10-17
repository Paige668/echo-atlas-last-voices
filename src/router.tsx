import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

// Recover from stale code-split chunks (e.g. after a dev update or redeploy):
// reload once instead of leaving a blank screen.
if (typeof window !== "undefined" && !(window as any).__eaChunkGuard) {
  (window as any).__eaChunkGuard = true;
  const KEY = "ea_chunk_reload_at";
  const recover = () => {
    try {
      const last = Number(sessionStorage.getItem(KEY) || 0);
      if (Date.now() - last < 10000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch {}
    window.location.reload();
  };
  window.addEventListener("vite:preloadError", (e) => { e.preventDefault(); recover(); });
  window.addEventListener("unhandledrejection", (e) => {
    const msg = String((e.reason && e.reason.message) || e.reason || "");
    if (/Failed to fetch dynamically imported module|Importing a module script failed/i.test(msg)) recover();
  });
}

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
