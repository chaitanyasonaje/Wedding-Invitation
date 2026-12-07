import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import os from "os";
import path from "path";

interface Lamp {
  id: string;
  text: string;
  createdAt: string;
}

interface Store {
  count: number;
  lamps: Lamp[];
}

// Local JSON store for development; use writable temp storage on Vercel serverless.
const DATA_DIR = process.env.VERCEL ? path.join(os.tmpdir(), "wedding-data") : path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "blessings.json");
const SEED: Store = { count: 2190, lamps: [] };

async function read(): Promise<Store> {
  try {
    const s = JSON.parse(await fs.readFile(DATA_FILE, "utf8")) as Store;
    return { count: Number(s.count) || 0, lamps: Array.isArray(s.lamps) ? s.lamps : [] };
  } catch {
    return { ...SEED };
  }
}

async function write(s: Store) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(s, null, 2), "utf8");
}

/** Public view: the shared count and recent lamps, with no author details. */
const publicView = (s: Store) => ({
  count: s.count,
  lamps: s.lamps.slice(-60).map(({ id, text }) => ({ id, text })),
});

export async function GET() {
  return NextResponse.json(publicView(await read()));
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  const s = await read();
  const increment = Math.max(0, Math.min(200, Math.floor(Number(body.increment) || 0)));
  s.count += increment;
  const text = typeof body.message === "string" ? body.message.replace(/\s+/g, " ").trim().slice(0, 220) : "";
  if (text) {
    s.lamps.push({ id: crypto.randomUUID(), text, createdAt: new Date().toISOString() });
    s.lamps = s.lamps.slice(-500);
    s.count += 1;
  }
  if (!increment && !text) return NextResponse.json({ error: "Nothing to add." }, { status: 400 });
  try {
    await write(s);
  } catch {
    return NextResponse.json({ error: "Could not save the blessing." }, { status: 500 });
  }
  return NextResponse.json(publicView(s));
}
