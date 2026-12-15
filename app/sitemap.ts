import type { MetadataRoute } from 'next'
import { PRODUCTS } from '@/lib/catalog'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return [
    { url: site.url, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${site.url}/products`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    ...PRODUCTS.map((p) => ({
      url: `${site.url}/products/${p.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: p.prices ? 0.8 : 0.6,
    })),
    { url: `${site.url}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${site.url}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ]
}
