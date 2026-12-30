# Abhinav Sai G | Portfolio

[abhiix0.dev](https://abhiix0.dev/) is a scroll-driven portfolio about building developer tools, testing resilience and rediscovering software. Native scrolling moves the story forward and backward.

## Seven chapters

| Chapter | Experience |
| --- | --- |
| 01. Hero | Living typography, rising bubbles and optional audio |
| 02. Technical Stack | A portrait reveal and a keyboard-accessible Full Stack dialog |
| 03. Forest / Selected Work | A journey through an autumn forest to the shrine |
| 04. SPAWN | Five command demonstrations and an expandable directory tree |
| 05. HAVOC | Simulated faults, recovery and cleanup verification |
| 06. RE:EXIST | Evidence streams and illustrative build or revival investigations |
| 07. Contact | Social links, email and a return to the beginning |

Project demonstrations run locally in the browser. Audio starts only on request. The chapter-aware cursor responds to a mouse, with native input on touch devices. Responsive WebP artwork adapts to portrait and landscape screens. Keyboard users can focus the motion toggle near the start of the page. The site also respects the system reduced-motion preference.

## Development

The site uses React 18, TypeScript, React Router, Vite, Tailwind CSS, SVG and GSAP with ScrollTrigger.

Use Node.js 24 and npm 11 (11.6.2 or later in that major). The lockfile is tested with npm 11.6.2 and 11.21.3.

```sh
npm ci
npm run dev
```

Development defaults to localhost on port 8080. For intentional LAN testing on a trusted network, run `npm run dev -- --host 0.0.0.0`.

## Build and verify

```sh
npm run lint -- --max-warnings 0
npm run typecheck
npm run build
npm run preview
```

The production build writes minified assets to `dist/` without public source maps. Configure the host to serve `index.html` for client-side routes.

Playwright starts its own production preview on port 4189. Build first. The local Chromium suite uses Google Chrome. CI uses Playwright Chromium.

```sh
npx playwright install chromium firefox webkit
npm run test:e2e
npm run test:smoke -- --project=firefox
npm run test:smoke -- --project=webkit
npm audit
npm audit --omit=dev
```

The full suite covers the seven chapters and cursor. The smoke suites focus on chapter navigation, viewport changes, motion preferences, the mobile menu, the stack dialog and accessible project interactions.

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

## Contact

**Abhinav Sai G**

[GitHub](https://github.com/Abhiix0) · [LinkedIn](https://www.linkedin.com/in/abhiinavsaig) · [Email](mailto:abhinavsai039@gmail.com)
