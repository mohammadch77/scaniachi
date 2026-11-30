import { SITE_BRAND } from '@scaniachi/shared';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://scaniachi.ir';

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoPartsStore',
    name: `${SITE_BRAND.nameFa} | ${SITE_BRAND.nameEn}`,
    url: SITE_URL,
    logo: `${SITE_URL}/images/brand/logo-emblem.jpg`,
    description: SITE_BRAND.taglineFa,
    telephone: '+989153441442',
    sameAs: [SITE_BRAND.telegramUrl, SITE_BRAND.instagramUrl],
    areaServed: ['IR', 'IQ'],
    availableLanguage: ['fa', 'ar'],
  };
}

export function buildWebsiteSearchJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_BRAND.nameFa,
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/category/all?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildProductJsonLd(product: {
  slug: string;
  titleFa: string;
  descriptionFa: string;
  partNumber: string;
  sku: string;
  priceToman: number;
  stockQty: number;
  imageUrl?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.titleFa,
    description: product.descriptionFa,
    sku: product.sku,
    mpn: product.partNumber,
    brand: { '@type': 'Brand', name: 'Scania' },
    image: product.imageUrl ? `${SITE_URL}${product.imageUrl}` : `${SITE_URL}/images/brand/logo-emblem.jpg`,
    itemCondition: 'https://schema.org/UsedCondition',
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: 'IRR',
      price: product.priceToman * 10, // Schema IRR standard (Rial)
      availability:
        product.stockQty > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: SITE_BRAND.nameFa },
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
