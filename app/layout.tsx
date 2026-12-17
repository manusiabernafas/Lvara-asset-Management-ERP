import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-pixelify',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#334155',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'LvaraERPAssetM — ERP Manajemen Aset Tetap',
  description:
    'Aplikasi ERP Asset Management CRUD berbasis PWA berbahasa Indonesia dengan analitik penyusutan Garis Lurus, AI Asset Prompt Bar offline, dan Custom Kop & Logo Laporan Excel/PDF.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'LvaraERP',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'LvaraERPAssetM — ERP Manajemen Aset Tetap',
    description:
      'Aplikasi ERP Asset Management CRUD berbasis PWA berbahasa Indonesia dengan analitik penyusutan Garis Lurus dan Custom Kop & Logo Laporan.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LvaraERPAssetM — ERP Manajemen Aset Tetap',
    description:
      'Aplikasi ERP Asset Management CRUD berbasis PWA berbahasa Indonesia dengan analitik penyusutan Garis Lurus dan Custom Kop & Logo Laporan.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${pixelifySans.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen antialiased selection:bg-[#38BDF8]/25 selection:text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}
