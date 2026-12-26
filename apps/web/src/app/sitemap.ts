import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo/structured-data';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '@/lib/api/client';

export const dynamic = 'force-dynamic';

const INTERNAL_API =
  process.env.INTERNAL_API_URL ||
  (process.env.NEXT_PUBLIC_API_URL?.startsWith('http')
    ? process.env.NEXT_PUBLIC_API_URL
    : 'http://127.0.0.1:18480/api/v1');

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${INTERNAL_API}${path}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const baseUrl = SITE_URL.replace(/\/+$/, '');

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/category/all`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${baseUrl}/cooperation`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/request-part`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/about-scaniachi`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/contact-scaniachi`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
  ];

  const [bootstrap, productsRes, blogPosts] = await Promise.all([
    fetchJson<{ categories?: Array<{ slug: string }> }>('/catalog/bootstrap'),
    fetchJson<{ items?: Array<{ slug: string; updatedAt?: string }> }>('/catalog/products?limit=500'),
    fetchJson<Array<{ slug: string; publishedAt?: string }>>('/cms/blog'),
  ]);

  const categories = bootstrap?.categories?.length ? bootstrap.categories : FALLBACK_CATEGORIES;
  const products = productsRes?.items?.length ? productsRes.items : FALLBACK_PRODUCTS;

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${baseUrl}/category/${c.slug}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: 'updatedAt' in p && p.updatedAt ? new Date(p.updatedAt) : now,
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  const blogRoutes: MetadataRoute.Sitemap = (blogPosts ?? []).map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: b.publishedAt ? new Date(b.publishedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...blogRoutes];
}
