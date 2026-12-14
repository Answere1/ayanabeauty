import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import MobileNav from '@/components/MobileNav';
import './globals.css';

export const metadata: Metadata = {
  title: 'AYANA — уход за лицом',
  description: 'Базовый уход за лицом AYANA и коллекции DEAL и CELL.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-scroll-behavior="smooth">
      <body>
        {children}
        <MobileNav />
      </body>
    </html>
  );
}
