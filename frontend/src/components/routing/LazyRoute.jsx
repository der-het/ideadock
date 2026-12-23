import {
  Suspense,
} from "react";

import {
  useLocation,
} from "react-router-dom";

import RouteLoading from
  "./RouteLoading";

import RouteErrorBoundary from
  "./RouteErrorBoundary";

export default function LazyRoute({
  children,
  label = "Loading page",
}) {
  const location = useLocation();

  const resetKey =
    location.pathname +
    location.search;

  return (
    <RouteErrorBoundary
      resetKey={resetKey}
    >
      <Suspense
        fallback={
          <RouteLoading
            label={label}
          />
        }
      >
        {children}
      </Suspense>
    </RouteErrorBoundary>
  );
}
