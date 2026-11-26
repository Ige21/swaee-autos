import { waUrl } from '../lib/whatsapp';
import { WhatsAppIcon } from './Icons.jsx';
import './WhatsAppFab.css';

export default function WhatsAppFab() {
  return (
    <a className="fab" href={waUrl()} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
      <WhatsAppIcon />
    </a>
  );
}
