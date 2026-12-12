"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import Link from "next/link";
import { FiCheck, FiCopy } from "react-icons/fi";
import { socials } from "@/constants/socials";

const email = "dhrxvui@gmail.com";
const xSocial = socials.find(({ name }) => name === "X");
const XIcon = xSocial.icon;

export default function ContactBar() {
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
    <div className="relative inline-flex items-center gap-4">
      <button
        type="button"
        onClick={copyEmail}
        className="inline-flex cursor-pointer items-center gap-5 rounded-lg bg-neutral-100 px-3 py-2 text-sm text-neutral-600"
      >
        {email}

        <span ref={iconRef}>
          {copied ? <FiCheck className="text-green-500" /> : <FiCopy />}
        </span>
      </button>
      <Link
        href={xSocial.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={xSocial.name}
        title={xSocial.name}
        className="inline-flex items-center text-lg rounded-lg text-neutral-500 hover:text-neutral-700 "
      >
        <XIcon />
      </Link>
    </div>
  );
}
