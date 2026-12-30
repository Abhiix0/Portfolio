import '@fontsource-variable/raleway/wght.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { flushSync } from 'react-dom';
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// IMPORTANT: ScrollTrigger must be registered here once, globally, before any component mounts.
// Do not remove or move this registration.
// NOTE: If the useGSAP hook is needed in future, reinstall @gsap/react and import { useGSAP } from '@gsap/react'.
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const root = createRoot(document.getElementById('root')!);
const navigation = performance.getEntriesByType('navigation')[0] as
  | PerformanceNavigationTiming
  | undefined;
// Native scroll restoration needs a scrollable document before the load event.
if (navigation?.type === 'reload' || navigation?.type === 'back_forward') {
  flushSync(() => root.render(<App />));
} else {
  root.render(<App />);
}
