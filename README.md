# Wedding Invitation: Aarav & Sayali (3D Maharashtrian Showcase)

An interactive 3D scroll-driven wedding invitation built as a sunlit walk through **Parvati Wada Mandapam, Pune** for **Aarav & Sayali** (Sunday, 21 February 2027). Guests begin among floating *akash diwe* in a clear morning sky, pass beneath the Peshwa *Mahadwar* and mango-leaf *toran*, trace a colored *Sanskar Bharti Rangoli*, walk through the stone *Sabhamandap*, view the *Shree Ganesh Ji* sanctum and silk family *patrikas*, explore celebration cards, serve a traditional *Keleache Paan Pangat*, submit their RSVP, and float *panatis* on the sunken *Pushkarni* water tank.

**Live Demo:** https://vikram-nila-wedding-showcase.vercel.app

![Akash Diwe floating in the morning sky above Aarav & Sayali's invitation title](docs/screenshots/hero-akash-diwe.png)

## Highlights

- **Single Persistent 3D World:** Built with React Three Fiber (`@react-three/fiber`), `@react-three/drei`, Three.js, and postprocessing (`Bloom`, `Vignette`, `ACES_FILMIC` tone mapping).
- **Smooth Scroll Camera Rail:** Coordinated with Lenis and GSAP across 15 chapters with forward/backward scrolling, side navigation dots, keyboard access, and chapter pre-warming (`gl.initTexture` + `gl.compileAsync`).
- **Maharashtrian Cultural Architecture & Art:** Procedural Peshwa *Mahadwar* with 5-bay *Nagarkhana* arcade, *Maratha-Nagara Shikhara* with *Urushringas* and *Bhagwa Dhwaj*, *Deepmal*, *Tulsi Vrindavan*, *Sabhamandap* murals, golden *Makhar* housing *Shree Ganesh Ji*, *Surudar Khamb* colonnades, and brass *Samai* lamps.
- **Interactive Rituals & Functional APIs:**
  - Pointer and keyboard tracing for the *Sanskar Bharti Rangoli*
  - Interactive *Lagna Patrika* leaves and draggable silk family *patrikas*
  - Swingable *Our Story* photo frames and 5-wick *Shubh Lagna* brass *Samai* lighting
  - Flippable ritual cards (*Sakharpuda*, *Halad*, *Seemant Poojan*, *Shubh Lagna*, *Pangat & Sohala*) and Google Calendar / `.ics` export
  - Interactive miniature *Parvati Wada* diorama, multi-course *Keleache Paan Pangat*, hold-to-seal RSVP (`/api/rsvp`), and live *Pushkarni* floating *diya* blessings (`/api/blessings`)

## Chapter Walkthrough

| Chapter | Title | Scene & Interaction |
| --- | --- | --- |
| 1 | **Akash Diwe** | Floating paper sky lanterns in a bright daytime sky |
| 2 | **The Mahadwar** | Peshwa gateway, *Deepmals*, compound walls, and flowering trees |
| 3 | **The Shikhara** | Camera ascent past the tiered spire and *Bhagwa Dhwaj* |
| 4 | **The Rangoli** | Interactive *Sanskar Bharti Rangoli* and lit center *Panati Diya* |
| 5 | **Sabhamandap** | Timber-beamed pillared hall with sunbeams and wall murals |
| 6 | **Lagna Patrika** | Ceremonial wooden lectern with haldi-kumkum invitation leaves |
| 7 | **The Two Families** | *Shree Ganesh Ji* sanctum framed by draggable silk family *patrikas* |
| 8 | **Our Story** | Hanging brass photo frames strung along a marigold-mogra garland |
| 9 | **Shubh Lagna** | 5-wick brass *Samai* lamp unlocking date medallions & countdown |
| 10 | **The Celebrations** | Courtyard cards for all five Maharashtrian wedding functions |
| 11 | **The Venue** | Rotatable 3D miniature *Parvati Wada* diorama and directions |
| 12 | **The Pangat** | Interactive banana-leaf feast (*Keleache Paan*) served dish by dish |
| 13 | **Your Reply** | Hold-to-seal RSVP form for guest count, events, and meal preference |
| 14 | **Shower Akshata** | Sunken *Pushkarni* water tank with *akshata* shower & floating *diyas* |
| 15 | **Deepotsav** | Courtyard finale illuminated by a wave of *panati* lamps |

## Screenshots

### The Mahadwar
![Peshwa Mahadwar entrance with Shikhara, Bhagwa Dhwaj, Deepmals, and courtyard trees](docs/screenshots/mahadwar.png)

### The Sanskar Bharti Rangoli
![Colored Sanskar Bharti Rangoli with lit center diya at the Sabhamandap threshold](docs/screenshots/rangoli.png)

### Sabhamandap
![Pillared hall interior with timber ceiling beams, murals, and golden Makhar shrine](docs/screenshots/sabhamandap.png)

### Lagna Patrika
![Wooden lectern displaying the Lagna Patrika invitation leaves inside the hall](docs/screenshots/lagna-patrika.png)

### The Two Families
![Shree Ganesh Ji inside the golden Makhar sanctum flanked by silk family patrika rods](docs/screenshots/two-families-ganesh.png)

### Our Story
![Brass-framed story photographs suspended beneath a marigold and mogra garland](docs/screenshots/our-story.png)

### Courtyard Deepmal & Miniature Wada Diorama
![Courtyard Deepmal tower and interactive miniature Parvati Wada diorama](docs/screenshots/deepmal-venue.png)

### Pushkarni Tank & Shower Akshata
![Blessing shrine overlooking the sunken sapphire-teal Pushkarni water tank and floating diyas](docs/screenshots/pushkarni-blessings.png)

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **3D & Motion:** Three.js, React Three Fiber, `@react-three/drei`, `@react-three/postprocessing`, Lenis, GSAP
- **Styling & Icons:** Tailwind CSS v4, `lucide-react`
- **APIs & Export:** Next.js Route Handlers (`/api/rsvp`, `/api/blessings` with `/tmp` persistence support on serverless), procedural `.ics` calendar generation, Web Audio chimes (`src/lib/audio.ts`)

## Project Structure

```text
├── docs/screenshots/          # Verified rendered chapter previews for documentation
├── public/images/
│   ├── maharashtrian/         # Ritual and story photography assets
│   └── temple/                # Shree Ganesh Ji shrine art and Sabhamandap mural
├── src/
│   ├── app/
│   │   ├── api/blessings/     # Blessings counter and floating diya message API
│   │   ├── api/rsvp/          # RSVP submission API
│   │   ├── fonts.ts           # Display, caps, and sans font configuration
│   │   ├── globals.css        # Theme tokens, typography, and light UI styles
│   │   ├── layout.tsx         # Metadata and root layout
│   │   └── page.tsx           # Main entry point
│   ├── components/
│   │   ├── three/             # World canvas, sky, Mahadwar, props, textures, scenes
│   │   └── ui/                # Chapter overlays, chrome navigation, interactive panels
│   ├── data/wedding.ts        # Couple, family scrolls, story, rituals, venue & feast data
│   └── lib/                   # Chapter timing, scroll math, ritual store, audio, calendar
└── .vercelignore              # Excludes unused media and docs from Vercel uploads
```

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

### Production Build

```bash
npm run build
npm run start
```
