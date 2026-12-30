export function ParticleField() {
  return (
    <div aria-hidden className="dust">
      {Array.from({ length: 13 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 98) + '%',
            top: ((i * 31) % 89) + '%',
            animationDelay: -i + 's',
          }}
        />
      ))}
    </div>
  );
}
