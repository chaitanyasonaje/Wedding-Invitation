"use client";

import React, { useEffect, useRef } from "react";
import { Chapter } from "./Chrome";
import { chapterIndex } from "@/lib/chapters";
import { chapterProgress, journey, pauseScroll, scrollToChapter } from "@/lib/journey";
import { lightNextWick, rituals } from "@/lib/rituals";
import { templeAudio } from "@/lib/audio";
import { COUPLE, CREDITS, FAMILIES, OLAI_LEAVES, STORY } from "@/data/wedding";

/** Visible only to keyboard users: appears when focused. */
export function KeyHint({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn-dark pointer-events-auto sr-only px-4 py-2 text-sm focus:not-sr-only focus:absolute focus:bottom-6 focus:left-1/2 focus:-translate-x-1/2"
    >
      {children}
    </button>
  );
}

function Names({ className = "", ivory = false }: { className?: string; ivory?: boolean }) {
  return (
    <span className={`names ${ivory ? "names-ivory" : ""} inline-flex flex-wrap items-baseline justify-center ${className}`}>
      <span className="n-groom">{COUPLE.groom}</span>
      <span className="n-amp">&amp;</span>
      <span className="n-bride">{COUPLE.bride}</span>
    </span>
  );
}

export function Opening({ ready }: { ready: boolean }) {
  const muted = journey.use((s) => s.muted);
  return (
    <Chapter id="opening" label="Aarav and Sayali's wedding invitation">
      <div className={`flex h-full flex-col items-center justify-center px-5 text-center transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
        <p className="reveal flex items-center gap-4 caps-label text-[12px] text-maroon glow-text-soft sm:text-[15px]">
          <span aria-hidden className="h-px w-10 bg-gold/65 sm:w-20" />
          Shubh Vivah
          <span aria-hidden className="h-px w-10 bg-gold/65 sm:w-20" />
        </p>
        <h1 className="reveal reveal-d1 mt-5 text-[clamp(64px,13vw,200px)]">
          <Names />
        </h1>
        <p className="reveal reveal-d2 mt-4 font-display text-[clamp(26px,3.6vw,52px)] italic text-ink glow-text">
          Beneath a morning sky of akash diwe
        </p>
        <p className="reveal reveal-d3 mt-3 caps-label text-[12px] text-maroon-2 glow-text-soft sm:text-[15px]">
          {COUPLE.dateLong} · {COUPLE.city}
        </p>
        <div className="reveal reveal-d3 pointer-events-auto absolute inset-x-0 bottom-7 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => scrollToChapter(chapterIndex("gopuram"), 0.2)}
            className="group flex flex-col items-center gap-2 caps-label text-[11px] text-ink glow-text-soft"
          >
            Enter the wada
            <span aria-hidden className="block h-8 w-px bg-maroon/65 scroll-cue" />
          </button>
          {muted && (
            <button
              type="button"
              onClick={() => {
                journey.set({ muted: false });
                templeAudio.setMuted(false);
              }}
              className="caps-label text-[11px] text-maroon/85 underline-offset-4 hover:underline glow-text-soft"
            >
              Sound on for the full experience
            </button>
          )}
        </div>
      </div>
    </Chapter>
  );
}

export function GopuramChapter() {
  return (
    <Chapter id="gopuram">
      <div className="flex h-full flex-col items-center justify-between px-5 pb-8 pt-[11svh] text-center">
        <div>
          <p className="reveal caps-label text-[11px] text-maroon glow-text-soft sm:text-[13px]">
            With the blessings of our elders
          </p>
          <h2 className="reveal reveal-d1 mt-3 text-[clamp(60px,10.5vw,165px)]">
            <Names ivory />
          </h2>
        </div>
        <div className="flex flex-col items-center">
          <p className="reveal reveal-d2 font-display text-[clamp(24px,3vw,40px)] italic text-ink glow-text">
            invite you to celebrate their Shubh Vivah
          </p>
          <p className="reveal reveal-d2 mt-2 caps-label text-[11px] text-maroon-2 glow-text sm:text-[14px]">
            {COUPLE.weekday} · {COUPLE.dateLong} · {COUPLE.city}
          </p>
          <p className="reveal reveal-d3 mt-5 caps-label text-[11px] text-ink glow-text">Scroll on</p>
          <span aria-hidden className="mt-2 block h-10 w-px bg-maroon/70 scroll-cue" />
        </div>
      </div>
    </Chapter>
  );
}

const ASCENT_LINES = [
  "Through this mahadwar, generations of our families have walked beneath mango-leaf torans.",
  "Saffron, sandstone and gold keep watch, and now the courtyard waits for you.",
];

export function AscentChapter() {
  const i = chapterIndex("ascent");
  const line = journey.use((s) => {
    const p = chapterProgress(i, s.u);
    return p < 0.08 ? -1 : p < 0.48 ? 0 : p < 0.86 ? 1 : -1;
  });
  return (
    <Chapter id="ascent">
      <div className="flex h-full items-end justify-center px-6 pb-[16svh] text-center">
        {ASCENT_LINES.map((l, k) => (
          <p
            key={k}
            className={`absolute max-w-3xl font-display text-[clamp(26px,3.4vw,48px)] italic leading-tight text-ink glow-text transition-all duration-700 ${line === k ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
          >
            {l}
          </p>
        ))}
      </div>
    </Chapter>
  );
}

export function ThresholdChapter() {
  return (
    <Chapter id="threshold">
      <div className="flex h-full flex-col items-center justify-end px-6 pb-[6svh] text-center">
        <div className="reveal rounded-2xl border border-gold/30 bg-ivory/84 px-6 py-3 backdrop-blur-sm shadow-sm">
          <p className="caps-label text-[11px] text-maroon sm:text-[13px]">Trace the rangoli with your light</p>
          <p className="mt-1.5 font-display text-[clamp(20px,2.2vw,30px)] italic text-ink">
            A Sanskar Bharti rangoli welcomes every guest beneath the toran.
          </p>
        </div>
        <KeyHint
          onClick={() => {
            const r = rituals.get();
            rituals.set({ kolamTrace: Math.min(1, Math.max(r.kolamTrace, 0.3) + 0.2) });
          }}
        >
          Draw more of the rangoli
        </KeyHint>
      </div>
    </Chapter>
  );
}

export function HallChapter() {
  return (
    <Chapter id="hall">
      <div className="flex h-full items-center justify-center px-6 text-center">
        <p className="reveal max-w-2xl font-display text-[clamp(28px,3.2vw,46px)] italic leading-[1.1] text-ink glow-text">
          Every step through the sabhamandap carries the blessings of our ancestors.
        </p>
      </div>
    </Chapter>
  );
}

export function OlaiChapter() {
  return (
    <Chapter id="olai">
      <div className="flex h-full flex-col items-center px-6 pt-[5svh] text-center">
        <div className="reveal rounded-2xl border border-gold/30 bg-ivory/86 px-7 py-3 backdrop-blur-sm shadow-sm">
          <h2 className="gold-heading text-[clamp(40px,5.4vw,78px)] leading-none">Lagna Patrika</h2>
          <p className="mt-2 font-display text-[clamp(22px,2.5vw,36px)] italic text-ink">
            An auspicious invitation blessed with haldi and kumkum.
          </p>
        </div>
        <div className="sr-only">
          {OLAI_LEAVES.map((l, i) => (
            <p key={i}>{l.join(" ")}</p>
          ))}
        </div>
      </div>
    </Chapter>
  );
}

export function FamiliesChapter() {
  return (
    <Chapter id="families">
      <div className="flex h-full flex-col items-center justify-between px-6 pb-[4.5svh] pt-4 text-center">
        <div className="reveal rounded-full border border-gold/30 bg-ivory/88 px-7 py-2.5 backdrop-blur-sm shadow-sm">
          <h2 className="gold-heading text-[clamp(30px,4vw,54px)] leading-none">The Two Families</h2>
        </div>
        <p className="reveal reveal-d1 rounded-full border border-gold/30 bg-ivory/88 px-6 py-2 font-display text-[clamp(22px,2.6vw,38px)] italic text-ink backdrop-blur-sm shadow-sm">
          Drag a silk patrika downward to unroll it.
        </p>
        <div className="sr-only">
          {FAMILIES.map((f) => (
            <div key={f.side}>
              <h3>{f.side}</h3>
              <p>
                {f.name} {f.surname}, {f.relation.toLowerCase()} {f.parents.join(" ")}; {f.grandRelation.toLowerCase()}{" "}
                {f.grandparents.join(" ")}.
              </p>
            </div>
          ))}
        </div>
        <KeyHint onClick={() => rituals.set({ scrollUnroll: [1, 1] })}>Unroll both scrolls</KeyHint>
      </div>
    </Chapter>
  );
}

/* ---------- Our Story ---------- */

export function StoryChapter() {
  const i = chapterIndex("story");
  const moment = journey.use((s) => (s.index === i ? Math.min(STORY.length - 1, Math.floor(chapterProgress(i, s.u) * STORY.length)) : -1));
  const shown = moment < 0 ? 0 : moment;
  const m = STORY[shown];
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (moment >= 0) rituals.set({ storyIndex: moment });
  }, [moment]);
  return (
    <Chapter id="story">
      <div className="flex h-full flex-col items-center justify-end px-6 pb-[4svh] text-center">
        <div key={shown} className="reveal is-on flex flex-col items-center" aria-live="polite">
          <p className="caps-label text-[11px] text-maroon/90 glow-text-soft sm:text-[13px]">
            {m.place} · {m.year}
          </p>
          <h2 className="mt-1 font-display text-[clamp(40px,5vw,72px)] italic leading-tight text-maroon glow-text">
            {m.title}
          </h2>
          <p className="mt-1 max-w-2xl font-display text-[clamp(18px,1.7vw,25px)] text-ink glow-text">
            {m.copy}
          </p>
        </div>
        <div className="mt-5 flex items-center gap-2" aria-hidden>
          {STORY.map((_, k) => (
            <span key={k} className={`h-[3px] rounded-full transition-all duration-500 ${k === shown ? "w-7 bg-maroon" : "w-2 bg-maroon/30"}`} />
          ))}
        </div>
        <button
          ref={trigger}
          id="story-gallery-trigger"
          type="button"
          onClick={() => rituals.set({ galleryIndex: shown })}
          className="btn-gold pointer-events-auto mt-5 px-6 py-3 caps-label text-[11px]"
        >
          View photographs
        </button>
      </div>
    </Chapter>
  );
}

export function StoryGallery() {
  const idx = rituals.use((s) => s.galleryIndex);
  const ref = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (idx >= 0 && !d.open) {
      prevFocus.current = (document.activeElement as HTMLElement) ?? null;
      d.showModal();
      closeBtn.current?.focus();
      pauseScroll(true);
    }
    if (idx < 0 && d.open) d.close();
  }, [idx]);
  const close = () => {
    rituals.set({ galleryIndex: -1 });
    pauseScroll(false);
    const back = prevFocus.current && document.contains(prevFocus.current) ? prevFocus.current : document.getElementById("story-gallery-trigger");
    back?.focus();
  };
  const go = (d: number) => rituals.set({ galleryIndex: (idx + d + STORY.length) % STORY.length, storyIndex: (idx + d + STORY.length) % STORY.length });
  const m = STORY[Math.max(0, idx)];
  return (
    <dialog
      ref={ref}
      onClose={() => idx >= 0 && close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      aria-labelledby="gallery-title"
      className="paper m-auto w-[min(94vw,1000px)] overflow-hidden rounded-md p-0 text-ink shadow-2xl"
    >
      <figure className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.image} alt={m.alt} className="aspect-[16/9] w-full object-cover" />
        <figcaption className="flex flex-col gap-1 px-6 py-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="caps-label text-[10px] text-maroon-2">
              {m.place} · {m.year} · {Math.max(0, idx) + 1} of {STORY.length}
            </p>
            <h2 id="gallery-title" className="font-display text-3xl italic text-ink">
              {m.title}
            </h2>
            <p className="font-display text-lg text-ink/85">{m.copy}</p>
          </div>
          <div className="mt-3 flex gap-2 sm:mt-0">
            <button type="button" className="btn-dark px-4 py-2 text-sm" onClick={() => go(-1)}>
              Previous
            </button>
            <button type="button" className="btn-dark px-4 py-2 text-sm" onClick={() => go(1)}>
              Next
            </button>
            <button ref={closeBtn} type="button" className="btn-gold px-4 py-2 text-sm" onClick={close}>
              Close
            </button>
          </div>
        </figcaption>
      </figure>
    </dialog>
  );
}

/* ---------- Muhurtham keyboard helper lives with the panel ---------- */
export const lightNext = () => {
  lightNextWick();
  templeAudio.chime(3);
};

/* ---------- Deepotsav ---------- */

export function FinaleChapter() {
  const started = rituals.use((s) => s.waveStart >= 0);
  const done = rituals.use((s) => s.waveDone);
  return (
    <Chapter id="finale">
      <div className="flex h-full flex-col items-center justify-center px-6 text-center">
        <p className="reveal caps-label text-[11px] text-maroon glow-text sm:text-[13px]">Deepotsav</p>
        <div className={`transition-all duration-1000 ${done ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}>
          <h2 className="mt-4 text-[clamp(60px,10vw,150px)]">
            <Names />
          </h2>
          <p className="mt-3 font-display text-[clamp(22px,2.4vw,34px)] italic text-ink glow-text">
            With love, the Deshmukh and Kulkarni families
          </p>
          <p className="mt-1 caps-label text-[11px] text-maroon-2 glow-text">
            {COUPLE.weekday} · {COUPLE.dateLong} · {COUPLE.city}
          </p>
          <button
            type="button"
            onClick={() => scrollToChapter(chapterIndex("gopuram"), 0.15)}
            className="btn-gold pointer-events-auto mt-7 px-6 py-3 caps-label text-[11px]"
          >
            Return to the Mahadwar
          </button>
          <div className="mx-auto mt-8 max-w-xl space-y-1 text-[12px] leading-relaxed text-ink/70 glow-text-soft">
            {CREDITS.map((c) => (
              <p key={c}>{c}</p>
            ))}
          </div>
        </div>
        {!started && (
          <div className="absolute inset-x-0 bottom-[8svh] flex flex-col items-center gap-3">
            <p className="font-display text-[clamp(22px,2.4vw,32px)] italic text-ink glow-text">
              Light the panati nearest you, and the courtyard will glow.
            </p>
            <button
              type="button"
              onClick={() => {
                rituals.set({ waveStart: performance.now() / 1000 });
                templeAudio.spark();
              }}
              className="btn-gold pointer-events-auto px-6 py-3 caps-label text-[11px]"
            >
              Light the first panati
            </button>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {done ? "Every panati in the courtyard is lit." : started ? "The panatis are lighting across the courtyard." : ""}
        </p>
      </div>
    </Chapter>
  );
}
