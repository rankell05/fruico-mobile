const PRODUCT_IMAGE_MAP = {
  '/images/products/abricots.jpg': require('../../assets/images/products/abricots.jpg'),
  '/images/products/ananas.jpg': require('../../assets/images/products/ananas.jpg'),
  '/images/products/canneberges.jpg': require('../../assets/images/products/canneberges.jpg'),
  '/images/products/cerises.jpg': require('../../assets/images/products/cerises.jpg'),
  '/images/products/fraises-detail.jpg': require('../../assets/images/products/fraises-detail.jpg'),
  '/images/products/fraises.jpg': require('../../assets/images/products/fraises.jpg'),
  '/images/products/framboises.jpg': require('../../assets/images/products/framboises.jpg'),
  '/images/products/fruits-mix.jpg': require('../../assets/images/products/fruits-mix.jpg'),
  '/images/products/kiwi.jpg': require('../../assets/images/products/kiwi.jpg'),
  '/images/products/mangue.jpg': require('../../assets/images/products/mangue.jpg'),
  '/images/products/mures.jpg': require('../../assets/images/products/mures.jpg'),
  '/images/products/myrtilles.jpg': require('../../assets/images/products/myrtilles.jpg'),
  '/images/products/papaye.jpg': require('../../assets/images/products/papaye.jpg'),
  '/images/products/passion.jpg': require('../../assets/images/products/passion.jpg'),
  '/images/products/peches.jpg': require('../../assets/images/products/peches.jpg'),
  '/images/products/smoothie-tropical.jpg': require('../../assets/images/products/smoothie-tropical.jpg'),
  '/images/products/smoothie-vert.jpg': require('../../assets/images/products/smoothie-vert.jpg'),
};

export const AVAILABLE_IMAGE_OPTIONS = [
  { label: 'Fraises de la Mitidja', value: '/images/products/fraises.jpg' },
  { label: 'Framboises Sauvages', value: '/images/products/framboises.jpg' },
  { label: 'Myrtilles d\'Altitude', value: '/images/products/myrtilles.jpg' },
  { label: 'Mûres Sauvages', value: '/images/products/mures.jpg' },
  { label: 'Cerises Noires', value: '/images/products/cerises.jpg' },
  { label: 'Mangue Alphonso', value: '/images/products/mangue.jpg' },
  { label: 'Ananas Victoria', value: '/images/products/ananas.jpg' },
  { label: 'Fruit de la Passion', value: '/images/products/passion.jpg' },
  { label: 'Papaye Tropicale', value: '/images/products/papaye.jpg' },
  { label: 'Kiwi en Tranches', value: '/images/products/kiwi.jpg' },
  { label: 'Abricots de Batna', value: '/images/products/abricots.jpg' },
  { label: 'Pêches de Médéa', value: '/images/products/peches.jpg' },
  { label: 'Canneberges', value: '/images/products/canneberges.jpg' },
  { label: 'Trio Fruits Rouges', value: '/images/products/fruits-mix.jpg' },
  { label: 'Smoothie Tropical', value: '/images/products/smoothie-tropical.jpg' },
  { label: 'Smoothie Vert Détox', value: '/images/products/smoothie-vert.jpg' },
];

export function resolveProductImage(imagePath) {
  if (typeof imagePath === 'string') {
    const trimmed = imagePath.trim();
    if (!trimmed) return null;

    if (PRODUCT_IMAGE_MAP[trimmed]) {
      return PRODUCT_IMAGE_MAP[trimmed];
    }

    const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    if (PRODUCT_IMAGE_MAP[withLeadingSlash]) {
      return PRODUCT_IMAGE_MAP[withLeadingSlash];
    }

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return { uri: trimmed };
    }
  }
  return null;
}
