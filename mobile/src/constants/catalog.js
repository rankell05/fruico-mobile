export const CATEGORIES = [
  { id: 'all', label: 'Tous', icon: '❄️' },
  { id: 'fruits-rouges', label: 'Fruits Rouges', icon: '🍓' },
  { id: 'tropicaux', label: 'Exotiques', icon: '🥭' },
  { id: 'verger-algerien', label: 'Verger DZ', icon: '🍑' },
  { id: 'smoothies-mix', label: 'Smoothies', icon: '🥤' },
];

export const PACKAGING_OPTIONS = [
  { id: 'all', label: 'Tous formats' },
  { id: '500g', label: 'Sachet 500 g' },
  { id: '1kg', label: 'Sachet 1 kg' },
];

export const ORIGIN_OPTIONS = [
  { id: 'all', label: 'Toutes' },
  { id: 'dz', label: '🇩🇿 Terroir DZ' },
  { id: 'import', label: '🌍 Import' },
];

export const SORT_OPTIONS = [
  { id: 'featured', label: 'Recommandés' },
  { id: 'price-asc', label: 'Prix croissant' },
  { id: 'price-desc', label: 'Prix décroissant' },
  { id: 'rating', label: 'Mieux notés' },
];

export const WILAYAS_ALGERIE = [
  { code: '16', name: 'Alger (Centre & Banlieue)', deliveryFee: 400, delay: 'Livré sous 24h' },
  { code: '09', name: 'Blida', deliveryFee: 450, delay: 'Livré sous 24h' },
  { code: '42', name: 'Tipaza', deliveryFee: 450, delay: 'Livré sous 24h' },
  { code: '35', name: 'Boumerdès', deliveryFee: 450, delay: 'Livré sous 24h' },
  { code: '31', name: 'Oran', deliveryFee: 650, delay: 'Livré sous 24-48h' },
  { code: '25', name: 'Constantine', deliveryFee: 650, delay: 'Livré sous 24-48h' },
  { code: '19', name: 'Sétif', deliveryFee: 600, delay: 'Livré sous 24-48h' },
  { code: '15', name: 'Tizi Ouzou', deliveryFee: 550, delay: 'Livré sous 24h' },
  { code: '06', name: 'Béjaïa', deliveryFee: 600, delay: 'Livré sous 24-48h' },
  { code: '13', name: 'Tlemcen', deliveryFee: 700, delay: 'Livré sous 48h' },
  { code: '23', name: 'Annaba', deliveryFee: 700, delay: 'Livré sous 48h' },
  { code: '05', name: 'Batna', deliveryFee: 650, delay: 'Livré sous 48h' },
  { code: '17', name: 'Djelfa', deliveryFee: 700, delay: 'Livré sous 48h' },
  { code: '30', name: 'Ouargla', deliveryFee: 900, delay: 'Livré sous 48-72h' },
];

export const FREE_SHIPPING_THRESHOLD = 5000;

export function formatDZD(amount) {
  const numeric = Number(amount) || 0;
  return `${numeric.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DZD`;
}
