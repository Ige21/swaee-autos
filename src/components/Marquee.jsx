import './Marquee.css';

export default function Marquee({ words, variant = 'blue' }) {
  const row = words.map((w, i) => <span key={i}>{w} ✦</span>);
  return (
    <div className={`marquee ${variant}`} aria-hidden="true">
      <div className="marquee-track">
        {row}
        {row}
        {row}
        {row}
      </div>
    </div>
  );
}
