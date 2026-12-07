import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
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
      <div className="max-w-md rounded-2xl border border-amber-500/30 bg-card/80 backdrop-blur-xl p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 size-12 rounded-full bg-primary/15 border border-primary/40 text-primary grid place-items-center font-arabic text-2xl">
          ن
        </div>
        <h1 className="text-5xl font-extrabold text-amber-300 font-mono">404</h1>
        <h2 className="mt-3 text-xl font-bold text-foreground">Страницата не е намерена</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Търсената страница не съществува или е преместена в друг модул на Nur Studio.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Начална страница
          </Link>
          <Link
            to="/studio"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-secondary/60 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Към AI Офиса
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error }: { error: Error; reset: () => void }) {
  console.error(error);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-2xl border border-amber-500/30 bg-card/80 backdrop-blur-xl p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 size-12 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 grid place-items-center font-arabic text-2xl">
          ن
        </div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          Временна грешка при зареждане на модула
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Възникна неочаквано прекъсване. Можете да презаредите страницата или да се върнете към началния екран.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              window.location.reload();
            }}
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 cursor-pointer"
          >
            Презареди страницата
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-secondary/60 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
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
      {
        rel: "manifest",
        href: "/manifest.webmanifest",
      },
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/icon.svg",
      },
      {
        rel: "apple-touch-icon",
        sizes: "192x192",
        href: "/icon-192.png",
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
