import {
  useEffect,
  useRef,
  useState,
} from "react";

function getConnection() {
  if (typeof navigator === "undefined") {
    return null;
  }

  return (
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection ||
    null
  );
}

export function getSceneLoadingDistance({
  saveData = false,
  effectiveType = "",
  mobile = false,
} = {}) {
  if (
    saveData ||
    effectiveType === "slow-2g" ||
    effectiveType === "2g"
  ) {
    return 0;
  }

  if (effectiveType === "3g") {
    return 100;
  }

  return mobile ? 250 : 650;
}

function getLoadingDistance() {
  const connection = getConnection();

  const mobile =
    typeof window !== "undefined" &&
    window.matchMedia(
      "(max-width: 768px)"
    ).matches;

  return getSceneLoadingDistance({
    saveData:
      connection?.saveData === true,

    effectiveType:
      connection?.effectiveType || "",

    mobile,
  });
}

export default function useDeferredScene({
  enabled = true,
  rootMargin,
} = {}) {
  const rootRef = useRef(null);

  const [requested, setRequested] =
    useState(false);

  const [visible, setVisible] =
    useState(false);

  const [pageVisible, setPageVisible] =
    useState(() => {
      if (typeof document === "undefined") {
        return true;
      }

      return !document.hidden;
    });

  useEffect(() => {
    function handleVisibility() {
      setPageVisible(!document.hidden);
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    handleVisibility();

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, []);

  useEffect(() => {
    const element = rootRef.current;

    if (
      !element ||
      !enabled ||
      requested ||
      !pageVisible
    ) {
      return;
    }

    if (
      typeof IntersectionObserver ===
      "undefined"
    ) {
      setRequested(true);
      return;
    }

    const distance =
      getLoadingDistance();

    const observer =
      new IntersectionObserver(
        entries => {
          if (
            !document.hidden &&
            entries.some(
              entry => entry.isIntersecting
            )
          ) {
            setRequested(true);
            observer.disconnect();
          }
        },
        {
          root: null,

          rootMargin:
            rootMargin ??
            `${distance}px 0px`,

          threshold: 0,
        }
      );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [
    enabled,
    requested,
    pageVisible,
    rootMargin,
  ]);

  useEffect(() => {
    const element = rootRef.current;

    if (!element || !enabled) {
      return;
    }

    if (
      typeof IntersectionObserver ===
      "undefined"
    ) {
      setVisible(true);
      return;
    }

    const observer =
      new IntersectionObserver(
        entries => {
          setVisible(
            entries.some(
              entry => entry.isIntersecting
            )
          );
        },
        {
          threshold: 0,
        }
      );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [enabled]);

  return {
    rootRef,

    requested:
      enabled && requested,

    visible:
      enabled && visible,

    pageVisible,

    active:
      enabled &&
      requested &&
      visible &&
      pageVisible,
  };
}
