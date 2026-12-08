import { lazy, Suspense, useEffect, useRef, useState } from "react";

const Map = lazy(() => import("./Map"));

type Props = {
  lat: number;
  lng: number;
  zoom: number;
  height: string;
  contact?: boolean;
};

export default function DeferredMap(props: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [shouldLoad, setShouldLoad] = useState(
    () => typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    const element = containerRef.current;

    if (!element || shouldLoad) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "200px",
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [shouldLoad]);

  const placeholder = (
    <div
      className="skeleton skeleton-map"
      style={{
        width: "100%",
        height: props.height,
      }}
    />
  );

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: props.height,
      }}
    >
      {shouldLoad ? (
        <Suspense fallback={placeholder}>
          <Map {...props} />
        </Suspense>
      ) : (
        placeholder
      )}
    </div>
  );
}
