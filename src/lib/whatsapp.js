import { BIZ } from '../data/business';

export const DEFAULT_MSG = "Hi Swaae Autos 👋 I saw your website and I'm interested in a car.";

export function waUrl(message = DEFAULT_MSG) {
  return `https://wa.me/${BIZ.whatsapp}?text=${encodeURIComponent(message)}`;
}
