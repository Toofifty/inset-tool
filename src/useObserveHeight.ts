import { useCallback, useRef, useState } from "react";

export const useObserveHeight = (): {
  ref: (element: HTMLElement | null) => void;
  height: number;
} => {
  const observer = useRef<ResizeObserver | null>(null);
  const [height, setHeight] = useState(0);

  const setRef = useCallback(
    (element: HTMLElement | null): void => {
      if (observer.current) {
        observer.current.disconnect();
      }

      if (!element) {
        if (height !== 0) {
          setHeight(0);
        }
        return;
      }

      observer.current = new ResizeObserver(([entry]) => {
        if (entry.contentRect) {
          // `getBoundingClientRect` and `contentRect` may report slightly
          // different values for the same element when there are
          // subpixel/decimal paddings. To prevent an infinite loop, we only
          // update the height if the difference is substantial.
          const newHeight = entry.contentRect.height;
          if (Math.abs(newHeight - height) > 0.5) {
            setHeight(newHeight);
          }
        }
      });

      observer.current.observe(element);

      // Setting the initial height here, even though the resize observer will
      // run once initially, prevents an extra render when its callback runs and
      // tries to set the height.
      const boxHeight = element.getBoundingClientRect().height;
      if (boxHeight !== height) {
        setHeight(boxHeight);
      }
    },
    [height]
  );

  return { ref: setRef, height };
};
