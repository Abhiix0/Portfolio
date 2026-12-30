import lantern from '@/assets/lantern.webp';
import autumnWeb from '@/assets/contact.webp';
import { Github, Linkedin, Mail } from 'lucide-react';
import { useScene } from '@/hooks/motion';
import autumn from '@/assets/contact.png';
import './closing.css';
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
export function ContactSection() {
  return (
    <section className="closing" ref={useScene()}>
      <picture className="contents">
        <source type="image/webp" srcSet={autumnWeb} />
        <img loading="lazy" width="1672" height="941" src={autumn} alt="" />
      </picture>
      <img className="lantern" loading="lazy" src={lantern} alt="" />
      <i className="leaf" aria-hidden />
      <div>
        <h2>
          <span>If this made sense to you,</span>
          <br /> we should <em>talk.</em>
        </h2>
        <p>I'm open to ideas, projects, or just a good conversation.</p>
        <div className="contacts">
          {links.map(({ icon: Icon, label, href }) => (
            <a key={label} href={href}>
              <Icon size={18} />
              {label}
            </a>
          ))}
        </div>
      </div>
      <footer>Abhinav Sai G — {new Date().getFullYear()}</footer>
    </section>
  );
}
