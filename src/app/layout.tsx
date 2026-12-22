import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/nunito';
import '@fontsource-variable/noto-sans-kr';
import './globals.css';

export const metadata: Metadata = {
  title: 'Haru | My Korean lessons',
  description: 'Organize your Korean class notes and learn one word or phrase at a time.',
  applicationName: 'Haru',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Haru' },
  icons: { icon: '/haru.svg', apple: '/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
