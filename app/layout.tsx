import "./globals.css"
import "./_runtime/fonts"
import Bridge from "./_runtime/Bridge"
import HmrShim from "./_runtime/HmrShim"
import { metadataBase } from "./_runtime/meta"
import { Nav } from "@/components/nav"

export const metadata = {
  metadataBase,
  title: 'Clearline CRM',
  description: 'A simple CRM for tracking contacts and deals.',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HmrShim />
      </head>
      <body className="font-sans antialiased bg-background text-foreground">
        <Nav />
        {children}
        <Bridge />
      </body>
    </html>
  )
}
