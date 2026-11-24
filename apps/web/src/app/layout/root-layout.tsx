import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { HeadContent, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { Toaster } from "@zaped/ui/components/sonner";

import { ThemeProvider } from "@/shared/components/theme-provider";
import { UpdateToast } from "@/shared/components/update-toast";

export function RootLayout() {
  return (
    <>
      <HeadContent />
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        disableTransitionOnChange
        storageKey="vite-ui-theme"
      >
        <Outlet />
        <Toaster position="bottom-right" />
        <UpdateToast />
      </ThemeProvider>
      <TanStackRouterDevtools position="bottom-left" />
      <ReactQueryDevtools position="bottom" buttonPosition="bottom-right" />
    </>
  );
}
