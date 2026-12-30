import { Leaves, Plate } from './Plate';
import { Github, Linkedin, Mail } from 'lucide-react';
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
    <section className="scene closing">
      <Plate name="07-lantern" />
      <Leaves />
      <i className="light" />
      <h2>
        If this made sense to you,
        <br /> we should <span>talk.</span>
      </h2>
      <div>
        {links.map(({ icon: Icon, label, href }) => (
          <a key={label} href={href}>
            <Icon size={18} />
            {label}
          </a>
        ))}
      </div>
      <small>ASG — {new Date().getFullYear()}</small>
    </section>
  );
}
