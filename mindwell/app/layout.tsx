import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'

import { Analytics } from '@vercel/analytics/next'
import './globals.css'



export const metadata: Metadata = {
  title: 'MindWell',
  description: 'Your Companion for Mental Wellness',
  icons: {
    icon: [
      {
        url: '../components/icons/Logo.svg',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '../components/icons/Logo.svg',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '../components/icons/Logo.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className={`${GeistSans.className} antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
