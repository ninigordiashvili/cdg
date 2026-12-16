// Partner company logos, in display order. Files live in public/assets/partners/.
// Add or remove entries here to change the home page partner carousel.
export const partnerLogos = Array.from(
  { length: 28 },
  (_, i) => `/assets/partners/partner-${String(i + 1).padStart(2, '0')}.svg`
);
