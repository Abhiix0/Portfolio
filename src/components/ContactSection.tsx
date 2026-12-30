import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { Still } from '@/hooks/motion';
import { useContactAtmosphere } from '@/hooks/useContactAtmosphere';
import './finale.css';
import { Leaves, Maple, Plate } from './Plate';
import {
  Github,
  Linkedin,
  Mail,
  Copy,
  Check,
  ArrowUp,
  ArrowUpRight,
} from 'lucide-react';
const links = [
  {
    icon: Github,
    label: 'GitHub',
    href: 'https://github.com/Abhiix0',
    type: 'github',
  },
  {
    icon: Linkedin,
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/abhiinavsaig',
    type: 'linkedin',
  },
  {
    icon: Mail,
    label: 'Email',
    href: 'mailto:abhinavsai039@gmail.com',
    type: 'email',
  },
];

const email = links[2].href.slice('mailto:'.length);
function goHome() {
  if (location.hash)
    history.pushState(null, '', location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: 'instant' });
  document
    .querySelector<HTMLAnchorElement>('.topbar > a')
    ?.focus({ preventScroll: true });
}

function ReturnCurtain({ finish }: { finish: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap
        .timeline({ onComplete: finish })
        .fromTo(
          '.return-leaf',
          { x: '-12vw', rotation: -30 },
          {
            x: '116vw',
            rotation: (i) => 130 + i * 35,
            stagger: 0.047,
            ease: 'sine.in',
            duration: 0.56,
          },
          0,
        )
        .to(
          ref.current,
          { backgroundColor: '#000', duration: 0.39, ease: 'sine.inOut' },
          0.13,
        )
        .call(goHome, [], 0.56)
        .to(
          ref.current,
          { opacity: 0, duration: 0.47, ease: 'sine.inOut' },
          0.68,
        );
    }, ref);
    const stop = (event: Event) => {
      if (!(event instanceof KeyboardEvent) || event.key === 'Escape') finish();
    };
    window.addEventListener('popstate', stop);
    window.addEventListener('keydown', stop);
    window.addEventListener('pagehide', stop);
    return () => {
      ctx.revert();
      window.removeEventListener('popstate', stop);
      window.removeEventListener('keydown', stop);
      window.removeEventListener('pagehide', stop);
    };
  }, [finish]);
  return createPortal(
    <div ref={ref} className="return-curtain" aria-hidden>
      {[21, 61, 38, 74, 45].map((top, i) => (
        <i
          key={i}
          className="return-leaf"
          style={{ top: top + '%', width: 2 + i * 0.65 + 'vw' }}
        >
          <Maple detailed />
        </i>
      ))}
    </div>,
    document.body,
  );
}

function SocialLinks() {
  const [status, setStatus] = useState('');
  const request = useRef(0);
  const timer = useRef<number>();
  useEffect(
    () => () => {
      request.current++;
      clearTimeout(timer.current);
    },
    [],
  );
  async function copy() {
    const id = ++request.current;
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      if (id !== request.current) return;
      setStatus('Copied');
      timer.current = window.setTimeout(() => setStatus(''), 2000);
    } catch {
      if (id !== request.current) return;
      setStatus('Copy unavailable. Select ' + email);
      timer.current = window.setTimeout(() => setStatus(''), 6500);
    }
  }
  return (
    <div className="social-row">
      {links.map(({ icon: Icon, label, href, type }) => (
        <a key={type} className={'social ' + type} href={href}>
          <Icon size={18} aria-hidden />
          {label}
          {type === 'github' && (
            <>
              <svg className="border-trace" aria-hidden>
                <rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  rx="5"
                  pathLength="1"
                />
              </svg>
              <ArrowUpRight size={12} aria-hidden />
            </>
          )}
        </a>
      ))}
      <button
        type="button"
        className="copy-address"
        aria-label="Copy email address"
        onClick={copy}
      >
        {status === 'Copied' ? (
          <Check aria-hidden size={16} />
        ) : (
          <Copy aria-hidden size={16} />
        )}
      </button>
      <output className="copy-status">{status}</output>
    </div>
  );
}

export function ContactSection() {
  const scene = useRef<HTMLElement>(null);
  const still = useContext(Still);
  const [message, setMessage] = useState(false);
  const [returning, setReturning] = useState(false);
  const dismiss = useRef<number>();
  const finish = useCallback(() => setReturning(false), []);
  useContactAtmosphere(scene, still);
  useEffect(() => () => clearTimeout(dismiss.current), []);
  useLayoutEffect(() => {
    if (returning && still) {
      goHome();
      finish();
    }
  }, [still, returning, finish]);
  function thank() {
    clearTimeout(dismiss.current);
    setMessage(true);
    dismiss.current = window.setTimeout(() => setMessage(false), 4200);
  }
  return (
    <div className="lantern-stage">
      <section
        className="scene closing"
        ref={scene}
        aria-label="Contact"
        onFocusCapture={(e) => {
          const section = e.currentTarget.closest<HTMLElement>('#contact')!;
          if (
            !still &&
            !section.classList.contains('landed') &&
            e.target.matches(':focus-visible')
          )
            section.scrollIntoView({ block: 'start', behavior: 'instant' });
        }}
      >
        <i className="mountain-mist" aria-hidden />
        <i className="traveler" aria-hidden />
        <Plate name="07-lantern" />
        <Leaves />
        <i className="light" aria-hidden />
        <aside className="autumn" aria-hidden>
          <i className="valley" />
          {[6, 94, 14, 86, 93].map((left, i) => (
            <i className="falling" key={left} style={{ left: left + '%' }}>
              <Maple detailed={i === 4} />
            </i>
          ))}
          <i className="lamp-air">
            <i className="flame" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <i className="coal" key={i} />
            ))}
            {[0, 1].map((i) => (
              <i className="lamp-leaf" key={i}>
                <Maple />
              </i>
            ))}
          </i>
          <img
            width="100"
            height="100"
            alt=""
            className="last-bubble"
            src="/asg/bubble.svg"
          />
        </aside>
        <h2>
          <b>If this made sense to you,</b>
          <br />{' '}
          <b>
            we should{' '}
            <a aria-label="talk." className="talk" href={links[2].href}>
              talk.
            </a>
          </b>
        </h2>
        <SocialLinks />
        <em className="continuation">Still breathing. Still building.</em>
        <button
          type="button"
          className="lantern-target"
          aria-label="Light the lantern"
          onClick={thank}
        />
        <output
          className="farewell"
          aria-hidden={!message}
          data-visible={message}
        >
          Thanks for staying until the end.
        </output>
        <small>
          <button
            className="begin-again"
            type="button"
            aria-label={'ASG ' + new Date().getFullYear() + ', back to top'}
            onClick={() => (still ? goHome() : setReturning(true))}
          >
            ASG &mdash; {new Date().getFullYear()}
            <ArrowUp size={14} aria-hidden />
          </button>
        </small>
        {returning && !still && <ReturnCurtain finish={finish} />}
      </section>
    </div>
  );
}
