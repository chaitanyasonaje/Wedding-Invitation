"use client";

import React, { useEffect, useRef, useState } from "react";
import { CHAPTERS, chapterIndex } from "@/lib/chapters";
import { journey, scrollToChapter } from "@/lib/journey";
import { templeAudio } from "@/lib/audio";
import { veil } from "@/lib/veil";

/** A pinned chapter: the section supplies scroll length, the sticky layer holds the overlay. */
export function Chapter({
  id,
  children,
  className = "",
  label,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  const i = chapterIndex(id);
  const active = journey.use((s) => s.index === i);
  return (
    <section
      id={`chapter-${id}`}
      aria-label={label ?? CHAPTERS[i].title}
      style={{ height: `${CHAPTERS[i].vh * 100}svh` }}
      className="relative"
    >
      <div
        className={`sticky top-0 h-[100svh] w-full overflow-hidden pointer-events-none ${active ? "is-active" : ""} ${className}`}
        aria-hidden={active ? undefined : true}
        // Keep off-screen chapters out of the tab order.
        inert={!active}
      >
        {children}
      </div>
    </section>
  );
}

function SoundBars({ on }: { on: boolean }) {
  return (
    <span aria-hidden className="flex h-3 items-end gap-[2px]">
      {[0.6, 1, 0.45, 0.8].map((h, i) => (
        <span
          key={i}
          className="w-[2px] rounded-sm bg-gold"
          style={{
            height: `${h * 100}%`,
            animation: on ? `eq ${0.7 + i * 0.13}s ease-in-out ${i * 0.1}s infinite` : undefined,
            transformOrigin: "bottom",
          }}
        />
      ))}
    </span>
  );
}

export function TopBar() {
  const muted = journey.use((s) => s.muted);
  const [menu, setMenu] = useState(false);
  const index = journey.use((s) => s.index);
  const menuRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = menuRef.current;
    if (!d) return;
    if (menu && !d.open) d.showModal();
    if (!menu && d.open) d.close();
  }, [menu]);
  const toggleSound = () => {
    const next = !journey.get().muted;
    journey.set({ muted: next });
    templeAudio.setMuted(next);
    try {
      localStorage.setItem("vn-sound", next ? "off" : "on");
    } catch {}
  };
  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between p-4 sm:p-6">
        <button
          type="button"
          onClick={() => setMenu(true)}
          className="chip pointer-events-auto font-caps px-3.5 py-2 text-[15px] tracking-[0.12em] sm:px-4 sm:py-2.5 sm:text-[17px]"
          aria-haspopup="dialog"
          aria-label="Open the chapter menu"
        >
          A <span className="font-display italic text-[0.9em] tracking-normal">&amp;</span> S
        </button>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={!muted}
          className="chip pointer-events-auto flex items-center gap-2 px-3.5 py-2.5 font-caps text-[12px] tracking-[0.18em] sm:px-4"
        >
          <SoundBars on={!muted} />
          <span>Sound</span>
          <span className="sr-only">{muted ? "is off" : "is on"}</span>
        </button>
      </div>
      <dialog
        ref={menuRef}
        onClose={() => setMenu(false)}
        className="panel-dark m-auto w-[min(92vw,380px)] p-0 text-ink"
        aria-label="Chapters"
      >
        <div className="flex items-center justify-between border-b border-gold/25 px-5 py-4">
          <p className="caps-label text-[11px] text-maroon">The journey</p>
          <button type="button" className="text-sm text-ink/75 hover:text-ink" onClick={() => setMenu(false)}>
            Close
          </button>
        </div>
        <ol className="max-h-[70svh] overflow-y-auto p-2">
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => {
                  setMenu(false);
                  scrollToChapter(i, 0.1);
                }}
                aria-current={i === index ? "step" : undefined}
                className={`flex w-full items-baseline gap-3 rounded px-3 py-2.5 text-left font-display text-lg transition-colors hover:bg-amber-900/5 ${i === index ? "font-semibold text-maroon" : "text-ink/85"}`}
              >
                <span className="w-6 font-caps text-[11px] text-gold-deep/80">{String(i + 1).padStart(2, "0")}</span>
                {c.title}
              </button>
            </li>
          ))}
        </ol>
      </dialog>
    </>
  );
}

export function ChapterRail() {
  const index = journey.use((s) => s.index);
  const items = CHAPTERS.map((c, i) => ({ ...c, i })).filter((c) => c.rail);
  // Sub-chapters light their parent's dot.
  const current = [...items].reverse().find((c) => c.i <= index)?.i ?? 0;
  return (
    <nav aria-label="Chapters" className="fixed right-3 top-1/2 z-40 -translate-y-1/2 sm:right-5">
      <ol className="relative flex flex-col items-center gap-[clamp(10px,2.6svh,26px)]">
        <span aria-hidden className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-[#b87324]/40" />
        {items.map((c) => {
          const passed = c.i < current;
          const isCur = c.i === current;
          return (
            <li key={c.id} className="relative">
              <button
                type="button"
                onClick={() => scrollToChapter(c.i, 0.1)}
                aria-label={c.title}
                aria-current={isCur ? "step" : undefined}
                className="group relative flex h-4 w-4 items-center justify-center"
              >
                <span
                  className={`block rounded-full transition-all duration-500 ${
                    isCur
                      ? "h-3 w-3 bg-[#c86224] shadow-[0_0_10px_3px_rgba(244,180,90,0.75)]"
                      : passed
                        ? "h-[7px] w-[7px] bg-[#b87324]"
                        : "h-[9px] w-[9px] border border-[#9e5d1c]/70 bg-[#fffaf0]/80"
                  }`}
                />
                <span className="pointer-events-none absolute right-6 whitespace-nowrap rounded border border-[#c48a3e]/40 bg-[#fffaf2]/95 px-2.5 py-1 font-caps text-[10px] tracking-[0.18em] text-[#6e2d1b] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {c.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function CursorRing() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-ring-cursor");
    const pos = { x: -100, y: -100, tx: -100, ty: -100 };
    let raf = 0;
    let hover = false;
    const move = (e: PointerEvent) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      const t = e.target as HTMLElement | null;
      hover = !!t?.closest("button, a, input, label, [role=button]");
    };
    const loop = () => {
      pos.x += (pos.tx - pos.x) * 0.25;
      pos.y += (pos.ty - pos.y) * 0.25;
      if (ref.current) {
        ref.current.style.transform = `translate3d(${pos.x - 20}px, ${pos.y - 20}px, 0) scale(${hover ? 0.6 : 1})`;
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      document.documentElement.classList.remove("has-ring-cursor");
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[60] hidden h-10 w-10 rounded-full border border-[#8f3b1e]/55 bg-[#fffaf0]/15 transition-[width,height] [@media(pointer:fine)]:block"
    >
      <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8f3b1e]/85" />
    </div>
  );
}

export function Veil() {
  return (
    <div
      ref={(el) => {
        veil.el = el;
      }}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 opacity-0"
      style={{ background: "radial-gradient(circle at 50% 50%, #fff6e2 0%, #ffd9a0 55%, #e6a35c 100%)" }}
    />
  );
}
