import { Link } from 'react-router-dom';
import { BIZ } from '../data/business';
import { BRANDS } from '../data/showroom';
import './Footer.css';

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h5>Call / WhatsApp</h5>
          <a href={`tel:${BIZ.phone}`}>{BIZ.phoneDisplay}</a>
        </div>
        <div>
          <h5>Email</h5>
          <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a>
        </div>
        <div>
          <h5>Socials</h5>
          <a href={BIZ.tiktok} target="_blank" rel="noreferrer">
            TikTok — {BIZ.handle} ↗
          </a>
        </div>
        <div>
          <h5>Showroom</h5>
          <div className="footer-brands">
            {BRANDS.map((b) => (
              <Link key={b.id} to={`/showroom?brand=${b.id}`}>
                {b.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mega" aria-hidden="true">
        sw<b>aa</b>e
        <br />
        <span className="outline">autos</span>
      </div>

      <div className="footer-copy">
        <span>© {YEAR} Swaae Autos. Brand new / foreign used.</span>
        <span>Buy • Trade-in • Import • Global sourcing 🌍</span>
      </div>
    </footer>
  );
}
