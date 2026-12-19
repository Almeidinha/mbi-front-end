import { useEffect, useState } from "react";

/** Tracks whether the viewport is narrower than the given breakpoint. */
export const useCompactToolbar = (breakpoint = 1100) => {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < breakpoint);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);

  return compact;
};
