import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/private/',
        '/admin/',       
        '/api/',        
        '/search',      
        '/cart',        
        '/checkout',    
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}