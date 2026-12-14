"use client";

import Link from "next/link";
import { useRef } from "react";
import CityTime from "../ui/CityTime";
import FireflyFieldFooter from "../ui/FireflyFieldFooter";
import { socials } from "@/constants/socials";

export default function Footer() {
  const footerRef = useRef(null);

  return (
    <footer
      id="footer"
      ref={footerRef}
      className="relative w-full overflow-hidden bg-white pt-16 select-none"
    >
      <div className="relative z-10 mx-auto w-full max-w-180 px-6 pb-4 sm:px-10">
        <div className="flex justify-between border-t border-dotted border-neutral-300 pt-8">
          <div className="flex flex-col gap-2">
            <div className="flex">
              <CityTime />
            </div>
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>© 2026 Dhruv Jha</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {socials.map(({ name, href, icon: Icon }) => (
              <div key={name} className="group relative">
                <Link
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  title={name}
                  className="inline-flex text-neutral-500 transition-all duration-200 hover:text-neutral-900"
                >
                  <Icon size={20} />
                </Link>

                <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md border border-neutral-200 bg-white px-2 py-1 text-[10px] font-medium text-neutral-600 opacity-0 shadow-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                  {name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <FireflyFieldFooter
        containerRef={footerRef}
     
      />
    </footer>
  );
}