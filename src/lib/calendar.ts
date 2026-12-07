import { MUHURTHAM } from "@/data/wedding";

const toUtcStamp = (iso: string) =>
  new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function googleCalendarUrl() {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: MUHURTHAM.title,
    dates: `${toUtcStamp(MUHURTHAM.startISO)}/${toUtcStamp(MUHURTHAM.endISO)}`,
    details: MUHURTHAM.description,
    location: MUHURTHAM.location,
    ctz: MUHURTHAM.timezone,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function downloadIcs() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aarav and Sayali//Wedding//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:shubh-lagna-20270221@aarav-sayali`,
    `DTSTAMP:${toUtcStamp(new Date().toISOString())}`,
    `DTSTART:${toUtcStamp(MUHURTHAM.startISO)}`,
    `DTEND:${toUtcStamp(MUHURTHAM.endISO)}`,
    `SUMMARY:${esc(MUHURTHAM.title)}`,
    `DESCRIPTION:${esc(MUHURTHAM.description)}`,
    `LOCATION:${esc(MUHURTHAM.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "aarav-sayali-shubh-lagna.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function remaining(now = Date.now()) {
  const ms = Math.max(0, new Date(MUHURTHAM.startISO).getTime() - now);
  const s = Math.floor(ms / 1000);
  return {
    done: ms === 0,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}
