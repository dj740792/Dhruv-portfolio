"use client";

import { useEffect, useRef, useState } from "react";
import { FiMail, FiX, FiCopy } from "react-icons/fi";
import { Draggable } from "gsap/Draggable";
import gsap from "gsap";

gsap.registerPlugin(Draggable);

const email = "dhrxvui@gmail.com";

export default function MailButton() {
  const buttonRef = useRef(null);
  const tileRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen || !tileRef.current) return;

    const button = buttonRef.current.getBoundingClientRect();

    gsap.set(tileRef.current, {
      left: Math.max(16, button.left - 250),
      top: Math.max(16, button.top - 430),
    });

    const draggable = Draggable.create(tileRef.current, {
      bounds: "body",
      trigger: tileRef.current.querySelector(".drag-handle"),
      cursor: "grab",
      activeCursor: "grabbing",
    });

    return () => {
      draggable[0].kill();
    };
  }, [isOpen]);

  const copyEmail = async () => {
    await navigator.clipboard.writeText(email);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="cursor-pointer z-4 text-sm text-neutral-500 transition-colors hover:text-neutral-900"
      >
        Say hi
      </button>

      {isOpen && (
        <div
          ref={tileRef}
          className="fixed z-100 w-[calc(100vw-42px)] max-w-135 rounded-3xl border border-neutral-200  p-3 shadow-[0_12px_40px_rgba(0,0,0,0.12)] sm:p-4 bg-white"
        >
          <div className="drag-handle flex cursor-grab items-start justify-between px-2 py-1 active:cursor-grabbing">
            <div className="flex gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                <FiMail size={16} />
              </div>

              <div>
                <h2 className="text-start text-sm font-medium text-neutral-900">
                  Say hi, or email me
                </h2>

                <p className="mt-0.5 text-xs text-neutral-500">
                  Write to me here; it lands in my inbox. I reply to every one.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="cursor-pointer p-1 text-neutral-400 transition-colors hover:text-neutral-900"
              aria-label="Close"
            >
              <FiX size={16} />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-2xl bg-neutral-100 px-3 py-3">
            <div className="flex items-center gap-2 text-sm text-neutral-700">
              <FiMail size={14} />
              <span>{email}</span>
            </div>

            <button
              type="button"
              onClick={copyEmail}
              className="flex cursor-pointer items-center gap-1.5 text-xs text-neutral-500 transition-colors hover:text-neutral-900"
            >
              <FiCopy size={13} />
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <form className="mt-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="text-start mb-1.5 block px-1 text-xs text-neutral-500"
                >
                  Name
                </label>

                <input
                  id="contact-name"
                  type="text"
                  placeholder="Your name"
                  className="w-full rounded-xl bg-neutral-100 px-3 py-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:bg-neutral-50 focus:ring-1 focus:ring-neutral-300"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="text-start mb-1.5 block px-1 text-xs text-neutral-500"
                >
                  Email
                </label>

                <input
                  id="contact-email"
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-xl bg-neutral-100 px-3 py-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:bg-neutral-50 focus:ring-1 focus:ring-neutral-300"
                />
              </div>
            </div>

            <div className="mt-3">
              <label
                htmlFor="contact-message"
                className="text-start mb-1.5 block px-1 text-xs text-neutral-500"
              >
                Message
              </label>

              <textarea
                id="contact-message"
                rows={3}
                placeholder="What are you making?"
                className="w-full resize-none rounded-xl bg-neutral-100 px-3 py-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:bg-neutral-50 focus:ring-1 focus:ring-neutral-300"
              />
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}