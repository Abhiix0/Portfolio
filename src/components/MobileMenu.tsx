import { motion } from 'framer-motion';
import { useRef, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    const wide = matchMedia('(min-width:640px)');
    const close = () => node.close();
    wide.addEventListener('change', close);
    return () => {
      wide.removeEventListener('change', close);
      close();
    };
  }, []);
  return (
    <div className="sm:hidden">
      <motion.button
        whileTap={{ scale: 0.94 }}
        aria-label="Open navigation menu"
        onClick={() => dialog.current?.showModal()}
        className="p-3"
      >
        <Menu />
      </motion.button>
      <dialog
        ref={dialog}
        aria-label="Navigation"
        className="m-auto w-full max-h-[90dvh] bg-neutral-950 text-white p-6 backdrop:bg-black/90"
      >
        <motion.button
          whileTap={{ scale: 0.94 }}
          className="ml-auto block p-3"
          aria-label="Close navigation menu"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </motion.button>
        {['About', 'Work', 'Contact'].map((label) => (
          <a
            className="block p-4 text-2xl"
            key={label}
            href={'#' + (label === 'Work' ? 'projects' : label.toLowerCase())}
            onClick={() => dialog.current?.close()}
          >
            {label}
          </a>
        ))}
      </dialog>
    </div>
  );
}
