"use client";

import Image from "next/image";
import { useState } from "react";
import { Caveat } from "next/font/google";

export default function Hero() {
  const [isImageOpen, setIsImageOpen] = useState(false);

  return (
    <section className="mx-auto w-full  max-w-180 px-6 pt-30 ">
      <div className="mx-auto mt-8 w-full ">
        <div className="flex items-start justify-between gap-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsImageOpen(true)}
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

        <div className="mt-8 space-y-5 text-sm sm:text-base leading-relaxed text-neutral-500">
          <p >
            hey,  <br />I'm Dhruv, a design engineer.
          </p>
          
          <p className="text-2xl text-neutral-600">
            I design and develop modern websites where design, functionality,
            and even the smallest details matter.
          </p>
          <p>Always up for some new work, so feel free to reach out and let's chat.</p>
          
        </div>
      </div>

      {isImageOpen && (
        <div
          className="fixed inset-0 z-100 flex cursor-pointer items-center justify-center bg-black/70 p-6 backdrop-blur-sm"
          onClick={() => setIsImageOpen(false)}
        >
          <div
            className="relative h-[80vh] w-full max-w-3xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src="/profile.jpg"
              alt="Dhruv Jha"
              fill
              className="object-contain"
              sizes="90vw"
            />
          </div>
        </div>
      )}
    </section>
  );
}
