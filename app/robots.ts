import type { MetadataRoute } from 'next'
import { origin } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  // Робот должен иметь доступ к странице, чтобы прочитать noindex.
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: origin ? origin + '/sitemap.xml' : undefined,
  }
}
