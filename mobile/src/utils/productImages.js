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

    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('data:image/') ||
      trimmed.startsWith('file://') ||
      trimmed.startsWith('content://')
    ) {
      return { uri: trimmed };
    }
  }
  return null;
}
