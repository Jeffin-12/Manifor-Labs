import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Source_Serif_4 } from 'next/font/google';
import './globals.css';
import LenisProvider from '@/components/LenisProvider';
import { ViewTransitions } from 'next-view-transitions';

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
});

const sourceSerif = Source_Serif_4({
  variable: '--font-serif',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Manifor Labs — Research Laboratory',
  description:
    'Manifor Labs is an independent research laboratory measuring the behavior of deployed AI systems: calibration, reproducibility, and the gap between demonstrated capability and verified understanding.',
  openGraph: {
    title: 'Manifor Labs — Research Laboratory',
    description:
      'An independent research laboratory measuring the behavior of deployed AI systems: calibration, reproducibility, and the gap between demonstrated capability and verified understanding.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ViewTransitions>
      <html
        lang="en"
        className={`${inter.variable} ${jetbrainsMono.variable} ${sourceSerif.variable}`}
      >
        <body>
          <LenisProvider>{children}</LenisProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
