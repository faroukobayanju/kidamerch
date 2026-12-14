import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { StoreProvider } from "@/lib/store";
import { DataProvider } from "@/lib/data-store";
import { ThemeProvider } from "@/components/theme";
import { Nav } from "@/components/Nav";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { IntroLoader } from "@/components/IntroLoader";
import { EASE } from "@/components/Reveal";
import { CustomerAuthProvider } from "@/lib/customer-auth";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="display-xl text-7xl">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This page doesn't exist or the drop has ended.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="eyebrow inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3.5 text-primary-foreground"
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
              router.invalidate();
              reset();
            }}
            className="eyebrow inline-flex items-center justify-center rounded-sm bg-primary px-5 py-3.5 text-primary-foreground"
          >
            Try again
          </button>
          <a
            href="/"
            className="eyebrow inline-flex items-center justify-center rounded-sm border border-border px-5 py-3.5"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "KIDA — For those who never outgrew anime." },
      {
        name: "description",
        content:
          "KIDA lets anime fans carry the worlds they love into the real world. Apparel, figures, accessories and prints, ordered on WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@400..900&family=Inter:wght@300..700&display=swap",
      },
      { rel: "icon", href: "/kida-icon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/kida-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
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
      <ThemeProvider>
        <DataProvider>
          <CustomerAuthProvider>
            <StoreProvider>
              <Shell />
              <Toaster position="bottom-right" />
            </StoreProvider>
          </CustomerAuthProvider>
        </DataProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

function Shell() {
  const [introDone, setIntroDone] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <Outlet />;
  }

  return (
    <>
      <ScrollProgress />
      <ClickFeedback />
      {!introDone && <IntroLoader onDone={() => setIntroDone(true)} />}
      <Nav />
      <CartDrawer />
      <main className="min-h-screen pt-24">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {/* Required: nested routes render here. */}
          <Outlet />
        </motion.div>
      </main>

      <Footer />
    </>
  );
}

function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  if (reduce) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[90] h-[2px] origin-left bg-[#9ec9ff] shadow-[0_0_12px_rgba(158,201,255,.7)]"
      style={{ scaleX }}
    />
  );
}

function ClickFeedback() {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;

    const animateClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>("a, button, [role='button']");
      if (!control || control.matches(":disabled, [aria-disabled='true']")) return;

      control.animate(
        [{ scale: "1" }, { scale: "0.96" }, { scale: "1" }],
        { duration: 240, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
    };

    document.addEventListener("click", animateClick, true);
    return () => document.removeEventListener("click", animateClick, true);
  }, [reduce]);

  return null;
}
