import PageTransition from "./PageTransition";

import usePageTransition from "./usePageTransition";

export default function EditorialRouteExperience({ children }) {
  const { transition, reducedMotion, completeTransition } = usePageTransition();

  return (
    <>
      {children}

      <PageTransition
        transition={transition}
        reducedMotion={reducedMotion}
        onComplete={completeTransition}
      />
    </>
  );
}
