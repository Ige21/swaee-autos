import { waUrl } from '../lib/whatsapp';
import { WhatsAppIcon } from './Icons.jsx';
import './ModelCard.css';

export default function ModelCard({ model: m, onOpen }) {
  const [first, second] = m.photos;
  return (
    <article className="model-card" onClick={onOpen}>
      <div className="mc-media">
        <img src={first} alt={`${m.brand} ${m.name}`} loading="lazy" />
        {second && <img className="mc-alt" src={second} alt="" loading="lazy" />}
        <span className="mc-body">{m.body}</span>
        <span className="mc-years">{m.years}</span>
      </div>
      <div className="mc-info">
        <div className="mc-brand">{m.brand}</div>
        <h3>
          {m.name} <small>{m.badge}</small>
        </h3>
        <dl className="mc-specs">
          <div>
            <dt>Engine</dt>
            <dd>{m.engine}</dd>
          </div>
          <div>
            <dt>Power</dt>
            <dd>{m.power}</dd>
          </div>
          <div>
            <dt>0–100</dt>
            <dd>{m.zeroTo100}</dd>
          </div>
        </dl>
        <div className="mc-foot">
          <div className="mc-cond">
            {m.condition.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
          <div className="mc-actions">
            <a
              href={waUrl(`Hi Swaae Autos 👋 I'm interested in the ${m.brand} ${m.name}. What's the price?`)}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label="Ask on WhatsApp"
              className="mc-wa"
            >
              <WhatsAppIcon />
            </a>
            <button className="mc-more">Specs →</button>
          </div>
        </div>
      </div>
    </article>
  );
}
