export interface Chapter {
  id: string;
  title: string;
  /** Section height in viewport heights. The last 1 vh is the hand-off to the next chapter. */
  vh: number;
  /** Show a dot for this chapter in the side rail. */
  rail: boolean;
}

export const CHAPTERS: Chapter[] = [
  { id: "opening", title: "Akash Diwe", vh: 2.2, rail: true },
  { id: "gopuram", title: "The Mahadwar", vh: 2.2, rail: true },
  { id: "ascent", title: "The Shikhara", vh: 2.6, rail: false },
  { id: "threshold", title: "The Rangoli", vh: 2.4, rail: true },
  { id: "hall", title: "Sabhamandap", vh: 2.2, rail: true },
  { id: "olai", title: "Lagna Patrika", vh: 2.6, rail: false },
  { id: "families", title: "The Two Families", vh: 2.4, rail: true },
  { id: "story", title: "Our Story", vh: 4.4, rail: true },
  { id: "muhurtham", title: "Shubh Lagna", vh: 2.8, rail: true },
  { id: "celebrations", title: "The Celebrations", vh: 2.2, rail: true },
  { id: "venue", title: "The Venue", vh: 2.2, rail: true },
  { id: "feast", title: "The Pangat", vh: 2.2, rail: true },
  { id: "rsvp", title: "Your Reply", vh: 2.4, rail: true },
  { id: "blessings", title: "Shower Akshata", vh: 2.2, rail: true },
  { id: "finale", title: "Deepotsav", vh: 2.4, rail: true },
];

export const chapterIndex = (id: string) => CHAPTERS.findIndex((c) => c.id === id);
