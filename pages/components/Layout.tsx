import type { Metadata } from 'next';
import './globals.css';
import { MainNav } from '../../src/components/app/main-nav';
import { Toaster } from '../../src/components/ui/toaster';

export const metadata: Metadata = {
  title: 'Paola',
  description: 'Track your learning progress',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <div className="flex flex-col min-h-screen">
          <main className="flex-1 pb-20">{children}</main>
          <div className="sticky bottom-0 w-screen bg-white shadow z-50">
            <MainNav />
          </div>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
