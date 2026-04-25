import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'OrbitDots | Real-time Collaborative Boards',
  description: 'Create live boards for brainstorms, retros, Q&As, and prioritization sessions. Make group priorities visible in real time.',
  keywords: ['collaboration', 'brainstorm', 'retrospective', 'real-time', 'voting', 'prioritization'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${inter.className} min-h-full flex flex-col bg-white`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
