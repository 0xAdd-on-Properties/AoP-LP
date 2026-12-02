'use client';

import { StackProvider, StackTheme } from '@hexclave/next';
import { stackApp } from '@/lib/stack';
import AuthStateSync from '@/src/components/auth/AuthStateSync';
import ThemeToggle from '@/src/components/ThemeToggle';
import EnquiryHandler from '@/src/components/EnquiryHandler';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StackProvider app={stackApp}>
      <StackTheme>
        <AuthStateSync />
        <ThemeToggle />
        <EnquiryHandler />
        {children}
      </StackTheme>
    </StackProvider>
  );
}
