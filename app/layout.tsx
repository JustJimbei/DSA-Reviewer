import type { Metadata } from 'next';
import { Archivo, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['600', '700', '800', '900'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DSA Engineering Manual — Interactive Data Structures & Algorithms',
  description:
    'Interactive Swiss-Brutalist Data Structures & Algorithms Engineering Manual featuring visualizers, step-by-step execution traces, live code sandboxes, and edge-case diagnostics across 8 core modules.',
  openGraph: {
    title: 'DSA Engineering Manual — Interactive Data Structures & Algorithms',
    description:
      'Interactive Swiss-Brutalist Data Structures & Algorithms Engineering Manual covering Stacks, Queues, Trees, BSTs, Huffman Coding, Tries, Heaps, and Graphs.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DSA Engineering Manual — Interactive Data Structures & Algorithms',
    description:
      'Interactive Swiss-Brutalist Data Structures & Algorithms Engineering Manual covering 8 core modules.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#D6D6D6] text-[#0A0A0A] antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
