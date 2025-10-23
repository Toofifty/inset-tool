import { useLayoutEffect, useState } from "react";
import "./App.css";
import { useObserveHeight } from "./useObserveHeight";

const insets = (() => {
  const style = getComputedStyle(document.documentElement);
  return {
    top: style.getPropertyValue("--safe-area-inset-top"),
    right: style.getPropertyValue("--safe-area-inset-right"),
    bottom: style.getPropertyValue("--safe-area-inset-bottom"),
    left: style.getPropertyValue("--safe-area-inset-left"),
  };
})();

const WithInsets = ({
  heightMult,
  children,
}: {
  heightMult: number;
  children: React.ReactNode;
}) => {
  return (
    <div className="main" style={{ height: `${heightMult * 100}%` }}>
      <div className="inset top"></div>
      <div className="strip">
        <div className="inset left"></div>
        <div className="page">{children}</div>
        <div className="inset right"></div>
      </div>
      <div className="inset bottom"></div>
    </div>
  );
};

const PageHeightBar = ({ kind, color }: { kind: string; color: string }) => {
  const { ref, height } = useObserveHeight();

  return (
    <div
      ref={ref}
      className={`page-height ${kind}`}
      style={{ ["--color"]: color } as React.CSSProperties}
    >
      <div className="inner">
        <strong>{kind}</strong>
        <span className="size">{height}px</span>
      </div>
    </div>
  );
};

const InsetMarker = ({
  kind,
  color,
}: {
  kind: keyof typeof insets;
  color: string;
}) => {
  return (
    <div
      className={`inset-marker ${kind}`}
      style={{ ["--color"]: color } as React.CSSProperties}
    >
      <div className="inner">
        <strong>{kind}</strong>
        <span className="size">{insets[kind]}</span>
      </div>
    </div>
  );
};

const FixedMarker = ({
  kind,
  color,
}: {
  kind: "top-right" | "bottom-left";
  color: string;
}) => {
  return (
    <div
      className={`fixed-marker ${kind}`}
      style={{ ["--color"]: color } as React.CSSProperties}
    >
      <div className="inner">
        fixed: <strong>{kind}</strong>
      </div>
    </div>
  );
};

const StickyMarker = ({
  kind,
  color,
}: {
  kind: "top-left" | "bottom-right";
  color: string;
}) => {
  return (
    <div
      className={`sticky-marker ${kind}`}
      style={{ ["--color"]: color } as React.CSSProperties}
    >
      <div className="inner">
        sticky: <strong>{kind}</strong>
      </div>
    </div>
  );
};

const getViewportData = () => {
  const viewport = window.visualViewport;
  if (!viewport) return undefined;
  return {
    height: viewport.height,
    width: viewport.width,
    offsetLeft: viewport.offsetLeft,
    offsetTop: viewport.offsetTop,
    pageLeft: viewport.pageLeft,
    pageTop: viewport.pageTop,
  };
};

export const App = () => {
  const [heightMult, setHeightMult] = useState(1);

  const [viewport, setViewport] = useState(getViewportData);

  useLayoutEffect(() => {
    const listener = () => {
      setViewport(getViewportData());
    };

    window.visualViewport?.addEventListener("scroll", listener);
    window.visualViewport?.addEventListener("resize", listener);

    return () => {
      window.visualViewport?.removeEventListener("scroll", listener);
      window.visualViewport?.removeEventListener("resize", listener);
    };
  }, []);

  return (
    <WithInsets heightMult={heightMult}>
      <div className="page-heights">
        <PageHeightBar kind="vh" color="blue" />
        <PageHeightBar kind="lvh" color="cyan" />
        <PageHeightBar kind="svh" color="orange" />
        <PageHeightBar kind="dvh" color="purple" />
      </div>
      <div className="inset-markers">
        <InsetMarker kind="top" color="hsl(0, 50%, 60%)" />
        <InsetMarker kind="bottom" color="hsl(0, 50%, 60%)" />
        <InsetMarker kind="left" color="hsl(100, 50%, 60%)" />
        <InsetMarker kind="right" color="hsl(100, 50%, 60%)" />
      </div>
      <div className="fixed-markers">
        <FixedMarker kind="bottom-left" color="red" />
        <FixedMarker kind="top-right" color="red" />
      </div>
      <div className="sticky-markers">
        <StickyMarker kind="top-left" color="lime" />
        <StickyMarker kind="bottom-right" color="lime" />
      </div>
      <div className="sticky">
        <h2>Inset tool</h2>
        <input type="text" placeholder="Input" />
        <h3>Page height</h3>
        <div className="button-group">
          <button disabled={heightMult === 1} onClick={() => setHeightMult(1)}>
            1x
          </button>
          <button disabled={heightMult === 2} onClick={() => setHeightMult(2)}>
            2x
          </button>
        </div>
        <pre>
          visualViewport ={" "}
          {viewport ? JSON.stringify(viewport, null, 2) : "undefined"}
        </pre>
      </div>
    </WithInsets>
  );
};

export default App;
