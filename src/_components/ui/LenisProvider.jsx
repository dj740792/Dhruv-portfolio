"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";

function ScrollToTop() {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
  }, [lenis, pathname]);

  return null;
}

export default function LenisProvider({ children }) {
  return (
    <ReactLenis root options={{ autoRaf: true }}>
      <ScrollToTop />
      {children}
    </ReactLenis>
  );
}
