/**
 * Generates a clean SVG data-URI fallback image if a product image fails to load.
 */
export function createProductPlaceholder(title = 'Droppin Product', category = 'Featured') {
  const safeTitle = String(title).replace(/[<>&'"]/g, '').slice(0, 32);
  const safeCategory = String(category).replace(/[<>&'"]/g, '').toUpperCase();

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" fill="none">
      <rect width="600" height="600" fill="#F1F5F9"/>
      <circle cx="300" cy="260" r="140" fill="#E0F2FE"/>
      <rect x="210" y="190" width="180" height="140" rx="28" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="4"/>
      <path d="M268 242H302C320 242 334 256 334 274C334 292 320 306 302 306H268V242Z" stroke="#0F172A" stroke-width="8" stroke-linejoin="round"/>
      <path d="M294 258V290M294 290L280 276M294 290L308 276" stroke="#0EA5E9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="300" y="458" text-anchor="middle" fill="#0EA5E9" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="2">${safeCategory}</text>
      <text x="300" y="498" text-anchor="middle" fill="#0F172A" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="700">${safeTitle}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
