"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export default function ProjectCard({ project }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.6;
    }
  }, []);

  const href = project.slug ? `/work/${project.slug}` : "/";

  return (
    <Link href={href} className="group block w-full">
      <div className="flex aspect-[1.80/1.1] items-center justify-center overflow-hidden rounded-xl bg-[#f5f5f5]">
        <div className="w-[85%] overflow-hidden rounded-xl transition-transform duration-300 group-hover:scale-[1.02]">
          <video
            preload="auto"
            ref={videoRef}
            src={project.video}
            autoPlay
            muted
            loop
            playsInline
            className="block aspect-18/11 w-full rounded-xl object-cover p-6"
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between px-2">
        <h3 className="text-sm text-neutral-900 transition-colors group-hover:text-neutral-600 xl:text-base">
          {project.name}
        </h3>
        <span className="text-xs text-neutral-500">{project.year}</span>
      </div>
    </Link>
  );
}