import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { HeadContent, Outlet, useMatches } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { Toaster } from "@zaped/ui/components/sonner";

import { ThemeProvider } from "@/shared/components/theme-provider";
import { UpdateToast } from "@/shared/components/update-toast";

import { Header } from "./header";

export function RootLayout() {
  const bare = useMatches({ select: (matches) => matches.some((m) => m.staticData.bare) });

  return (
    <>
      <HeadContent />
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        disableTransitionOnChange
        storageKey="vite-ui-theme"
      >
        {bare ? (
          <Outlet />
        ) : (
          <div className="grid grid-rows-[auto_1fr] h-svh">
            <Header />
            <Outlet />
          </div>
        )}
        <Toaster position="bottom-right" />
        <UpdateToast />
      </ThemeProvider>
      <TanStackRouterDevtools position="bottom-left" />
      <ReactQueryDevtools position="bottom" buttonPosition="bottom-right" />
    </>
  );
}
