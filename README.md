# Evandri Ridho Hasmono — Portfolio

Personal portfolio of **Evandri Ridho Hasmono**, Software & Data Engineer. The site is designed as a SQL console: the hero types a query and "returns" my profile as a Postgres record, and the rest of the page walks through my experience, projects, skills, and credentials.

**Live:** [portopolio-tan.vercel.app](https://portopolio-tan.vercel.app)

![Portfolio hero: a SQL query returning the profile as a psql record](docs/preview.png)

## Sections

| Section | What it shows |
| --- | --- |
| **Hero** | Name, tagline, CV download, and a SQL console that types a query and returns role, current position, stack, and GPA |
| **About** | Summary from the CV, revealed word by word on scroll, plus quick facts |
| **Experience** | Timeline of internships at Mahkamah Konstitusi RI and PT Pelita Air Service, with a rail that draws as you scroll |
| **Projects** | Personal, academic, and bootcamp projects with model metrics that count up; a pinned horizontal gallery on desktop |
| **Skills** | Technical skills by category, as on the CV, and spoken languages |
| **Education & certifications** | Gunadarma University (GPA 3.85 / 4.00), certifications, and the thesis |
| **Contact** | Email (with copy-to-clipboard), GitHub, and LinkedIn |

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack), statically prerendered
- [React 19](https://react.dev) and TypeScript (strict)
- [Tailwind CSS v4](https://tailwindcss.com), configured CSS-first in `src/app/globals.css`
- [Framer Motion](https://motion.dev) for scroll-linked and interaction animations
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- [three.js](https://threejs.org) for the hero's 3D embedding field (loaded on demand, desktop with a mouse only)
- [lucide-react](https://lucide.dev) for UI icons, [react-icons](https://react-icons.github.io/react-icons/) for tech logos
- Fonts: Bricolage Grotesque and JetBrains Mono via `next/font`
- Deployed on [Vercel](https://vercel.com)

Animations respect `prefers-reduced-motion`: Framer Motion skips transform animations and Lenis turns smoothing off.

## Getting started

Requires Node.js 24 or newer.

```bash
git clone https://github.com/evandri30/Portopolio.git
cd Portopolio
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (must pass before shipping) |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Check that linked files (CV, thesis) exist in `public/`, every navbar link has its section, and the job shown as "currently" is current |
| `node scripts/portfolio-pdf.mjs` | Regenerate `Portfolio_Evandri_Ridho_Hasmono.pdf` from `src/data/` (needs Chrome; set `CHROME_PATH` if it lives elsewhere) |

## Project structure

```
src/
  app/
    layout.tsx             fonts, metadata, motion + smooth-scroll providers
    page.tsx               section order
    globals.css            design tokens (colors, fonts, easing)
    icon.svg, favicon.ico, apple-icon.tsx, opengraph-image.tsx
  components/
    sections/              Hero, About, Experience, Projects, Skills, Credentials, Contact
    layout/                Navbar, Footer, MotionProvider, SmoothScroll
    ui/                    Reveal, RiseText, SectionHeading, QueryLine, ScrollText, DecodeNumber, Marquee,
                           SpotlightPanel, EmbeddingField
  data/                    all site content (see below)
  lib/                     shared easing, section SQL queries, three.js hero scene
  types/index.ts           content types
public/cv/                 the downloadable CV
scripts/portfolio-pdf.mjs  prints src/data as the portfolio PDF
test/                      data checks (npm test)
```

## Editing content

All copy lives in typed files under `src/data/`. Components only render it, so updating the site rarely means touching a component.

| File | Content |
| --- | --- |
| `profile.ts` | Name, role, tagline, summary, hero query and its result, quick facts, socials, CV file |
| `experience.ts` | Work experience, education, certifications |
| `projects.ts` | Projects, including optional metrics and live link |
| `skills.ts` | Skill categories (with brand icons), spoken languages |
| `navigation.ts` | Navbar links; each `href` must match a section `id` |

The CV in `public/cv/CV_Evandri_Ridho_Hasmono.pdf` is the source of truth. When it changes, replace the PDF and re-sync the files in `src/data/` against it. After any change to `src/data/`, regenerate the portfolio PDF with `node scripts/portfolio-pdf.mjs`. Projects list personal, academic, and bootcamp work only; work done for an employer belongs in Experience.

## Deployment

The `main` branch deploys to Vercel automatically. `metadataBase` uses Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, so Open Graph images resolve to the production domain with no extra configuration.

## Contact

- Email: [evandriridhoh@gmail.com](mailto:evandriridhoh@gmail.com)
- LinkedIn: [linkedin.com/in/evandriridho](https://www.linkedin.com/in/evandriridho)
- GitHub: [github.com/evandri30](https://github.com/evandri30)
