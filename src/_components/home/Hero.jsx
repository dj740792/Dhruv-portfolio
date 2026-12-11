"use client";

import Image from "next/image";
import MailButton from "../ui/MailButton";
import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { Draggable } from "gsap/Draggable";

gsap.registerPlugin(Draggable);

export default function Hero() {
  const designRef = useRef(null);
  const designTextRef = useRef(null);
  const designBoxRef = useRef(null);
  const draggingRef = useRef(false);
  const detailsRef = useRef([]);

  const developWrapRef = useRef(null);
  const developTrackRef = useRef(null);
  const developPillRef = useRef(null);
  const developTextRef = useRef(null);
  const nextIconRef = useRef(null);
  const reactIconRef = useRef(null);
  const developTlRef = useRef(null);

  useEffect(() => {
    if (!designRef.current) return;

    const draggable = Draggable.create(designRef.current, {
      type: "x,y",

      bounds: {
        minX: -20,
        maxX: 20,
        minY: -15,
        maxY: 15,
      },

      edgeResistance: 0.7,

      onPress() {
        draggingRef.current = true;
        animateIn();
        gsap.to(designRef.current, {
          scale: 1.03,
          duration: 0.2,
          ease: "power2.out",
        });
      },

      onRelease() {
        draggingRef.current = false;
        gsap.to(designRef.current, {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.6,
          ease: "elastic.out(1, 0.5)",
        });
      },
    })[0];

    return () => {
      draggable.kill();
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const trackWidth = developTrackRef.current?.offsetWidth || 100;
      const iconSize = 28;
      const iconGap = 8;
      const pairWidth = iconSize * 2 + iconGap;
      const endX = Math.max(trackWidth - pairWidth, 32);

      gsap.set(developPillRef.current, {
        opacity: 0,
        scale: 0.44,
      });

      gsap.set(developTextRef.current, {
        x: 0,
        y: 0,
        opacity: 1,
      });

      gsap.set([nextIconRef.current, reactIconRef.current], {
        opacity: 0,
        x: 0,
        y: 0,
        rotation: 0,
      });

      const tl = gsap.timeline({
        paused: true,
      });

      tl.to(
        developPillRef.current,
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          ease: "power2.out",
        },
        0,
      )
        .to(
          developTextRef.current,
          {
            y: -32,
            opacity: 0,
            duration: 0.65,
            ease: "power3.out",
          },
          0.16,
        )
        .to(
          [nextIconRef.current, reactIconRef.current],
          {
            opacity: 1,
            duration: 0.28,
            ease: "power2.out",
          },
          0.55,
        )
        .to(
          nextIconRef.current,
          {
            x: endX,
            rotation: 360,
            duration: 1.4,
            ease: "none",
          },
          0.55,
        )
        .to(
          reactIconRef.current,
          {
            x: endX,
            rotation: 360,
            duration: 1.4,
            ease: "none",
          },
          0.63,
        )
        .to(
          [nextIconRef.current, reactIconRef.current],
          {
            opacity: 0,
            duration: 0.35,
            ease: "power2.out",
          },
          1.68,
        )
        .set(
          developTextRef.current,
          {
            y: 32,
            opacity: 0,
          },
          1.95,
        )
        .to(
          developTextRef.current,
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
          },
          1.98,
        )
        .to(
          developPillRef.current,
          {
            opacity: 0,
            scale: 0.96,
            duration: 0.5,
            ease: "power2.inOut",
          },
          2.25,
        );

      developTlRef.current = tl;
    }, developWrapRef);

    return () => ctx.revert();
  }, []);

  const handleDevelopEnter = () => {
    const tl = developTlRef.current;
    if (!tl) return;
    if (tl.progress() === 1) {
      tl.restart();
    } else {
      tl.play();
    }
  };

  const handleDevelopLeave = () => {
    const tl = developTlRef.current;
    if (!tl) return;
    if (tl.progress() > 0 && tl.progress() < 1) {
      tl.reverse();
    }
  };

  const animateIn = () => {
    gsap.killTweensOf([designTextRef.current, designBoxRef.current]);

    gsap.to(designTextRef.current, {
      color: "#4f9f62",
      duration: 0.2,
      ease: "power2.out",
    });

    gsap.fromTo(
      designBoxRef.current,
      {
        opacity: 0,
        scale: 0.96,
      },
      {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      },
    );
  };

  const animateOut = () => {
    if (draggingRef.current) return;
    gsap.killTweensOf([designTextRef.current, designBoxRef.current]);

    gsap.to(designTextRef.current, {
      color: "",
      duration: 0.2,
      ease: "power2.out",
    });

    gsap.to(designBoxRef.current, {
      opacity: 0,
      scale: 0.96,
      duration: 0.25,
      ease: "power2.in",
    });
  };

  const animateDetails = () => {
    gsap.killTweensOf(detailsRef.current);

    gsap.fromTo(
      detailsRef.current,
      {
        y: 0,
      },
      {
        y: -5,
        duration: 0.2,
        stagger: 0.035,
        ease: "power2.out",
        yoyo: true,
        repeat: 1,
      },
    );
  };

  return (
    <section className="mx-auto w-full max-w-180 px-5 pt-30">
      <div className="mx-auto mt-8 w-full">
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

        <div className="mt-8 space-y-5 text-sm leading-relaxed text-neutral-700 sm:text-base">
          <p>
            hey, <br />
            I'm Dhruv, a frontend engineer.
          </p>

          <p className="text-3xl text-neutral-900">
            I{" "}
            <span
              ref={designRef}
              onMouseEnter={animateIn}
              onMouseLeave={animateOut}
              className="relative inline-block cursor-grab text-neutral-500 active:cursor-grabbing"
            >
              <span ref={designTextRef} className="relative z-10">
                design
              </span>

              <span
                ref={designBoxRef}
                className="pointer-events-none absolute -inset-1 opacity-0"
              >
                <span className="absolute inset-0 border border-blue-400" />

                <span className="absolute -left-1 -top-1 h-2 w-2 border border-blue-400 bg-white" />

                <span className="absolute -right-1 -top-1 h-2 w-2 border border-blue-400 bg-white" />

                <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-blue-400 bg-white" />

                <span className="absolute -bottom-1 -right-1 h-2 w-2 border border-blue-400 bg-white" />
              </span>
            </span>{" "}
            and
            <span
              ref={developWrapRef}
              onMouseEnter={handleDevelopEnter}
              onMouseLeave={handleDevelopLeave}
              className="relative mx-1.5 inline-block cursor-pointer align-bottom text-neutral-500"
            >
              <span
                ref={developPillRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 rounded-full border border-neutral-400 opacity-0"
              />

              <span
                ref={developTrackRef}
                className="relative block overflow-hidden rounded-full px-0.5"
              >
                <span ref={developTextRef} className="inline-block">
                  develop
                </span>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center gap-2 px-0.5"
                >
                  <Image
                    ref={nextIconRef}
                    src="/Next.svg"
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 shrink-0 rounded-full object-contain opacity-0"
                  />

                  <Image
                    ref={reactIconRef}
                    src="/React.svg"
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 shrink-0 rounded-full object-contain opacity-0"
                  />
                </span>
              </span>
            </span>
            modern websites where design, functionality, and even the smallest{" "}
            <span
              onMouseEnter={animateDetails}
              className="inline-block text-neutral-500 hover:text-neutral-700"
            >
              {"details".split("").map((letter, index) => (
                <span
                  key={index}
                  ref={(el) => (detailsRef.current[index] = el)}
                  className="inline-block"
                >
                  {letter}
                </span>
              ))}
            </span>{" "}
            matter.
          </p>

          <p>
            Always up for some new work, so feel free to reach out or
            chat.
          </p>

          <div className="w-18 rounded-xl bg-black px-2 py-1 text-center text-white">
            <MailButton />
          </div>
        </div>
      </div>
    </section>
  );
}