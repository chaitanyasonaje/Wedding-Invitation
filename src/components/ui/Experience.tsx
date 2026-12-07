"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import { CANVAS_FONTS } from "@/app/fonts";
import { isScrollDriven, journey, measureSections, registerLenis, updateFromScroll } from "@/lib/journey";
import { templeAudio } from "@/lib/audio";
import { ChapterRail, CursorRing, TopBar, Veil } from "./Chrome";
import {
  AscentChapter,
  FamiliesChapter,
  FinaleChapter,
  GopuramChapter,
  HallChapter,
  OlaiChapter,
  Opening,
  StoryChapter,
  StoryGallery,
  ThresholdChapter,
} from "./Chapters";
import { BlessingsChapter, CelebrationsChapter, FeastChapter, MuhurthamChapter, RsvpChapter, VenueChapter } from "./Panels";

const World = dynamic(() => import("@/components/three/World"), { ssr: false });

/** Wait (briefly) for the faces drawn into canvas textures. */
async function fontsReady() {
  const faces = [
    `600 80px ${CANVAS_FONTS.display}`,
    `italic 500 40px ${CANVAS_FONTS.display}`,
    `500 40px ${CANVAS_FONTS.display}`,
    `500 24px ${CANVAS_FONTS.caps}`,
    `600 24px ${CANVAS_FONTS.caps}`,
  ];
  await Promise.race([
    Promise.all(faces.map((f) => document.fonts.load(f).catch(() => null))),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
}

export default function Experience() {
  const [fonts, setFonts] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fontsReady().then(() => setFonts(true));
    // Never hold the opening hostage to the GPU: show it after a short timeout.
    const t = setTimeout(() => setReady(true), 3500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    journey.set({ reducedMotion: mq.matches });
    const onMq = () => journey.set({ reducedMotion: mq.matches });
    mq.addEventListener("change", onMq);

    const lenis = new Lenis({
      autoRaf: false,
      lerp: mq.matches ? 1 : 0.095,
      smoothWheel: !mq.matches,
      wheelMultiplier: 1.05,
      syncTouch: false,
    });
    registerLenis(lenis);
    const onScroll = () => updateFromScroll(lenis.scroll);
    lenis.on("scroll", onScroll);

    let rafId = 0;
    const fallbackRaf = (time: number) => {
      if (!isScrollDriven()) lenis.raf(time);
      rafId = requestAnimationFrame(fallbackRaf);
    };
    rafId = requestAnimationFrame(fallbackRaf);

    const remeasure = () => {
      measureSections();
      updateFromScroll(window.scrollY);
    };
    remeasure();
    window.addEventListener("resize", remeasure);
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);

    // Restore the guest's sound preference after their first gesture.
    const pref = (() => {
      try {
        return localStorage.getItem("vn-sound");
      } catch {
        return null;
      }
    })();
    const firstGesture = () => {
      if (pref === "on") {
        journey.set({ muted: false });
        templeAudio.setMuted(false);
      }
    };
    window.addEventListener("pointerdown", firstGesture, { once: true });
    window.addEventListener("keydown", firstGesture, { once: true });

    return () => {
      cancelAnimationFrame(rafId);
      mq.removeEventListener("change", onMq);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("pointerdown", firstGesture);
      window.removeEventListener("keydown", firstGesture);
      ro.disconnect();
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <div aria-hidden className="fixed inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#a8d8ff,#5ca8f5_75%)]" />
      {fonts && <World onReady={() => setTimeout(() => setReady(true), 250)} />}
      <Veil />
      <TopBar />
      <ChapterRail />
      <CursorRing />
      <main className="relative z-10">
        <Opening ready={ready || fonts} />
        <GopuramChapter />
        <AscentChapter />
        <ThresholdChapter />
        <HallChapter />
        <OlaiChapter />
        <FamiliesChapter />
        <StoryChapter />
        <MuhurthamChapter />
        <CelebrationsChapter />
        <VenueChapter />
        <FeastChapter />
        <RsvpChapter />
        <BlessingsChapter />
        <FinaleChapter />
      </main>
      <StoryGallery />
    </>
  );
}
