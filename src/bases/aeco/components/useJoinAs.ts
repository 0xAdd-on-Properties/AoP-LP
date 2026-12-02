'use client';

import { useRouter } from 'next/navigation';
import { useUser } from '@hexclave/next';
import { setIntent } from '../../../../lib/intent';

/**
 * Returns a function that starts provider onboarding for a role: it remembers what the visitor was
 * looking at, then sends new visitors to sign up and signed-in visitors straight to role selection.
 */
export function useJoinAs() {
  const router = useRouter();
  const user = useUser({ or: 'return-null' });
  return (role: string, topic: string) => {
    setIntent({ role, topic, from: window.location.pathname });
    router.push(user ? '/onboarding' : '/signup');
  };
}
