"use client";
import { useEffect, useRef } from "react";

/**
 * Background hero video that always autoplays.
 * React does not write the `muted` attribute into the server HTML, so browsers
 * treat the video as "with sound" and block autoplay. We force muted on the
 * element, pick the right file for the screen size, and call play() ourselves,
 * retrying on load, on tab return and on the first touch/scroll if blocked
 * (e.g. iOS Low Power Mode).
 */
export default function HeroVideo({ src = "/video/hero.mp4", mobile = "/video/hero-mobile.mp4", poster = "/img/hero-poster.jpg" }: { src?: string; mobile?: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");

    const want = window.matchMedia("(max-width: 767px)").matches ? mobile : src;
    if (!v.currentSrc.endsWith(want)) {
      v.src = want;
      v.load();
    }

    const tryPlay = () => {
      if (!v.paused) return;
      const p = v.play();
      if (p) p.catch(() => {});
    };
    tryPlay();
    const events = ["loadeddata", "canplay"] as const;
    events.forEach((e) => v.addEventListener(e, tryPlay));
    const onVis = () => document.visibilityState === "visible" && tryPlay();
    document.addEventListener("visibilitychange", onVis);
    const kick = () => tryPlay();
    window.addEventListener("touchstart", kick, { passive: true, once: true });
    window.addEventListener("scroll", kick, { passive: true, once: true });
    window.addEventListener("click", kick, { once: true });

    return () => {
      events.forEach((e) => v.removeEventListener(e, tryPlay));
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("touchstart", kick);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("click", kick);
    };
  }, [src, mobile]);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      poster={poster}
      src={src}
      aria-hidden
      disablePictureInPicture
      controls={false}
    />
  );
}
