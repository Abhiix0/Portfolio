import '@fontsource-variable/raleway/wght.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// IMPORTANT: ScrollTrigger must be registered here once, globally, before any component mounts.
// Do not remove or move this registration.
// NOTE: If the useGSAP hook is needed in future, reinstall @gsap/react and import { useGSAP } from '@gsap/react'.
gsap.registerPlugin(ScrollTrigger);

createRoot(document.getElementById("root")!).render(<App />);
