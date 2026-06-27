import type { Metadata } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

// Display: Fraunces (characterful high-contrast serif) for headings
// Body: Inter — clean, legible workhorse
const display = Fraunces({
  subsets: ['latin'],
  weight: ['400', '600', '900'],
  variable: '--font-display',
});
const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
});

export const metadata: Metadata = {
  title: 'EventHub — find your next experience',
  description:
    'Concerts, conferences, shows and festivals. Book tickets in a minute.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Providers>
          <Header />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
