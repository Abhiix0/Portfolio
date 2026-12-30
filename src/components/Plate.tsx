export function Plate({ name }: { name: string }) {
  const src = '/asg/art/' + name;
  return (
    <picture>
      <source
        width={name === '06-evidence' ? 992 : 941}
        height={name === '06-evidence' ? 1586 : 1672}
        media="(max-aspect-ratio: 1/1)"
        srcSet={src + '-mobile.webp'}
      />
      <img
        className={'plate ' + name.slice(3)}
        src={src + '.webp'}
        width={1672}
        height={941}
        fetchPriority={name === '03-shrine' ? 'low' : 'auto'}
        decoding="async"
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
        <Maple key={i} />
      ))}
    </div>
  );
}

export function Maple({ detailed = false }: { detailed?: boolean }) {
  return (
    <svg viewBox="0 0 60 60">
      <path
        fill="currentColor"
        d="M30 46 12 49 17 42 1 35 9 34 3 22 20 30 14 10 25 20 30 0 35 20 46 10 40 30 57 22 51 34 59 35 43 42 48 49 31 46 33 59 30 59Z"
      />
      {detailed && (
        <>
          <path
            fill="#220d0b"
            opacity=".36"
            d="M30 0 35 20 30 40 46 10 40 30 30 40 57 22 51 34 30 40 59 35 43 42 30 40 48 49 31 46Z"
          />
          <path
            stroke="#ffd391"
            strokeWidth=".5"
            opacity=".46"
            fill="none"
            d="M30 3V46M16 14 30 40 44 14M6 25 30 40 54 25M7 36 30 40 53 36M15 47 30 40 45 47M26 21 30 27 34 20M26 27 30 33 35 26"
          />
        </>
      )}
    </svg>
  );
}
