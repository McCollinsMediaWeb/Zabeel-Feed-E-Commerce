"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, GalleryIcon } from "./icons";

import { DEFAULT_SLIDES, type Slide } from "@/lib/slides";

export default function FacilityCarousel({
  slides = DEFAULT_SLIDES,
  label = "The facility",
  accent = "Built For",
  heading = "WHAT’S NEXT.",
  autoplay = 7,
}: { slides?: Slide[]; label?: string; accent?: string; heading?: string; autoplay?: number }) {
  const SLIDES = slides.length ? slides : DEFAULT_SLIDES;
  const [i, setI] = useState(0);
  const n = SLIDES.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);
  const drag = useRef<number | null>(null);

  useEffect(() => {
    if (!autoplay) return;
    const t = setInterval(() => go(1), autoplay * 1000);
    return () => clearInterval(t);
  }, [go, i, autoplay]);

  const s = SLIDES[i];
  return (
    <section
      className="relative h-[max(560px,min(100svh,48vw))] overflow-hidden bg-navy text-white select-none"
      onPointerDown={(e) => (drag.current = e.clientX)}
      onPointerUp={(e) => {
        if (drag.current === null) return;
        const dx = e.clientX - drag.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        drag.current = null;
      }}
      aria-roledescription="carousel"
    >
      {SLIDES.map((sl, k) => (
        <Image
          key={sl.src + k}
          src={sl.src}
          alt={sl.alt || sl.title || sl.kicker || "Zabeel Feed facility"}
          fill
          sizes="100vw"
          className={`object-cover transition-[opacity,transform] duration-[1.6s] ease-[cubic-bezier(.2,.7,.1,1)] ${k === i ? "opacity-100 scale-100" : "opacity-0 scale-[1.06]"}`}
          priority={k === 0}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2b3a55]/70 via-navy/35 to-navy/85 md:via-navy/25 md:to-navy/70" />

      <div className="wrap relative flex h-full flex-col justify-between py-10 lg:py-12">
        <div className="flex items-start justify-between">
          <div>
            <p className="label text-white/80">{label}</p>
            <h2 className="mt-5 text-white/80">
              <span className="serif-i block text-[clamp(36px,4.8vw,92px)] leading-[0.95]">{accent}</span>
              <span className="display block text-[clamp(36px,5.2vw,100px)] leading-[0.92]">{heading}</span>
            </h2>
          </div>
          <Link href="/media" className="label inline-flex items-center gap-3 text-white/80 hover:text-white">
            View gallery <GalleryIcon />
          </Link>
        </div>

        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div key={i} className="max-w-[340px] animate-[fade_1s_ease]">
            <p className="label text-white/75">{s.kicker}</p>
            <p className="mt-3 text-[clamp(22px,1.9vw,32px)] font-light">{s.title}</p>
            <p className="mt-2 text-[14px] leading-relaxed text-white/85">{s.text}</p>
          </div>
          <div className="w-full md:w-[min(380px,32vw)]">
            <div className="flex justify-between label text-white/75">
              <span className="tabular-nums">
                {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
              <span className="hidden sm:inline">Scroll or drag to explore</span>
            </div>
            <div className="mt-3 h-[3px] bg-white/25">
              <div className="h-full bg-white transition-[width] duration-700" style={{ width: `${((i + 1) / n) * 100}%` }} />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <button onClick={() => go(-1)} className="grid h-9 w-9 place-items-center border border-white/50 hover:bg-white hover:text-navy transition-colors" aria-label="Previous">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="label text-white/70">The facility in perspective</span>
              <button onClick={() => go(1)} className="grid h-9 w-9 place-items-center border border-white/50 hover:bg-white hover:text-navy transition-colors" aria-label="Next">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
