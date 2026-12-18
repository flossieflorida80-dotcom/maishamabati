import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Archivo, Public_Sans } from 'next/font/google'
import Script from 'next/script'
import { CartProvider } from '@/components/cart/cart-provider'
import { FloatingCart } from '@/components/cart/floating-cart'
import { SiteFooter } from '@/components/site/footer'
import { SiteHeader } from '@/components/site/header'
import { site } from '@/lib/site'
import './globals.css'

const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo', display: 'swap' })
const publicSans = Public_Sans({ subsets: ['latin'], variable: '--font-public-sans', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Maisha Mabati — Roofing Sheets, Tiles & Mabati in Kenya',
    template: '%s | Maisha Mabati',
  },
  description:
    'Order premium roofing sheets online from Maisha Mabati: box profile, corrugated, Romantile, Euro tile, Zee tile, ridges, valley trays and more. Prices by gauge, cut to your length, delivered across Kenya.',
  keywords: [
    'Maisha Mabati',
    'mabati',
    'roofing sheets Kenya',
    'box profile mabati',
    'corrugated mabati',
    'romantile',
    'euro tile',
    'mabati prices Kenya',
  ],
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_KE',
    images: [{ url: '/images/hero-home.png', width: 1536, height: 1024, alt: 'Modern Kenyan home with a red Maisha Mabati roof' }],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/icon.svg', apple: '/apple-icon.png' },
}

export const viewport: Viewport = {
  themeColor: '#15191e',
  width: 'device-width',
  initialScale: 1,
}

const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.legalName,
  alternateName: site.name,
  url: site.url,
  email: site.email,
  telephone: site.phones[0].tel,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Kamiti Road',
    addressLocality: 'Ruiru',
    addressCountry: 'KE',
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-KE" className={`${archivo.variable} ${publicSans.variable} bg-background`}>
      <head>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-18632450522"
          strategy="afterInteractive"
        />
        <Script id="google-ads" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-18632450522');
          `}
        </Script>
      </head>
      <body className="antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }} />
        <CartProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <FloatingCart />
        </CartProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
