import { useState } from 'react';
import { ALL_MODELS } from '../data/showroom';
import { BIZ } from '../data/business';
import { waUrl } from '../lib/whatsapp';
import { sound } from '../audio/engine';
import { WhatsAppIcon } from '../components/Icons.jsx';
import './Finder.css';

const CONDITIONS = ['Any', 'Brand new', 'Foreign used'];
const SERVICES = ['Buy', 'Trade-in', 'Import'];

function Options({ options, value, onChange }) {
  return (
    <div className="opts">
      {options.map((o) => (
        <button type="button" key={o} className={o === value ? 'on' : ''} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

// Builds the request and opens WhatsApp with it pre-typed.
export default function Finder() {
  const [car, setCar] = useState('');
  const [condition, setCondition] = useState('Any');
  const [service, setService] = useState('Buy');
  const [budget, setBudget] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!car.trim()) {
      setError(true);
      return;
    }
    const msg = [
      `Hi Swaae Autos 👋${name.trim() ? ` I'm ${name.trim()}.` : ''}`,
      `I want to ${service.toLowerCase()}: ${car.trim()}`,
      `Condition: ${condition}`,
      budget.trim() ? `Budget: ₦${budget.trim()}` : '',
      '(Sent from your website)',
    ]
      .filter(Boolean)
      .join('\n');
    sound.rev(1);
    window.open(waUrl(msg), '_blank');
  };

  return (
    <section className="finder-section wrap" id="finder">
      <div className="finder" data-reveal>
        <div>
          <span className="eyebrow">Car finder</span>
          <h2 className="h2">
            What are we <span className="grad">pulling up</span> in?
          </h2>
          <p className="lead">Fill this in 30 seconds and it lands straight in our WhatsApp. No long talk.</p>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="fCar">Dream car</label>
            <input
              id="fCar"
              list="carList"
              value={car}
              onChange={(e) => {
                setCar(e.target.value);
                setError(false);
              }}
              placeholder="e.g. Mercedes G 63, black"
              className={error ? 'error' : ''}
              autoComplete="off"
            />
            <datalist id="carList">
              {ALL_MODELS.map((m) => (
                <option key={m.id} value={`${m.brand} ${m.name}`} />
              ))}
            </datalist>
          </div>
          <div className="field">
            <label>Condition</label>
            <Options options={CONDITIONS} value={condition} onChange={setCondition} />
          </div>
          <div className="field">
            <label>I want to</label>
            <Options options={SERVICES} value={service} onChange={setService} />
          </div>
          <div className="field">
            <label htmlFor="fBudget">Budget (₦)</label>
            <input id="fBudget" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="e.g. 45,000,000" inputMode="numeric" autoComplete="off" />
          </div>
          <div className="field">
            <label htmlFor="fName">Your name</label>
            <input id="fName" value={name} onChange={(e) => setName(e.target.value)} placeholder="What should we call you?" autoComplete="name" />
          </div>
          <button className="pill wa submit" type="submit">
            <WhatsAppIcon /> Send to WhatsApp →
          </button>
          <small>
            Prefer email? <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a>
          </small>
        </form>
      </div>
    </section>
  );
}
