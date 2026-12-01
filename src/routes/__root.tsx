import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "sonner";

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

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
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
              window.location.reload();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 cursor-pointer"
          >
            Презареди страницата
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Към началната страница
          </a>
        </div>
        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-950/40 border border-red-500/20 text-left text-xs font-mono text-red-300 max-h-40 overflow-auto">
            {error.message || String(error)}
          </div>
        )}
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "robots", content: "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1" },
      { name: "googlebot", content: "index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1" },
      {
        name: "keywords",
        content:
          "ислям българия, коран на български, сахих хадиси, сунна на пророка, дуа за спокойствие, таухид, ислямски видеа, nur studio",
      },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "theme-color", content: "#000000" },
      { name: "apple-mobile-web-app-title", content: "Nur Studio" },
      { title: "Nur Studio | Автентични Ислямски Видеа — Коран и Сахих Сунна на Български" },
      {
        name: "description",
        content:
          "Професионално Салафи студио за 1080p60 ислямски видеа (TikTok, Reels, Shorts) по Свещения Коран и достоверната Сунна с точен превод, богословски одит и дикторско озвучаване.",
      },
      { property: "og:locale", content: "bg_BG" },
      { property: "og:site_name", content: "Nur Studio" },
      { property: "og:title", content: "Nur Studio | Коран и Сахих Сунна на Български" },
      {
        property: "og:description",
        content:
          "Професионални 9:16 ислямски видеа и напомняния по Свещения Коран и Сахих Сунната на книжовен български език.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Nur Studio | Ислямски Видеа — Коран и Сунна" },
      { name: "twitter:description", content: "Автентични ислямски видеа по Корана и Сахих Сунната на български език." },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: "Nur Studio",
              inLanguage: "bg-BG",
              description:
                "Професионално студио за автентични ислямски видеа по Свещения Коран и Сахих Сунната на български език.",
            },
            {
              "@type": "Organization",
              name: "Nur Studio",
              sameAs: ["https://www.tiktok.com/@orhan.islam"],
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="bg" className="dark">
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
      <Toaster />
    </QueryClientProvider>
  );
}
