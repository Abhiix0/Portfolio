# Portfolio

> A cinematic developer portfolio built with React, TypeScript, Framer Motion, and GSAP.

A personal portfolio designed as an experience rather than a static webpage.

The site blends storytelling, motion design, ambient audio, interactive cursor effects, and project showcases to create an immersive representation of my work, interests, and approach to building software.

---

## Preview

### Sections

* Hero Experience
* Manifesto
* Quote Showcase
* Featured Projects
* Contact

### Highlights

* Smooth scroll-driven animations
* Framer Motion interactions
* GSAP-powered section transitions
* Interactive custom cursor
* Ambient audio experience
* Responsive design
* Modern TypeScript architecture
* Accessibility-focused implementation

---

## Tech Stack

### Frontend

* React 18
* TypeScript
* Vite

### Animation

* Framer Motion
* GSAP
* ScrollTrigger

### Styling

* Tailwind CSS
* CSS Animations

### Tooling

* ESLint
* SWC
* TypeScript

---

## Featured Projects

* [Spawn](https://github.com/Abhiix0/Spawn) pairs Python project generation with inspection and diagnostics.
* [HAVOC](https://github.com/Abhiix0/Havoc) investigates controlled failures in isolated workloads on Windows.
* [RE:EXIST](https://github.com/Abhiix0/RE-EXIST) combines evidence about unmet needs and dormant software in one collaborative research project.

All three demonstrations use local illustrative data. Engineering notes link to the source.

## Verification

Use Node 24.13 and npm 11.6. Run the following from the checkout with Chrome installed. CI installs Playwright Chromium.

```sh
npm ci --no-audit --no-fund
npm run lint -- --max-warnings 0
npm run typecheck
npm run build
npm run test:e2e
git diff --check
```

Playwright serves the production bundle on port 4189. Check keyboard focus, reduced motion, audio, chapter controls and history. Compare desktop and phone crops after changes to the artwork.

The original portfolio artwork and ambient track live in `src/assets`. WebP derivatives were encoded at original dimensions with Pillow, RGB mode and quality 87. The original files remain picture fallbacks.

## Project Structure

```text
src/
├── assets/
├── components/
│   ├── HeroSection
│   ├── ManifestoSection
│   ├── QuoteSection
│   ├── ProjectsSection
│   ├── ContactSection
│   └── CustomCursor
├── data/
├── hooks/
├── pages/
└── lib/
```

---

## Running Locally

### Clone the repository

```bash
git clone https://github.com/Abhiix0/Portfolio.git
cd Portfolio
```

### Install dependencies

```bash
npm ci
```

### Start development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

---

## Design Philosophy

This portfolio was built around three ideas:

### Story Over Resume

Instead of presenting information as a list of achievements, the site focuses on narrative, personality, and intent.

### Motion With Purpose

Animations are used to guide attention, reinforce hierarchy, and create atmosphere rather than serve as decoration.

### Engineering Meets Design

The project combines frontend engineering practices with interactive design principles to create an experience that feels memorable while remaining performant and maintainable.

---

## Future Improvements

* Enhanced accessibility support
* Performance optimization pass
* Expanded project showcase
* Improved animation architecture
* Theme customization
* Content management integration

---

## Contact

**Abhinav Sai**

**LinkedIn**

```text
https://www.linkedin.com/in/abhiinavsaig
```

**GitHub**

```text
https://github.com/Abhiix0
```

**Email**

```text
abhinavsai039@gmail.com
```

---

<p align="center">
Built with curiosity, caffeine, and far too many animation experiments.
</p>
