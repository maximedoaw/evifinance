"use client";

import { useEffect, useRef } from "react";

function ScrollProgress() {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    const updateProgress = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const header = document.querySelector<HTMLElement>("[data-site-header]");
        if (header && progressRef.current) {
          progressRef.current.style.top = `${header.getBoundingClientRect().bottom}px`;
        }

        const scrollableHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const progress =
          scrollableHeight > 0
            ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
            : 0;

        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${progress})`;
        }
      });
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    const resizeObserver = new ResizeObserver(updateProgress);
    resizeObserver.observe(document.documentElement);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="scroll-progress-indicator fixed inset-x-0 top-[4.25rem] z-[45] bg-editorial-accent"
      ref={progressRef}
    />
  );
}

export { ScrollProgress };
