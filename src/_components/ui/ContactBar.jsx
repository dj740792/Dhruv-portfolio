"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { FiCheck, FiCopy } from "react-icons/fi";

const email = "dhrxvui@gmail.com";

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
    <div className="relative inline-block">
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
    </div>
  );
}
