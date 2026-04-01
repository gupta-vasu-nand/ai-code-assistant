'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { logger } from '@/lib/logger';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    logger.info('Redirecting to chat page');
    router.push('/chat');
  }, [router]);

  return null;
}