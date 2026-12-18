const isDev = process.env.NODE_ENV !== 'production'

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://static.cdn.prismic.io`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://images.prismic.io https://avatars.githubusercontent.com",
  "font-src 'self' data:",
  "connect-src 'self' https://prismic.io https://*.prismic.io https://*.cdn.prismic.io https://static.cdn.prismic.io",
  "frame-src 'self' https://prismic.io https://*.prismic.io",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  isDev
    ? "frame-ancestors 'self' https://prismic.io https://*.prismic.io http://localhost:* http://127.0.0.1:*"
    : "frame-ancestors 'self' https://prismic.io https://*.prismic.io",
].join('; ')

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: contentSecurityPolicy,
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'off',
  },
  ...(isDev
    ? []
    : [
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload',
        },
      ]),
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: true,
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/page/:page(\\d+)',
        destination: '/blog/page/:page',
        permanent: true,
      },
    ]
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 7,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'images.prismic.io',
      },
    ],
  },
}

export default nextConfig
