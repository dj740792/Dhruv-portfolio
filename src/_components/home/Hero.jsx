"use client";

import Image from "next/image";
import MailButton from "../ui/MailButton";

export default function Hero() {
 

  return (
    <section className="mx-auto w-full  max-w-180 px-6 pt-30 ">
      <div className="mx-auto mt-8 w-full ">
        <div className="flex items-start justify-between gap-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-md"
              aria-label="View profile picture"
            >
              <Image
                src="/profile.jpg"
                alt="Dhruv Jha"
                fill
                priority
                sizes="400px"
                className="object-cover"
              />
            </button>
          </div>
        </div>

        <div
          
          className="mt-8 space-y-5 text-sm sm:text-base leading-relaxed text-neutral-500"
        >
          <p>
            hey, <br />
            I&apos;m Dhruv, a frontend engineer.
          </p>
          <p className="text-3xl text-neutral-900 ">
            I design and develop modern websites where design, functionality,
            and even the smallest details matter.
          </p>
          <p>
            Always up for some new work, so feel free to reach out and
            let&apos;s chat.
          </p>
          <div className="bg-black text-white rounded-xl px-2 py-1 w-18 text-center">
            <MailButton />
          </div>
        </div>
      </div>
    </section>
  );
}
