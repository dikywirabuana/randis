import { useEffect } from "react";
import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { AuthProvider } from "@/lib/auth/provider";
import { CreatedWithGrokBanner } from "@/components/created-with-grok-banner";
import { AppShell } from "@/components/layout/app-shell";
import { ThemeProvider } from "@/components/theme-provider";
import { registerServiceWorker } from "@/lib/pwa";
import { AppErrorComponent } from "@/lib/error-component";
import { APP_NAME, APP_COPYRIGHT } from "@/types";
import appCss from "../styles.css?url";

const host = import.meta.env.VITE_PUBLIC_HOSTNAME;
const ogImage = host
  ? `https://og.grok.me/v1/card.png?host=${encodeURIComponent(host)}&title=${encodeURIComponent(APP_NAME)}`
  : undefined;

export const Route = createRootRoute({
  errorComponent: AppErrorComponent,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=5",
      },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "Monitoring pemeliharaan, anggaran, spare part, pajak tahunan, STNK 5 tahunan kendaraan dinas Dishub Provinsi Banten. Bisa diinstal di HP, tablet, dan komputer.",
      },
      { name: "theme-color", content: "#0d7377" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "PK Dishub Banten" },
      { name: "application-name", content: "PK Dishub Banten" },
      { name: "author", content: "dwirabuana" },
      { name: "copyright", content: APP_COPYRIGHT },
      { name: "format-detection", content: "telephone=no" },
      ...(ogImage
        ? [
            { property: "og:image", content: ogImage },
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
            { property: "og:title", content: APP_NAME },
            {
              property: "og:description",
              content: "Aplikasi monitoring kendaraan dinas — instal di semua perangkat",
            },
          ]
        : []),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", href: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { rel: "icon", href: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
      { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png", sizes: "180x180" },
      { rel: "mask-icon", href: "/icons/icon.svg", color: "#0d7377" },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  useEffect(() => {
    registerServiceWorker();
  }, []);

  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="antialiased">
        <CreatedWithGrokBanner />
        <AuthProvider>
          <ThemeProvider>
            <AppShell>
              <Outlet />
            </AppShell>
            <Toaster
              richColors
              position="top-center"
              closeButton
              className="!top-[calc(var(--grok-banner-h,0px)+0.75rem)] sm:!top-4 sm:!right-4 sm:!left-auto sm:!translate-x-0"
            />
          </ThemeProvider>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
