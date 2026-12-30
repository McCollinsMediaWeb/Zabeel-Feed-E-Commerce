"use client";
import Image from "next/image";
import { useState } from "react";

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  if (!images.length)
    return (
      <div className="aspect-square bg-white border border-ink/10 grid place-items-center">
        <span className="serif-i text-[40px] text-ink/25">Zabeel Feed</span>
      </div>
    );
  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row">
      {images.length > 1 && (
        <div className="flex gap-3 lg:flex-col">
          {images.map((src, k) => (
            <button key={src} onClick={() => setI(k)} className={`relative h-20 w-20 bg-white border transition-colors ${k === i ? "border-ink" : "border-ink/10 hover:border-ink/40"}`} aria-label={`Image ${k + 1}`}>
              <Image src={src} alt="" fill sizes="80px" className="object-contain p-2" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-square flex-1 bg-white border border-ink/10 overflow-hidden">
        {images.map((src, k) => (
          <Image
            key={src}
            src={src}
            alt={k === 0 ? name : `${name} — view ${k + 1}`}
            fill
            priority={k === 0}
            sizes="(min-width:1024px) 50vw, 100vw"
            className={`object-contain p-[7%] transition-opacity duration-700 ${k === i ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
    </div>
  );
}
