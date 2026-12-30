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
      <button
        aria-label="Open navigation menu"
        onClick={(event) => {
          // WebKit does not focus buttons on pointer activation. Give the
          // native dialog the same return target as keyboard activation.
          event.currentTarget.focus({ preventScroll: true });
          dialog.current?.showModal();
        }}
        className="menu-toggle p-3"
      >
        <Menu />
      </button>
      <dialog
        ref={dialog}
        aria-label="Navigation"
        className="m-auto w-full max-h-[90dvh] bg-neutral-950 text-white p-6 backdrop:bg-black/90"
      >
        <button
          className="menu-toggle ml-auto block p-3"
          aria-label="Close navigation menu"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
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
