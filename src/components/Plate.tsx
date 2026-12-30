export function Plate({ name }: { name: string }) {
  const src = '/asg/art/' + name;
  return (
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcSet={src + '-mobile.webp'} />
      <img
        className={'plate ' + name.slice(3)}
        src={src + '.webp'}
        loading="lazy"
        alt=""
      />
    </picture>
  );
}
export function Leaves() {
  return (
    <div aria-hidden className="leaves">
      {[0, 1, 2].map((i) => (
        <svg key={i} viewBox="0 0 60 60">
          <path
            fill="currentColor"
            d="M30 46 12 49 17 42 1 35 9 34 3 22 20 30 14 10 25 20 30 0 35 20 46 10 40 30 57 22 51 34 59 35 43 42 48 49 31 46 33 59 30 59Z"
          />
        </svg>
      ))}
    </div>
  );
}
