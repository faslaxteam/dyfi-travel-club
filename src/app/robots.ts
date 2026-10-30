import type { MetadataRoute } from 'next';

// No sitemap on purpose: admin is never listed.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/auth'] } };
}