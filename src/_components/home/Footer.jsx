"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import CityTime from "../ui/CityTime";
import { socials } from "@/constants/socials";

const email = "dhrxvui@gmail.com";

export default function Footer() {
  const [copied, setCopied] = useState(false);
  const iconRef = useRef(null);

  const copyEmail = async () => {
    await navigator.clipboard.writeText(email);

    setCopied(true);

    gsap.fromTo(
      iconRef.current,
      {
        scale: 0.7,
        opacity: 0,
      },
      {
        scale: 1,
        opacity: 1,
        duration: 0.9,
        ease: "back.out(1.5)",
      },
    );

    setTimeout(() => {
      setCopied(false);
    }, 2200);
  };

  return (
    <footer
      id="footer"
      className="mx-auto w-full max-w-180 px-6 pb-8 pt-20 sm:px-10"
    >
      <div className="flex  border-t border-dotted border-neutral-300 pt-8 justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex justify-end ">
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
                <Icon className="h-4 w-4 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
              </Link>

              <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md border border-neutral-200 px-2 py-1 text-[10px] font-medium text-neutral-600 opacity-0 shadow-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                {name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
