export default function Cursor() {
  return (
    <div className="cursor" aria-hidden>
      <span />
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} style={{ opacity: 1 - i / 10 }} />
      ))}
    </div>
  );
}
