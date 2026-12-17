import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchProductBySlug } from '@/lib/api/client';
import { ProductDetailClient } from '@/components/store/ProductDetailClient';
import { buildBreadcrumbJsonLd, buildProductJsonLd, SITE_URL } from '@/lib/seo/structured-data';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchProductBySlug(slug);
  if (!data) return { title: 'قطعه یافت نشد' };
  const p = data.product;
  return {
    title: p.seoTitleFa || `${p.titleFa} | کد فنی ${p.partNumber}`,
    description: p.seoDescFa || p.shortDescFa || p.descriptionFa.slice(0, 155),
    keywords: p.focusKeyword ? [p.focusKeyword, ...(p.tags || [])] : p.tags,
    alternates: { canonical: `${SITE_URL}/product/${p.slug}` },
    openGraph: {
      title: p.seoTitleFa || p.titleFa,
      description: p.seoDescFa || p.shortDescFa || p.descriptionFa.slice(0, 155),
      url: `${SITE_URL}/product/${p.slug}`,
      type: 'website',
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const data = await fetchProductBySlug(slug);
  if (!data) notFound();

  const { product, related } = data;
  const productJsonLd = buildProductJsonLd({
    slug: product.slug,
    titleFa: product.titleFa,
    descriptionFa: product.descriptionFa,
    partNumber: product.partNumber,
    sku: product.sku,
    priceToman: product.priceToman,
    stockQty: product.stockQty,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'خانه', path: '/' },
    ...(product.category ? [{ name: product.category.nameFa, path: `/category/${product.category.slug}` }] : []),
    { name: product.titleFa, path: `/product/${product.slug}` },
  ]);

  const faqJsonLd =
    product.faqsJson && product.faqsJson.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: product.faqsJson.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}
      <ProductDetailClient product={product} related={related} />
    </div>
  );
}
