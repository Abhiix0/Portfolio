export function BubbleField() {
  return (
    <div aria-hidden>
      {[
        [46, 16, 32],
        [56, 29, 68],
        [63, 41, 16],
        [52, 51, 27],
        [65, 21, 10],
      ].map(([x, y, size], i) => (
        <i
          key={x}
          className="bubble"
          style={{
            left: x + '%',
            top: y + '%',
            width: size,
            height: size,
            animationDelay: -i * 2 + 's',
          }}
        />
      ))}
    </div>
  );
}
