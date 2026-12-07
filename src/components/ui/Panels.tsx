"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { Chapter } from "./Chrome";
import { KeyHint, lightNext } from "./Chapters";
import { litCount, rituals, takePendingShowers, shower } from "@/lib/rituals";
import { downloadIcs, googleCalendarUrl, remaining } from "@/lib/calendar";
import { templeAudio } from "@/lib/audio";
import { CELEBRATIONS, COUPLE, FEAST, MAX_GUESTS, MEAL_CHOICES, VENUE } from "@/data/wedding";

/* ---------- Shubh Lagna (Muhurtham) ---------- */

function Countdown() {
  const [r, setR] = useState(() => remaining());
  useEffect(() => {
    const t = setInterval(() => setR(remaining()), 1000);
    return () => clearInterval(t);
  }, []);
  const cells: [number, string][] = [
    [r.days, "Days"],
    [r.hours, "Hours"],
    [r.minutes, "Minutes"],
    [r.seconds, "Seconds"],
  ];
  return (
    <div role="timer" aria-label={r.done ? "The Shubh Lagna has begun" : `${r.days} days, ${r.hours} hours and ${r.minutes} minutes to Shubh Lagna`}>
      <div className="grid grid-cols-4 divide-x divide-gold/30" aria-hidden>
        {cells.map(([v, l]) => (
          <div key={l} className="px-3 text-center sm:px-6">
            <div className="font-sans text-[26px] font-semibold tabular-nums leading-none text-maroon sm:text-[30px]">{String(v).padStart(2, "0")}</div>
            <div className="mt-1 text-[12px] text-ink/75 sm:text-sm">{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MuhurthamChapter() {
  const n = rituals.use((s) => litCount(s.litWicks));
  return (
    <Chapter id="muhurtham">
      <div className="flex h-full flex-col items-center justify-end px-4 pb-[2svh] text-center">
        <p className="sr-only" aria-live="polite">
          {n === 0 ? "" : n < 5 ? `${n} of 5 wicks lit.` : "All five wicks of the samai are lit. Sunday, 21 February 2027, 10:42 in the morning."}
        </p>
        {n < 5 ? (
          <div className="reveal mb-[3svh] flex flex-col items-center gap-1.5 rounded-2xl border border-gold/30 bg-ivory/86 px-6 py-2.5 backdrop-blur-sm shadow-sm">
            <p className="caps-label text-[11px] text-maroon sm:text-[13px]">Shubh Lagna · {n} of 5</p>
            <p className="font-display text-[clamp(20px,2.2vw,30px)] italic text-ink">
              Bring your light to each wick of the brass samai.
            </p>
            <KeyHint onClick={lightNext}>Light the next wick</KeyHint>
          </div>
        ) : (
          <div className="panel-dark pointer-events-auto w-full max-w-[460px] px-4 pb-4 pt-4 reveal is-on">
            <Countdown />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <a href={googleCalendarUrl()} target="_blank" rel="noreferrer" className="btn-gold py-3 text-[15px]">
                Google Calendar
              </a>
              <button type="button" onClick={downloadIcs} className="btn-dark py-3 text-[15px]">
                Download .ics
              </button>
            </div>
          </div>
        )}
      </div>
    </Chapter>
  );
}

/* ---------- The Celebrations ---------- */

function CelebrationCard({ c }: { c: (typeof CELEBRATIONS)[number] }) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const backId = useId();
  const setTint = () => rituals.set({ courtyardTint: c.tint });
  return (
    <li
      className="w-[78vw] max-w-[276px] shrink-0 snap-center [perspective:1200px] sm:w-[276px]"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -6, y: ((e.clientX - r.left) / r.width - 0.5) * 8 });
      }}
      onMouseEnter={setTint}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      onFocus={setTint}
    >
      <div
        className="card-3d relative h-[464px]"
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y + (flipped ? 180 : 0)}deg)` }}
      >
        <article className="card-face paper absolute inset-0 flex flex-col overflow-hidden rounded-[10px]" aria-hidden={flipped}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.image} alt="" className="h-[172px] w-full object-cover" />
          <div className="flex flex-1 flex-col px-6 pb-5 pt-4">
            <h3 className="font-display text-[32px] font-medium leading-[1.04] text-ink">{c.title}</h3>
            <p className="mt-2 font-display text-[18px] leading-snug text-ink/80">{c.meaning}</p>
            <p className="mt-auto text-[14px] font-semibold leading-snug text-ink">
              {c.day}
              <br />
              {c.time}
            </p>
            <div className="my-3 h-px bg-gold-deep/35" />
            <button
              type="button"
              onClick={() => setFlipped(true)}
              aria-expanded={flipped}
              aria-controls={backId}
              tabIndex={flipped ? -1 : 0}
              className="text-left text-[14px] font-semibold text-wine hover:underline"
            >
              Venue &amp; dress code
            </button>
          </div>
        </article>
        <div
          id={backId}
          className="card-face paper absolute inset-0 flex flex-col rounded-[10px] px-6 py-6 [transform:rotateY(180deg)]"
          aria-hidden={!flipped}
        >
          <p className="caps-label text-[10px] text-gold-deep">{c.title}</p>
          <h4 className="mt-4 caps-label text-[10px] text-ink/60">Venue</h4>
          <p className="mt-1 font-display text-[21px] leading-snug text-ink">{c.venue}</p>
          <h4 className="mt-5 caps-label text-[10px] text-ink/60">Dress code</h4>
          <p className="mt-1 font-display text-[21px] leading-snug text-ink">{c.dressCode}</p>
          <ul className="mt-5 flex gap-3" aria-label="Silk swatches">
            {c.swatches.map((s) => (
              <li key={s.name} className="flex flex-col items-center gap-1.5">
                <span
                  className="h-11 w-11 rounded-full border border-black/10 shadow-inner"
                  style={{ background: `linear-gradient(135deg, ${s.hex} 0%, ${s.hex} 55%, rgba(255,255,255,0.45) 56%, ${s.hex} 70%)` }}
                />
                <span className="text-[11px] text-ink/75">{s.name}</span>
              </li>
            ))}
          </ul>
          <p className="mt-auto text-[14px] font-semibold text-ink">
            {c.day} · {c.time}
          </p>
          <button
            type="button"
            onClick={() => setFlipped(false)}
            tabIndex={flipped ? 0 : -1}
            className="mt-3 self-start text-[14px] font-semibold text-wine hover:underline"
          >
            Turn back
          </button>
        </div>
      </div>
    </li>
  );
}

export function CelebrationsChapter() {
  const listRef = useRef<HTMLUListElement>(null);
  // On narrow screens, the most visible card tints the courtyard.
  useEffect(() => {
    const ul = listRef.current;
    if (!ul) return;
    const io = new IntersectionObserver(
      (entries) => {
        const best = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best) {
          const i = Array.from(ul.children).indexOf(best.target);
          if (i >= 0 && ul.scrollWidth > ul.clientWidth + 4) rituals.set({ courtyardTint: CELEBRATIONS[i].tint });
        }
      },
      { root: ul, threshold: [0.6, 0.9] },
    );
    Array.from(ul.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  return (
    <Chapter id="celebrations">
      <div className="flex h-full flex-col items-center justify-center pt-10">
        <h2 className="reveal px-6 text-center font-display text-[clamp(48px,6vw,92px)] font-medium leading-none text-maroon glow-text">
          The Celebrations
        </h2>
        <p className="reveal reveal-d1 mt-3 px-6 text-center font-display text-[clamp(20px,1.8vw,26px)] text-ink glow-text">
          Turn a card for the venue and Paithani dress code.
        </p>
        <ul
          ref={listRef}
          className="reveal reveal-d2 no-scrollbar pointer-events-auto mt-8 flex w-full snap-x snap-mandatory gap-6 overflow-x-auto px-[11vw] pb-4 lg:justify-center lg:px-10"
          aria-label="Wedding celebrations"
        >
          {CELEBRATIONS.map((c) => (
            <CelebrationCard key={c.id} c={c} />
          ))}
        </ul>
      </div>
    </Chapter>
  );
}

/* ---------- The Venue ---------- */

function RotateIcon({ dir }: { dir: 1 | -1 }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} style={{ transform: dir > 0 ? "scaleX(-1)" : undefined }}>
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4v4h4" />
    </svg>
  );
}

export function VenueChapter() {
  const [open, setOpen] = useState(false);
  const rot = (d: number) => rituals.set({ venueAngle: rituals.get().venueAngle + d * 0.6 });
  return (
    <Chapter id="venue">
      <div className="flex h-full flex-col items-stretch justify-end gap-4 px-4 pb-4 pt-20 md:flex-row md:items-center md:justify-end md:px-[6vw] md:pb-0">
        <div className="reveal pointer-events-auto order-2 flex items-center justify-center md:absolute md:bottom-[5svh] md:left-[25vw] md:order-none md:-translate-x-1/2">
          <div className="panel-dark flex items-center gap-1 rounded-full px-2 py-1.5">
            <button type="button" onClick={() => rot(-1)} aria-label="Rotate the model left" className="rounded-full p-1.5 text-ink hover:text-maroon">
              <RotateIcon dir={-1} />
            </button>
            <span className="px-1 text-sm font-semibold text-ink">Drag to rotate</span>
            <button type="button" onClick={() => rot(1)} aria-label="Rotate the model right" className="rounded-full p-1.5 text-ink hover:text-maroon">
              <RotateIcon dir={1} />
            </button>
          </div>
        </div>
        <article className="paper reveal reveal-d1 pointer-events-auto order-1 w-full max-w-[540px] self-center rounded-[14px] px-6 py-7 sm:px-11 sm:py-12 md:self-auto">
          <p className="flex items-center gap-3 caps-label text-[11px] text-ink/80 sm:text-[13px]">
            <span aria-hidden className="h-px w-6 bg-ink/60" />
            The venue
          </p>
          <h2 className="mt-3 font-display text-[clamp(34px,4vw,60px)] font-medium leading-[1.02] text-ink">{VENUE.name}</h2>
          <p className="mt-3 font-display text-[clamp(18px,1.6vw,23px)] leading-snug text-ink/85">{VENUE.address}</p>
          <a
            href={VENUE.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-gold mt-6 block py-3.5 text-center text-[15px]"
          >
            Open in Google Maps
          </a>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <a href={`tel:${VENUE.phone}`} className="btn-dark py-3 text-center text-[15px]">
              Call
            </a>
            <a href={VENUE.whatsappUrl} target="_blank" rel="noreferrer" className="btn-dark py-3 text-center text-[15px]">
              WhatsApp
            </a>
          </div>
          <p className="mt-4 font-display text-[17px] text-ink/80">{VENUE.contactNote}</p>
          <div className="mt-3 border-t border-gold-deep/30 pt-3">
            <button
              type="button"
              aria-expanded={open}
              aria-controls="travel-notes"
              onClick={() => setOpen((v) => !v)}
              className="flex w-full items-center justify-between py-1 text-[15px] font-semibold text-ink"
            >
              Travel &amp; stay
              <span aria-hidden className="text-xl font-normal">{open ? "−" : "+"}</span>
            </button>
            <ul id="travel-notes" hidden={!open} className="mt-2 list-disc space-y-1.5 pl-5 font-display text-[16px] text-ink/85">
              {VENUE.travel.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </Chapter>
  );
}

/* ---------- The Feast (Pangat) ---------- */

export function FeastChapter() {
  const served = rituals.use((s) => s.served);
  const full = served >= FEAST.length;
  const dish = served > 0 ? FEAST[served - 1] : null;
  return (
    <Chapter id="feast">
      <div className="flex h-full flex-col items-center justify-between px-6 pb-[3.5svh] pt-[8svh] text-center">
        <div className="reveal rounded-2xl border border-gold/30 bg-ivory/86 px-6 py-2.5 backdrop-blur-sm shadow-sm">
          <p className="caps-label text-[11px] text-maroon sm:text-[13px]">Maharashtrian Pangat</p>
          <p className="mt-1 font-display text-[clamp(22px,2.4vw,34px)] italic text-ink">
            {full ? "The keleache paan is full. Please, enjoy your meal!" : served === 0 ? "Tap the banana leaf to serve the Pangat." : "One more delicacy? Tap the leaf again."}
          </p>
        </div>
        <div className="flex flex-col items-center" aria-live="polite">
          {dish ? (
            <div className="rounded-2xl border border-gold/30 bg-ivory/86 px-6 py-2 backdrop-blur-sm shadow-sm">
              <p className="caps-label text-[11px] text-maroon">
                {served} / {FEAST.length}
              </p>
              <h2 className="font-display text-[clamp(34px,3.4vw,48px)] leading-tight text-ink">{dish.name}</h2>
              <p className="font-display text-[clamp(17px,1.4vw,21px)] italic text-ink/90">{dish.description}</p>
            </div>
          ) : (
            <h2 className="rounded-full border border-gold/30 bg-ivory/86 px-7 py-2 font-display text-[clamp(28px,3.1vw,44px)] text-ink backdrop-blur-sm shadow-sm">
              Keleache Paan: The Wedding Feast
            </h2>
          )}
          <button
            type="button"
            onClick={() => {
              if (full) rituals.set({ served: 0 });
              else {
                rituals.set({ served: served + 1 });
                templeAudio.chime(served);
              }
            }}
            className="btn-gold pointer-events-auto mt-4 px-6 py-3 caps-label text-[11px]"
          >
            {full ? "Clear the leaf" : "Serve the next dish"}
          </button>
        </div>
      </div>
    </Chapter>
  );
}

/* ---------- Your Reply ---------- */

type Status = { kind: "idle" | "sending" | "done" | "error"; message?: string };

const PLATE_COLORS = [
  ["#f4b472", "#f6d799", "#e88b76"],
  ["#f4c95d", "#fae29c", "#f7a652"],
  ["#f2be6b", "#e3a668", "#f4b472"],
  ["#e88b76", "#faf4e8", "#f0c164"],
  ["#b7d9c9", "#d2c4e8", "#f5e4bc"],
];

function Diya({ lit }: { lit: boolean }) {
  return (
    <span aria-hidden className="relative flex h-10 w-12 items-end justify-center">
      {lit && (
        <span className="flicker absolute bottom-[13px] h-[18px] w-[8px] rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-gradient-to-t from-[#ff982e] via-[#ffd978] to-[#fffbeb] shadow-[0_0_12px_5px_rgba(255,180,70,0.45)]" />
      )}
      <span className="h-[12px] w-[40px] rounded-b-[20px] bg-gradient-to-b from-[#e0895c] to-[#b55a34] shadow-[0_2px_4px_rgba(120,65,30,0.25)]" />
    </span>
  );
}

export function RsvpChapter() {
  const [name, setName] = useState("");
  const [attending, setAttending] = useState(true);
  const [guests, setGuests] = useState(2);
  const [events, setEvents] = useState<string[]>(() => CELEBRATIONS.map((c) => c.id));
  const [meal, setMeal] = useState<string>(MEAL_CHOICES[0]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [hold, setHold] = useState(0);
  const nameRef = useRef<HTMLInputElement>(null);
  const holdRef = useRef<{ start: number; raf: number } | null>(null);

  useEffect(() => {
    const g = new URLSearchParams(window.location.search).get("guest");
    if (g) setName((cur) => (cur ? cur : g.slice(0, 80)));
  }, []);

  const submit = useCallback(async () => {
    if (status.kind === "sending") return;
    if (!name.trim()) {
      setStatus({ kind: "error", message: "Please write your name on the patrika first." });
      nameRef.current?.focus();
      return;
    }
    setStatus({ kind: "sending", message: "Sealing your reply…" });
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          attending,
          guests: attending ? guests : 0,
          events: attending ? events : [],
          meal: attending ? meal : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "We could not save your reply.");
      setStatus({ kind: "done", message: data.message });
      templeAudio.seal();
    } catch (e) {
      setStatus({ kind: "error", message: `${(e as Error).message} Please try again.` });
    }
  }, [name, attending, guests, events, meal, status.kind]);

  const cancelHold = () => {
    if (holdRef.current) cancelAnimationFrame(holdRef.current.raf);
    holdRef.current = null;
    setHold(0);
  };
  const startHold = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (!name.trim()) {
      setStatus({ kind: "error", message: "Please write your name on the patrika first." });
      nameRef.current?.focus();
      return;
    }
    if (status.kind === "sending") return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const start = performance.now();
    const tick = () => {
      const k = Math.min(1, (performance.now() - start) / 1100);
      setHold(k);
      if (k >= 1) {
        holdRef.current = null;
        setHold(0);
        submit();
        return;
      }
      holdRef.current = { start, raf: requestAnimationFrame(tick) };
    };
    holdRef.current = { start, raf: requestAnimationFrame(tick) };
  };

  const done = status.kind === "done";
  return (
    <Chapter id="rsvp">
      <div className="flex h-full items-center justify-center px-3 py-16">
        <form
          className="paper reveal pointer-events-auto relative w-full max-w-[680px] rounded-[12px] px-4 pb-5 pt-5 text-center sm:px-10 sm:pb-6"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          aria-describedby="rsvp-status"
        >
          <h2 className="font-display text-[clamp(44px,5vw,66px)] leading-none text-maroon">Your Reply</h2>
          {done ? (
            <div className="py-10">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[radial-gradient(circle_at_40%_35%,#f29f85,#d65848)] font-caps text-2xl text-[#fffaf2] shadow-[0_0_26px_rgba(220,108,84,0.35)]">
                {COUPLE.monogramShort}
              </div>
              <p className="mt-6 font-display text-2xl italic text-ink">{status.message}</p>
              <button type="button" onClick={() => setStatus({ kind: "idle" })} className="mt-6 caps-label text-[11px] text-maroon underline-offset-4 hover:underline">
                Change my reply
              </button>
            </div>
          ) : (
            <>
              <label className="relative mx-auto mt-4 block max-w-[400px]">
                <span className="sr-only">Your name</span>
                <input
                  ref={nameRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  maxLength={80}
                  required
                  className="w-full rounded-[40px] border border-[#c8964e] bg-gradient-to-b from-[#fffdf8] via-[#fcf2de] to-[#f4dfb6] px-8 py-2.5 text-center font-display text-[24px] text-ink shadow-[0_6px_14px_rgba(140,90,40,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] placeholder:text-ink/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                />
              </label>
              <fieldset className="mt-5">
                <legend className="sr-only">Will you attend?</legend>
                <div className="flex justify-center gap-3">
                  {[
                    [true, "Joyfully attend"],
                    [false, "Regretfully miss"],
                  ].map(([v, l]) => (
                    <button
                      key={String(v)}
                      type="button"
                      aria-pressed={attending === v}
                      onClick={() => setAttending(v as boolean)}
                      className="btn-dark w-[46%] max-w-[214px] py-3 text-[16px]"
                    >
                      {l as string}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset disabled={!attending} className={`transition-opacity ${attending ? "" : "opacity-35"}`}>
                <legend className="mx-auto mt-5 flex items-center justify-center gap-3 caps-label text-[11px] text-maroon sm:text-[13px]">
                  <span aria-hidden className="h-px w-10 bg-gold/45" />A panati for each guest
                  <span aria-hidden className="h-px w-10 bg-gold/45" />
                </legend>
                <div role="radiogroup" aria-label="Number of guests" className="mt-1 flex justify-between border-b border-gold/30 px-1">
                  {Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((k) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={guests === k}
                      aria-label={`${k} ${k === 1 ? "guest" : "guests"}`}
                      onClick={() => setGuests(k)}
                      className="flex flex-col items-center pb-1"
                    >
                      <Diya lit={attending && k <= guests} />
                      <span className={`mt-1 min-w-5 px-1 text-[14px] font-semibold ${guests === k ? "rounded-[3px] border border-maroon bg-[#fce8be] text-maroon" : "text-ink/80"}`}>{k}</span>
                    </button>
                  ))}
                </div>
                <p className="mx-auto mt-5 flex items-center justify-center gap-3 caps-label text-[11px] text-maroon sm:text-[13px]" id="ev-label">
                  <span aria-hidden className="h-px w-10 bg-gold/45" />
                  Celebrations to attend
                  <span aria-hidden className="h-px w-10 bg-gold/45" />
                </p>
                <div className="mt-2 grid grid-cols-5 gap-1" role="group" aria-labelledby="ev-label">
                  {CELEBRATIONS.map((c, i) => {
                    const on = events.includes(c.id);
                    return (
                      <label key={c.id} className="flex cursor-pointer flex-col items-center gap-1">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={on}
                          onChange={() => setEvents((cur) => (on ? cur.filter((x) => x !== c.id) : [...cur, c.id]))}
                        />
                        <span
                          aria-hidden
                          className={`relative h-6 w-14 rounded-[50%] bg-gradient-to-b from-[#fffdf7] to-[#ecd8b4] shadow-[0_2px_6px_rgba(120,80,40,0.22)] transition peer-focus-visible:ring-2 peer-focus-visible:ring-gold ${on ? "" : "opacity-40 grayscale"}`}
                        >
                          {PLATE_COLORS[i].map((col, k) => (
                            <span key={k} className="absolute top-[5px] h-[9px] w-[11px] rounded-full" style={{ left: 12 + k * 10, background: col }} />
                          ))}
                        </span>
                        <span className={`text-[12px] font-semibold leading-tight sm:text-[14px] ${on ? "text-ink underline decoration-maroon/50 underline-offset-4" : "text-ink/45 line-through"}`}>
                          {c.title}
                        </span>
                      </label>
                    );
                  })}
                </div>
                <p className="mx-auto mt-4 flex items-center justify-center gap-3 caps-label text-[11px] text-maroon sm:text-[13px]" id="meal-label">
                  <span aria-hidden className="h-px w-10 bg-gold/45" />
                  At the Pangat
                  <span aria-hidden className="h-px w-10 bg-gold/45" />
                </p>
                <div role="radiogroup" aria-labelledby="meal-label" className="mt-2 flex flex-wrap justify-center gap-2">
                  {MEAL_CHOICES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={meal === m}
                      onClick={() => setMeal(m)}
                      className={`rounded-[4px] border px-4 py-2.5 text-[15px] font-semibold transition ${meal === m ? "border-maroon/70 bg-gradient-to-b from-[#fce7b6] to-[#f0ca7c] text-ink" : "border-gold/35 bg-white/60 text-ink/85 hover:border-gold/70"}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="mt-5 flex items-center justify-center gap-4">
                <button
                  type="submit"
                  onPointerDown={startHold}
                  onPointerUp={cancelHold}
                  onPointerCancel={cancelHold}
                  onPointerLeave={() => holdRef.current && cancelHold()}
                  onClick={(e) => {
                    // Pointer users seal by holding; keyboard activation (detail 0) submits directly.
                    if (e.detail !== 0) e.preventDefault();
                  }}
                  disabled={status.kind === "sending"}
                  aria-label="Seal your reply. Hold, or press Enter."
                  className="relative h-[66px] w-[66px] rounded-full"
                >
                  <svg aria-hidden viewBox="0 0 66 66" className="absolute inset-0 -rotate-90">
                    <circle cx="33" cy="33" r="31" fill="none" stroke="rgba(184,115,36,0.28)" strokeWidth="2" />
                    <circle cx="33" cy="33" r="31" fill="none" stroke="#b87324" strokeWidth="3" strokeDasharray={`${hold * 194.8} 400`} />
                  </svg>
                  <span
                    aria-hidden
                    className="absolute inset-[6px] flex items-center justify-center rounded-full bg-[radial-gradient(circle_at_40%_35%,#f29f85,#d65848)] font-caps text-[15px] text-[#fffaf2] shadow-[inset_0_-3px_6px_rgba(120,30,20,0.25),0_4px_10px_rgba(140,70,40,0.25)]"
                    style={{ transform: `scale(${1 - hold * 0.08})` }}
                  >
                    {COUPLE.monogramShort}
                  </span>
                </button>
                <span className="border-b border-gold/45 pb-0.5 text-[17px] font-semibold text-ink">
                  {status.kind === "sending" ? "Sealing…" : "Hold to seal your reply"}
                </span>
              </div>
            </>
          )}
          <p id="rsvp-status" role="status" className={`mt-3 min-h-5 text-sm ${status.kind === "error" ? "text-[#b83227]" : "text-ink/80"}`}>
            {status.kind === "error" || status.kind === "sending" ? status.message : ""}
          </p>
        </form>
      </div>
    </Chapter>
  );
}

/* ---------- Shower Akshata & Blessings ---------- */

export function BlessingsChapter() {
  const count = rituals.use((s) => s.blessingCount);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch("/api/blessings")
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.count === "number") rituals.set((s) => ({ blessingCount: Math.max(s.blessingCount, d.count) }));
        if (Array.isArray(d.lamps)) rituals.set({ blessingLamps: d.lamps });
      })
      .catch(() => {});
    // Batch shower gestures into one request every couple of seconds.
    const t = setInterval(async () => {
      const n = takePendingShowers();
      if (!n) return;
      try {
        const r = await fetch("/api/blessings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ increment: n }),
        });
        const d = await r.json();
        if (typeof d.count === "number") rituals.set((s) => ({ blessingCount: Math.max(s.blessingCount, d.count) }));
      } catch {}
    }, 2000);
    return () => clearInterval(t);
  }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = text.trim();
    if (!msg || sending) return;
    setSending(true);
    setStatus("Floating your panati…");
    const tempId = `local-${Date.now()}`;
    rituals.set((s) => ({ blessingLamps: [...s.blessingLamps, { id: tempId, text: msg }] }));
    try {
      const r = await fetch("/api/blessings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      if (typeof d.count === "number") rituals.set((s) => ({ blessingCount: Math.max(s.blessingCount, d.count) }));
      setText("");
      setStatus("Your blessing is floating on the pushkarni.");
      templeAudio.spark();
    } catch {
      rituals.set((s) => ({ blessingLamps: s.blessingLamps.filter((l) => l.id !== tempId) }));
      setStatus("The panati did not reach the water. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Chapter id="blessings">
      <div className="flex h-full flex-col items-center justify-between px-4 pb-[3svh] pt-[8svh] text-center">
        <div className="reveal rounded-2xl border border-gold/30 bg-ivory/86 px-7 py-3 backdrop-blur-sm shadow-sm">
          <p className="caps-label text-[11px] text-maroon sm:text-[13px]">Shubh Akshata</p>
          <p className="mt-1 font-display text-[clamp(28px,2.8vw,40px)] text-ink">
            <span className="tabular-nums">{count.toLocaleString("en-IN")}</span> <span className="italic">blessings showered</span>
          </p>
          <p className="mt-1 caps-label text-[10px] text-maroon-2 sm:text-[12px]">
            Click or drag anywhere to shower haldi-kumkum akshata &amp; petals
          </p>
          <KeyHint onClick={() => { shower(); rituals.set((s) => ({ showerTick: s.showerTick + 1 })); templeAudio.rice(); }}>
            Shower akshata and petals
          </KeyHint>
        </div>
        <div className="w-full max-w-[700px]">
          <form onSubmit={send} className="reveal pointer-events-auto flex gap-3">
            <label className="flex-1">
              <span className="sr-only">Your blessing</span>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={220}
                placeholder="Write a blessing, and it becomes a diya on the water"
                className="w-full rounded-[4px] border border-gold/45 bg-[#fffaf0]/92 px-4 py-3.5 font-display text-[19px] italic text-ink shadow-sm placeholder:text-ink/55 focus:border-maroon focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={!text.trim() || sending}
              className="btn-gold whitespace-nowrap px-5 caps-label text-[11px] disabled:opacity-50 sm:px-7"
            >
              Float a diya
            </button>
          </form>
          <p role="status" className="mt-2 min-h-5 text-sm text-ink/85 glow-text-soft">
            {status}
          </p>
        </div>
      </div>
    </Chapter>
  );
}
