// Sample Maharashtrian wedding invitation content. Replace with approved family details before sending.

export interface StoryMoment {
  id: string;
  place: string;
  year: string;
  title: string;
  copy: string;
  image: string;
  alt: string;
}

export interface Celebration {
  id: string;
  title: string;
  meaning: string;
  day: string;
  time: string;
  venue: string;
  dressCode: string;
  image: string;
  swatches: { name: string; hex: string }[];
  tint: string;
}

export type DishKind = "salt" | "heap" | "vadai" | "appalam" | "rice" | "bowl";

export interface Dish {
  id: string;
  name: string;
  description: string;
  kind: DishKind;
  color: string;
  accent?: string;
  /** Position on the leaf in leaf-local units (x along the leaf, z across it). */
  at: [number, number];
  size: number;
}

export const COUPLE = {
  groom: "Aarav",
  bride: "Sayali",
  groomFull: "Chi. Aarav",
  groomSurname: "Deshmukh",
  brideFull: "Chi. Sou. Sayali",
  brideSurname: "Kulkarni",
  monogram: "A & S",
  monogramShort: "AS",
  city: "Pune",
  dateLong: "21 February 2027",
  weekday: "Sunday",
};

export const FAMILIES = [
  {
    side: "The Groom’s Family",
    name: "Chi. Aarav",
    surname: "Deshmukh",
    relation: "Son of",
    parents: ["Shri. Milind Deshmukh", "& Sou. Pratibha Deshmukh"],
    grandRelation: "Grandson of",
    grandparents: ["Late Shri. Narayan Deshmukh", "& Smt. Vasudha Deshmukh"],
  },
  {
    side: "The Bride’s Family",
    name: "Chi. Sou. Sayali",
    surname: "Kulkarni",
    relation: "Daughter of",
    parents: ["Shri. Hemant Kulkarni", "& Sou. Anjali Kulkarni"],
    grandRelation: "Granddaughter of",
    grandparents: ["Shri. Prabhakar Kulkarni", "& Smt. Sunanda Kulkarni"],
  },
] as const;

export const OLAI_LEAVES = [
  ["|| Shree Ganeshaya Namah ||", "With the blessings of our elders"],
  ["the Deshmukh and Kulkarni families", "cordially invite you"],
  ["to the Shubh Vivah of", "Chi. Aarav & Chi. Sou. Sayali"],
  ["on Sunday, 21 February 2027", "at the auspicious Goraj Muhurat, 10:42 am"],
  ["at Parvati Wada Mandapam", "Tilak Road, Pune"],
];

export const MUHURTHAM = {
  title: "Aarav & Sayali: Shubh Lagna",
  // 21 February 2027, 10:42-12:15 Asia/Kolkata (UTC+05:30)
  startISO: "2027-02-21T10:42:00+05:30",
  endISO: "2027-02-21T12:15:00+05:30",
  timezone: "Asia/Kolkata",
  location: "Parvati Wada Mandapam, 42 Tilak Road, Near Sarasbaug, Pune, Maharashtra 411030",
  description:
    "The Shubh Lagna of Chi. Aarav and Chi. Sou. Sayali. Please arrive by 10:00 am for Seemant Poojan and Mangalashtak. Traditional Maharashtrian Pangat follows the ceremony.",
  medallions: [
    { label: "Day", value: "Sun", sub: "Sunday" },
    { label: "Date", value: "21", sub: "Twenty-First" },
    { label: "Month", value: "Feb", sub: "Magh Purnima" },
    { label: "Year", value: "2027", sub: "Shaka 1948" },
    { label: "Lagna", value: "10:42", sub: "Morning Muhurat" },
  ],
};

export const STORY: StoryMoment[] = [
  {
    id: "book",
    place: "Pune",
    year: "2019",
    title: "A shared cutting chai",
    copy: "At a monsoon bookstall on Fergusson College Road, both reached for the same Marathi poetry collection.",
    image: "/images/maharashtrian/story-1.jpg",
    alt: "The couple laughing over an old book outside a bookshop in the rain.",
  },
  {
    id: "shore",
    place: "Alibaug",
    year: "2022",
    title: "Mornings by the Konkan coast",
    copy: "Early drives through mango groves to watch the morning tide roll in along Nagaon beach.",
    image: "/images/maharashtrian/story-2.jpg",
    alt: "The couple walking beside carved stonework near the sea at dawn.",
  },
  {
    id: "question",
    place: "Mahabaleshwar",
    year: "2025",
    title: "Above the Sahyadri mist",
    copy: "At Arthur’s Seat as the valley cleared at sunrise, he asked. She smiled yes before he finished.",
    image: "/images/maharashtrian/story-3.jpg",
    alt: "The couple in traditional silk, smiling beneath flower garlands at the family home.",
  },
  {
    id: "together",
    place: "Pune",
    year: "2027",
    title: "Antarpat & beyond",
    copy: "Now both families gather beneath the mango-leaf toran, and we would love you beside us.",
    image: "/images/maharashtrian/story-4.jpg",
    alt: "The couple walking hand in hand through a lamp-lit pillared courtyard.",
  },
];

export const CELEBRATIONS: Celebration[] = [
  {
    id: "sakharpuda",
    title: "Sakharpuda",
    meaning: "The formal betrothal: families exchange sugar, coconut, pedhe and Paithani blessings.",
    day: "Friday, 19 February",
    time: "5:30 PM",
    venue: "Kulkarni Wada, Prabhat Road, Pune",
    dressCode: "Pastel Paithani, peach silk & ivory kurta",
    image: "/images/maharashtrian/sakharpuda.jpg",
    swatches: [
      { name: "Blush rose", hex: "#E8B4B8" },
      { name: "Champagne", hex: "#F0D8A8" },
      { name: "Jasmine", hex: "#FAF4E8" },
    ],
    tint: "#E8B4B8",
  },
  {
    id: "halad",
    title: "Halad",
    meaning: "Amba halad, mango leaves, laughter and traditional dholki songs with both families.",
    day: "Saturday, 20 February",
    time: "10:30 AM",
    venue: "Tulshi Courtyard, Parvati Wada, Pune",
    dressCode: "Haldi yellow, buttercream & cotton",
    image: "/images/maharashtrian/halad.jpg",
    swatches: [
      { name: "Amba halad", hex: "#F4C95D" },
      { name: "Marigold", hex: "#F7A652" },
      { name: "Mango leaf", hex: "#A3C48C" },
    ],
    tint: "#F4C95D",
  },
  {
    id: "seemant-poojan",
    title: "Seemant Poojan",
    meaning: "Welcoming the groom’s family at the wada gate with aarti, mundavalya and tutari fanfare.",
    day: "Saturday, 20 February",
    time: "6:30 PM",
    venue: "From the Mahadwar to the Sabhamandap",
    dressCode: "Soft saffron, peach & crisp cream",
    image: "/images/maharashtrian/seemant-poojan.jpg",
    swatches: [
      { name: "Kesari peach", hex: "#F2A97E" },
      { name: "Moti pearl", hex: "#FBF7EE" },
      { name: "Warm brass", hex: "#DFBE78" },
    ],
    tint: "#F2A97E",
  },
  {
    id: "shubh-lagna",
    title: "Shubh Lagna",
    meaning: "Chanting of Mangalashtak, lowering the antarpat and seven sacred steps of Saptapadi.",
    day: "Sunday, 21 February",
    time: "10:42 AM",
    venue: "Sabhamandap, Parvati Wada Mandapam",
    dressCode: "Navvari Paithani, dhoti & Puneri pheta",
    image: "/images/maharashtrian/shubh-lagna.jpg",
    swatches: [
      { name: "Kesar saffron", hex: "#F4B472" },
      { name: "Haldi gold", hex: "#F0CE74" },
      { name: "Sandstone", hex: "#E5D3B8" },
    ],
    tint: "#F4B472",
  },
  {
    id: "pangat-sohala",
    title: "Pangat & Sohala",
    meaning: "A festive evening of abhang melodies, heartfelt blessings and warm hospitality.",
    day: "Sunday, 21 February",
    time: "6:30 PM",
    venue: "Pushkarni Lawn, Parvati Wada Mandapam",
    dressCode: "Pastel mint, lilac & champagne silk",
    image: "/images/maharashtrian/pangat-sohala.jpg",
    swatches: [
      { name: "Pistachio mint", hex: "#B7D9C9" },
      { name: "Soft lilac", hex: "#D2C4E8" },
      { name: "Antique gold", hex: "#E8CE8E" },
    ],
    tint: "#D2C4E8",
  },
];

export const VENUE = {
  name: "Parvati Wada Mandapam",
  address: "42 Tilak Road, Near Sarasbaug, Pune, Maharashtra 411030",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Tilak+Road+Sarasbaug+Pune+411030",
  // Sample contact. Replace with the approved family number.
  phone: "+919876543210",
  whatsappUrl: "https://wa.me/919876543210?text=Namaskar!%20A%20question%20about%20Aarav%20%26%20Sayali%27s%20wedding",
  contactNote: "Questions? Contact Rohan (brother of the groom).",
  travel: [
    "Pune International Airport (PNQ) is 12 km away, about 30 minutes by cab.",
    "Pune Junction railway station is 4 km from Parvati Wada Mandapam.",
    "Guest rooms are reserved near Deccan Gymkhana & Tilak Road until 25 January.",
    "Valet parking is available at the Sarasbaug gate; shuttles run from partner hotels.",
  ],
};

// Positions are on a 3.6 × 1.7 leaf: x runs from the tip (left, −) to the base (right, +).
export const FEAST: Dish[] = [
  { id: "meeth", name: "Meeth & Limbu", description: "A pinch of salt and fresh lemon, served at the top left first.", kind: "salt", color: "#faf7f0", at: [-1.32, -0.42], size: 0.07 },
  { id: "chutney", name: "Khamang Chutney", description: "Fresh coconut, roasted peanut and green chilli chutney.", kind: "heap", color: "#d45c38", at: [-0.98, -0.6], size: 0.1 },
  { id: "koshimbir", name: "Kakdi Koshimbir", description: "Cool cucumber and crushed peanut salad with mustard tempering.", kind: "heap", color: "#98c470", accent: "#f6f2e2", at: [-0.62, -0.62], size: 0.16 },
  { id: "batata", name: "Batata Bhaji", description: "Turmeric-golden potatoes tempered with curry leaves and hing.", kind: "heap", color: "#ebd068", at: [-0.18, -0.62], size: 0.16 },
  { id: "vadi", name: "Kothimbir Vadi", description: "Crisp coriander-gram flour squares speckled with sesame.", kind: "vadai", color: "#c98b3e", at: [-1.0, 0.18], size: 0.15 },
  { id: "kurdai", name: "Kurdai & Papad", description: "Sun-dried lacy wheat kurdai, light and crisp.", kind: "appalam", color: "#f6ebd0", at: [-0.42, 0.22], size: 0.27 },
  { id: "bhaat", name: "Masale Bhaat & Varan-Toop", description: "Fragrant spiced rice with comforting varan and pure ghee.", kind: "rice", color: "#f7f3e8", accent: "#e8b246", at: [0.42, 0.2], size: 0.4 },
  { id: "amti", name: "Katachi Amti", description: "Tangy-sweet festive chana broth simmered with goda masala.", kind: "heap", color: "#b8683a", accent: "#78a65a", at: [1.02, 0.14], size: 0.24 },
  { id: "vangi", name: "Bharli Vangi", description: "Baby brinjals stuffed with roasted coconut and sesame spice.", kind: "heap", color: "#9c5640", accent: "#e0704a", at: [1.3, -0.24], size: 0.18 },
  { id: "puranpoli", name: "Puran Poli & Toop", description: "Warm saffron-cardamom sweet flatbread glazed with ghee.", kind: "heap", color: "#f0b44c", at: [0.32, -0.58], size: 0.13 },
  { id: "basundi", name: "Kesar Basundi", description: "Slow-simmered saffron milk with pistachios, the last word.", kind: "bowl", color: "#f6ecd2", at: [0.9, -0.6], size: 0.15 },
];

export const MEAL_CHOICES = ["Traditional Pangat", "Jain", "Vegan", "No onion & garlic"] as const;
export const MAX_GUESTS = 8;

export const CREDITS = [
  "Placeholder photographs and editorial ritual images were generated for this sample Maharashtrian invitation.",
  "The wada mandapam, rangoli, samai lamps and feast are rendered procedurally in Three.js.",
];
