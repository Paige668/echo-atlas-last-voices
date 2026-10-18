import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

// Early stale-module recovery. This script renders BEFORE the app entry point,
// so it can catch failures importing the entry itself (e.g. a preview holding a
// stale page across a deploy, whose entry chunk no longer exists). Reloads once
// per 10s window instead of leaving a blank screen. window.__eaChunkGuard is
// shared with any later guards so listeners register exactly once.
const eaEarlyRecoveryScript = `(function () {
  if (window.__eaChunkGuard) return;
  window.__eaChunkGuard = true;
  var KEY = "ea_chunk_reload_at";
  function recover() {
    try {
      var last = Number(sessionStorage.getItem(KEY) || 0);
      if (Date.now() - last < 10000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch (e) {}
    window.location.reload();
  }
  var MATCH = /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i;
  window.addEventListener("error", function (e) {
    var msg = String((e && e.message) || (e && e.error && e.error.message) || "");
    if (MATCH.test(msg)) { recover(); return; }
    var t = e && e.target;
    if (t && t.tagName === "SCRIPT" && t.src && t.src.indexOf(window.location.origin) === 0) recover();
  }, true);
  window.addEventListener("unhandledrejection", function (e) {
    var msg = String((e && e.reason && e.reason.message) || (e && e.reason) || "");
    if (MATCH.test(msg)) recover();
  });
  window.addEventListener("vite:preloadError", function (e) { e.preventDefault(); recover(); });
})();`;

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Early stale-module recovery, rendered in <head> before the app entry
    // bundle loads, so it can catch failures importing the entry itself
    // (e.g. a preview holding a stale page across an update, whose entry
    // chunk no longer exists). Reloads once per 10s window instead of
    // leaving a blank screen.
    scripts: [{ children: eaEarlyRecoveryScript }],
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Echo Atlas" },
      { name: "description", content: "An interactive digital natural history atlas of extinct species." },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Manrope:wght@400;500;600;700&family=Gilda+Display&family=DM+Sans:wght@300;400;500&family=Rajdhani:wght@300&family=DM+Serif+Display&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
