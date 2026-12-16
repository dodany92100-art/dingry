import type { Metadata, Viewport } from 'next'

import { DingryRouteProgressBar } from '@/components/atoms/dingry-route-progress-bar'
import { AdminSwitcherBarLayoutGate } from '@/components/molecules/admin-switcher-bar-layout-gate'
import { R2_DEFAULT_PUBLIC_BASE } from '@/lib/r2/config'
import { OAuthPublicReturnRedirect } from '@/components/auth/oauth-public-return-redirect'
import { CookieConsentLazy } from '@/components/atoms/cookie-consent-lazy'
import { DINGRY_APPLE_ICON_URL, DINGRY_FAVICON_URL, DINGRY_OPEN_GRAPH_IMAGE } from '@/lib/dingry-brand'
import { anton, inter } from '@/lib/dingry-fonts'
import { DINGRY_META_DESCRIPTION } from '@/lib/dingry-brand-voice'
import { getSiteUrl } from '@/lib/site-url'
import './globals.css'

export const metadata: Metadata = {
  title: 'DINGRY — True Luxury Is Attitude',
  description: DINGRY_META_DESCRIPTION,
  metadataBase: getSiteUrl(),
  alternates: { canonical: '/' },
  openGraph: {
    title: 'DINGRY — True Luxury Is Attitude',
    description: DINGRY_META_DESCRIPTION,
    url: '/',
    siteName: 'DINGRY',
    locale: 'fr_FR',
    type: 'website',
    images: [DINGRY_OPEN_GRAPH_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DINGRY — True Luxury Is Attitude',
    description: DINGRY_META_DESCRIPTION,
    images: [DINGRY_OPEN_GRAPH_IMAGE.url],
  },
  icons: {
    icon: { url: DINGRY_FAVICON_URL, type: 'image/jpeg' },
    apple: DINGRY_APPLE_ICON_URL,
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#050505',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${inter.variable} ${anton.variable} overflow-x-hidden bg-[#050505] text-white`}>
      <head>
        <link rel="preconnect" href={R2_DEFAULT_PUBLIC_BASE} crossOrigin="anonymous" />
      </head>
      <body className="overflow-x-hidden antialiased">
        <OAuthPublicReturnRedirect />
        <DingryRouteProgressBar />
        {children}
        <AdminSwitcherBarLayoutGate />
        <CookieConsentLazy />
      </body>
    </html>
  )
}
