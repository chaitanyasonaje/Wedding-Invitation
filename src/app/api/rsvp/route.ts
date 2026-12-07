import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { CELEBRATIONS, MAX_GUESTS, MEAL_CHOICES } from "@/data/wedding";

interface RsvpRecord {
  id: string;
  name: string;
  attending: boolean;
  guests: number;
  events: string[];
  meal: string | null;
  createdAt: string;
}

// Local JSON store for development; use writable temp storage on Vercel serverless.
const DATA_DIR = process.env.VERCEL ? path.join(os.tmpdir(), "wedding-data") : path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "rsvps.json");
const EVENT_IDS = new Set(CELEBRATIONS.map((c) => c.id));

async function readAll(): Promise<RsvpRecord[]> {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, "utf8")) as RsvpRecord[];
  } catch {
    return [];
  }
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "We could not read your reply." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  if (!name) return NextResponse.json({ error: "Please write your name on the plaque first." }, { status: 400 });

  const attending = body.attending === true;
  const guests = attending ? Math.round(Number(body.guests)) : 0;
  if (attending && !(guests >= 1 && guests <= MAX_GUESTS)) {
    return NextResponse.json({ error: `Please choose between 1 and ${MAX_GUESTS} guests.` }, { status: 400 });
  }
  const events = attending && Array.isArray(body.events) ? body.events.filter((e): e is string => typeof e === "string" && EVENT_IDS.has(e)) : [];
  const meal = attending && typeof body.meal === "string" && (MEAL_CHOICES as readonly string[]).includes(body.meal) ? body.meal : null;
  if (attending && !meal) return NextResponse.json({ error: "Please choose a meal preference." }, { status: 400 });

  const record: RsvpRecord = { id: crypto.randomUUID(), name, attending, guests, events, meal, createdAt: new Date().toISOString() };

  try {
    const all = await readAll();
    all.push(record);
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(all, null, 2), "utf8");
  } catch {
    return NextResponse.json({ error: "We could not save your reply." }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    message: attending
      ? `Thank you, ${name}. ${guests} ${guests === 1 ? "lamp is" : "lamps are"} lit for you.`
      : `Thank you, ${name}. We will miss you, and keep you in our blessings.`,
  });
}
