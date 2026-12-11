import ReactDOM from "react-dom/client";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { FormDevtoolsPanel } from "@tanstack/react-form-devtools";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { GlobalErrorBoundary } from "@/components/feedback/global-error-boundary";
import { RouterInternalError } from "@/components/feedback/router-internal-error";
import { NotFoundError } from "@/components/feedback/not-found-error";
import { queryClient } from "@/lib/query-client";
import { routeTree } from "@/routeTree.gen";
import "@/styles/globals.css";

const basepath = import.meta.env.PROD ? "/gatepass" : "";

if (typeof document !== "undefined" && document.startViewTransition) {
  const original = document.startViewTransition.bind(document);

  const ignore = (err: unknown) => {
    if (
      err instanceof DOMException &&
      (err.name === "AbortError" || err.name === "InvalidStateError")
    ) {
      return;
    }
    throw err;
  };

  document.startViewTransition = (...args: Parameters<typeof original>) => {
    const transition = original(...args);
    transition.ready.catch(ignore);
    transition.finished.catch(ignore);
    transition.updateCallbackDone.catch(ignore);
    return transition;
  };
}

const router = createRouter({
  routeTree,
  basepath,
  context: { queryClient },
  defaultPreload: "intent",
  scrollRestoration: true,
  defaultViewTransition: true,
  defaultErrorComponent: RouterInternalError,
  defaultNotFoundComponent: NotFoundError,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element #root not found in index.html");
}

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);

  root.render(
    <GlobalErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        {!import.meta.env.PROD && (
          <TanStackDevtools
            plugins={[
              {
                name: "TanStack Query",
                render: <ReactQueryDevtoolsPanel />,
              },
              {
                name: "TanStack Router",
                render: <TanStackRouterDevtoolsPanel router={router} />,
              },
              {
                name: "TanStack Form",
                render: <FormDevtoolsPanel />,
              },
            ]}
          />
        )}
      </QueryClientProvider>
      ,
    </GlobalErrorBoundary>,
  );
}
