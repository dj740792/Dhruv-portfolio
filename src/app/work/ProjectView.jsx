"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";

export default function ProjectView({ project }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.5;
    }
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-animate]", {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, containerRef);

    return () => ctx.revert();
  }, [project.slug]);

  const galleryItems = project.gallery || [];

  return (
    <main ref={containerRef} className="mx-auto w-full max-w-180 px-5 pt-32 ">
      <div data-animate>
        <Link
          href="/"
          className="text-xs sm:text-xs leading-relaxed text-neutral-700"
        >
          ⬅ Back{" "}
        </Link>
      </div>
      <header data-animate className="space-y-4 mt-9">
        <h1 className="text-3xl  tracking-normal text-neutral-900">
          {project.name}
        </h1>
        {project.summary && (
          <p className="max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            {project.summary}
          </p>
        )}
      </header>

      <div data-animate className="mt-2">
        <div className="overflow-hidden rounded-xl ">
          {project.video ? (
            <Link 
            href={project.href}
            >
              <video
                src={project.video}
                preload="auto"
                ref={videoRef}
                autoPlay
                muted
                loop
                playsInline
                className="aspect-16/10 w-full rounded-lg object-contain "
              />
            </Link>
          ) : (
            galleryItems[0] && (
              <div className="relative aspect-16/10 w-full overflow-hidden rounded-lg">
                <Image
                  src={galleryItems[0]}
                  alt={`${project.name} preview`}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 720px"
                />
              </div>
            )
          )}
        </div>
      </div>
      {project.whyMade && (
        <section data-animate className="mt-7 space-y-3">
          <h2 className="text-xl font-medium tracking-tight text-neutral-900">
            Why I made this
          </h2>
          <p className="  text-md leading-7 text-neutral-600">
            {project.whyMade}
          </p>
        </section>
      )}
      {project.techStack?.length > 0 && (
        <div data-animate className="mt-9 rounded-xl bg-[#f4f4f4] px-5 py-4">
          <h2 className="text-xs font-medium text-neutral-400">Tech Stack</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-neutral-700 flex sm:text-sm">
            {project.techStack.join(", ")}
          </p>
        </div>
      )}

      {galleryItems.length > 0 && (
        <div
          data-animate
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {galleryItems.map((src, idx) => {
            const isWide =
              idx === galleryItems.length - 1 && galleryItems.length % 2 === 1;

            return (
              <div
                key={src || idx}
                className={`relative overflow-hidden rounded-md  ${
                  isWide ? "aspect-video sm:col-span-2" : "aspect-4/3"
                }`}
              >
                <Image
                  src={src}
                  alt={`${project.name} screen ${idx + 1}`}
                  fill
                  className="object-cover"
                  sizes={
                    isWide
                      ? "(max-width: 768px) 100vw, 720px"
                      : "(max-width: 768px) 100vw, 360px"
                  }
                />
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
